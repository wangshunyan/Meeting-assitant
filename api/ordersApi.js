import { request } from '../static/utils/request.js';

/**
 * 格式化时间为 YYYY/MM/DD HH:mm
 * @param {string} timeStr - 原始时间字符串
 * @returns {string} 格式化后的时间字符串
 */
function formatTime(timeStr) {
  if (!timeStr) return '';
  try {
    const date = new Date(timeStr);
    if (isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}/${month}/${day} ${hours}:${minutes}`;
  } catch (error) {
    return '';
  }
}

/**
 * 获取订单列表
 * @returns {Promise} 订单列表数据
 */
export function getOrdersList() {
  // 调用后端分页查询接口，一次性获取所有数据
  return request({
    url: '/orders/pageSelect',
    method: 'GET',
    data: {
      page: 1,
      size: 3000 // 设置一个大的数值，一次性获取所有数据
    },
    hideLoading: true // 不显示加载提示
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

    // 检查 list 是否为数组
    if (Array.isArray(list)) {
      const transformedData = list.map(item => {
        // 从 participants 中提取 fullName 和 taxIdNumber
        const participant = item.participants || {};
        // 严格检查 paymentStatus 的值
        let paymentStatus;
        if (item.paymentStatus === 1) {
          paymentStatus = '已支付';
        } else if (item.paymentStatus === 0) {
          paymentStatus = '未支付';
        } else {
          paymentStatus = '未知';
          console.warn(`无效的 paymentStatus 值: ${item.paymentStatus} (类型: ${typeof item.paymentStatus})，订单ID: ${item.orderId}`);
        }
        // orderId 现在应该已经在 request.js 中被处理为字符串了
        const orderId = String(item.orderId || '');
        
        // 订单数据处理完成

        return {
          orderId: orderId,
          paymentAmount: item.orderAmount || 0,
          paymentStatus: paymentStatus,
          paymentTime: formatTime(item.paymentTime), // 格式化时间
          fullName: participant.fullName || '',
          taxIdNumber: participant.taxIdNumber || ''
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
      console.error('响应数据不是数组:', response);
      return {
        code: -1,
        data: { list: [], total: 0 },
        message: '数据格式错误'
      };
    }
  }).catch(error => {
    console.error('获取订单列表失败:', error);
    return {
      code: -1,
      data: { list: [], total: 0 },
      message: '获取失败'
    };
  });
}