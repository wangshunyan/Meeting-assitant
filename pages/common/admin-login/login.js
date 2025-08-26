import { adminLogin, getCurrentUser } from '../../../api/adminApi.js';

/**
 * 管理员登录页面
 */
Page({
  data: {
    username: '',
    password: '',
    submitting: false,
    showPassword: false
  },

  /**
   * 输入用户名
   */
  onUsernameInput(e) {
    this.setData({
      username: e.detail.value
    });
  },

  /**
   * 输入密码
   */
  onPasswordInput(e) {
    this.setData({
      password: e.detail.value
    });
  },

  /**
   * 清空用户名
   */
  clearUsername() {
    this.setData({
      username: ''
    });
  },

  /**
   * 清空密码
   */
  clearPassword() {
    this.setData({
      password: ''
    });
  },

  /**
   * 切换密码可见性
   */
  togglePasswordVisibility() {
    this.setData({
      showPassword: !this.data.showPassword
    });
  },

  /**
   * 处理登录
   */
  async handleLogin() {
    if (!this.data.username || !this.data.password) {
      wx.showToast({
        title: '请输入用户名和密码',
        icon: 'none'
      });
      return;
    }

    this.setData({ submitting: true });

    try {
      // 调用登录接口
      const loginRes = await adminLogin(this.data.username, this.data.password);

      if (loginRes) {
        // 登录成功后调用 currentUser 接口获取完整用户信息
        this.getCurrentUserInfo();
      }
      
    } catch (error) {
      let errorMsg = '登录失败，请稍后重试';
      
      if (error?.data?.message) {
        errorMsg = error.data.message;
      } else if (error?.statusCode === 401) {
        errorMsg = '用户名或密码错误';
      } else if (error?.statusCode >= 500) {
        errorMsg = '服务器内部错误，请联系管理员';
      } else if (error?.errMsg?.includes('timeout')) {
        errorMsg = '请求超时，请检查网络连接';
      } else if (error?.errMsg?.includes('fail')) {
        errorMsg = '网络连接失败，请检查网络';
      }
      
      wx.showToast({
        title: errorMsg,
        icon: 'none',
        duration: 3000
      });
    } finally {
      this.setData({ submitting: false });
    }
  },

  /**
   * 跳转到管理后台
   */
  redirectToAdmin() {
    wx.reLaunch({
      url: '/pages/admin/dashboard/index'
    });
  },

  /**
   * 获取当前用户信息
   */
  getCurrentUserInfo() {
    getCurrentUser().then(res => {
      // 保存完整的用户信息到本地
      const userInfo = {
        ...res,
        loginTime: Date.now()
      };
      
      wx.setStorageSync('admin_info', userInfo);
      const app = getApp();
      app.setAdminInfo(userInfo);
      
      // 跳转到管理后台
      this.redirectToAdmin();
    }).catch(() => {
      wx.showToast({
        title: '获取用户信息失败',
        icon: 'none'
      });
    });
  },

  /**
   * 返回上一页
   */
  handleBack() {
    // 获取当前页面栈
    const pages = getCurrentPages();
    
    // 如果页面栈中只有当前页面，说明没有上一页可以返回
    // 此时跳转到会议助手主页面
    if (pages.length <= 1) {
      wx.reLaunch({
        url: '/pages/home/index'
      });
    } else {
      // 有上一页，正常返回
      wx.navigateBack({
        delta: 1
      });
    }
  }
});