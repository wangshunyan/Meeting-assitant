// app.js
import { checkLogin, clearLoginData } from './static/utils/auth';
import { getUserInfo, getSessionCookie } from './static/utils/user';
import { BASE_URL } from './api/config';

App({
  onLaunch() {
    console.log('小程序启动');
    // 检查管理员登录状态
    this.checkLoginStatus();
    // 初始化应用配置
    this.initApp();
  },
  
  /**
   * 检查管理员登录状态
   */
  checkLoginStatus() {
    try {
      const sessionCookie = getSessionCookie();
      const adminInfo = getUserInfo();
      
      if (sessionCookie && adminInfo) {
        // 检查管理员登录是否过期
        if (checkLogin()) {
          // 登录有效，恢复全局数据
          this.globalData.adminSessionCookie = sessionCookie;
          this.globalData.adminInfo = adminInfo;
          this.globalData.menuItems = this.getMenuItems();
          this.globalData.userType = 'admin';
          
          console.log('登录状态有效，已恢复用户数据:', adminInfo.username);
        } else {
          // 登录已过期，清除所有数据
          clearLoginData();
          console.log('登录已过期，已清除用户数据');
        }
      } else {
        console.log('未检测到登录信息');
      }
    } catch (error) {
      console.error('检查登录状态失败:', error);
      // 出错时清除可能损坏的数据
      clearLoginData();
    }
  },
  
  /**
   * 初始化应用配置
   */
  initApp() {
    // 获取系统信息（使用新的API）
    try {
      const windowInfo = wx.getWindowInfo();
      const deviceInfo = wx.getDeviceInfo();
      const appBaseInfo = wx.getAppBaseInfo();
      
      // 合并系统信息，保持兼容性
      this.globalData.systemInfo = {
        ...windowInfo,
        ...deviceInfo,
        ...appBaseInfo
      };
      console.log('系统信息:', this.globalData.systemInfo);
    } catch (error) {
      console.error('获取系统信息失败:', error);
    }
    
    // 设置全局错误处理
    this.setupGlobalErrorHandler();
  },
  
  /**
   * 设置全局错误处理
   */
  setupGlobalErrorHandler() {
    // 监听未处理的Promise错误
    wx.onUnhandledRejection((res) => {
      console.error('未处理的Promise错误:', res);
    });
    
    // 监听页面未找到事件
    wx.onPageNotFound((res) => {
      console.error('页面不存在:', res);
      wx.reLaunch({
        url: '/pages/common/admin-login/login'
      });
    });
  },
  
  /**
   * 设置管理员信息
   * @param {Object} adminInfo 管理员信息
   */
  setAdminInfo(adminInfo) {
    this.globalData.adminInfo = adminInfo;
    console.log('已更新全局管理员信息:', adminInfo.username);
  },
  
  /**
   * 获取管理员信息
   * @returns {Object|null} 管理员信息
   */
  getAdminInfo() {
    return this.globalData.adminInfo;
  },
  
  /**
   * 设置菜单项
   * @param {Array} menuItems 菜单项数组
   */
  setMenuItems(menuItems) {
    this.globalData.menuItems = menuItems;
    console.log('已更新全局菜单数据:', menuItems.length, '项');
  },
  
  /**
   * 获取菜单项
   * @returns {Array} 菜单项数组
   */
  getMenuItems() {
    return this.globalData.menuItems || [];
  },
  
  /**
   * 设置Session Cookie
   * @param {string} sessionCookie Session Cookie
   */
  setSessionCookie(sessionCookie) {
    this.globalData.adminSessionCookie = sessionCookie;
  },
  
  /**
   * 获取Session Cookie
   * @returns {string|null} Session Cookie
   */
  getSessionCookie() {
    return this.globalData.adminSessionCookie;
  },
  
  /**
   * 设置token（保留兼容性）
   * @param {string} token 认证token
   */
  setToken(token) {
    this.globalData.adminToken = token;
  },
  
  /**
   * 获取token（保留兼容性）
   * @returns {string|null} token
   */
  getToken() {
    return this.globalData.adminToken;
  },
  
  /**
   * 检查是否登录
   * @returns {boolean} 是否已登录
   */
  isLoggedIn() {
    return !!(this.globalData.adminInfo && (this.globalData.adminSessionCookie || this.globalData.adminToken));
  },
  
  /**
   * 清除所有用户数据
   */
  clearUserData() {
    this.globalData.adminInfo = null;
    this.globalData.adminToken = null;
    this.globalData.adminSessionCookie = null;
    this.globalData.menuItems = [];
    this.globalData.userType = null;
    console.log('已清除所有用户数据');
  },
  
  /**
   * 应用显示时的处理
   */
  onShow() {
    console.log('应用显示');
    // 可以在这里执行一些应用恢复时的逻辑
  },
  
  /**
   * 应用隐藏时的处理
   */
  onHide() {
    console.log('应用隐藏');
    // 可以在这里执行一些应用后台时的清理逻辑
  },
  
  /**
   * 应用发生错误时的处理
   */
  onError(error) {
    console.error('应用错误:', error);
    // 可以在这里添加错误上报逻辑
  },
  
  globalData: {
    adminToken: null,               // 管理员认证token（保留兼容性）
    adminSessionCookie: null,       // 管理员Session Cookie
    adminInfo: null,                // 管理员信息
    menuItems: [],                  // 管理员菜单数据
    userType: null,                 // 用户类型，目前只支持 'admin'
    systemInfo: null,               // 系统信息
    conferenceUpdated: false,       // 标记会议数据是否有更新
    
    // 应用配置
    config: {
      apiBaseUrl: BASE_URL,                     // API基础URL，从配置文件导入
      version: '1.0.0',                         // 应用版本
      debug: true                               // 调试模式
    }
  }
})
