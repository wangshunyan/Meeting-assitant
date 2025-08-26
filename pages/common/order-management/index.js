import { checkFunctionPageAuth, updateLoginTime } from '../../../static/utils/auth.js';
import { getOrdersList } from '../../../api/ordersApi.js';

/**
 * 订单管理页面
 */
Page({
  data: {
    // 搜索关键词
    searchKeyword: '',
    
    // 订单列表
    ordersList: [], // 原始完整数据（缓存）
    filteredOrdersList: [], // 当前页显示的数据
    
    // 分页相关
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 1,
    
    // 加载状态
    loading: false,
    
    // 数据缓存状态
    dataLoaded: false, // 标记是否已加载过数据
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
    
    // 初始化数据，强制加载最新数据
    this.loadOrdersData(true);
  },

  onShow() {
    // 页面显示时检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  /**
   * 加载订单数据（优化版本，支持缓存）
   */
  loadOrdersData(forceReload = false) {
    // 如果已经加载过数据且不是强制重新加载，则直接使用缓存数据进行搜索分页
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }

    this.setData({ loading: true });

    // 使用真实后端接口
    return getOrdersList().then(response => {
      if (response.code === 0 && response.data && response.data.list) {
        // 对订单数据进行处理，确保 orderId 为字符串类型
        const processedList = response.data.list.map((order) => {
          return {
            ...order,
            orderId: String(order.orderId || '')
          };
        });
        
        // 使用真实API数据
        this.setData({
          ordersList: processedList, // 缓存完整数据
          dataLoaded: true, // 标记数据已加载
          loading: false
        }, () => {
          this.performLocalSearch(); // 基于缓存数据进行本地搜索分页
        });
      } else {
        // API失败处理
        this.setData({
          ordersList: [],
          dataLoaded: true,
          loading: false
        }, () => {
          this.performLocalSearch();
        });
        wx.showToast({
          title: '数据加载失败',
          icon: 'none',
          duration: 1500
        });
      }
    }).catch(error => {
      this.setData({
        ordersList: [],
        dataLoaded: true,
        loading: false
      }, () => {
        this.performLocalSearch();
      });
      wx.showToast({
        title: '网络错误',
        icon: 'none',
        duration: 1500
      });
      throw error;
    });
  },

  /**
   * 本地搜索和分页（基于缓存数据）
   */
  performLocalSearch() {
    const { ordersList, searchKeyword, currentPage, pageSize } = this.data;
    let filteredData = [...ordersList];
    
    // 前端搜索逻辑
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      
      // 根据订单号、支付状态、支付时间、用户姓名或税号搜索
      filteredData = ordersList.filter(item => {
        const orderIdStr = String(item.orderId || '');
        const matchOrderId = orderIdStr.toLowerCase().includes(keyword);
        const matchPaymentStatus = item.paymentStatus && item.paymentStatus.toLowerCase().includes(keyword);
        const matchPaymentTime = item.paymentTime && item.paymentTime.toLowerCase().includes(keyword);
        const matchFullName = item.fullName && item.fullName.toLowerCase().includes(keyword);
        const matchTaxId = item.taxIdNumber && item.taxIdNumber.toLowerCase().includes(keyword);
        
        return matchOrderId || matchPaymentStatus || matchPaymentTime || matchFullName || matchTaxId;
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
      filteredOrdersList: currentPageData,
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
      this.loadOrdersData(true).then(() => {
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
        wx.showToast({
          title: '刷新失败',
          icon: 'none',
          duration: 1500
        });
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