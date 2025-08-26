// 封装车辆管理相关的API接口

import { request } from '../static/utils/request.js';

/**
 * 获取车辆列表（对接后端真实接口）
 * @returns {Promise}
 */
export const getVehicleList = () => {
  // 调用后端导出接口一次性获取所有车辆数据
  return request({
    url: '/vehicles/selectAllVehicle', // 后端查询接口
    method: 'GET',
    hideLoading: true
  })
    .then(response => {
      if (Array.isArray(response)) {
        // 转换后端字段到小程序字段格式
        const transformedData = response.map(item => ({
          id: item.vehicleId,
          licensePlate: item.licensePlate,
          vehicleType: item.vehicleType,
          capacity: item.capacity,
          driverName: item.driverName,
          driverPhone: item.driverPhone,
          remark: item.notes
        }));

        return {
          code: 0,
          data: {
            list: transformedData,
            total: transformedData.length
          },
          message: '获取成功'
        };
      }
      // 数据格式不符合预期时，使用模拟数据兜底
      const mockData = generateMockVehicles();
      return {
        code: 2001,
        data: {
          list: mockData,
          total: mockData.length
        },
        message: '数据格式错误，使用模拟数据'
      };
    })
    .catch(err => {
      console.error('获取车辆列表失败:', err);
      // 请求失败时返回模拟数据兜底
      const mockData = generateMockVehicles();
      return {
        code: -1,
        data: {
          list: mockData,
          total: mockData.length
        },
        message: err.message || '网络请求失败，使用模拟数据'
      };
    });
};

/**
 * 生成车辆管理模拟数据
 */
function generateMockVehicles() {
  return [
    {
      id: 1,
      licensePlate: '京A12345',
      vehicleType: '中型客车',
      capacity: 25,
      driverName: '张师傅',
      driverPhone: '13800138001',
      remark: '车况良好，适合长途出行'
    },
    {
      id: 2,
      licensePlate: '京B67890',
      vehicleType: '小型客车',
      capacity: 7,
      driverName: '李师傅',
      driverPhone: '13800138002',
      remark: ''
    },
    {
      id: 3,
      licensePlate: '沪C11111',
      vehicleType: '大型客车',
      capacity: 50,
      driverName: '王师傅',
      driverPhone: '13800138003',
      remark: '新车，设施齐全'
    },
    {
      id: 4,
      licensePlate: '粤D22222',
      vehicleType: '中型客车',
      capacity: 30,
      driverName: '赵师傅',
      driverPhone: '13800138004',
      remark: '经验丰富的司机'
    },
    {
      id: 5,
      licensePlate: '川E33333',
      vehicleType: '小型客车',
      capacity: 9,
      driverName: '刘师傅',
      driverPhone: '13800138005',
      remark: '舒适度高'
    },
    {
      id: 6,
      licensePlate: '鲁F44444',
      vehicleType: '大型客车',
      capacity: 45,
      driverName: '陈师傅',
      driverPhone: '13800138006',
      remark: '安全可靠'
    },
    {
      id: 7,
      licensePlate: '苏G55555',
      vehicleType: '中型客车',
      capacity: 28,
      driverName: '杨师傅',
      driverPhone: '13800138007',
      remark: '服务周到'
    },
    {
      id: 8,
      licensePlate: '浙H66666',
      vehicleType: '小型客车',
      capacity: 8,
      driverName: '周师傅',
      driverPhone: '13800138008',
      remark: '车内环境优良'
    },
    {
      id: 9,
      licensePlate: '闽I77777',
      vehicleType: '大型客车',
      capacity: 55,
      driverName: '吴师傅',
      driverPhone: '13800138009',
      remark: '长途专线车辆'
    },
    {
      id: 10,
      licensePlate: '湘J88888',
      vehicleType: '中型客车',
      capacity: 32,
      driverName: '徐师傅',
      driverPhone: '13800138010',
      remark: '节能环保'
    }
  ];
} 