Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 当前页
    currentPage: {
      type: Number,
      value: 1
    },
    // 总页数
    totalPages: {
      type: Number,
      value: 1
    },
    // 总条数
    totalCount: {
      type: Number,
      value: 0
    },
    // 是否显示总条数信息
    showInfo: {
      type: Boolean,
      value: true
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    visiblePages: []
  },

  /**
   * 数据监听器
   */
  observers: {
    'currentPage, totalPages': function(currentPage, totalPages) {
      this.updateVisiblePages();
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 计算可见页码
    updateVisiblePages() {
      const { currentPage, totalPages } = this.properties;
      const visiblePages = [];
      
      if (totalPages <= 5) {
        // 如果总页数不超过5页，显示所有页码
        for (let i = 1; i <= totalPages; i++) {
          visiblePages.push({ page: i, type: 'number' });
        }
      } else {
        // 超过5页时，显示格式：1 2 ... 倒数第2页 最后页
        // 总是显示前2页
        visiblePages.push({ page: 1, type: 'number' });
        visiblePages.push({ page: 2, type: 'number' });
        
        // 添加省略号
        visiblePages.push({ page: '...', type: 'ellipsis' });
        
        // 显示后2页
        visiblePages.push({ page: totalPages - 1, type: 'number' });
        visiblePages.push({ page: totalPages, type: 'number' });
      }
      
      this.setData({ visiblePages });
    },

    // 上一页
    onPreviousPage() {
      const { currentPage } = this.properties;
      if (currentPage > 1) {
        this.triggerEvent('change', { page: currentPage - 1 });
      }
    },

    // 下一页
    onNextPage() {
      const { currentPage, totalPages } = this.properties;
      if (currentPage < totalPages) {
        this.triggerEvent('change', { page: currentPage + 1 });
      }
    },

    // 跳转到指定页
    onGoToPage(e) {
      const page = parseInt(e.currentTarget.dataset.page);
      const { totalPages } = this.properties;
      if (page >= 1 && page <= totalPages && page !== this.properties.currentPage) {
        this.triggerEvent('change', { page });
      }
    }
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      this.updateVisiblePages();
    }
  }
}); 