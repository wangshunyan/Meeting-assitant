import { checkFunctionPageAuth, updateLoginTime } from '../../../static/utils/auth.js';
import { getConferenceTypeFeesList, generateMockConferenceTypeFees } from '../../../api/conferenceTypeFeesApi.js';

/**
 * 用户类型收费管理页面
 */
Page({
  data: {
    // 搜索关键词
    searchKeyword: '',
    
    // 收费列表
    conferenceTypeFeesList: [], // 原始完整数据（缓存）
    filteredConferenceTypeFeesList: [], // 当前页显示的数据
    
    // 分页相关
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 1,
    
    // 加载状态
    loading: false,
    
    // 数据缓存状态
    dataLoaded: false, // 标记是否已加载过数据
    
    // 是否使用Mock数据
    useMockData: false, // 设置为false使用真实后端接口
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
    this.loadConferenceTypeFeesData(true); // 强制加载数据
  },

  onShow() {
    // 页面显示时检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  /**
   * 加载收费数据（优化版本，支持缓存）
   */
  loadConferenceTypeFeesData(forceReload = false) {
    // 如果已经加载过数据且不是强制重新加载，则直接使用缓存数据进行搜索分页
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }

    this.setData({ loading: true });

    if (this.data.useMockData) {
      // 使用模拟数据
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockData = generateMockConferenceTypeFees();
          this.setData({
            conferenceTypeFeesList: mockData, // 缓存完整数据
            dataLoaded: true, // 标记数据已加载
            loading: false
          }, () => {
            this.performLocalSearch(); // 基于缓存数据进行本地搜索分页
            resolve();
          });
        }, 500);
      });
    } else {
      // 使用真实后端接口
      return getConferenceTypeFeesList().then(response => {
        if (response.code === 0 && response.data && response.data.list) {
          // 使用真实API数据
          this.setData({
            conferenceTypeFeesList: response.data.list, // 缓存完整数据
            dataLoaded: true, // 标记数据已加载
            loading: false
          }, () => {
            this.performLocalSearch(); // 基于缓存数据进行本地搜索分页
          });
        } else {
          // API失败时使用模拟数据作为备用
          console.log('API调用失败，使用模拟数据');
          const mockData = generateMockConferenceTypeFees();
          this.setData({
            conferenceTypeFeesList: mockData,
            dataLoaded: true,
            loading: false
          }, () => {
            this.performLocalSearch();
          });
        }
      }).catch(error => {
        console.error('API调用失败:', error);
        
        // 网络错误时使用模拟数据作为备用
        const mockData = generateMockConferenceTypeFees();
        this.setData({
          conferenceTypeFeesList: mockData,
          dataLoaded: true,
          loading: false
        }, () => {
          this.performLocalSearch();
        });
        
        // 静默处理，不显示提示
        throw error;
      });
    }
  },

  /**
   * 本地搜索和分页（基于缓存数据）
   */
  performLocalSearch() {
    const { conferenceTypeFeesList, searchKeyword, currentPage, pageSize } = this.data;
    let filteredData = [...conferenceTypeFeesList];
    
    // 前端搜索逻辑
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      // 根据会议名称和用户类型搜索
      filteredData = conferenceTypeFeesList.filter(item => {
        return (item.conferenceName && item.conferenceName.toLowerCase().includes(keyword)) ||
               (item.typeName && item.typeName.toLowerCase().includes(keyword));
      });
    }

    // 本地分页
    const totalCount = filteredData.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const safePage = Math.min(currentPage, totalPages || 1);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentPageData = filteredData.slice(startIndex, endIndex);
    
    this.setData({
      filteredConferenceTypeFeesList: currentPageData,
      totalCount: totalCount,
      totalPages: totalPages,
      currentPage: safePage
    });
  },

  /**
   * 搜索事件处理（来自搜索栏组件）
   */
  onSearch(e) {
    const keyword = e.detail.value.trim();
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
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({
      searchKeyword: '',
      currentPage: 1,
      dataLoaded: false // 重置数据加载状态
    }, () => {
      this.loadConferenceTypeFeesData(true).then(() => {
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
  
  // 页面卸载时清理
  onUnload() {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
  }
}); 