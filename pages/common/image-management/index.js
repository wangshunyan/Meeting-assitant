import { checkFunctionPageAuth, updateLoginTime } from '../../../static/utils/auth.js';
import { getImagesList, getAllConferences } from '../../../api/imagesApi.js';

/**
 * 直播图片管理页面
 */
Page({
  data: {
    // 图片列表
    imagesList: [], // 原始完整数据（缓存）
    filteredImagesList: [], // 当前页显示的数据
    
    // 分页相关
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 1,
    
    // 加载状态
    loading: false,
    
    // 数据缓存状态
    dataLoaded: false, // 标记是否已加载过数据
    
    // 筛选相关
    conferencesList: [], // 会议列表（用于筛选）
    selectedConferenceId: null, // 当前选中的会议ID
    selectedConferenceName: '全部会议', // 当前选中的会议名称
    
    // Picker状态
    conferencePickerOpen: false,
    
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
    this.loadImagesData(true); // 强制加载数据
    this.loadConferencesList(); // 加载会议列表
  },

  onShow() {
    // 页面显示时检查权限
    if (!checkFunctionPageAuth()) {
      return;
    }
  },

  /**
   * 加载会议列表（用于筛选）
   */
  loadConferencesList() {
    return getAllConferences().then(response => {
      if (response.code === 0) {
        // 在会议列表前添加"全部会议"选项
        const conferencesList = [
          { id: null, name: '全部会议' },
          ...response.data
        ];
        this.setData({
          conferencesList
        });
      } else {
        console.error('获取会议列表失败:', response.message);
        // 失败时使用默认数据
        this.setData({
          conferencesList: [{ id: null, name: '全部会议' }]
        });
      }
    }).catch(error => {
      console.error('获取会议列表失败:', error);
      // 异常时使用默认数据
      this.setData({
        conferencesList: [{ id: null, name: '全部会议' }]
      });
    });
  },

  /**
   * 加载图片数据（优化版本，支持缓存）
   */
  loadImagesData(forceReload = false) {
    // 如果已经加载过数据且不是强制重新加载，则直接使用缓存数据进行搜索分页
    if (this.data.dataLoaded && !forceReload) {
      this.performLocalSearch();
      return Promise.resolve();
    }

    this.setData({ loading: true });

    // 使用真实后端接口获取所有数据进行缓存
    return getImagesList().then(response => {
      if (response.code === 0 && response.data && response.data.list) {
        this.setData({
          imagesList: response.data.list, // 缓存完整数据
          dataLoaded: true, // 标记数据已加载
          loading: false
        }, () => {
          this.performLocalSearch(); // 基于缓存数据进行本地筛选分页
        });
      } else {
        // 即使响应异常，也尝试使用响应中的数据
        const dataList = response.data?.list || [];
        this.setData({
          imagesList: dataList,
          dataLoaded: true,
          loading: false
        }, () => {
          this.performLocalSearch();
        });
      }
    }).catch(error => {
      console.error('API调用失败:', error);
      // 发生错误时显示空数据
      this.setData({
        imagesList: [],
        dataLoaded: true,
        loading: false
      }, () => {
        this.performLocalSearch();
      });
    });
  },

  /**
   * 本地筛选和分页（基于缓存数据）
   */
  performLocalSearch() {
    const { imagesList, currentPage, pageSize, selectedConferenceId } = this.data;
    let filteredData = [...imagesList];
    
    // 会议筛选
    if (selectedConferenceId !== null) {
      filteredData = filteredData.filter(item => item.conferenceId === selectedConferenceId);
    }
    
    // 计算分页
    const totalCount = filteredData.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = filteredData.slice(startIndex, endIndex);
    
    this.setData({
      filteredImagesList: paginatedData,
      totalCount,
      totalPages: Math.max(totalPages, 1)
    });
  },

  /**
   * 选择会议
   */
  onConferenceSelect(e) {
    const index = e.detail.value;
    const selectedConference = this.data.conferencesList[index];
    
    this.setData({
      selectedConferenceId: selectedConference.id,
      selectedConferenceName: selectedConference.name,
      currentPage: 1, // 重置到第一页
      conferencePickerOpen: false, // 选择完成后关闭picker状态
      scrollTop: 1
    }, () => {
      this.performLocalSearch();
      setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
    });
  },

  /**
   * 会议picker打开时
   */
  onConferencePickerOpen() {
    this.setData({
      conferencePickerOpen: true
    });
  },

  /**
   * 取消选择会议
   */
  onConferenceSelectorCancel() {
    this.setData({
      conferencePickerOpen: false
    });
  },

  /**
   * 清空筛选条件
   */
  clearFilters() {
    this.setData({
      selectedConferenceId: null,
      selectedConferenceName: '全部会议',
      currentPage: 1,
      conferencePickerOpen: false, // 重置picker状态
      scrollTop: 1
    }, () => {
      this.performLocalSearch();
      setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
    });
  },

  /**
   * 分页事件处理
   */
  onPageChange(e) {
    const currentPage = e.detail.page;
    this.setData({
      currentPage,
      scrollTop: 1
    }, () => {
      this.performLocalSearch();
      setTimeout(() => { this.setData({ scrollTop: 0 }); }, 0);
    });
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    // 重置状态
    this.setData({
      selectedConferenceId: null,
      selectedConferenceName: '全部会议',
      currentPage: 1,
      dataLoaded: false,
      conferencePickerOpen: false // 重置picker状态
    });
    
    // 重新加载数据
    Promise.all([
      this.loadImagesData(true), // 强制重新加载图片数据
      this.loadConferencesList() // 重新加载会议列表
    ]).then(() => {
      // 停止下拉刷新动画
      const pullRefresh = this.selectComponent('#pullRefresh');
      if (pullRefresh) {
        pullRefresh.finishRefresh(true);
      }
      wx.showToast({
        title: '刷新成功',
        icon: 'success',
        duration: 1500
      });
    }).catch(error => {
      console.error('刷新失败:', error);
      // 停止下拉刷新动画
      const pullRefresh = this.selectComponent('#pullRefresh');
      if (pullRefresh) {
        pullRefresh.finishRefresh(false);
      }
      wx.showToast({
        title: '刷新失败',
        icon: 'error',
        duration: 2000
      });
    });
  },

  /**
   * 图片点击事件
   */
  onImageTap(e) {
    const { imagePath } = e.currentTarget.dataset;
    if (imagePath) {
      // 预览图片
      wx.previewImage({
        current: imagePath,
        urls: [imagePath]
      });
    }
  },

  /**
   * 保存图片到相册（处理权限与下载）
   */
  // 已移除“保存到相册”按钮逻辑，保留长按保存

  /**
   * 页面卸载时清理
   */
  onUnload() {
    // 清理定时器或其他资源
  }
}); 