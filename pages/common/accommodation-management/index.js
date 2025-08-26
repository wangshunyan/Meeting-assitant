import { checkFunctionPageAuth } from '../../../static/utils/auth.js';
import {
  getAccommodationList,
  getHotelOptions,
  generateMockHotels,
  generateMockAccommodations
} from '../../../api/accommodationApi.js';

Page({
  data: {
    accommodationList: [], // 原始完整数据（缓存）
    filteredAccommodationList: [], // 当前页显示的数据
    loading: false,
    pageSize: 5,
    totalCount: 0,
    currentPage: 1,
    totalPages: 0,
    
    // 筛选条件
    selectedHotelIndex: -1,
    participantFilter: '',
    roomFilter: '',
    
    // 下拉选项
    hotelOptions: [],
    
    // Picker状态
    hotelPickerOpen: false,
    
    // 数据缓存状态
    dataLoaded: false, // 标记是否已加载过数据
    hotelOptionsLoaded: false, // 标记酒店选项是否已加载过
    
    // 是否使用Mock数据
    useMockData: false, // 设置为false使用真实后端接口
    // 滚动控制
    scrollTop: 0
  },

  onLoad() {
    // 检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
    
    this.loadOptionsData();
    this.loadAccommodationData(true); // 强制加载数据
  },

  onShow() {
    // 检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  // 加载选项数据
  loadOptionsData(forceReload = false) {
    // 如果已经加载过且不是强制重新加载，则直接返回
    if (this.data.hotelOptionsLoaded && !forceReload) {
      return Promise.resolve();
    }

    if (this.data.useMockData) {
      // 使用API文件中的模拟数据
      const mockHotels = generateMockHotels();
      
      this.setData({
        hotelOptions: mockHotels,
        hotelOptionsLoaded: true
      });
      return Promise.resolve();
    } else {
      // 真实环境下从API获取
      return getHotelOptions().then(res => {
        if (res.code === 0) {
          this.setData({
            hotelOptions: res.data || [],
            hotelOptionsLoaded: true
          });
        } else {
          console.error('获取酒店选项失败', res.message);
          // 失败时使用Mock数据
          const mockHotels = generateMockHotels();
          this.setData({
            hotelOptions: mockHotels,
            hotelOptionsLoaded: true
          });
        }
      }).catch(err => {
        console.error('加载酒店选项数据失败', err);
        // 失败时使用Mock数据
        const mockHotels = generateMockHotels();
        this.setData({
          hotelOptions: mockHotels,
          hotelOptionsLoaded: true
        });
      });
    }
  },

  // 加载住宿数据
  loadAccommodationData(forceReload = false) {
    // 如果已经加载过数据且不是强制重新加载，则直接使用缓存数据进行筛选分页
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }
    
    if (this.data.useMockData) {
      // 模拟数据
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockData = generateMockAccommodations();
          this.setData({
            accommodationList: mockData, // 缓存完整数据
            dataLoaded: true // 标记数据已加载
          }, () => {
            this.performLocalSearch(); // 基于缓存数据进行本地筛选分页
            resolve();
          });
        }, 800);
      });
    } else {
      // 直接调用 loadAllDataFromAPI 获取完整数据，避免重复请求
      return this.loadAllDataFromAPI().then(allData => {
        this.setData({
          accommodationList: allData, // 缓存完整数据
          dataLoaded: true // 标记数据已加载
        }, () => {
          this.performLocalSearch(); // 基于缓存数据进行本地筛选分页
        });
      }).catch(err => {
        console.error('加载住宿列表异常', err);
        this.loadMockData();
        // 静默处理，不显示提示
        throw err;
      });
    }
  },

  // 获取所有数据（通过API调用，确保获取完整数据）
  loadAllDataFromAPI() {
    return new Promise((resolve) => {
      // 获取所有数据
      getAccommodationList({ hideLoading: true }).then(res => {
        if (res.code === 0 && res.data && res.data.list) {
          resolve(res.data.list);
        } else {
          resolve([]);
        }
      }).catch(error => {
        console.error('获取完整数据失败:', error);
        resolve([]);
      });
    });
  },

  // 加载Mock数据
  loadMockData() {
    const mockData = generateMockAccommodations();
    this.setData({
      accommodationList: mockData,
      dataLoaded: true
    }, () => {
      this.performLocalSearch();
    });
  },

  /**
   * 身份证号脱敏处理
   */
  maskIdCard(idCard) {
    if (!idCard || idCard === '--') {
      return '--';
    }
    
    if (idCard.length < 8) {
      return idCard;
    }
    
    const start = idCard.substring(0, 6);
    const end = idCard.substring(idCard.length - 4);
    const middle = '*'.repeat(Math.max(0, idCard.length - 10));
    
    return start + middle + end;
  },

  // 本地搜索和分页（基于缓存数据）
  performLocalSearch() {
    const { accommodationList, selectedHotelIndex, participantFilter, roomFilter, hotelOptions, currentPage, pageSize } = this.data;
    
    let filtered = [...accommodationList];
    
    // 按酒店筛选
    if (selectedHotelIndex >= 0) {
      const selectedHotelName = hotelOptions[selectedHotelIndex].name;
      filtered = filtered.filter(item => item.hotelName === selectedHotelName);
    }
    
    // 按参会者筛选（模糊匹配姓名）
    if (participantFilter) {
      filtered = filtered.filter(item => {
        return item.participantName && item.participantName.includes(participantFilter);
      });
    }
    
    // 按房间号筛选
    if (roomFilter) {
      filtered = filtered.filter(item => item.roomNumber && item.roomNumber.toString().includes(roomFilter));
    }
    
    // 本地分页
    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const safePage = Math.min(currentPage, totalPages || 1);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentPageData = filtered.slice(startIndex, endIndex);
    
    // 对身份证号进行脱敏处理
    const maskedData = currentPageData.map(item => ({
      ...item,
      maskedIdCard: this.maskIdCard(item.idCardNumber)
    }));
    
    this.setData({
      filteredAccommodationList: maskedData,
      totalCount: totalCount,
      totalPages: totalPages,
      currentPage: safePage
    });
  },

  // 酒店筛选变化
  onHotelChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      selectedHotelIndex: index,
      currentPage: 1,
      hotelPickerOpen: false, // 选择完成后关闭picker状态
      scrollTop: 1
    });
    this.performLocalSearch(); // 使用本地搜索，不调用接口
    setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
  },

  // 酒店picker打开时
  onHotelPickerOpen() {
    this.setData({
      hotelPickerOpen: true
    });
  },

  // 酒店picker取消时
  onHotelPickerCancel() {
    this.setData({
      hotelPickerOpen: false
    });
  },

  // 参会者筛选输入
  onParticipantFilterInput(e) {
    const value = e.detail.value;
    this.setData({
      participantFilter: value
    });
    
    // 防抖处理
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    
    this.searchTimer = setTimeout(() => {
      this.setData({ currentPage: 1, scrollTop: 1 });
      this.performLocalSearch(); // 使用本地搜索，不调用接口
      setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
    }, 300);
  },

  // 房间号筛选输入
  onRoomFilterInput(e) {
    const value = e.detail.value;
    this.setData({
      roomFilter: value
    });
    
    // 防抖处理
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    
    this.searchTimer = setTimeout(() => {
      this.setData({ currentPage: 1, scrollTop: 1 });
      this.performLocalSearch(); // 使用本地搜索，不调用接口
      setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
    }, 300);
  },

  // 清空筛选条件
  clearFilters() {
    // 1. 取消防抖定时器
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
      this.searchTimer = null;
    }

    // 2. 重置筛选条件，并在 setData 完成后调用 performLocalSearch
    this.setData({
      selectedHotelIndex: -1,
      participantFilter: '',
      roomFilter: '',
      currentPage: 1,
      hotelPickerOpen: false, // 重置picker状态
      scrollTop: 1
    }, () => {
      // 强制使用最新的空筛选条件重新计算列表
      this.performLocalSearch();
      setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
    });
  },

  // 处理分页组件的页码变化事件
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

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      selectedHotelIndex: -1,
      participantFilter: '',
      roomFilter: '',
      currentPage: 1,
      dataLoaded: false, // 重置数据加载状态
      hotelOptionsLoaded: false, // 重置酒店选项加载状态
      hotelPickerOpen: false // 重置picker状态
    }, () => {
      // 同时刷新酒店选项和住宿数据
      Promise.all([
        this.loadOptionsData(true),
        this.loadAccommodationData(true)
      ]).then(() => {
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