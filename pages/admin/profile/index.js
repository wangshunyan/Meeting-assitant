import { getAdminInfo } from '../../../api/adminApi.js';
import { checkAuth, performLogout } from '../../../static/utils/auth.js';
import { getUserInfo } from '../../../static/utils/user.js';

Page({
  data: {
    adminInfo: {},
    loading: false,
    isSuperAdmin: false,
    adminRole: '',
    themeClass: 'theme-unified' // 统一使用主页蓝色主题
  },

  onLoad() {
    // 检查权限 - 支持所有管理员
    if (!checkAuth()) {
      wx.showModal({
        title: '权限不足',
        content: '您没有访问此页面的权限',
        showCancel: false,
        complete: () => {
          wx.reLaunch({
            url: '/pages/common/admin-login/login'
          });
        }
      });
      return;
    }
    
    // 确保页面栈干净，防止右滑返回
    this.ensureCleanPageStack();
    
    // 判断管理员类型
    this.setAdminRole();
    
    // 获取管理员信息
    this.loadAdminInfo();
  },
  
  onShow() {
    // 检查权限
    if (!checkAuth()) {
      wx.reLaunch({
        url: '/pages/common/admin-login/login'
      });
      return;
    }
  },

  // 设置管理员角色
  setAdminRole() {
    const userInfo = getUserInfo();
    if (!userInfo) return;
    
    let role = '';
    let isSuperAdmin = false;
    
    // 根据 isSuperAdmin 字段判断角色，但统一使用相同主题
    switch (userInfo.isSuperAdmin) {
      case 0:
        role = '超级管理员';
        isSuperAdmin = true;
        break;
      case 1:
        role = '车辆管理员';
        break;
      case 2:
        role = '收费管理员';
        break;
      case 3:
        role = '图片管理员';
        break;
      default:
        role = '管理员';
    }
    
    // 统一使用主页的蓝色主题，不再区分管理员类型
    this.setData({
      adminRole: role,
      isSuperAdmin: isSuperAdmin,
      themeClass: 'theme-unified' // 统一主题
    });
  },
  
  // 加载管理员信息
  loadAdminInfo() {
    this.setData({ loading: true });
    
    // 优先从本地存储获取
    const adminInfo = getUserInfo();
    if (adminInfo) {
      console.log('管理员信息:', adminInfo);
      this.setData({ 
        adminInfo,
        loading: false 
      });
    } else {
      // 本地没有时从API获取
      getAdminInfo().then(adminInfo => {
        console.log('从API获取管理员信息:', adminInfo);
        this.setData({
          adminInfo,
          loading: false
        });
      }).catch(err => {
        console.error('获取管理员信息失败', err);
        this.setData({ loading: false });
        wx.showToast({
          title: '获取信息失败',
          icon: 'none'
        });
      });
    }
  },
  
  // 导航到修改密码页面
  navigateToChangePassword() {
    wx.navigateTo({
      url: '/pages/common/change-password/index'
    });
  },
  
  // 退出登录
  handleLogout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          performLogout();
        }
      }
    });
  },
  
  // 下拉刷新
  onPullDownRefresh() {
    this.loadAdminInfo();
    wx.stopPullDownRefresh();
  },

  /**
   * 确保页面栈干净，防止右滑返回
   */
  ensureCleanPageStack() {
    const pages = getCurrentPages();
    
    // 如果当前页面不是页面栈中的第一个页面，说明有历史页面
    // 重新启动当前页面，清空页面栈
    if (pages.length > 1 || pages[0].route !== 'pages/admin/profile/index') {
      wx.reLaunch({
        url: '/pages/admin/profile/index'
      });
    }
  }
}) 