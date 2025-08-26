Component({
  properties: {
    title: {
      type: String,
      value: '会议助手'
    },
    showBackButton: {
      type: Boolean,
      value: false
    },
    showHomeButton: {
      type: Boolean,
      value: false
    }
  },
  data: {
    statusBarHeight: 0,
    navBarHeight: 0,
    backActive: false,
    homeActive: false
  },
  lifetimes: {
    attached() {
      try {
        const windowInfo = wx.getWindowInfo();
        const menuButtonInfo = wx.getMenuButtonBoundingClientRect();
        // 动态计算适合的导航栏高度
        const navBarHeight = (menuButtonInfo.top - windowInfo.statusBarHeight) * 2 + menuButtonInfo.height;
        
        this.setData({
          statusBarHeight: windowInfo.statusBarHeight,
          navBarHeight: navBarHeight
        });
      } catch (error) {
        console.error('获取系统信息失败:', error);
        // 使用默认值
        this.setData({
          statusBarHeight: 44,
          navBarHeight: 88
        });
      }
    }
  },
  methods: {
    handleBack() {
      // 添加点击反馈
      this.setData({ backActive: true });
      setTimeout(() => {
        this.setData({ backActive: false });
        // 触发自定义事件，允许页面自定义返回行为
        this.triggerEvent('back');
        // 如果页面没有监听back事件，默认行为是返回上一页
        if (!this.hasBackListener()) {
          wx.navigateBack({
            fail() {
              // 如果无法返回上一页，则返回会议助手主页面
              wx.reLaunch({
                url: 'pages/home/index'
              });
            }
          });
        }
      }, 120);
    },
    
    hasBackListener() {
      // 检查是否有back事件监听器
      const listeners = this._events && this._events.back;
      return listeners && listeners.length > 0;
    },
    
    handleGoHome() {
      // 添加点击反馈
      this.setData({ homeActive: true });
      setTimeout(() => {
        this.setData({ homeActive: false });
        // 返回会议助手主页面
        wx.reLaunch({
          url: 'pages/home/index'
        });
      }, 150);
    }
  }
}); 