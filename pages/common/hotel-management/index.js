import { checkFunctionPageAuth, updateLoginTime } from '../../../static/utils/auth.js';
import { getHotelList, generateMockHotels } from '../../../api/hotelApi.js';

/**
 * 酒店管理页面
 */
Page({
  data: {
    // 搜索关键词
    searchKeyword: '',
    
    // 酒店列表
    hotelList: [], // 原始完整数据（缓存）
    filteredHotelList: [], // 当前页显示的数据
    
    // 分页相关
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 1,
    
    // 加载状态
    loading: false,
    hasMore: true,
    
    // 数据缓存状态
    dataLoaded: false, // 标记是否已加载过数据
    
    // 是否使用Mock数据
    useMockData: false, // 开发阶段设为true，生产环境设为false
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
    this.loadHotelList(true); // 强制加载数据
  },

  onShow() {
    // 检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  /**
   * 加载酒店列表（优化版本，支持缓存）
   */
  loadHotelList(forceReload = false) {
    // 如果已经加载过数据且不是强制重新加载，则直接使用缓存数据进行搜索分页
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }

    this.setData({ loading: true });

    if (this.data.useMockData) {
      // 使用Mock数据
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockData = generateMockHotels();
          this.setData({
            hotelList: mockData, // 缓存完整数据
            dataLoaded: true, // 标记数据已加载
            loading: false
          }, () => {
            this.performLocalSearch(); // 基于缓存数据进行本地搜索分页
            resolve();
          });
        }, 500);
      });
    } else {
      // 调用真实API
      return getHotelList().then(res => {
        if (res.code === 0) {
          this.setData({
            hotelList: res.data.list || [], // 缓存完整数据
            dataLoaded: true, // 标记数据已加载
            loading: false
          }, () => {
            this.performLocalSearch(); // 基于缓存数据进行本地搜索分页
          });
        } else {
          // API调用失败，使用Mock数据
          console.error('获取酒店列表失败，使用Mock数据', res.message);
          const mockData = generateMockHotels();
          this.setData({
            hotelList: mockData,
            dataLoaded: true,
            loading: false
          }, () => {
            this.performLocalSearch();
          });
        }
      }).catch(err => {
        console.error('获取酒店列表异常', err);
        // 网络异常，使用Mock数据
        const mockData = generateMockHotels();
        this.setData({
          hotelList: mockData,
          dataLoaded: true,
          loading: false
        }, () => {
          this.performLocalSearch();
        });
        
        // 静默处理，不显示提示
        throw err;
      });
    }
  },

  /**
   * 本地搜索和分页（基于缓存数据）
   */
  performLocalSearch() {
    const { hotelList, searchKeyword, currentPage, pageSize } = this.data;
    let filteredList = [...hotelList];

    // 前端搜索逻辑
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase().trim();
      filteredList = hotelList.filter(hotel => {
        return (hotel.name && hotel.name.toLowerCase().includes(keyword)) ||
               (hotel.address && hotel.address.toLowerCase().includes(keyword)) ||
               (hotel.phone && hotel.phone.includes(keyword));
      });
    }

    // 本地分页
    const totalCount = filteredList.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const safePage = Math.min(currentPage, totalPages || 1);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentPageData = filteredList.slice(startIndex, endIndex);

    this.setData({
      filteredHotelList: currentPageData,
      totalCount: totalCount,
      totalPages: totalPages,
      currentPage: safePage
    });
  },

  /**
   * 搜索事件处理（来自搜索栏组件）
   */
  onSearch(e) {
    const keyword = e.detail.value;
    this.setData({
      searchKeyword: keyword,
      currentPage: 1, // 搜索时重置到第一页
      scrollTop: 1
    });
    
    // 使用本地搜索，不调用接口
    this.performLocalSearch();
    setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
  },

  /**
   * 处理分页组件的页码变化事件
   */
  onPageChange(e) {
    const page = e.detail.page;
    this.setData({
      currentPage: page,
      scrollTop: 1
    });
    
    // 只进行本地分页，不调用接口
    this.performLocalSearch();
    setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
  },

  /**
   * 拨打电话
   */
  makePhoneCall(e) {
    const phone = e.currentTarget.dataset.phone;
    wx.makePhoneCall({
      phoneNumber: phone
    });
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({
      searchKeyword: '',
      currentPage: 1,
      dataLoaded: false // 重置数据加载状态
    }, () => {
      this.loadHotelList(true).then(() => {
        // 刷新成功
        const pullRefresh = this.selectComponent('#pullRefresh');
        if (pullRefresh) {
          pullRefresh.finishRefresh(true);
        }
        // 显示刷新成功提示
        wx.showToast({
          title: '刷新成功',
          icon: 'success',
          duration: 1500
        });
      }).catch(() => {
        // 刷新失败
        const pullRefresh = this.selectComponent('#pullRefresh');
        if (pullRefresh) {
          pullRefresh.finishRefresh(false);
        }
      });
    });
  },
  
  /**
   * 页面卸载时清理
   */
  onUnload() {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
  }
}); 