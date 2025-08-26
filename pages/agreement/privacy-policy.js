// pages/agreement/privacy-policy.js
Page({
  data: {
    content: `<div style="line-height: 1.8; font-size: 28rpx; color: #34495e;">
      <p style="margin-bottom: 20rpx; font-weight: 600; text-align: center;">会议助手小程序隐私政策</p>
      
      <p style="margin-bottom: 20rpx;">我们非常重视您的隐私保护，本隐私政策说明我们如何收集、使用、存储您的个人信息。</p>
      
      <p style="margin-bottom: 15rpx; font-weight: 600;">1. 信息收集</p>
      <p style="margin-bottom: 10rpx;">1.1 我们可能收集您的姓名、联系方式、身份信息等</p>
      <p style="margin-bottom: 10rpx;">1.2 我们收集这些信息是为了为您提供更好的服务</p>
      <p style="margin-bottom: 20rpx;">1.3 未经您同意，我们不会收集额外信息</p>
      
      <p style="margin-bottom: 15rpx; font-weight: 600;">2. 信息使用</p>
      <p style="margin-bottom: 10rpx;">2.1 用于提供会议助手相关服务</p>
      <p style="margin-bottom: 10rpx;">2.2 用于改进我们的服务质量</p>
      <p style="margin-bottom: 20rpx;">2.3 用于与您联系和沟通</p>
      
      <p style="margin-bottom: 15rpx; font-weight: 600;">3. 信息保护</p>
      <p style="margin-bottom: 10rpx;">3.1 我们采用行业标准的安全措施保护您的信息</p>
      <p style="margin-bottom: 10rpx;">3.2 我们不会向第三方出售您的个人信息</p>
      <p style="margin-bottom: 20rpx;">3.3 我们会定期审查和更新安全措施</p>
      
      <p style="margin-bottom: 15rpx; font-weight: 600;">4. 信息共享</p>
      <p style="margin-bottom: 10rpx;">4.1 除法律要求外，我们不会与第三方共享您的个人信息</p>
      <p style="margin-bottom: 10rpx;">4.2 在获得您明确同意的情况下，我们可能与合作伙伴共享必要信息</p>
      <p style="margin-bottom: 20rpx;">4.3 我们会要求合作伙伴遵守相同的隐私保护标准</p>
      
      <p style="margin-bottom: 15rpx; font-weight: 600;">5. 您的权利</p>
      <p style="margin-bottom: 10rpx;">5.1 您有权查看、修改、删除您的个人信息</p>
      <p style="margin-bottom: 10rpx;">5.2 您有权撤回对信息处理的同意</p>
      <p style="margin-bottom: 20rpx;">5.3 您有权要求我们停止处理您的信息</p>
      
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