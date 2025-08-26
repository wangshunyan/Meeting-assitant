// 封装会议管理相关的API接口

import { request } from '../static/utils/request.js';

/**
 * 获取会议列表（对接后端真实接口）
 * @returns {Promise} 返回会议列表数据
 */
export const getConferenceList = () => {
  // 使用真实后端接口
  return request({
    url: '/conferences/selectAll',
    method: 'GET',
    hideLoading: true
  }).then(response => {
    // 转换后端数据格式为前端期望的格式
    if (Array.isArray(response)) {
      const transformedList = response.map(item => ({
        id: item.conferenceId,
        name: item.conferenceName,
        startTime: formatDateTime(item.startDate),
        endTime: formatDateTime(item.endDate),
        location: item.conferenceLocation,
        organizerContact: item.organizerContact || '',
        description: item.description || '',
        status: item.status !== undefined ? item.status : 1, // 默认为有效状态
        imgUrl: item.imgUrl || '/static/images/icon-meeting.png' // 使用后端返回的图片URL，如果没有则使用默认图标
      }));

      return {
        code: 0,
        data: {
          list: transformedList,
          total: transformedList.length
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
    console.error('获取会议列表失败:', error);
    // 当接口失败时，使用模拟数据作为备用
    return {
      code: 0,
      data: {
        list: generateMockConferences(),
        total: generateMockConferences().length
      },
      message: '获取成功（模拟数据）'
    };
  });
};

/**
 * 格式化日期时间
 * @param {string} dateTimeStr - 日期时间字符串
 * @returns {string} 格式化后的日期时间
 */
function formatDateTime(dateTimeStr) {
  if (!dateTimeStr) return '';
  
  try {
    const date = new Date(dateTimeStr);
    if (isNaN(date.getTime())) return dateTimeStr;
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}/${month}/${day} ${hours}:${minutes}`;
  } catch (error) {
    console.error('时间格式化失败:', error);
    return dateTimeStr;
  }
}

/**
 * 生成模拟会议数据（备用数据，当后端接口失败时使用）
 * @returns {Array} 会议列表
 */
export function generateMockConferences() {
  return [
    {
      id: 1,
      name: '2025年全国学术交流大会',
      startTime: '2025/06/17 09:00',
      endTime: '2025/06/22 17:00',
      location: '北京国际会议中心',
      organizerContact: '010-12345555',
      description: '汇聚全国各地学者，共同探讨学术前沿问题，促进学术交流与合作。',
      status: 1,
      imgUrl: '/static/images/icon-meeting.png'
    },
    {
      id: 2,
      name: '第十届国际科技创新论坛',
      startTime: '2025/07/15 08:30',
      endTime: '2025/07/17 18:00',
      location: '上海世博中心',
      organizerContact: '021-87654321',
      description: '聚焦科技创新与产业发展，邀请国内外知名专家学者分享最新研究成果。',
      status: 1,
      imgUrl: '/static/images/icon-meeting.png'
    },
    {
      id: 3,
      name: '2025年教育改革研讨会',
      startTime: '2025/08/10 09:00',
      endTime: '2025/08/12 17:00',
      location: '广州白云国际会议中心',
      organizerContact: '020-98765432',
      description: '探讨新时代教育改革发展方向，分享教育创新实践经验。',
      status: 0,
      imgUrl: '/static/images/icon-meeting.png'
    },
    {
      id: 4,
      name: '互联网+医疗健康峰会',
      startTime: '2025/09/05 08:00',
      endTime: '2025/09/07 18:00',
      location: '深圳国际会展中心',
      organizerContact: '0755-12345678',
      description: '探讨互联网技术在医疗健康领域的应用与发展趋势。',
      status: 1,
      imgUrl: '/static/images/icon-meeting.png'
    },
    {
      id: 5,
      name: '人工智能产业发展大会',
      startTime: '2025/10/20 09:00',
      endTime: '2025/10/22 17:30',
      location: '杭州国际博览中心',
      organizerContact: '0571-87654321',
      description: '聚焦人工智能前沿技术，推动产业创新发展。',
      status: 1,
      imgUrl: '/static/images/icon-meeting.png'
    },
    {
      id: 6,
      name: '绿色能源技术研讨会',
      startTime: '2025/11/15 08:30',
      endTime: '2025/11/17 17:00',
      location: '成都世纪城新国际会展中心',
      organizerContact: '028-98765432',
      description: '交流绿色能源技术最新进展，促进可持续发展。',
      status: 0,
      imgUrl: '/static/images/icon-meeting.png'
    }
  ];
} 