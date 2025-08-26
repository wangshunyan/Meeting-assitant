// 封装用户类型管理相关的API接口

import { request } from '../static/utils/request.js';

/**
 * 获取用户类型列表
 * @returns {Promise} 返回用户类型列表数据
 */
export const getParticipantTypeList = () => {
  // 使用真实后端接口
  return request({
    url: '/participantTypes/selectAll',
    method: 'GET',
    hideLoading: true
  }).then(response => {
    // 转换后端数据格式为前端期望的格式
    if (Array.isArray(response)) {
      const transformedList = response.map(item => ({
        typeName: item.typeName,
        description: item.description || ''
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
    console.error('获取用户类型列表失败:', error);
    // 当接口失败时，使用模拟数据作为备用
    const mockData = generateMockParticipantTypes();
    return {
      code: 0,
      data: {
        list: mockData,
        total: mockData.length
      },
      message: '获取成功（模拟数据）'
    };
  });
};

/**
 * 生成模拟用户类型数据（备用数据，当后端接口失败时使用）
 * @returns {Array} 用户类型列表
 */
export function generateMockParticipantTypes() {
  const types = [
    { typeName: '学生', description: '适用于在校学生' },
    { typeName: '老师', description: '适用于教师人员' },
    { typeName: '专家学者', description: '邀请的专家学者' },
    { typeName: '企业代表', description: '企业单位参会代表' },
    { typeName: '政府官员', description: '政府部门工作人员' }
  ];
  return types;
} 