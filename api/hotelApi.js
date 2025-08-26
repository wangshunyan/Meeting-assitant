// 封装酒店管理相关的API接口

import { request } from '../static/utils/request.js';

/**
 * 获取酒店列表
 * @returns {Promise} 返回酒店列表数据
 */
export function getHotelList() {
  // 对接后端 /hotels/exportHotels 接口，一次性获取所有数据
  return request({
    url: '/hotels/exportHotels', // 使用导出接口获取全部酒店数据
    method: 'GET',
    hideLoading: true // 不显示加载提示
  }).then(response => {
    // 检查返回的数据是否为数组
    if (Array.isArray(response)) {
      // 后端返回的字段是 hotelName, hotelAddress, contactPhone
      // 小程序页面使用的是 name, address, phone，这里需要转换一下
      const transformedData = response.map(item => ({
        id: item.hotelId,
        name: item.hotelName,
        address: item.hotelAddress,
        phone: item.contactPhone
      }));

      // 返回简化的数据结构，让前端完全负责筛选和分页
      return {
        code: 0,
        data: {
          list: transformedData,
          total: transformedData.length
        },
        message: '获取成功'
      };
    } else {
      console.error('获取酒店列表失败，返回数据格式不正确', response);
      return {
        code: -1,
        data: { list: [], total: 0 },
        message: '数据格式错误'
      };
    }
  }).catch(error => {
    console.error('获取酒店列表异常:', error);
    // 网络请求失败时，可以考虑返回一个错误提示或备用数据
    return {
      code: -1,
      data: { list: [], total: 0 },
      message: error.message || '网络请求失败'
    };
  });
}

// 导出Mock数据生成函数（开发阶段使用）
export function generateMockHotels() {
  return [
    {
      id: 1,
      name: '北京国际会议中心酒店',
      address: '北京市朝阳区北辰东路8号',
      phone: '010-84985588'
    },
    {
      id: 2,
      name: '上海外滩万怡酒店',
      address: '上海市黄浦区中山东一路559号',
      phone: '021-63396666'
    },
    {
      id: 3,
      name: '广州白天鹅宾馆',
      address: '广州市荔湾区沙面南街1号',
      phone: '020-81886968'
    },
    {
      id: 4,
      name: '深圳华侨城洲际大酒店',
      address: '深圳市南山区华侨城深南大道9009号',
      phone: '0755-33993888'
    },
    {
      id: 5,
      name: '成都太古里博舍',
      address: '成都市锦江区中纱帽街8号',
      phone: '028-67111999'
    },
    {
      id: 6,
      name: '杭州西子湖四季酒店',
      address: '杭州市西湖区灵隐路5号',
      phone: '0571-88298888'
    },
    {
      id: 7,
      name: '南京金陵饭店',
      address: '南京市鼓楼区中山东路2号',
      phone: '025-84711888'
    },
    {
      id: 8,
      name: '苏州园林东山别墅',
      address: '苏州市姑苏区东山镇环湖路88号',
      phone: '0512-66788888'
    },
    {
      id: 9,
      name: '西安钟楼饭店',
      address: '西安市碑林区东大街110号',
      phone: '029-87600000'
    },
    {
      id: 10,
      name: '厦门海景花园酒店',
      address: '厦门市思明区环岛路123号',
      phone: '0592-2023333'
    }
  ];
} 