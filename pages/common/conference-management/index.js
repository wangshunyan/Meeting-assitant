import { checkFunctionPageAuth, updateLoginTime } from '../../../static/utils/auth.js';
import { getConferenceList, generateMockConferences } from '../../../api/conferenceApi.js';

/**
 * 会议管理页面
 */
Page({
  data: {
    // 搜索关键词
    searchKeyword: '',
    
    // 会议列表
    conferenceList: [], // 原始完整数据（缓存）
    filteredConferenceList: [], // 当前页显示的数据
    
    // 分页相关
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 1,
    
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
    this.loadConferenceList(true); // 强制加载数据
  },

  onShow() {
    // 页面显示时检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  /**
   * 加载会议列表
   */
  loadConferenceList(forceReload = false) {
    // 如果已经加载过数据且不是强制重新加载，则直接使用缓存数据进行筛选分页
    if (this.data.dataLoaded && !forceReload) {
      this.performSearch();
      return Promise.resolve();
    }

    this.setData({ loading: true });

    if (this.data.useMockData) {
      // 使用模拟数据
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockData = generateMockConferences();
          this.setData({
            conferenceList: mockData, // 缓存完整数据
            dataLoaded: true, // 标记数据已加载
            loading: false
          }, () => {
            this.performSearch(); // 基于缓存数据进行本地筛选分页
            resolve();
          });
        }, 500);
      });
    } else {
      // 使用真实后端接口
      return getConferenceList().then(res => {
        if (res.code === 0) {
          this.setData({
            conferenceList: res.data.list || [], // 缓存完整数据
            dataLoaded: true, // 标记数据已加载
            loading: false
          }, () => {
            this.performSearch(); // 基于缓存数据进行本地筛选分页
          });
        } else {
          console.error('获取会议列表失败', res.message);
          this.loadMockData();
          throw new Error(res.message);
        }
      }).catch(err => {
        console.error('加载会议列表异常', err);
        this.loadMockData();
        
        // 静默处理，不显示提示
        throw err;
      });
    }
  },

  /**
   * 加载Mock数据
   */
  loadMockData() {
    const mockData = generateMockConferences();
    this.setData({
      conferenceList: mockData,
      dataLoaded: true,
      loading: false
    }, () => {
      this.performSearch();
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
    
    // 防抖处理
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    
    this.searchTimer = setTimeout(() => {
      this.performSearch();
      setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
    }, 300);
  },

  /**
   * 执行搜索
   */
  performSearch() {
    const { conferenceList, searchKeyword, currentPage, pageSize } = this.data;
    let filteredList = [...conferenceList];

    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase().trim();
      filteredList = conferenceList.filter(conference => {
        return (conference.name && conference.name.toLowerCase().includes(keyword)) ||
               (conference.location && conference.location.toLowerCase().includes(keyword)) ||
               (conference.organizerContact && conference.organizerContact.toLowerCase().includes(keyword));
      });
    }

    // 计算分页信息
    const totalCount = filteredList.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const safePage = Math.min(currentPage, totalPages || 1);

    // 获取当前页数据
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentPageData = filteredList.slice(startIndex, endIndex);

    this.setData({
      filteredConferenceList: currentPageData,
      totalCount: totalCount,
      totalPages: totalPages,
      currentPage: safePage
    });
  },

  /**
   * 处理分页组件的页码变化事件
   */
  onPageChange(e) {
    const page = e.detail.page;
    this.setData({
      currentPage: page,
      scrollTop: 1
    }, () => {
      this.performSearch();
      setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
    });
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
      this.loadConferenceList(true).then(() => {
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