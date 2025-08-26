// 封装通知管理相关的API接口

import { request } from '../static/utils/request.js';

/**
 * 获取通知列表
 * @returns {Promise} 通知列表数据
 */
export function getNotificationsList() {
  // 调用后端分页查询接口，一次性获取所有数据
  return request({
    url: '/notifications/pageSelect',
    method: 'GET',
    data: {
      page: 1,
      size: 3000 // 设置一个大的数值，一次性获取所有数据
    },
    hideLoading: true  // 不显示加载提示
  }).then(response => {
    // 统一兼容多种分页返回格式
    let list = [];
    let total = 0;
    if (Array.isArray(response)) {
      list = response;
      total = list.length;
    } else if (response && Array.isArray(response.records)) {
      list = response.records;
      total = response.total || list.length;
    } else if (response && Array.isArray(response.list)) {
      list = response.list;
      total = response.total || list.length;
    } else if (response && response.data) {
      if (Array.isArray(response.data)) {
        list = response.data;
        total = response.total || list.length;
      } else if (Array.isArray(response.data.records)) {
        list = response.data.records;
        total = response.data.total || list.length;
      } else if (Array.isArray(response.data.list)) {
        list = response.data.list;
        total = response.data.total || list.length;
      } else if (Array.isArray(response.data.rows)) {
        list = response.data.rows;
        total = response.data.total || list.length;
      }
    }

    // 转换后端返回的数据格式为小程序期望的格式
    if (Array.isArray(list)) {
      const transformedData = list.map((item, index) => {
        
        // 格式化发送时间
        let formattedSentAt = '';
        if (item.sentAt) {
          // iOS兼容的日期处理
          let date;
          if (typeof item.sentAt === 'string') {
            // 将各种日期字符串格式转换为iOS兼容的格式
            const dateStr = item.sentAt.replace(/[-]/g, '/').replace('T', ' ').split('.')[0];
            date = new Date(dateStr);
          } else {
            date = new Date(item.sentAt);
          }
          
          if (!isNaN(date.getTime())) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            formattedSentAt = `${year}/${month}/${day} ${hours}:${minutes}`;
          }
        }

        // 从HTML消息中提取图片URL
        let images = [];
        let videos = []; // 新增：存储视频链接
        let cleanMessage = item.message || '';
        
        if (cleanMessage) {
          // 使用正则表达式提取img标签中的src属性
          const imgRegex = /<img[^>]+src\s*=\s*["']([^"']+)["'][^>]*>/gi;
          let match;
          while ((match = imgRegex.exec(cleanMessage)) !== null) {
            images.push(match[1]);
          }
          
          // 新增：提取视频链接
          // 匹配常见的视频扩展名
          const videoRegex = /(https?:\/\/[^\s'"]+\.(mp4|m3u8|mov|avi|wmv|flv|mkv))[^\s'"]*/gi;
          let videoMatch;
          while ((videoMatch = videoRegex.exec(cleanMessage)) !== null) {
            videos.push(videoMatch[1]);
          }
        }
        
        // 检测是否为紧急通知（检查红色文字）
        let isUrgent = false;
        if (cleanMessage) {
          // 检查是否包含红色样式的文字
          const redTextRegex = /<[^>]*style\s*=\s*["'][^"']*color\s*:\s*rgb\s*\(\s*230\s*,\s*0\s*,\s*0\s*\)[^"']*["'][^>]*>|<[^>]*style\s*=\s*["'][^"']*color\s*:\s*red[^"']*["'][^>]*>/i;
          isUrgent = redTextRegex.test(cleanMessage);
        }

        const transformedItem = {
          title: item.title || '',
          message: item.message || '',
          userTypeName: item.participantTypes ? item.participantTypes.typeName : '',
          conferenceName: item.conferences ? item.conferences.conferenceName : '',
          sentAt: formattedSentAt,
          images: images,
          videos: videos, // 新增视频字段
          isUrgent: isUrgent
        };
        
        return transformedItem;
      });

      // 返回简化的数据结构，让前端完全负责筛选和分页
      return {
        code: 0,
        data: {
          list: transformedData,
          total: total || transformedData.length
        },
        message: '获取成功'
      };
    } else {
      return {
        code: -1,
        data: { list: [], total: 0 },
        message: '数据格式错误'
      };
    }
  }).catch(error => {
    console.error('获取通知列表失败:', error);
    // 当接口失败时，使用模拟数据作为备用
    const mockData = generateMockNotifications();
    return {
      code: 0,
      data: {
        list: mockData,
        total: mockData.length
      },
      message: '获取成功（模拟数据）'
    };
  });
}

/**
 * 获取会议和用户类型的多级选择数据
 * @returns {Promise} 多级选择数据
 */
export function getConferencesWithTypes() {
  return request({
    url: '/notifications/conferences-with-types',
    method: 'GET',
    hideLoading: true
  }).then(response => {
    // 转换后端数据格式为组件期望的格式
    let transformedData = [];
    
    if (Array.isArray(response)) {
      transformedData = response.map(item => {
        // 转换会议数据格式
        const conference = {
          conferenceId: item.id,
          conferenceName: item.label,
          participantTypes: []
        };
        
        // 转换用户类型数据格式
        if (Array.isArray(item.children)) {
          conference.participantTypes = item.children.map(child => ({
            typeId: child.id,
            typeName: child.label
          }));
        }
        
        return conference;
      });
    }
    
    return {
      code: 0,
      data: transformedData,
      message: '获取成功'
    };
  }).catch(error => {
    console.error('获取多级选择数据失败:', error);
    // 返回模拟数据
    return {
      code: 0,
      data: generateMockConferencesWithTypes(),
      message: '获取成功（模拟数据）'
    };
  });
}

/**
 * 生成模拟通知数据（备用数据，当后端接口失败时使用）
 * @returns {Array} 通知列表
 */
export function generateMockNotifications() {
  const titles = ['系统公告', '温馨提示', '重要通知', '更新信息', '活动预告'];
  const messages = [
    '请各参会人员注意查看会议安排，若有疑问请及时联系会务组，谢谢大家！',
    '报名截止时间临近，请尽快完成报名手续',
    '会议地点已更新，请查看最新安排',
    '请完成缴费手续，确保顺利参会',
    '感谢您的参与，期待与您相见'
  ];
  const conferences = ['第三届全国中医骨伤科学专业本科学生临床技能竞赛', '第十届国际科技创新论坛', '2025年教育改革研讨会'];
  const types = ['学生', '老师', '专家学者'];
  
  // 示例图片URL
  const sampleImages = [
    'https://via.placeholder.com/300x200/4CAF50/white?text=会议通知',
    'https://via.placeholder.com/300x200/2196F3/white?text=重要提醒',
    'https://via.placeholder.com/300x200/FF9800/white?text=活动安排',
    'https://via.placeholder.com/300x200/9C27B0/white?text=缴费通知',
    'https://via.placeholder.com/300x200/F44336/white?text=紧急通知'
  ];
  
  // 新增：示例视频URL
  const sampleVideos = [
    'https://example.com/video1.mp4',
    'https://example.com/video2.mp4',
    'https://example.com/video3.mp4'
  ];

  return Array.from({ length: 20 }, (_, index) => {
    const title = titles[Math.floor(Math.random() * titles.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];
    const conferenceName = conferences[Math.floor(Math.random() * conferences.length)];
    const userTypeName = types[Math.floor(Math.random() * types.length)];
    
    // 生成24小时内的随机时间，使用iOS兼容的方式
    const now = new Date();
    const randomOffset = Math.floor(Math.random() * 86400000); // 24小时内随机毫秒数
    const randomDate = new Date(now.getTime() - randomOffset);
    
    const sentAt = `${randomDate.getFullYear()}/${String(randomDate.getMonth()+1).padStart(2,'0')}/${String(randomDate.getDate()).padStart(2,'0')} ${String(randomDate.getHours()).padStart(2,'0')}:${String(randomDate.getMinutes()).padStart(2,'0')}`;

    // 随机决定是否有图片（70%概率有图片）
    const hasImages = Math.random() > 0.3;
    let images = [];
    if (hasImages) {
      const imageCount = Math.floor(Math.random() * 3) + 1; // 1-3张图片
      images = Array.from({ length: imageCount }, () => 
        sampleImages[Math.floor(Math.random() * sampleImages.length)]
      );
    }
    
    // 新增：随机决定是否有视频（30%概率有视频）
    const hasVideos = Math.random() > 0.7;
    let videos = [];
    if (hasVideos) {
      const videoCount = Math.floor(Math.random() * 2) + 1; // 1-2个视频
      videos = Array.from({ length: videoCount }, () => 
        sampleVideos[Math.floor(Math.random() * sampleVideos.length)]
      );
    }
    
    // 随机决定是否为紧急通知（20%概率）
    const isUrgent = Math.random() < 0.2;

    return { 
      title, 
      message, 
      userTypeName, 
      conferenceName, 
      sentAt,
      images,
      videos, // 新增视频字段
      isUrgent
    };
  });
}

/**
 * 生成模拟多级选择数据
 * @returns {Array} 多级选择数据
 */
export function generateMockConferencesWithTypes() {
  return [
    {
      conferenceName: '2025年全国学术交流大会1',
      conferenceId: 1,
      participantTypes: [
        { typeId: 1, typeName: '学生' },
        { typeId: 2, typeName: '老师' }
      ]
    },
    {
      conferenceName: '第十届国际科技创新论坛',
      conferenceId: 2,
      participantTypes: [
        { typeId: 2, typeName: '老师' },
        { typeId: 3, typeName: '专家学者' }
      ]
    },
    {
      conferenceName: '2025年教育改革研讨会',
      conferenceId: 3,
      participantTypes: [
        { typeId: 1, typeName: '学生' },
        { typeId: 2, typeName: '老师' }
      ]
    }
  ];
}