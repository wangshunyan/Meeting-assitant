// 封装用户类型收费管理相关的API接口

import { request } from '../static/utils/request.js';

/**
 * 获取用户类型收费列表
 * @returns {Promise} 用户类型收费列表数据
 */
export function getConferenceTypeFeesList() {
  // 调用后端分页查询接口，一次性获取所有数据
  return request({
    url: '/conferenceTypeFees/pageSelect',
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
      const transformedData = list.map(item => {
        return {
          conferenceName: item.conferences ? item.conferences.conferenceName : '',
          typeName: item.participantTypes ? item.participantTypes.typeName : '',
          feeAmount: item.feeAmount || 0
        };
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
    console.error('获取用户类型收费列表失败:', error);
    // 当接口失败时，使用模拟数据作为备用
    const mockData = generateMockConferenceTypeFees();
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
 * 生成模拟用户类型收费数据（备用数据，当后端接口失败时使用）
 * @returns {Array} 用户类型收费列表
 */
export function generateMockConferenceTypeFees() {
  const conferences = ['2025年全国学术交流大会', '科技创新论坛2025', '教育发展研讨会', '医学前沿会议'];
  const types = ['学生', '老师', '专家学者', '企业代表'];
  const baseFees = [300, 500, 800, 1000];
  
  return Array.from({ length: 12 }, (_, index) => {
    const conferenceIndex = index % conferences.length;
    const typeIndex = index % types.length;
    
    return {
      conferenceName: conferences[conferenceIndex],
      typeName: types[typeIndex],
      feeAmount: baseFees[typeIndex] + Math.floor(Math.random() * 200)
    };
  });
} 