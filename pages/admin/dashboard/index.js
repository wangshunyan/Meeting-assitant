import { getAdminInfo, getMenuByAdminType } from '../../../api/adminApi.js';
import { checkAuth, updateLoginTime, logout } from '../../../static/utils/auth.js';
import { getUserInfo } from '../../../static/utils/user.js';

/**
 * 管理后台页面
 */
Page({
  data: {
    adminInfo: {},
    menuList: [],
    loading: false,
    adminType: 0,
    isDataLoaded: false  // 标记数据是否已加载
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    // 检查权限 - 支持所有管理员
    if (!checkAuth()) {
      return;
    }
    
    // 更新登录时间
    updateLoginTime();
    
    // 设置管理员类型
    this.setAdminType();
    
    // 加载基础数据
    this.loadBasicData();
    
    // 加载菜单数据
    this.loadMenuData();
  },

  onShow() {
    // 检查权限
    if (!checkAuth()) {
      return;
    }
  },

  /**
   * 设置管理员类型
   */
  setAdminType() {
    const userInfo = getUserInfo();
    if (!userInfo) return;

    // 直接使用后端返回的 isSuperAdmin 字段作为 adminType
    // isSuperAdmin: 0-超级管理员，1-车辆管理员，2-收费管理员，3-图片管理员
    const adminType = userInfo.isSuperAdmin || 0;

    this.setData({
      adminType
    });
  },

  // 加载基础数据
  loadBasicData() {
    // 获取管理员信息
    const app = getApp();
    const adminInfo = app.globalData.adminInfo || wx.getStorageSync('admin_info');
    
    if (!adminInfo) {
      wx.reLaunch({
        url: '/pages/common/admin-login/login'
      });
      return;
    }
    
    this.setData({
      adminInfo
    });
  },

  // 加载菜单数据
  loadMenuData(forceReload = false) {
    // 如果正在加载，直接返回，防止重复请求
    if (this.data.loading) {
      return Promise.resolve();
    }
    
    // 如果已加载过且不是强制重新加载，直接返回
    if (this.data.isDataLoaded && !forceReload) {
      return Promise.resolve();
    }
    
    this.setData({ loading: true });
    
    // 如果不是强制重新加载，先尝试从缓存获取
    if (!forceReload) {
      const cachedMenu = wx.getStorageSync('admin_menu');
      if (cachedMenu && cachedMenu.length > 0) {
        this.setData({
          menuList: cachedMenu,
          loading: false,
          isDataLoaded: true
        });
        return Promise.resolve();
      }
    }
    
    // 从服务器获取菜单数据
    const adminType = this.data.adminType;
    
    return getMenuByAdminType(adminType)
      .then(menuData => {
        // 处理菜单数据
        let rawMenuList = [];
        
        if (menuData?.msg && Array.isArray(menuData.msg)) {
          rawMenuList = menuData.msg;
        } else if (menuData?.data && Array.isArray(menuData.data)) {
          rawMenuList = menuData.data;
        } else if (Array.isArray(menuData)) {
          rawMenuList = menuData;
        }
        
        if (rawMenuList.length > 0) {
          const menuList = rawMenuList
            .map(item => {
              const menuItem = {
                icon: item.menuId?.icon || '',
                path: item.menuId?.path || '',
                title: item.menuId?.title || '',
                id: item.menuId?.menuId || item.menuId?.id || ''
              };
              return {
                ...menuItem,
                iconPath: this.getDefaultIcon(menuItem)
              };
            })
            .filter(item => {
              // 过滤掉系统首页相关的菜单项
              return item.title && 
                     item.title !== '系统首页' && 
                     item.path !== '/home' && 
                     item.path !== '/index' &&
                     !item.title.includes('首页');
            });
          
          // 保存到缓存
          wx.setStorageSync('admin_menu', menuList);
          getApp().globalData.menuItems = menuList;
          
          this.setData({
            menuList,
            loading: false,
            isDataLoaded: true
          });
        } else {
          this.setData({
            menuList: [],
            loading: false,
            isDataLoaded: true
          });
        }
      })
      .catch((err) => {
        this.setData({ 
          menuList: [],
          loading: false,
          isDataLoaded: true
        });
        throw err; // 重新抛出错误，以便调用方处理
      });
  },

  // 根据后端菜单数据获取图标
  getDefaultIcon(menuItem) {
    // 根据后端路径映射图标
    const pathIconMap = {
      'admin': '/static/images/icon-admin.png',
      'user': '/static/images/icon-user.png',
      'hotel': '/static/images/icon-hotel.png',
      'loding': '/static/images/icon-room-number.png',
      'vehicle': '/static/images/icon-vehicle-allocation.png',
      'vehicleAssignment': '/static/images/icon-plate-number.png',
      'conferences': '/static/images/icon-meeting.png',
      'participantType': '/static/images/icon-user-type.png',
      'conferenceTypeFees': '/static/images/icon-payment.png',
      'order': '/static/images/icon-order-number.png',
      'notification': '/static/images/icon-notice.png',
      'images': '/static/images/icon-picture.png',
      'map': '/static/images/icon-location.png',
      'live': '/static/images/icon-settings.png',
      'liveSessions': '/static/images/icon-settings.png',
      'liveManagement': '/static/images/icon-settings.png',
    };
    
    // 支持带斜杠和不带斜杠的路径
    const path = menuItem.path || '';
    const cleanPath = path.replace('/', '');
    
    return pathIconMap[cleanPath] || pathIconMap[path] || '/static/images/icon-settings.png';
  },

  // 根据后端菜单数据进行导航
  navigateByPath(e) {
    const path = e.currentTarget.dataset.path;
    
    if (!path) {
      return;
    }
    
    // 处理前端路径映射
    const pathMap = {
      'admin': '/pages/common/admin-management/index',
      'user': '/pages/common/user-management/index',
      'hotel': '/pages/common/hotel-management/index',
      'loding': '/pages/common/accommodation-management/index',
      'vehicle': '/pages/common/vehicle-management/index',
      'vehicleAssignment': '/pages/common/vehicle-assignment/index',
      'conferences': '/pages/common/conference-management/index',
      'map': '/pages/common/map-points-management/index',
      'participantType': '/pages/common/participant-type-management/index',
      'conferenceTypeFees': '/pages/common/conference-type-fees-management/index',
      'order': '/pages/common/order-management/index',
      'notification': '/pages/common/notification-management/index',
      'images': '/pages/common/image-management/index',
      'live': '/pages/common/live-management/index',
      'liveSessions': '/pages/common/live-management/index',
      'liveManagement': '/pages/common/live-management/index',
    };

    // 支持带斜杠和不带斜杠的路径
    const frontendPath = pathMap[path] || pathMap[path.replace('/', '')];
    
    if (!frontendPath) {
      return;
    }
    
    wx.navigateTo({
      url: frontendPath,
      fail: () => {
        // 静默处理跳转失败
      }
    });
  },

  // 处理退出登录
  handleLogout() {
    logout();
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    // 清除缓存，强制重新加载数据
    wx.removeStorageSync('admin_menu');
    const app = getApp();
    if (app && app.globalData) {
      app.globalData.menuItems = [];
    }
    
    this.setData({
      isDataLoaded: false // 重置数据加载状态
    }, () => {
      this.loadMenuData(true).then(() => {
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


}); 