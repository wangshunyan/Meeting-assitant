import { checkFunctionPageAuth } from '../../../static/utils/auth.js';
import { getUserList, generateMockUsers } from '../../../api/userApi.js';

/**
 * 用户管理页面
 */
Page({
  data: {
    userList: [], // 原始完整数据（缓存）
    filteredUserList: [], // 当前页显示的数据
    searchKeyword: '',
    loading: false,
    hasMore: true,
    page: 1,
    currentPage: 1,
    pageSize: 5, // 每页显示5条
    totalCount: 0,
    totalPages: 1,
    // 滚动位置控制（用于分页或搜索后回到顶部）
    scrollTop: 0,
    
    // 数据缓存状态
    dataLoaded: false, // 标记是否已加载过数据
    
    // 是否使用Mock数据
    useMockData: false
  },

  onLoad() {
    // 检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
    
    this.loadUserData(true); // 强制加载数据
  },

  onShow() {
    // 检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  // 返回上一页
  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        // 如果返回失败，跳转到管理后台首页
        wx.redirectTo({
          url: '/pages/admin/dashboard/index'
        });
      }
    });
  },

  /**
   * 加载用户数据
   */
  loadUserData(forceReload = false) {
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }

    this.setData({ loading: true });

    if (this.data.useMockData) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockUsers = generateMockUsers();
          this.setData({
            userList: mockUsers,
            dataLoaded: true,
            loading: false
          }, () => {
            this.performLocalSearch();
            resolve();
          });
        }, 500);
      });
    } else {
      return getUserList().then(response => {
        if (response.code === 0 && response.data && response.data.list) {
          // 检查数据是否包含 identity 或 school 的无效值
          const hasMissingFields = response.data.list.some(item => !item.identity || !item.school || item.school === '未知学校');
          if (hasMissingFields) {
            // console.warn('部分用户数据缺少 identity 或 school 字段，或 school 值为无效值');
            wx.showToast({
              title: '部分用户学校数据不完整',
              icon: 'none',
              duration: 2000
            });
          }
          this.setData({
            userList: response.data.list,
            dataLoaded: true,
            loading: false
          }, () => {
            this.performLocalSearch();
          });
        } else {
          // console.error('获取用户列表失败，使用Mock数据', response.message);
          const mockUsers = generateMockUsers();
          this.setData({
            userList: mockUsers,
            dataLoaded: true,
            loading: false
          }, () => {
            this.performLocalSearch();
          });
          wx.showToast({
            title: '数据加载失败，已切换到模拟数据',
            icon: 'none',
            duration: 2000
          });
        }
      }).catch(error => {
        // console.error('获取用户列表异常', error);
        const mockUsers = generateMockUsers();
        this.setData({
          userList: mockUsers,
          dataLoaded: true,
          loading: false
        }, () => {
          this.performLocalSearch();
        });
        wx.showToast({
          title: '网络异常，已切换到模拟数据',
          icon: 'none',
          duration: 2000
        });
        throw error;
      });
    }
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

  /**
   * 交通类型转换为中文显示
   */
  formatTransportType(transportType) {
    if (!transportType || transportType === '--') {
      return '--';
    }
    
    const transportMap = {
      'train': '火车/高铁',
      'plane': '飞机',
      'car': '自驾',
      'bus': '客车'
    };
    
    return transportMap[transportType.toLowerCase()] || transportType;
  },

  /**
   * 本地搜索和分页
   */
  performLocalSearch() {
    const { userList, searchKeyword, currentPage, pageSize } = this.data;
    let filteredUsers = [...userList];
    
    // 前端搜索逻辑
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      filteredUsers = userList.filter(user => {
        return (user.name && user.name.toLowerCase().includes(keyword)) ||
               (user.phone && user.phone.includes(keyword)) ||
               (user.idCard && user.idCard.includes(keyword)) ||
               (user.conference && user.conference.toLowerCase().includes(keyword)) ||
               (user.identity && user.identity.toLowerCase().includes(keyword)) ||
               (user.school && user.school.toLowerCase().includes(keyword));
      });
    }

    // 本地分页
    const totalCount = filteredUsers.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const safePage = Math.min(currentPage, totalPages || 1);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentPageData = filteredUsers.slice(startIndex, endIndex);
    
    // 对身份证号进行脱敏处理，并确保 identity 和 school 有默认值，同时转换交通类型
    const maskedData = currentPageData.map(user => ({
      ...user,
      maskedIdCard: this.maskIdCard(user.idCard),
      identity: user.identity || '--',
      school: user.school || '--',
      transportType: this.formatTransportType(user.transportType)
    }));
    
    this.setData({
      filteredUserList: maskedData,
      totalCount: totalCount,
      totalPages: totalPages,
      currentPage: safePage
    });
  },

  /**
   * 搜索事件处理
   */
  onSearch(e) {
    const keyword = e.detail.value.trim();
    this.setData({ 
      searchKeyword: keyword,
      currentPage: 1, // 搜索时重置到第一页
      // 触发滚动复位：先设置为一个大于0的新值再还原为0，确保真机也触发
      scrollTop: 1
    });
    
    // 搜索后滚动到顶部并刷新列表
    this.performLocalSearch();
    // 小延时后将 scrollTop 复原为 0，避免影响后续滚动监听
    setTimeout(() => {
      this.setData({ scrollTop: 0 });
    }, 0);
  },

  /**
   * 处理分页组件的页码变化事件
   */
  onPageChange(e) {
    const page = e.detail.page;
    // 切换分页前先将滚动置顶
    this.setData({
      currentPage: page,
      scrollTop: 1
    });
    
    this.performLocalSearch();
    setTimeout(() => {
      this.setData({ scrollTop: 0 });
    }, 0);
  },

  // 上拉加载更多
  onReachBottom() {
    if (!this.data.hasMore || this.data.loading) {
      return;
    }
    
    wx.showToast({
      title: '已加载全部数据',
      icon: 'none',
      duration: 1500
    });
    
    this.setData({ hasMore: false });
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
      hasMore: true,
      dataLoaded: false // 重置数据加载状态
    }, () => {
      this.loadUserData(true).then(() => {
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
    }
  }
});