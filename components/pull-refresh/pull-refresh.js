Component({
  properties: {
    // 是否启用下拉刷新
    enabled: {
      type: Boolean,
      value: true
    },
    // 下拉触发刷新的距离
    triggerHeight: {
      type: Number,
      value: 120
    },
    // 刷新成功的提示文字
    successText: {
      type: String,
      value: '刷新成功'
    },
    // 刷新失败的提示文字
    errorText: {
      type: String,
      value: '刷新失败'
    }
  },

  data: {
    pullHeight: 0, // 下拉高度
    isRefreshing: false, // 是否正在刷新
    showSuccess: false, // 显示成功提示
    showError: false, // 显示错误提示
    startY: 0, // 触摸开始位置
    isPulling: false, // 是否正在下拉
    animationData: null, // 动画数据
    canTrigger: false, // 是否可以触发刷新
    dotScale: 0 // 圆点缩放比例
  },

  methods: {
    // 触摸开始
    onTouchStart(e) {
      if (!this.data.enabled || this.data.isRefreshing) return;
      
      this.setData({
        startY: e.touches[0].clientY,
        isPulling: true
      });
    },

    // 触摸移动
    onTouchMove(e) {
      if (!this.data.enabled || this.data.isRefreshing || !this.data.isPulling) return;
      
      const moveY = e.touches[0].clientY;
      const diffY = moveY - this.data.startY;
      
      // 只处理下拉
      if (diffY > 0) {
        // 计算下拉高度，适中的阻尼效果
        const pullHeight = Math.min(diffY * 0.4, 160);
        
        // 计算圆点缩放比例 (0.3 - 1.5 之间)
        const progress = pullHeight / this.data.triggerHeight;
        const dotScale = Math.min(0.3 + progress * 1.2, 1.5);
        
        // 判断是否可以触发刷新
        const canTrigger = pullHeight >= this.data.triggerHeight;
        
        this.setData({
          pullHeight: pullHeight,
          dotScale: dotScale,
          canTrigger: canTrigger
        });
      }
    },

    // 触摸结束
    onTouchEnd(e) {
      if (!this.data.enabled || this.data.isRefreshing) return;
      
      this.setData({
        isPulling: false
      });
      
      // 判断是否触发刷新
      if (this.data.canTrigger) {
        this.startRefresh();
      } else {
        // 回弹动画
        this.resetPullHeight();
      }
    },

    // 开始刷新
    startRefresh() {
      this.setData({
        isRefreshing: true,
        pullHeight: this.data.triggerHeight,
        dotScale: 1,
        canTrigger: true
      });
      
      // 触发刷新事件
      this.triggerEvent('refresh', {}, {
        bubbles: true,
        composed: true
      });
    },

    // 完成刷新
    finishRefresh(success = true) {
      // 无论成功失败都直接重置状态，不显示失败图标
      this.resetPullHeight();
      this.setData({
        isRefreshing: false
      });
    },

    // 重置下拉高度
    resetPullHeight() {
      // 创建动画
      const animation = wx.createAnimation({
        duration: 300,
        timingFunction: 'ease-out'
      });
      
      animation.translateY(0).step();
      
      this.setData({
        pullHeight: 0,
        dotScale: 0,
        canTrigger: false,
        animationData: animation.export()
      });
    }
  }
}); 