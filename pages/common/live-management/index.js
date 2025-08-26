/**
 * 直播观看页面
 */

import { 
  getLiveSessionsList, 
  generateMockLiveSessions 
} from '../../../api/liveSessionsApi.js';
import { getConferenceList } from '../../../api/conferenceApi.js';

Page({
  data: {
    // 直播列表数据
    liveList: [], // 原始完整数据（缓存）
    filteredList: [], // 当前页显示的数据
    
    // 分页相关
    currentPage: 1,
    pageSize: 5, // 与会议类型收费管理页面保持一致
    totalPages: 1,
    totalCount: 0,
    hasMore: false, // 使用分页组件，不需要hasMore
    
    // 搜索
    searchKeyword: '',
    
    // 会议选项
    conferenceOptions: [
      { label: '全部会议', value: '' }
    ],
    
    // 加载状态
    loading: false,
    refreshing: false,
    
    // 数据缓存状态
    dataLoaded: false, // 标记是否已加载过数据
    
    // 弹窗相关
    showWatchModal: false,
    selectedItem: null,
    scrollTop: 0
  },

  async onLoad() {
    try {
      // 先加载会议选项，再加载直播列表
      await this.loadConferenceOptions();
      await this.loadLiveList(true); // 强制加载数据
    } catch (error) {
      console.error('页面初始化失败:', error);
    }
  },

  /**
   * 加载会议选项
   */
  async loadConferenceOptions() {
    try {
      const result = await getConferenceList();
      
      // 处理会议API返回的数据格式
      let conferences = [];
      if (result && result.data && Array.isArray(result.data.list)) {
        // 标准格式：{code: 0, data: {list: [...], total: ...}, message: '...'}
        conferences = result.data.list;
      } else if (Array.isArray(result)) {
        // 直接数组格式
        conferences = result;
      } else if (result && Array.isArray(result.data)) {
        // {data: [...]} 格式
        conferences = result.data;
      } else if (result && Array.isArray(result.records)) {
        // {records: [...]} 格式
        conferences = result.records;
      } else if (result && Array.isArray(result.list)) {
        // {list: [...]} 格式
        conferences = result.list;
      } else {
        conferences = [];
      }
      
      const conferenceOptions = [
        { label: '全部会议', value: '' },
        ...conferences.map(conf => ({
          label: conf.name || conf.title || conf.conferenceName || `会议${conf.id}`,
          value: conf.id,
          imgUrl: conf.imgUrl || '/static/images/icon-meeting.png'
        }))
      ];
      
      this.setData({
        conferenceOptions
      });
    } catch (error) {
      console.error('加载会议选项失败:', error);
      // 设置默认选项
      this.setData({
        conferenceOptions: [
          { label: '全部会议', value: '' }
        ]
      });
    }
  },

  /**
   * 加载直播列表数据（优化版本，支持缓存）
   */
  async loadLiveList(forceReload = false) {
    // 如果已经加载过数据且不是强制重新加载，则直接使用缓存数据进行搜索分页
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }

    this.setData({ loading: true });

    try {
      // 构建请求参数
      const params = {
        page: 1,
        size: 1000, // 获取所有数据用于本地缓存
        title: '', // 获取所有数据
        status: '' // 获取所有状态
      };

      const result = await getLiveSessionsList(params);
      
      let liveList = [];

      // 按照API响应格式处理
      if (result && result.code === 0 && result.data && result.data.list) {
        // 标准成功响应格式
        liveList = result.data.list;
      } else {
        // API失败时使用模拟数据
        liveList = generateMockLiveSessions(50);
      }

      // 格式化时间并关联会议信息
      liveList = liveList.map(item => {
        const conference = this.data.conferenceOptions.find(conf => 
          conf.value == item.conferenceId || conf.value === item.conferenceId
        );
        
        return {
          ...item,
          status: item.status || '预设/未启用',
          streamName: item.streamName || item.streamKey || '',
          startTimeFormatted: this.formatDateTime(item.startTime),
          endTimeFormatted: this.formatDateTime(item.endTime),
          createTimeFormatted: this.formatDateTime(item.createTime),
          conferenceName: conference ? conference.label : (item.conferenceName || '未关联'),
          imgUrl: conference ? conference.imgUrl : (item.imgUrl || '/static/images/icon-meeting.png')
        };
      });

      this.setData({
        liveList: liveList, // 缓存完整数据
        dataLoaded: true, // 标记数据已加载
        loading: false,
        refreshing: false
      }, () => {
        this.performLocalSearch(); // 基于缓存数据进行本地搜索分页
      });

    } catch (error) {
      console.error('加载直播列表失败:', error);
      
      // 使用模拟数据作为备用
      const mockData = generateMockLiveSessions(50);
      const formattedData = mockData.map(item => {
        const conference = this.data.conferenceOptions.find(conf => 
          conf.value == item.conferenceId || conf.value === item.conferenceId
        );
        
        return {
          ...item,
          status: item.status || '预设/未启用',
          streamName: item.streamName || item.streamKey || '',
          startTimeFormatted: this.formatDateTime(item.startTime),
          endTimeFormatted: this.formatDateTime(item.endTime),
          createTimeFormatted: this.formatDateTime(item.createTime),
          conferenceName: conference ? conference.label : (item.conferenceName || '未关联'),
          imgUrl: conference ? conference.imgUrl : (item.imgUrl || '/static/images/icon-meeting.png')
        };
      });
      
      this.setData({
        liveList: formattedData,
        dataLoaded: true,
        loading: false,
        refreshing: false
      }, () => {
        this.performLocalSearch();
      });

      // 显示友好的错误提示
      wx.showToast({
        title: '服务器连接失败，显示演示数据',
        icon: 'none',
        duration: 3000
      });
    }
  },

  /**
   * 本地搜索和分页（基于缓存数据）
   */
  performLocalSearch() {
    const { liveList, searchKeyword, currentPage, pageSize } = this.data;
    let filteredData = [...liveList];
    
    // 前端搜索逻辑
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      filteredData = liveList.filter(item => {
        return (item.title && item.title.toLowerCase().includes(keyword)) ||
               (item.streamName && item.streamName.toLowerCase().includes(keyword)) ||
               (item.conferenceName && item.conferenceName.toLowerCase().includes(keyword)) ||
               (item.description && item.description.toLowerCase().includes(keyword));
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
      filteredList: currentPageData,
      totalCount: totalCount,
      totalPages: totalPages,
      currentPage: safePage,
      hasMore: false // 使用分页组件，不需要hasMore
    });
  },

  /**
   * 搜索输入
   */
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
  },

  /**
   * 执行搜索（来自搜索栏组件）
   */
  onSearch(e) {
    const keyword = e.detail.value.trim();
    this.setData({ 
      searchKeyword: keyword,
      currentPage: 1, // 搜索时重置到第一页
      scrollTop: 1
    });
    
    // 使用本地搜索，不调用接口
    this.performLocalSearch();
    setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
  },

  /**
   * 格式化日期时间
   */
  formatDateTime(dateString) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },

  /**
   * 显示观看确认弹窗
   */
  showWatchConfirm(e) {
    const item = e.currentTarget.dataset.item;
    this.setData({
      selectedItem: item,
      showWatchModal: true
    });
  },

  /**
   * 隐藏观看确认弹窗
   */
  hideWatchConfirm() {
    this.setData({
      showWatchModal: false,
      selectedItem: null
    });
  },

  /**
   * 确认观看直播
   */
  confirmWatch() {
    const item = this.data.selectedItem;
    
    if (!item || !item.playUrl) {
      wx.showToast({
        title: '直播地址不可用',
        icon: 'none'
      });
      this.hideWatchConfirm();
      return;
    }

    // 检查直播状态
    if (item.status !== '直播中') {
      let message = '';
      if (item.status === '预设/未启用') {
        message = '直播尚未开始';
      } else if (item.status === '已结束') {
        message = '直播已结束';
      }
      
      if (message) {
        wx.showToast({
          title: message,
          icon: 'none'
        });
        this.hideWatchConfirm();
        return;
      }
    }

    // 检查用户权限
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      const userType = userInfo.userType;
      
      if ((userType === 'student' && item.studentBlocked) ||
          (userType === 'guest' && item.guestBlocked) ||
          (userType === 'teacher' && item.teacherBlocked)) {
        wx.showToast({
          title: `${userType === 'student' ? '学生' : userType === 'guest' ? '嘉宾' : '老师'}禁止观看此直播`,
          icon: 'none'
        });
        this.hideWatchConfirm();
        return;
      }
    }

    // 隐藏弹窗
    this.hideWatchConfirm();

    // 跳转到直播播放页面
    wx.navigateTo({
      url: `/pages/common/live-player/index?playUrl=${encodeURIComponent(item.playUrl)}&title=${encodeURIComponent(item.title)}&streamName=${encodeURIComponent(item.streamName || '')}&conferenceName=${encodeURIComponent(item.conferenceName || '')}&viewerCount=${encodeURIComponent(item.viewerCount !== undefined ? item.viewerCount : '')}`
    });
  },

  /**
   * 分页变化处理
   */
  onPageChange(e) {
    const { page } = e.detail;
    this.setData({
      currentPage: page
    });
    this.loadLiveList();
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    console.log('触发下拉刷新');
    
    this.setData({
      searchKeyword: '',
      currentPage: 1,
      dataLoaded: false // 重置数据加载状态
    }, () => {
      // 重新加载会议选项，防止后端配置更新后前端落后
      this.loadConferenceOptions()
        .then(() => {
          // 强制重新加载数据，不使用缓存
          return this.loadLiveList(true);
        })
        .then(() => {
          const pullRefresh = this.selectComponent('#pullRefresh');
          if (pullRefresh) {
            pullRefresh.finishRefresh(true);
          }
          wx.showToast({
            title: '刷新成功',
            icon: 'success',
            duration: 1500
          });
        })
        .catch((error) => {
          console.error('刷新失败:', error);
          const pullRefresh = this.selectComponent('#pullRefresh');
          if (pullRefresh) {
            pullRefresh.finishRefresh(false);
          }
          wx.showToast({
            title: '刷新失败',
            icon: 'none',
            duration: 2000
          });
        });
    });
  }
});