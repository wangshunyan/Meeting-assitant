import { getAdminList } from '../../../api/adminApi.js';
import { checkFunctionPageAuth, updateLoginTime } from '../../../static/utils/auth.js';

/**
 * 管理员管理页面
 */
Page({
  data: {
    // 搜索关键词
    searchKeyword: '',
    
    // 管理员列表
    adminList: [], // 原始完整数据（缓存）
    filteredAdminList: [], // 当前页显示的数据
    
    // 分页相关
    currentPage: 1,
    pageSize: 5, // 每页显示5条数据
    totalCount: 0,
    totalPages: 1,
    
    // 数据缓存状态
    dataLoaded: false, // 标记是否已加载过数据
    
    // 下拉刷新相关
    refreshing: false,
    // 滚动控制
    scrollTop: 0
  },

  onLoad() {
    // 检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
    
    // 更新登录时间
    updateLoginTime();
    
    this.loadAdminList(true); // 强制加载数据
  },

  onShow() {
    // 检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  /**
   * 加载管理员列表
   */
  loadAdminList(forceReload = false) {
    // 如果已经加载过数据且不是强制重新加载，则直接使用缓存数据进行搜索分页
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }
    
    return getAdminList().then(res => {
      if (res.code === 0) {
        this.setData({
          adminList: res.data.list || [], // 缓存完整数据
          dataLoaded: true, // 标记数据已加载
          refreshing: false
        }, () => {
          this.performLocalSearch(); // 基于缓存数据进行本地搜索分页
        });
      } else {
        this.setData({
          adminList: [],
          dataLoaded: true,
          refreshing: false
        });
        wx.showToast({
          title: res.message || '获取列表失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      console.error('获取管理员列表失败', err);
      this.setData({
        adminList: [],
        dataLoaded: true,
        refreshing: false
      });
      wx.showToast({
        title: '获取列表失败',
        icon: 'none'
      });
    });
  },

  /**
   * 本地搜索和分页（基于缓存数据）
   */
  performLocalSearch() {
    const { adminList, searchKeyword, currentPage, pageSize } = this.data;
    let filteredList = [...adminList];

    // 前端搜索逻辑
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase().trim();
      filteredList = adminList.filter(admin => {
        return (admin.username && admin.username.toLowerCase().includes(keyword));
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
      filteredAdminList: currentPageData,
      totalCount: totalCount,
      totalPages: totalPages,
      currentPage: safePage
    });
  },

  /**
   * 搜索事件处理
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
   * 分页改变事件处理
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
   * 下拉刷新事件处理
   */
  onRefresh() {
    this.setData({
      refreshing: true,
      currentPage: 1,
      searchKeyword: '',
      dataLoaded: false // 重置数据加载状态
    });
    
    this.loadAdminList(true).then(() => {
      // 刷新成功，结束刷新状态
      const pullRefresh = this.selectComponent('#pullRefresh');
      if (pullRefresh) {
        pullRefresh.finishRefresh(true);
      }
      wx.showToast({
        title: '刷新成功',
        icon: 'success',
        duration: 1500
      });
    }).catch(() => {
      // 刷新失败，结束刷新状态
      const pullRefresh = this.selectComponent('#pullRefresh');
      if (pullRefresh) {
        pullRefresh.finishRefresh(false);
      }
    });
  }
}) 