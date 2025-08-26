/**
 * 主页页面
 */

Page({
  data: {
    isAgreed: false,
    shakeAnimation: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 检查是否已经有登录状态
    const adminInfo = wx.getStorageSync('admin_info');
    if (adminInfo) {
      const app = getApp();
      const isLoginValid = this.checkLoginExpiry(adminInfo);
      
      if (isLoginValid) {
        // 已登录，跳转到管理后台页面
        this.redirectByRole();
        return;
      } else {
        // 登录已过期，清除本地数据
        this.clearLoginData();
      }
    }
  },

  /**
   * 检查登录是否过期
   * @param {Object} adminInfo 管理员信息
   */
  checkLoginExpiry(adminInfo) {
    const loginTime = adminInfo.loginTime || 0;
    const now = Date.now();
    const expireTime = 24 * 60 * 60 * 1000; // 24小时
    
    return (now - loginTime) <= expireTime;
  },

  /**
   * 清除登录数据
   */
  clearLoginData() {
    wx.removeStorageSync('admin_info');
    wx.removeStorageSync('admin_token');
    wx.removeStorageSync('admin_menu');
    
    const app = getApp();
    app.globalData.adminInfo = null;
    app.globalData.adminToken = null;
    app.globalData.menuItems = [];
  },

  redirectByRole() {
    // 所有管理员都跳转到统一的管理后台页面
    const targetPage = '/pages/admin/dashboard/index';
    
    wx.redirectTo({
      url: targetPage
    });
  },

  /**
   * 处理管理员登录点击事件
   */
  handleAdminLogin(e) {
    if (!this.data.isAgreed) {
      this.setData({
        shakeAnimation: 'shake-animation'
      });
      setTimeout(() => {
        this.setData({
          shakeAnimation: ''
        });
      }, 500);
      return;
    }
    // 跳转到管理员登录页面
    wx.navigateTo({
      url: '/pages/common/admin-login/login',
    });
  },

  toggleAgreement() {
    this.setData({
      isAgreed: !this.data.isAgreed
    });
  },

  stopPropagation() {
    // 阻止事件冒泡
  },

  /**
   * 点击服务协议
   */
  onTapServiceAgreement() {
    wx.navigateTo({
      url: '/pages/agreement/service-agreement',
    });
  },

  /**
   * 点击隐私政策
   */
  onTapPrivacyPolicy() {
    wx.navigateTo({
      url: '/pages/agreement/privacy-policy',
    });
  }
}) 