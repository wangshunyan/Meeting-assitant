/**
 * 用户信息管理工具
 * 统一处理用户信息的存储、获取和验证
 */

/**
 * 获取用户信息
 * @param {boolean} fromCache 是否从缓存获取，默认true
 * @returns {Object|null} 用户信息对象或null
 */
export const getUserInfo = (fromCache = true) => {
  if (fromCache) {
    return wx.getStorageSync('admin_info') || null;
  }
  
  // 从全局数据获取
  const app = getApp();
  return (app && app.globalData && app.globalData.adminInfo) || null;
};

/**
 * 保存Session Cookie
 * @param {string} sessionCookie Session Cookie
 */
export const setSessionCookie = (sessionCookie) => {
  wx.setStorageSync('admin_session_cookie', sessionCookie);
  
  const app = getApp();
  if (app && app.globalData) {
    app.globalData.adminSessionCookie = sessionCookie;
  }
};

/**
 * 获取Session Cookie
 * @returns {string|null} Session Cookie或null
 */
export const getSessionCookie = () => {
  return wx.getStorageSync('admin_session_cookie') || null;
};

/**
 * 清除所有认证数据
 */
export const clearAuthData = () => {
  wx.removeStorageSync('admin_session_cookie');
  wx.removeStorageSync('admin_info');
  wx.removeStorageSync('admin_token');
  wx.removeStorageSync('admin_menu');
  
  // 清除全局数据
  const app = getApp();
  if (app && app.clearUserData) {
    app.clearUserData();
  }
};