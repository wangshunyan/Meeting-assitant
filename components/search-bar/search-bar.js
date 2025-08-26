Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 搜索框占位符文本
    placeholder: {
      type: String,
      value: '请输入搜索关键词'
    },
    // 搜索框的值
    value: {
      type: String,
      value: ''
    },
    // 是否启用实时搜索（防抖）
    realTime: {
      type: Boolean,
      value: true
    },
    // 防抖延迟时间（毫秒）
    debounceTime: {
      type: Number,
      value: 300
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    debounceTimer: null
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 输入事件处理
     */
    onInput(e) {
      const value = e.detail.value;
      
      // 更新组件内部值
      this.setData({
        value: value
      });

      // 如果启用实时搜索，使用防抖
      if (this.properties.realTime) {
        // 清除之前的定时器
        if (this.data.debounceTimer) {
          clearTimeout(this.data.debounceTimer);
        }

        // 设置新的定时器
        const timer = setTimeout(() => {
          this.triggerEvent('search', {
            value: value,
            type: 'input'
          });
        }, this.properties.debounceTime);

        this.setData({
          debounceTimer: timer
        });
      } else {
        // 不启用实时搜索，直接触发输入事件
        this.triggerEvent('input', {
          value: value
        });
      }
    },

    /**
     * 确认搜索事件处理
     */
    onConfirm(e) {
      const value = e.detail.value;
      
      // 清除防抖定时器
      if (this.data.debounceTimer) {
        clearTimeout(this.data.debounceTimer);
        this.setData({
          debounceTimer: null
        });
      }

      // 触发搜索事件
      this.triggerEvent('search', {
        value: value,
        type: 'confirm'
      });
    },

    /**
     * 清除按钮点击事件处理
     */
    onClear() {
      // 清除输入框内容并在更新完成后再执行后续逻辑，避免真机上 UI 未及时刷新
      this.setData({
        value: ''
      }, () => {
        // 清除防抖定时器
        if (this.data.debounceTimer) {
          clearTimeout(this.data.debounceTimer);
          this.setData({
            debounceTimer: null
          });
        }

        // 触发清除事件
        this.triggerEvent('clear', {
          value: ''
        });

        // 如果启用实时搜索，触发空搜索
        if (this.properties.realTime) {
          this.triggerEvent('search', {
            value: '',
            type: 'clear'
          });
        }
      });
    }
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    detached() {
      // 组件销毁时清除定时器
      if (this.data.debounceTimer) {
        clearTimeout(this.data.debounceTimer);
      }
    }
  }
}); 