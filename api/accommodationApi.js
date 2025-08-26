// 封装住宿管理相关的API接口

import { request } from '../static/utils/request.js';

/**
 * 格式化日期时间，去除秒部分
 * @param {string} dateTime - 原始日期时间字符串
 * @returns {string} 格式化后的日期时间（不含秒）
 */
function formatDateToMinutes(dateTime) {
  if (!dateTime) return '';
  
  // 如果时间格式包含秒，去除秒部分
  if (dateTime.includes(':') && dateTime.split(':').length === 3) {
    return dateTime.substring(0, dateTime.lastIndexOf(':'));
  }
  
  return dateTime;
}

/**
 * 获取住宿记录列表（对接后端真实接口）
 * @param {Object} params - 查询参数
 * @param {boolean} params.hideLoading - 是否隐藏加载提示
 * @returns {Promise} 返回住宿记录列表数据
 */
export function getAccommodationList(params = {}) {
  // 获取所有数据，筛选和分页在前端页面处理
  return request({
    url: '/accommodationBookings/exportBookingInfor',
    method: 'GET',
    hideLoading: true  // 不显示加载提示
  }).then(response => {
    // 转换后端返回的数据格式为小程序期望的格式
    if (Array.isArray(response)) {
      const transformedData = response.map(item => ({
        id: item.bookingId,
        hotelId: item.hotelId,
        hotelName: item.hotels ? item.hotels.hotelName : '',
        participantId: item.participantId,
        participantName: item.participants ? item.participants.fullName : '',
        gender: item.participants ? item.participants.gender : null,
        genderText: item.participants ? (item.participants.gender === 1 ? '女' : (item.participants.gender === 0 ? '男' : '')) : '',
        idCardNumber: item.participants ? item.participants.idCardNumber : '',
        roomNumber: item.roomNumber,
        checkInDate: formatDateToMinutes(item.checkInDate),
        checkOutDate: formatDateToMinutes(item.checkOutDate)
      }));

      return {
        code: 0,
        data: {
          list: transformedData,
          total: transformedData.length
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
    console.error('获取住宿列表失败:', error);
    return {
      code: -1,
      data: { list: [], total: 0 },
      message: error.message || '网络请求失败'
    };
  });
}

/**
 * 获取酒店选项列表（对接后端真实接口）
 * @returns {Promise} 返回酒店选项列表
 */
export function getHotelOptions() {
  return request({
    url: '/hotels/selectAllHotelName',
    method: 'GET',
    hideLoading: true  // 不显示加载提示
  }).then(response => {
    // 转换后端返回的数据格式为小程序期望的格式
    if (Array.isArray(response)) {
      const transformedData = response.map(item => ({
        id: item.hotelId,
        name: item.hotelName
      }));
      
      return {
        code: 0,
        data: transformedData,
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
    console.error('获取酒店选项失败:', error);
    return {
      code: -1,
      data: [],
      message: error.message || '网络请求失败'
    };
  });
}

/**
 * 生成模拟酒店数据（备用数据，当后端接口失败时使用）
 * @returns {Array} 酒店选项列表
 */
export function generateMockHotels() {
  return [
    { id: 1, name: '北京国际会议中心酒店' },
    { id: 2, name: '上海外滩万怡酒店' },
    { id: 3, name: '广州白天鹅宾馆' },
    { id: 4, name: '深圳华侨城洲际大酒店' },
    { id: 5, name: '成都太古里博舍' },
    { id: 6, name: '杭州西子湖四季酒店' },
    { id: 7, name: '南京金陵饭店' },
    { id: 8, name: '苏州园林东山别墅' }
  ];
}

/**
 * 生成模拟住宿记录数据（备用数据，当后端接口失败时使用）
 * @returns {Array} 住宿记录列表
 */
export function generateMockAccommodations() {
  const hotels = generateMockHotels();
  const participants = [
    { id: 1, name: '王五', gender: 0, genderText: '男', idCardNumber: '110101199001011234' },
    { id: 2, name: '张三', gender: 0, genderText: '男', idCardNumber: '110101199002022345' },
    { id: 3, name: '李四', gender: 1, genderText: '女', idCardNumber: '110101199003033456' },
    { id: 4, name: '赵六', gender: 0, genderText: '男', idCardNumber: '110101199004044567' },
    { id: 5, name: '钱七', gender: 1, genderText: '女', idCardNumber: '110101199005055678' },
    { id: 6, name: '孙八', gender: 0, genderText: '男', idCardNumber: '110101199006066789' },
    { id: 7, name: '周九', gender: 1, genderText: '女', idCardNumber: '110101199007077890' },
    { id: 8, name: '吴十', gender: 0, genderText: '男', idCardNumber: '110101199008088901' }
  ];
  const accommodations = [];
  
  // 生成更多模拟数据用于分页测试
  for (let i = 0; i < 23; i++) {
    const hotel = hotels[i % hotels.length];
    const participant = participants[i % participants.length];
    
    accommodations.push({
      id: i + 1,
      hotelId: hotel.id,
      hotelName: hotel.name,
      participantId: participant.id,
      participantName: participant.name,
      gender: participant.gender,
      genderText: participant.genderText,
      idCardNumber: participant.idCardNumber,
      roomNumber: (1200 + i).toString(),
      checkInDate: `2025/06/${13 + Math.floor(i/3)} 00:00`,
      checkOutDate: `2025/06/${15 + Math.floor(i/3)} 00:00`
    });
  }
  
  return accommodations;
} 