/**
 * 直播播放页面
 */

Page({
  data: {
    playUrl: '',
    liveTitle: '',
    streamName: '',
    conferenceName: '',
    viewerCount: undefined,
    isPlaying: false,
    isMuted: false,
    isVertical: true,
    overlayText: '正在连接...',
    showRetry: false
  },

  onLoad(options) {
    const { playUrl, title, streamName, viewerCount, conferenceName } = options;
    
    const parsedViewer = Number(viewerCount);
    this.setData({
      playUrl: decodeURIComponent(playUrl || ''),
      liveTitle: decodeURIComponent(title || '直播'),
      streamName: decodeURIComponent(streamName || ''),
      conferenceName: decodeURIComponent(conferenceName || ''),
      viewerCount: (viewerCount !== undefined && viewerCount !== '' && !isNaN(parsedViewer)) ? parsedViewer : undefined
    });

    // 获取播放器上下文
    this.livePlayerContext = wx.createLivePlayerContext('livePlayer', this);
    
    // 开始播放
    this.startPlay();
  },

  onShow() {
    // 页面显示时恢复播放
    if (this.livePlayerContext && this.data.isPlaying) {
      this.livePlayerContext.play();
    }
  },

  onHide() {
    // 页面隐藏时暂停播放
    if (this.livePlayerContext) {
      this.livePlayerContext.pause();
    }
  },

  onUnload() {
    // 页面卸载时停止播放
    if (this.livePlayerContext) {
      this.livePlayerContext.stop();
    }
  },
  
  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    console.log('触发下拉刷新');
    
    // 重新加载直播
    this.setData({
      overlayText: '正在刷新...',
      showRetry: false,
      isPlaying: false
    });
    
    // 先停止播放
    if (this.livePlayerContext) {
      this.livePlayerContext.stop();
    }
    
    // 延迟一下再重新开始播放，确保播放器状态重置
    setTimeout(() => {
      // 重新开始播放
      this.startPlay();
      
      // 刷新成功
      const pullRefresh = this.selectComponent('#pullRefresh');
      if (pullRefresh) {
        pullRefresh.finishRefresh(true);
      }
      
      // 显示刷新成功提示
      wx.showToast({
        title: '直播已刷新',
        icon: 'success',
        duration: 1500
      });
    }, 500);
  },

  /**
   * 开始播放
   */
  startPlay() {
    if (!this.data.playUrl) {
      this.setData({
        overlayText: '播放地址无效',
        showRetry: false
      });
      return;
    }

    this.setData({
      overlayText: '正在连接...',
      showRetry: false
    });

    if (this.livePlayerContext) {
      this.livePlayerContext.play({
        success: () => {
          // 播放成功
        },
        fail: (error) => {
          this.setData({
            overlayText: '播放失败',
            showRetry: true,
            isPlaying: false
          });
        }
      });
    }
  },

  /**
   * 播放器状态变化
   */
  onPlayerStateChange(e) {
    const { code } = e.detail;

    switch (code) {
      case 2001: // 连接成功
        this.setData({
          isPlaying: true,
          overlayText: '',
          showRetry: false
        });
        break;
      case 2002: // 开始播放
        this.setData({
          isPlaying: true,
          overlayText: '',
          showRetry: false
        });
        break;
      case 2003: // 网络接收到首个视频数据包
        this.setData({
          isPlaying: true,
          overlayText: '',
          showRetry: false
        });
        break;
      case 2004: // 视频播放开始
        this.setData({
          isPlaying: true,
          overlayText: '',
          showRetry: false
        });
        break;
      case 2005: // 视频播放进度
        // 正常播放中
        break;
      case 2006: // 视频播放结束
        this.setData({
          isPlaying: false,
          overlayText: '直播已结束',
          showRetry: true
        });
        break;
      case 2007: // 视频播放Loading
        this.setData({
          overlayText: '加载中...',
          showRetry: false
        });
        break;
      case 2008: // 解码器启动
        break;
      case -2301: // 网络断连，且经多次重连抢救无效
        this.setData({
          isPlaying: false,
          overlayText: '网络连接失败',
          showRetry: true
        });
        break;
      case -2302: // 获取加速拉流地址失败
        this.setData({
          isPlaying: false,
          overlayText: '获取播放地址失败',
          showRetry: true
        });
        break;
      default:
        if (code < 0) {
          this.setData({
            isPlaying: false,
            overlayText: `播放错误 (${code})`,
            showRetry: true
          });
        }
        break;
    }
  },

  /**
   * 播放器错误
   */
  onPlayerError(e) {
    this.setData({
      isPlaying: false,
      overlayText: '播放出错',
      showRetry: true
    });
  },

  /**
   * 网络状态
   */
  onNetStatus(e) {
    // 网络状态监听
  },

  /**
   * 切换播放/暂停
   */
  togglePlay() {
    if (!this.livePlayerContext) return;

    if (this.data.isPlaying) {
      this.livePlayerContext.pause({
        success: () => {
          this.setData({
            isPlaying: false,
            overlayText: '已暂停'
          });
        }
      });
    } else {
      this.livePlayerContext.play({
        success: () => {
          this.setData({
            isPlaying: true,
            overlayText: ''
          });
        }
      });
    }
  },

  /**
   * 切换静音
   */
  toggleMute() {
    const newMuteState = !this.data.isMuted;
    this.setData({
      isMuted: newMuteState
    });
    wx.showToast({
      title: newMuteState ? '已静音' : '已取消静音',
      icon: 'none'
    });
  },

  /**
   * 切换屏幕方向
   */
  switchOrientation() {
    const newOrientation = this.data.isVertical ? 'horizontal' : 'vertical';
    
    this.setData({
      isVertical: !this.data.isVertical
    });

    // 重新创建播放器以应用新的方向设置
    setTimeout(() => {
      this.startPlay();
    }, 100);
  },

  /**
   * 重试播放
   */
  retryPlay() {
    this.startPlay();
  },

  /**
   * 返回上一页
   */
  goBack() {
    wx.navigateBack();
  }
});