// pages/agreement/service-agreement.js
Page({
  data: {
    content: `<div style="line-height: 1.8; font-size: 28rpx; color: #34495e;">
      <p style="margin-bottom: 20rpx;">欢迎使用会议助手小程序！</p>
      
      <p style="margin-bottom: 20rpx;">本服务协议（以下简称"协议"）是您与会议助手小程序之间关于使用本服务的协议。</p>
      
      <p style="margin-bottom: 15rpx; font-weight: 600;">1. 服务内容</p>
      <p style="margin-bottom: 20rpx;">会议助手小程序为用户提供会议管理、住宿管理、交通管理等相关服务。</p>
      
      <p style="margin-bottom: 15rpx; font-weight: 600;">2. 用户权利与义务</p>
      <p style="margin-bottom: 10rpx;">2.1 用户有权使用本服务提供的各项功能</p>
      <p style="margin-bottom: 10rpx;">2.2 用户应当遵守法律法规，不得利用本服务从事违法活动</p>
      <p style="margin-bottom: 20rpx;">2.3 用户应当保护好自己的账号和密码</p>
      
      <p style="margin-bottom: 15rpx; font-weight: 600;">3. 服务提供方的权利与义务</p>
      <p style="margin-bottom: 10rpx;">3.1 我们将尽力提供稳定、安全的服务</p>
      <p style="margin-bottom: 10rpx;">3.2 我们有权对违规用户进行处理</p>
      <p style="margin-bottom: 20rpx;">3.3 我们会保护用户的合法权益</p>
      
      <p style="margin-bottom: 15rpx; font-weight: 600;">4. 免责声明</p>
      <p style="margin-bottom: 20rpx;">因不可抗力、网络故障等原因导致的服务中断，我们不承担责任。</p>
      
      <p style="margin-bottom: 15rpx; font-weight: 600;">5. 协议变更</p>
      <p style="margin-bottom: 20rpx;">我们有权根据需要修改本协议，修改后的协议将在小程序内公布。</p>
      
      <p style="margin-bottom: 20rpx; font-weight: 600;">最后更新时间：2025年7月15日</p>
    </div>`,
    scrollViewHeight: 0
  },

  onLoad() {
    this.setScrollViewHeight();
  },

  onReady() {
    this.setScrollViewHeight();
  },

  // 动态计算滚动区域高度
  setScrollViewHeight() {
    try {
      const windowInfo = wx.getWindowInfo();
      const menuButtonInfo = wx.getMenuButtonBoundingClientRect();
      
      // 计算导航栏总高度
      const navBarHeight = (menuButtonInfo.top - windowInfo.statusBarHeight) * 2 + menuButtonInfo.height;
      const totalNavHeight = windowInfo.statusBarHeight + navBarHeight;
      
      // 计算可用的滚动区域高度
      const scrollViewHeight = windowInfo.windowHeight - totalNavHeight;
      
      this.setData({
        scrollViewHeight: scrollViewHeight
      });
    } catch (error) {
      // 使用默认值
      this.setData({
        scrollViewHeight: 600
      });
    }
  }
}) 