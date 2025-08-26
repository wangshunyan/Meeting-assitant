import {
  sendSmsCode,
  checkSmsCode,
  changePasswordViaSms
} from '../../../api/adminApi.js';
import { clearAuthData } from '../../../static/utils/user.js';

const app = getApp();

/**
 * 修改密码页面
 */
Page({
  data: {
    phone: '', // 原始手机号
    maskedPhone: '', // 脱敏手机号
    step: 1, // 1: 验证手机号, 2: 设置新密码
    code: '', // 短信验证码
    codeError: false, // 验证码错误状态
    newPassword: '', // 新密码
    confirmPassword: '', // 确认新密码
    sendButtonText: '发送验证码',
    countdown: 0,
    isSending: false,
    isSubmitting: false, // 防止重复提交
    isNewPasswordVisible: false,
    isConfirmPasswordVisible: false
  },

  /**
   * 手机号脱敏处理
   */
  maskPhoneNumber(phone) {
    if (!phone || phone.length < 11) return phone;
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    const adminInfo = app.globalData.adminInfo;
    if (adminInfo && adminInfo.username) {
        this.setData({
            phone: adminInfo.username,
            maskedPhone: this.maskPhoneNumber(adminInfo.username)
        });
    } else {
        wx.showToast({
            title: '无法获取用户信息',
            icon: 'error',
            duration: 2000
        });
        // 2秒后自动返回上一页
        setTimeout(() => wx.navigateBack(), 2000);
    }
  },

  /**
   * 处理导航栏返回事件
   */
  onBack() {
    wx.navigateBack({
      delta: 1
    });
  },

  /**
   * 取消操作
   */
  onCancel() {
    wx.navigateBack({
      delta: 1
    });
  },

  /**
   * 发送验证码
   */
  async sendVerificationCode() {
    if (this.data.isSending) return;

    this.setData({ isSending: true, sendButtonText: '发送中...' });

    try {
      const result = await sendSmsCode(this.data.phone);
      // 检查返回结果，如果是成功的响应或者没有错误
      if (result === true || result === null || result === undefined || 
          (result && result.error === 0) || 
          (result && result.message && !result.error)) {
        wx.showToast({
          title: '验证码已发送',
          icon: 'success'
        });
        this.startCountdown();
      } else {
        // 处理业务错误
        const errorMsg = (result && result.message) || '发送失败';
        wx.showToast({
          title: errorMsg,
          icon: 'error'
        });
        this.setData({ isSending: false, sendButtonText: '重新发送' });
      }
    } catch (error) {
      console.error("发送验证码失败", error);
      // 处理网络错误或其他异常
      const errorMsg = (error && error.message) || '网络错误，请重试';
      wx.showToast({
        title: errorMsg,
        icon: 'error'
      });
      this.setData({ isSending: false, sendButtonText: '重新发送' });
    }
  },
  
  /**
   * 开始倒计时
   */
  startCountdown() {
    this.setData({ countdown: 60 });
    const timer = setInterval(() => {
      const newCountdown = this.data.countdown - 1;
      if (newCountdown > 0) {
        this.setData({
          countdown: newCountdown,
          sendButtonText: `${newCountdown}s`
        });
      } else {
        clearInterval(timer);
        this.setData({
          countdown: 0,
          sendButtonText: '重新发送',
          isSending: false
        });
      }
    }, 1000);
  },

  /**
   * 点击"下一步"或"确认修改"
   */
  async onNextStep() {
    if (this.data.isSubmitting) return; // 防止重复提交
    
    if (this.data.step === 1) {
      // 步骤1：校验验证码
      if (!this.data.code) {
        wx.showToast({ title: '请输入验证码', icon: 'none' });
        return;
      }
      
      this.setData({ isSubmitting: true });
      
      try {
        const res = await checkSmsCode(this.data.phone, this.data.code);
        // 检查验证码校验结果
        if (res === true || (res && res.error === 0) || (res && !res.error && res.message)) {
          this.setData({ step: 2 });
        } else {
          // 处理验证码错误
          const errorMsg = (res && res.message) || '验证码错误';
          wx.showToast({ title: errorMsg, icon: 'error' });
        }
      } catch (error) {
        console.error("验证码校验失败", error);
        // 优化错误信息显示
        let errorMsg = '验证码校验失败';
        if (error && error.message) {
          errorMsg = error.message;
        } else if (error && error.data && typeof error.data === 'string') {
          errorMsg = error.data;
        } else if (error && error.data && error.data.message) {
          errorMsg = error.data.message;
        }
        wx.showToast({ 
          title: errorMsg, 
          icon: 'error' 
        });
      } finally {
        this.setData({ isSubmitting: false });
      }
    } else {
      // 步骤2：提交新密码
      this.submitPasswordChange();
    }
  },

  /**
   * 提交密码修改
   */
  async submitPasswordChange() {
    const { phone, newPassword, confirmPassword } = this.data;
    
    // 验证密码输入
    if (!newPassword || !confirmPassword) {
      wx.showToast({ title: '请输入新密码', icon: 'none' });
      return;
    }
    
    if (newPassword !== confirmPassword) {
      wx.showToast({ title: '两次密码输入不一致', icon: 'none' });
      return;
    }
    
    this.setData({ isSubmitting: true });

    try {
      const result = await changePasswordViaSms(phone, newPassword);
      // 检查修改密码结果
      if (result === true || result === null || result === undefined || 
          (result && result.error === 0) || 
          (result && !result.error && result.message)) {
        wx.showToast({
          title: '修改成功',
          icon: 'success'
        });
        // 清除所有本地用户数据
        clearAuthData();
        // 跳转到登录页面
        setTimeout(() => {
          wx.reLaunch({ url: '/pages/common/admin-login/login' });
        }, 1500);
      } else {
        // 处理业务错误
        const errorMsg = (result && result.message) || '密码修改失败';
        wx.showToast({ 
          title: errorMsg, 
          icon: 'error' 
        });
      }
    } catch (error) {
      console.error("密码修改失败", error);
      // 优化错误信息显示
      let errorMsg = '密码修改失败';
      if (error && error.message) {
        errorMsg = error.message;
      } else if (error && error.data && typeof error.data === 'string') {
        errorMsg = error.data;
      } else if (error && error.data && error.data.message) {
        errorMsg = error.data.message;
      }
      wx.showToast({ 
        title: errorMsg, 
        icon: 'error' 
      });
    } finally {
      this.setData({ isSubmitting: false });
    }
  },

  /**
   * 切换新密码可见性
   */
  toggleNewPasswordVisibility() {
    this.setData({
      isNewPasswordVisible: !this.data.isNewPasswordVisible
    });
  },

  /**
   * 切换确认密码可见性
   */
  toggleConfirmPasswordVisibility() {
    this.setData({
      isConfirmPasswordVisible: !this.data.isConfirmPasswordVisible
    });
  },

  /**
   * 验证码输入框失焦
   */
  onCodeBlur() {
    if (!this.data.code.trim()) {
      this.setData({ codeError: true });
    }
  },

  /**
   * 验证码输入框获得焦点
   */
  onCodeFocus() {
    this.setData({ codeError: false });
  },

  /**
   * 清除验证码
   */
  clearCode() {
    this.setData({ 
      code: '',
      codeError: false 
    }, () => {
      // 数据更新完成后的回调，确保视图已更新
      console.log('验证码已清除', this.data.code);
    });
  },

  // --- 输入处理 ---
  onCodeInput(e) {
    this.setData({ 
      code: e.detail.value,
      codeError: false 
    });
  },
  onNewPasswordInput(e) {
    this.setData({ newPassword: e.detail.value });
  },
  onConfirmPasswordInput(e) {
    this.setData({ confirmPassword: e.detail.value });
  }
}); 