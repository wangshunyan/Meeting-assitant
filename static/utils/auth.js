/**
 * 权限检查工具
 * 用于验证用户是否登录、登录是否过期、是否有访问特定页面的权限
 */

import { getSessionCookie, getUserInfo, clearAuthData } from './user.js';
import { BASE_URL } from '../../api/config.js';  
import { adminLogout } from '../../api/adminApi.js';

/**
 * 检查用户是否登录，登录是否过期
 * @returns {boolean} 是否已登录且未过期
 */
export const checkLogin = () => {
  const sessionCookie = getSessionCookie();
  const userInfo = getUserInfo();
  
  if (!sessionCookie || !userInfo) {
    return false;
  }

  // 检查登录是否过期（8小时，与后端Session过期时间一致）
  const loginTime = userInfo.loginTime || 0;
  const now = Date.now();
  const expireTime = 8 * 60 * 60 * 1000; // 8小时
  
  if (now - loginTime > expireTime) {
    // 登录已过期，清除存储
    clearAuthData();
    return false;
  }

  return true;
};

/**
 * 功能页面登录检查（不检查权限，只检查登录状态）
 * 用于 /pages/common 下的功能页面，因为能访问说明后端已验证权限
 * @returns {boolean} 是否已登录且未过期
 */
export const checkFunctionPageAuth = () => {
  // 只检查登录状态，不检查具体权限
  if (!checkLogin()) {
    wx.showToast({
      title: '请先登录',
      icon: 'none', 
      duration: 2000,
      success: () => {
        setTimeout(() => {
          wx.reLaunch({
            url: '/pages/common/admin-login/login'
          });
        }, 2000);
      }
    });
    return false;
  }
  
  return true;
};

/**
 * 检查用户是否有权限访问特定页面
 * @param {number|Array<number>} requiredAdminTypes 需要的管理员类型，可以是单个类型或类型数组
 * @returns {boolean} 是否有权限
 */
export const checkAuth = (requiredAdminTypes) => {
  // 先检查是否登录
  if (!checkLogin()) {
    wx.showToast({
      title: '请先登录',
      icon: 'none',
      duration: 2000,
      success: () => {
        setTimeout(() => {
          wx.reLaunch({
            url: '/pages/common/admin-login/login'
          });
        }, 2000);
      }
    });
    return false;
  }

  // 获取用户信息
  const userInfo = getUserInfo();
  
  // 如果没有指定需要的管理员类型，则默认有权限（所有管理员都可以访问）
  if (!requiredAdminTypes) {
    return true;
  }

  // 将单个类型转换为数组
  const types = Array.isArray(requiredAdminTypes) ? requiredAdminTypes : [requiredAdminTypes];
  
  // 检查用户管理员类型是否在所需类型列表中
  if (!types.includes(userInfo.isSuperAdmin)) {
    wx.showToast({
      title: '没有访问权限',
      icon: 'none',
      duration: 2000
    });
    
    // 跳转到管理后台首页
    wx.redirectTo({
      url: '/pages/admin/dashboard/index'
    });
    return false;
  }

  return true;
};

/**
 * 更新用户登录时间，延长登录有效期
 */
export const updateLoginTime = () => {
  const userInfo = getUserInfo();
  if (userInfo) {
    userInfo.loginTime = Date.now();
    wx.setStorageSync('admin_info', userInfo);
    
    // 同步更新全局数据
    const app = getApp();
    if (app && app.globalData) {
      app.globalData.adminInfo = userInfo;
    }
  }
};

/**
 * 清除登录数据
 */
export const clearLoginData = () => {
  clearAuthData();
};

/**
 * 直接执行退出登录逻辑（不弹出确认对话框）
 * @param {Function} callback 退出登录后的回调函数
 */
export const performLogout = (callback) => {
  // 调用封装的后端登出接口
  adminLogout().then(response => {
    clearAuthData();
    
    // 跳转到管理员登录页面
    wx.reLaunch({
      url: '/pages/common/admin-login/login',
      success: () => {
        if (typeof callback === 'function') {
          callback();
        }
      }
    });
  }).catch(error => {
    // 即使后端登出失败，仍然清除本地数据（安全考虑）
    clearAuthData();
    
    // 跳转到管理员登录页面
    wx.reLaunch({
      url: '/pages/common/admin-login/login',
      success: () => {
        if (typeof callback === 'function') {
          callback();
        }
      }
    });
  });
};

/**
 * 退出登录（带确认对话框）
 * @param {Function} callback 退出登录后的回调函数
 */
export const logout = (callback) => {
  wx.showModal({
    title: '确认退出',
    content: '是否确认退出登录？',
    success: (res) => {
      if (res.confirm) {
        performLogout(callback);
      }
    }
  });
};

 