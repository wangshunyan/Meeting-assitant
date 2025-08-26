import { checkFunctionPageAuth, updateLoginTime } from '../../../static/utils/auth.js';
import { getNotificationsList, getConferencesWithTypes, generateMockNotifications } from '../../../api/notificationsApi.js';

/**
 * 去除字符串中的 HTML 标签，保留纯文本并保留表情符号等特殊字符
 * @param {string} html
 * @returns {string}
 */
function stripHtmlTags(html) {
  if (!html) {
    return '';
  }
  // 先去除img标签（因为图片会单独显示）
  let cleanText = html.replace(/<img[^>]*>/gi, '');
  // 去除其他HTML标签但保留内容
  cleanText = cleanText.replace(/<[^>]*>/g, '');
  // 处理HTML实体
  cleanText = cleanText.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  return cleanText.trim();
}

/**
 * 通知管理页面
 */
Page({
  data: {
    // 通知列表
    notificationsList: [], // 原始完整数据（缓存）
    filteredNotificationsList: [], // 当前页显示的数据
    
    // 分页相关
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 1,
    
    // 加载状态
    loading: false,
    
    // 数据缓存状态
    dataLoaded: false, // 标记是否已加载过数据
    
    // 多级选择器
    showSelector: false,
    selectorData: [],
    
    // 当前选择的筛选条件（单选）
    selectedConference: null,
    selectedType: null,
    
    // 筛选显示文本
    filterDisplayText: '请选择会议和用户类型',
    
    // 是否使用Mock数据
    useMockData: false, // 设置为false使用真实后端接口
    // 滚动控制
    scrollTop: 0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    // 检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
    
    // 更新登录时间
    updateLoginTime();
    
    // 初始化数据
    this.loadNotificationsData(true); // 强制加载数据
    this.loadSelectorData(); // 加载多级选择器数据
  },

  onShow() {
    // 页面显示时检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  /**
   * 加载通知数据（支持缓存）
   */
  loadNotificationsData(forceReload = false) {
    // 如果已经加载过数据且不是强制重新加载，则直接使用缓存数据进行搜索分页
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }

    this.setData({ loading: true });

    if (this.data.useMockData) {
      // 使用模拟数据
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockData = generateMockNotifications();
          const processedList = mockData.map(item => ({
            ...item,
            message: stripHtmlTags(item.message)
          }));
          this.setData({
            notificationsList: processedList, // 缓存完整数据
            dataLoaded: true, // 标记数据已加载
            loading: false
          }, () => {
            this.performLocalSearch(); // 基于缓存数据进行本地搜索分页
            resolve();
          });
        }, 500);
      });
    } else {
      // 使用真实后端接口
      return getNotificationsList().then(response => {
        if (response.code === 0 && response.data && response.data.list) {
          // 使用真实API数据，预处理 message 字段
          const processedList = response.data.list.map(item => ({
            ...item,
            message: stripHtmlTags(item.message)
          }));
          this.setData({
            notificationsList: processedList, // 缓存完整数据
            dataLoaded: true, // 标记数据已加载
            loading: false
          }, () => {
            this.performLocalSearch(); // 基于缓存数据进行本地搜索分页
          });
        } else {
          // API失败时使用模拟数据作为备用
          console.log('API调用失败，使用模拟数据');
          const mockData = generateMockNotifications();
          const processedList = mockData.map(item => ({
            ...item,
            message: stripHtmlTags(item.message)
          }));
          this.setData({
            notificationsList: processedList,
            dataLoaded: true,
            loading: false
          }, () => {
            this.performLocalSearch();
          });
        }
      }).catch(error => {
        console.error('API调用失败:', error);
        
        // 网络错误时使用模拟数据作为备用
        const mockData = generateMockNotifications();
        const processedList = mockData.map(item => ({
          ...item,
          message: stripHtmlTags(item.message)
        }));
        this.setData({
          notificationsList: processedList,
          dataLoaded: true,
          loading: false
        }, () => {
          this.performLocalSearch();
        });
        
        // 静默处理，不显示提示
        throw error;
      });
    }
  },

  /**
   * 加载多级选择器数据
   */
  loadSelectorData() {
    return getConferencesWithTypes().then(response => {
      if (response.code === 0) {
        this.setData({
          selectorData: response.data || []
        });
        return Promise.resolve();
      } else {
        console.error('获取多级选择器数据失败:', response.message);
        return Promise.reject(new Error(response.message));
      }
    }).catch(error => {
      console.error('获取多级选择器数据失败:', error);
      // 保证返回一个rejected promise，让上层能够捕获错误
      return Promise.reject(error);
    });
  },


  /**
   * 显示多级选择器
   */
  showMultiSelector() {
    this.setData({
      showSelector: true
    });
  },

  /**
   * 多级选择器确认
   */
  onSelectorConfirm(e) {
    const { conferences, types } = e.detail;
    
    this.setData({
      selectedConference: conferences[0] || null,
      selectedType: types[0] || null,
      showSelector: false,
      currentPage: 1,
      scrollTop: 1
    });
    
    // 更新筛选显示文本
    this.updateFilterDisplayText();
    
    // 应用过滤条件
    this.performLocalSearch();
    setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
  },

  /**
   * 多级选择器取消
   */
  onSelectorCancel() {
    this.setData({
      showSelector: false
    });
  },

  /**
   * 更新筛选显示文本
   */
  updateFilterDisplayText() {
    const { selectedConference, selectedType } = this.data;
    const parts = [];
    
    if (selectedConference) {
      parts.push(selectedConference.conferenceName);
    }
    
    if (selectedType) {
      parts.push(selectedType.typeName);
    }
    
    const displayText = parts.length > 0 ? parts.join(' / ') : '请选择会议和用户类型';
    
    this.setData({
      filterDisplayText: displayText
    });
  },

  /**
   * 本地筛选和分页（基于缓存数据）
   */
  performLocalSearch() {
    const { notificationsList, currentPage, pageSize, selectedConference, selectedType } = this.data;
    let filteredData = [...notificationsList];

    // 会议筛选
    if (selectedConference) {
      filteredData = filteredData.filter(item => {
        return item.conferenceName && item.conferenceName.includes(selectedConference.conferenceName);
      });
    }

    // 用户类型筛选
    if (selectedType) {
      filteredData = filteredData.filter(item => {
        return item.userTypeName && item.userTypeName.includes(selectedType.typeName);
      });
    }

    // 本地分页
    const totalCount = filteredData.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const safePage = Math.min(currentPage, totalPages || 1);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentPageData = filteredData.slice(startIndex, endIndex);
    
    this.setData({
      filteredNotificationsList: currentPageData,
      totalCount: totalCount,
      totalPages: totalPages,
      currentPage: safePage
    });
  },

  /**
   * 清空筛选条件
   */
  clearFilters() {
    this.setData({
      selectedConference: null,
      selectedType: null,
      currentPage: 1,
      showSelector: false, // 重置选择器状态
      scrollTop: 1
    });
    
    // 重置筛选显示文本
    this.updateFilterDisplayText();
    
    this.performLocalSearch();
    setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
  },

  /**
   * 处理分页组件的页码变化事件
   */
  onPageChange(e) {
    const page = e.detail.page;
    this.setData({
      currentPage: page,
      scrollTop: 1
    });
    
    // 只进行本地分页，不调用接口
    this.performLocalSearch();
    setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({
      currentPage: 1,
      dataLoaded: false, // 重置数据加载状态
      selectedConference: null,
      selectedType: null,
      filterDisplayText: '请选择会议和用户类型', // 重置筛选显示文本
      selectorData: [], // 清空多级选择器缓存数据
      showSelector: false // 重置选择器状态
    }, () => {
      // 同时重新加载两个接口的数据
      Promise.all([
        this.loadNotificationsData(true), // 重新加载通知数据
        this.loadSelectorData() // 重新加载多级选择器数据
      ]).then(() => {
        // 两个接口都刷新成功
        const pullRefresh = this.selectComponent('#pullRefresh');
        if (pullRefresh) {
          pullRefresh.finishRefresh(true);
        }
        // 显示刷新成功提示
        wx.showToast({
          title: '刷新成功',
          icon: 'success',
          duration: 1500
        });
      }).catch((error) => {
        // 任一接口刷新失败
        console.error('刷新失败:', error);
        const pullRefresh = this.selectComponent('#pullRefresh');
        if (pullRefresh) {
          pullRefresh.finishRefresh(false);
        }
        // 显示刷新失败提示
        wx.showToast({
          title: '刷新失败',
          icon: 'none',
          duration: 1500
        });
      });
    });
  },

  /**
   * 图片预览
   */
  previewImage(e) {
    const { current, urls } = e.currentTarget.dataset;
    wx.previewImage({
      current: current,
      urls: urls
    });
  },

  onVideoPlay(e) {
    this.setData({ isPlayingVideo: true });
  },
  
  
  // 页面卸载时清理
  onUnload() {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
  }
});