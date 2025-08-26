// 封装图片管理相关的API接口

import { request } from '../static/utils/request.js';

/**
 * 获取图片列表
 * @returns {Promise} 返回图片列表数据
 */
export const getImagesList = () => {
  // 使用真实后端接口，一次性获取所有数据
  return request({
    url: '/files/pageSelect',
    method: 'GET',
    data: {
      page: 1,
      size: 3000 // 统一设置大数值，一次性获取所有数据
    },
    hideLoading: true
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

    if (list.length > 0) {
      const transformedList = list.map(item => ({
        id: item.id || item.fileId,
        conferenceName: item.conferences?.conferenceName || item.conferenceName || '未知会议',
        imagePath: item.imagePath || item.filePath || '',
        conferenceId: item.conferenceId
      }));
      // 返回简化的数据结构，让前端完全负责筛选和分页
      return {
        code: 0,
        data: {
          list: transformedList,
          total: total || transformedList.length
        },
        message: '获取成功'
      };
    } else {
      // 如果没有数据，使用模拟数据
      const mockImages = generateMockImages();
      return {
        code: 0,
        data: {
          list: mockImages,
          total: mockImages.length
        },
        message: '获取成功（模拟数据）'
      };
    }
  }).catch(error => {
    console.error('获取图片列表失败:', error);
    // 当接口失败时，使用模拟数据作为备用
    const mockImages = generateMockImages();
    return {
      code: 0,
      data: {
        list: mockImages,
        total: mockImages.length
      },
      message: '获取成功（模拟数据）'
    };
  });
};

/**
 * 获取所有会议列表（用于筛选）
 * @returns {Promise} 返回会议列表数据
 */
export const getAllConferences = () => {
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
        name: item.conferenceName
      }));

      return {
        code: 0,
        data: transformedList,
        message: '获取成功'
      };
    } else {
      return {
        code: -1,
        data: [],
        message: '数据格式错误'
      };
    }
  }).catch(error => {
    console.error('获取会议列表失败:', error);
    // 当接口失败时，使用模拟数据作为备用
    return {
      code: 0,
      data: generateMockConferences(),
      message: '获取成功（模拟数据）'
    };
  });
};

/**
 * 生成模拟图片数据（备用数据，当后端接口失败时使用）
 * @returns {Array} 图片列表
 */
export function generateMockImages() {
  return [
    {
      id: 1,
      conferenceName: '2025年全国学术交流大会',
      imagePath: 'https://picsum.photos/800/600?random=1',
      conferenceId: 1
    },
    {
      id: 2,
      conferenceName: '2025年全国学术交流大会', 
      imagePath: 'https://picsum.photos/800/600?random=2',
      conferenceId: 1
    },
    {
      id: 3,
      conferenceName: '第十届国际科技创新论坛',
      imagePath: 'https://picsum.photos/800/600?random=3',
      conferenceId: 2
    },
    {
      id: 4,
      conferenceName: '第十届国际科技创新论坛',
      imagePath: 'https://picsum.photos/800/600?random=4',
      conferenceId: 2
    },
    {
      id: 5,
      conferenceName: '2025年教育改革研讨会',
      imagePath: 'https://picsum.photos/800/600?random=5',
      conferenceId: 3
    },
    {
      id: 6,
      conferenceName: '互联网+医疗健康峰会',
      imagePath: 'https://picsum.photos/800/600?random=6',
      conferenceId: 4
    },
    {
      id: 7,
      conferenceName: '人工智能产业发展大会',
      imagePath: 'https://picsum.photos/800/600?random=7',
      conferenceId: 5
    },
    {
      id: 8,
      conferenceName: '绿色能源技术研讨会',
      imagePath: 'https://picsum.photos/800/600?random=8',
      conferenceId: 6
    }
  ];
}

/**
 * 生成模拟会议数据（备用数据，当后端接口失败时使用）
 * @returns {Array} 会议列表
 */
export function generateMockConferences() {
  return [
    { id: 1, name: '2025年全国学术交流大会' },
    { id: 2, name: '第十届国际科技创新论坛' },
    { id: 3, name: '2025年教育改革研讨会' },
    { id: 4, name: '互联网+医疗健康峰会' },
    { id: 5, name: '人工智能产业发展大会' },
    { id: 6, name: '绿色能源技术研讨会' }
  ];
} 