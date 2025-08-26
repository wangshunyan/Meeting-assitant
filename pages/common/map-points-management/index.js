import { checkFunctionPageAuth, updateLoginTime } from '../../../static/utils/auth.js';
import { getMapPointsList, generateMockMapPoints } from '../../../api/mapPointsApi.js';

/**
 * 景点管理页面
 */
Page({
  data: {
    // 搜索关键词
    searchKeyword: '',
    
    // 景点列表
    mapPointsList: [], // 原始完整数据（缓存）
    filteredMapPointsList: [], // 当前页显示的数据
    
    // 分页相关
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 1,
    
    // 数据缓存状态
    dataLoaded: false, // 标记是否已加载过数据
    loading: false, // 加载状态
    
    // 是否使用Mock数据
    useMockData: false, // 开发阶段可设为true
    // 滚动控制
    scrollTop: 0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    // 检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
    
    // 更新登录时间
    updateLoginTime();
    
    // 初始化数据
    this.loadMapPointsList(true); // 强制加载数据
  },

  onShow() {
    // 页面显示时检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  /**
   * 加载景点列表（参照酒店管理模式）
   */
  loadMapPointsList(forceReload = false) {
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }
    this.setData({ loading: true });

    if (this.data.useMockData) {
      // 使用Mock数据
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockData = generateMockMapPoints();
          this.setData({
            mapPointsList: mockData,
            dataLoaded: true,
            loading: false
          }, () => {
            this.performLocalSearch();
            resolve();
          });
        }, 500);
      });
    } else {
      // 调用真实API
      return getMapPointsList().then(res => {
        let dataToSet;
        if (res.code === 0) {
          dataToSet = res.data.list || [];
        } else {
          console.error('获取景点列表失败，使用Mock数据', res.message);
          dataToSet = generateMockMapPoints(); // 接口失败，回退到Mock数据
        }
        this.setData({
          mapPointsList: dataToSet,
          dataLoaded: true,
          loading: false
        }, () => {
          this.performLocalSearch();
        });
      }).catch(err => {
        console.error('获取景点列表异常，使用Mock数据', err);
        const mockData = generateMockMapPoints(); // 网络异常，回退到Mock数据
        this.setData({
          mapPointsList: mockData,
          dataLoaded: true,
          loading: false
        }, () => {
          this.performLocalSearch();
        });
        throw err;
      });
    }
  },

  /**
   * 本地搜索和分页
   */
  performLocalSearch() {
    const { mapPointsList, searchKeyword, currentPage, pageSize } = this.data;
    let filteredList = [...mapPointsList];

    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase().trim();
      filteredList = mapPointsList.filter(point => {
        const typeText = (point.pointType || '').toLowerCase();
        const nameText = (point.pointName || '').toLowerCase();
        const conferenceText = (point.conferenceName || '').toLowerCase();
        return typeText.includes(keyword) || nameText.includes(keyword) || conferenceText.includes(keyword);
      });
    }

    const totalCount = filteredList.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const safePage = Math.min(currentPage, totalPages || 1);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentPageData = filteredList.slice(startIndex, endIndex);

    this.setData({
      filteredMapPointsList: currentPageData,
      totalCount: totalCount,
      totalPages: totalPages,
      currentPage: safePage
    });
  },

  /**
   * 搜索事件处理（来自搜索栏组件）
   */
  onSearch(e) {
    this.setData({
      searchKeyword: e.detail.value,
      currentPage: 1,
      scrollTop: 1
    });
    this.performLocalSearch();
    setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
  },

  /**
   * 处理分页组件的页码变化事件
   */
  onPageChange(e) {
    this.setData({
      currentPage: e.detail.page,
      scrollTop: 1
    });
    this.performLocalSearch();
    setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({
      searchKeyword: '',
      currentPage: 1,
      dataLoaded: false
    }, () => {
      this.loadMapPointsList(true).then(() => {
        const pullRefresh = this.selectComponent('#pullRefresh');
        if (pullRefresh) { pullRefresh.finishRefresh(true); }
        wx.showToast({ title: '刷新成功', icon: 'success', duration: 1500 });
      }).catch(() => {
        const pullRefresh = this.selectComponent('#pullRefresh');
        if (pullRefresh) { pullRefresh.finishRefresh(false); }
      });
    });
  },
  
  // 页面卸载时清理
  onUnload() {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
  },

  /**
   * 点击地址，调用地图导航
   */
  handleNavigate(e) {
    const { item } = e.currentTarget.dataset;
    if (!item || !item.latitude || !item.longitude) {
      wx.showToast({
        title: '缺少位置信息，无法导航',
        icon: 'none'
      });
      return;
    }

    const latitude = parseFloat(item.latitude);
    const longitude = parseFloat(item.longitude);

    if (isNaN(latitude) || isNaN(longitude)) {
      wx.showToast({
        title: '位置信息格式错误',
        icon: 'none'
      });
      return;
    }

    wx.openLocation({
      latitude,
      longitude,
      name: item.pointName,
      address: item.address,
      scale: 18 // 缩放比例
    });
  }
});