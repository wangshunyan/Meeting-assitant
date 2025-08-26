Component({
  /**
   * 组件的属性列表
   */
  properties: {
    active: {
      type: String,
      value: 'dashboard'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
  },

  /**
   * 组件的方法列表
   */
  methods: {
    switchTab(e) {
      const tab = e.currentTarget.dataset.tab;
      if (tab === this.properties.active) return;
      
      if (tab === 'dashboard') {
        this.navigateToDashboard();
      } else if (tab === 'profile') {
        this.navigateToProfile();
      }
    },

    /**
     * 跳转到管理首页
     */
    navigateToDashboard() {
      const url = '/pages/admin/dashboard/index';
      // 获取当前页面栈
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const currentRoute = '/' + currentPage.route;
      
      // 如果当前就是目标页面，不需要跳转
      if (currentRoute === url) {
        return;
      }
      
      wx.redirectTo({ url });
    },

    /**
     * 跳转到个人资料页面
     */
    navigateToProfile() {
      const url = '/pages/admin/profile/index';
      // 获取当前页面栈
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const currentRoute = '/' + currentPage.route;
      
      // 如果当前就是目标页面，不需要跳转
      if (currentRoute === url) {
        return;
      }
      
      wx.redirectTo({ url });
    }
  }
}) 