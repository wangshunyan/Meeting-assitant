// 封装管理员相关的API接口

import { request } from '../static/utils/request.js';

/**
 * 管理员登录
 * @param {string} username - 管理员用户名
 * @param {string} password - 管理员密码
 * @returns {Promise<any>}
 */
export const adminLogin = (username, password) => {
  const param = {
    username: username,
    passwordHash: password
  };

  return request({
    url: '/adminAccounts/login',
    method: 'POST',
    data: param,
    hideLoading: true // 登录时不显示加载提示
  });
};

/**
 * 获取当前登录管理员信息
 * @returns {Promise<any>} 返回当前管理员信息，包含角色信息
 */
export const getCurrentUser = () => {
  return request({
    url: '/adminAccounts/currentUser',
    method: 'GET',
    data: {},
    hideLoading: true // 获取用户信息时不显示加载提示
  });
};

/**
 * 根据管理员类型获取菜单
 * @param {number} adminType 管理员类型，通过isSuperAdmin字段传递
 * @returns {Promise<any>} 返回对应的菜单项
 */
export const getMenuByAdminType = (adminType) => {
  return request({
    url: '/menuAdminType/getMenuByAdminType',
    method: 'GET',
    data: { adminType },
    hideLoading: true
  });
};

/**
 * 管理员登出
 * @returns {Promise<any>} 
 */
export const adminLogout = () => {
  return request({
    url: '/adminAccounts/logout',
    method: 'POST',
    data: {},
    hideLoading: true // 退出登录时不显示加载提示
  });
};

/**
 * 获取管理员信息（优先从缓存获取，缓存不存在则请求接口）
 * @returns {Promise<any>}
 */
export const getAdminInfo = () => {
  const adminInfo = wx.getStorageSync('admin_info');
  
  if (!adminInfo) {
    return getCurrentUser();
  }
  
  return Promise.resolve({
    ...adminInfo,
    lastLoginTime: new Date(adminInfo.loginTime).toLocaleString()
  });
};

/**
 * 获取管理员列表（获取所有数据，前端分页）
 * @returns {Promise} 返回管理员列表数据
 */
export function getAdminList() {
  // 一次性获取所有数据
  return request({
    url: '/adminAccounts/pageSelect',
    method: 'GET',
    data: {
      page: 1,
      size: 3000
    },
    hideLoading: true
  }).then(response => {
    let list = [];
    if (Array.isArray(response)) {
      list = response;
    } else if (response && Array.isArray(response.records)) {
      list = response.records;
    } else if (response && Array.isArray(response.list)) {
      list = response.list;
    } else if (response && Array.isArray(response.data)) {
      list = response.data;
    } else {
      return {
        code: -1,
        data: { list: [] },
        message: '数据格式错误'
      };
    }

    const transformedList = list.map(item => ({
      id: item.adminId || item.id,
      username: item.username || item.adminName || item.name,
      adminType: item.isSuperAdmin !== undefined ? item.isSuperAdmin : (item.adminType !== undefined ? item.adminType : item.role),
      adminTypeText: getAdminTypeText(item.isSuperAdmin !== undefined ? item.isSuperAdmin : (item.adminType !== undefined ? item.adminType : item.role))
    }));

    return {
      code: 0,
      data: {
        list: transformedList
      },
      message: '获取成功'
    };
  }).catch(error => {
    console.error('获取管理员列表失败:', error);
    return {
      code: -1,
      data: { list: [] },
      message: error.message || '网络请求失败'
    };
  });
}

/**
 * 获取管理员类型文本
 * @param {number} adminType - 管理员类型数值
 * @returns {string} 管理员类型文本
 */
function getAdminTypeText(adminType) {
  const typeMap = {
    0: '超级管理员', // 备用
    1: '车辆管理员',
    2: '收费管理员',
    3: '图片管理员',
    4: '住宿管理员'
  };
  return typeMap[adminType] || '未知类型';
}

/**
 * 发送短信验证码
 * @param {string} phone 手机号
 */
export function sendSmsCode(phone) {
  return request({
    url: '/sms/sendCode',
    method: 'post',
    data: { phone },
    hideLoading: true // 发送验证码时不显示加载提示
  });
}

/**
 * 校验短信验证码
 * @param {string} phone 手机号
 * @param {string} code 验证码
 */
export function checkSmsCode(phone, code) {
  return request({
    url: '/sms/check-sms-code',
    method: 'post',
    data: { phone, code },
    hideLoading: true // 校验验证码时不显示加载提示
  });
}

/**
 * 通过短信验证码修改密码
 * @param {string} phone 手机号 (即用户名)
 * @param {string} newPassword 新密码
 */
export function changePasswordViaSms(phone, newPassword) {
  return request({
    url: '/adminAccounts/change-password-via-sms',
    method: 'POST',
    data: {
      phone: phone,
      newPassword: newPassword
    },
    hideLoading: true // 修改密码时不显示加载提示
  });
}

 