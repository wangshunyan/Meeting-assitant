import { checkFunctionPageAuth, updateLoginTime } from '../../../static/utils/auth.js';
import { getVehicleList } from '../../../api/vehicleApi.js';

/**
 * 车辆管理页面
 */
Page({
  data: {
    // 搜索关键词
    searchKeyword: '',
    
    // 车辆列表
    vehicleList: [], // 原始完整数据（缓存）
    filteredVehicleList: [], // 当前页显示的数据
    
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
    this.loadVehicleList(true); // 强制加载数据
  },

  onShow() {
    // 检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  /**
   * 加载车辆列表（支持缓存）
   */
  loadVehicleList(forceReload = false) {
    // 如果已经加载过数据且不是强制重新加载，则直接使用缓存数据进行搜索分页
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }

    // 调用真实API（移除loading状态设置）
    return getVehicleList().then(res => {
      if (res.code === 0) {
        this.setData({
          vehicleList: res.data.list || [], // 缓存完整数据
          dataLoaded: true // 标记数据已加载
        }, () => {
          this.performLocalSearch(); // 基于缓存数据进行本地搜索分页
        });
      } else {
        console.error('获取车辆列表失败', res.message);
        // 静默处理，不显示提示
        throw new Error(res.message);
      }
    }).catch(err => {
      console.error('获取车辆列表异常', err);
      // 静默处理，不显示提示
      throw err;
    });
  },

  /**
   * 本地搜索和分页（基于缓存数据）
   */
  performLocalSearch() {
    const { vehicleList, searchKeyword, currentPage, pageSize } = this.data;
    let filteredList = [...vehicleList];

    // 前端搜索逻辑
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase().trim();
      filteredList = vehicleList.filter(vehicle => {
        return (vehicle.licensePlate && vehicle.licensePlate.toLowerCase().includes(keyword)) ||
               (vehicle.driverName && vehicle.driverName.toLowerCase().includes(keyword)) ||
               (vehicle.driverPhone && vehicle.driverPhone.includes(keyword));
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
      filteredVehicleList: currentPageData,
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
      this.loadVehicleList(true).then(() => {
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
  }
}); 