import { checkFunctionPageAuth, updateLoginTime } from '../../../static/utils/auth.js';
import { getVehicleAssignmentList } from '../../../api/vehicleAssignmentApi.js';

/**
 * 车辆分配管理页面
 */
Page({
  data: {
    vehicleAssignmentList: [], // 原始完整数据（缓存）
    filteredVehicleAssignmentList: [], // 当前页显示的数据
    pageSize: 5,
    totalCount: 0,
    currentPage: 1,
    totalPages: 0,
    searchKeyword: '',
    loading: false,
    dataLoaded: false, // 标记是否已加载过数据
    // 滚动控制
    scrollTop: 0
  },
  
  // 搜索定时器
  searchTimer: null,

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    if (!checkFunctionPageAuth()) {
      return;
    }
    
    updateLoginTime();
    this.loadVehicleAssignmentData(true);
  },

  onShow() {
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  /**
   * 加载车辆分配数据
   */
  loadVehicleAssignmentData(forceReload = false) {
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }

    this.setData({ loading: true });

    return getVehicleAssignmentList().then(res => {
      if (res.code === 200 && res.data && res.data.list) {
        this.setData({
          vehicleAssignmentList: res.data.list,
          dataLoaded: true,
          loading: false
        }, () => {
          this.performLocalSearch();
        });
      } else {
        console.error('获取车辆分配列表失败:', res.message);
        this.setData({
          vehicleAssignmentList: [],
          filteredVehicleAssignmentList: [],
          dataLoaded: true,
          loading: false,
          totalCount: 0,
          totalPages: 0
        });
      }
    }).catch(err => {
      console.error('获取车辆分配列表异常:', err);
      this.setData({
        vehicleAssignmentList: [],
        filteredVehicleAssignmentList: [],
        dataLoaded: true,
        loading: false,
        totalCount: 0,
        totalPages: 0
      });
    });
  },

  /**
   * 本地搜索和分页
   */
  performLocalSearch() {
    const { vehicleAssignmentList, searchKeyword, currentPage, pageSize } = this.data;
    
    let filtered = [...vehicleAssignmentList];
    
    if (searchKeyword && searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase().trim();
      filtered = filtered.filter(item => 
        (item.participantName && item.participantName.toLowerCase().includes(keyword)) ||
        (item.phone && item.phone.toLowerCase().includes(keyword)) ||
        (item.conferenceName && item.conferenceName.toLowerCase().includes(keyword)) ||
        (item.transportType && item.transportType.toLowerCase().includes(keyword)) ||
        (item.destination && item.destination.toLowerCase().includes(keyword))
      );
    }
    
    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const safePage = Math.min(currentPage, totalPages || 1);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentPageData = filtered.slice(startIndex, endIndex);
    
    this.setData({
      filteredVehicleAssignmentList: currentPageData,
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
      currentPage: 1,
      scrollTop: 1
    });
    
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    
    this.searchTimer = setTimeout(() => {
      this.performLocalSearch();
      setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
    }, 300);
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
      dataLoaded: false
    }, () => {
      this.loadVehicleAssignmentData(true).then(() => {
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
        const pullRefresh = this.selectComponent('#pullRefresh');
        if (pullRefresh) {
          pullRefresh.finishRefresh(false);
        }
      });
    });
  },

  /**
   * 页面卸载时清理定时器
   */
  onUnload() {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
      this.searchTimer = null;
    }
  }
});