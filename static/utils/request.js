import apiConfig, { BASE_URL, ENABLE_LOG } from '../../api/config.js';
import { clearAuthData } from './user.js';

// 需要特殊处理的接口路径
const SPECIAL_URLS = {
  LOGIN: '/adminAccounts/login',
  CURRENT_USER: '/adminAccounts/currentUser',
  MENU_BY_ADMIN_TYPE: '/menuAdminType/getMenuByAdminType'
};

/**
 * 处理对象中的大整数，特别是 orderId 字段
 * @param {any} obj - 需要处理的对象
 * @returns {any} 处理后的对象
 */
function processLargeIntegers(obj) {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => processLargeIntegers(item));
  }
  
  if (typeof obj === 'object') {
    const processed = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key];
        
        // 特别处理 participantId 和 orderId 字段
        if ((key === 'participantId' || key === 'orderId') && typeof value === 'number') {
          processed[key] = value.toString(); // 统一转换为字符串
        } else if (typeof value === 'object') {
          processed[key] = processLargeIntegers(value);
        } else {
          processed[key] = value;
        }
      }
    }
    return processed;
  }
  
  return obj;
}

/**
 * 封装 wx.request 的通用请求函数
 * @param {object} options - 请求配置项
 * @param {string} options.url - 接口地址，不带域名
 * @param {string} [options.method='POST'] - 请求方法
 * @param {object} [options.data={}] - 请求参数
 * @returns {Promise<any>}
 */
export const request = (options) => {
  return new Promise((resolve, reject) => {
    // 显示加载中提示（排除登录接口）
    if (!options.hideLoading && options.url !== SPECIAL_URLS.LOGIN) {
      wx.showLoading({
        title: '加载中...',
      });
    }

    // 获取存储的Cookie（Session ID）
    const sessionCookie = wx.getStorageSync('admin_session_cookie');
    
    // 构建请求头
    const header = {
      'Content-Type': 'application/json'
    };

    // 添加Cookie到请求头（用于Session认证）
    if (sessionCookie && options.url !== SPECIAL_URLS.LOGIN) {
      header['Cookie'] = sessionCookie;
      if (ENABLE_LOG) {
        console.log('请求携带Session Cookie:', sessionCookie);
      }
    }

    // 处理GET请求的参数
    let requestUrl = BASE_URL + options.url;
    let requestData = options.data || {};
    
    if ((options.method || 'POST').toUpperCase() === 'GET' && Object.keys(requestData).length > 0) {
      // GET请求将参数拼接到URL中
      const params = Object.keys(requestData)
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(requestData[key])}`)
        .join('&');
      requestUrl += (requestUrl.includes('?') ? '&' : '?') + params;
      requestData = {}; // GET请求不需要body
    }

    // 上线前关闭日志打印
    // if (ENABLE_LOG) {
    //   console.log('发送请求:', {
    //     url: requestUrl,
    //     method: options.method || 'POST',
    //     data: requestData,
    //     header: header
    //   });
    // }

    // 发送请求
    wx.request({
      url: requestUrl,
      method: options.method || 'POST',
      data: requestData,
      header: header,
      dataType: 'text', // 设置为 text 避免自动JSON解析
      success(res) {
        // 上线前关闭日志打印
        // if (ENABLE_LOG) {
        //   console.log('请求响应原始数据:', res);
        // }
        
        // 手动解析 JSON 响应，处理大整数问题
        if (res.data && typeof res.data === 'string') {
          try {
            // 检查是否为空字符串或非JSON格式
            const trimmedData = res.data.trim();
            if (!trimmedData) {
              // 空响应，可能是成功但无返回数据的接口（如发送验证码）
              res.data = { error: 0, message: '操作成功' };
            } else if (trimmedData === 'true' || trimmedData === 'false') {
              // 布尔值响应
              res.data = trimmedData === 'true';
            } else if (/^\d+$/.test(trimmedData)) {
              // 纯数字响应
              res.data = parseInt(trimmedData);
            } else if (trimmedData.startsWith('{') || trimmedData.startsWith('[')) {
              // JSON格式响应，进行大整数处理
              let jsonStr = trimmedData;
              
              // 匹配 participantId 和 orderId 字段后面的数字，检查是否超过安全整数范围
              jsonStr = jsonStr.replace(/"participantId"\s*:\s*(\d+)/g, (match, number) => {
                if (number.length > 15) {
                  return `"participantId":"${number}"`;
                }
                return match;
              });
              
              jsonStr = jsonStr.replace(/"orderId"\s*:\s*(\d+)/g, (match, number) => {
                if (number.length >= 16) {
                  return `"orderId":"${number}"`;
                }
                return match;
              });
              
              let parsedData = JSON.parse(jsonStr);
              res.data = processLargeIntegers(parsedData);
            } else {
              // 其他格式的字符串响应，直接作为成功处理
              res.data = { error: 0, message: trimmedData };
            }
          } catch (e) {
            console.error('JSON 解析失败:', e, '原始数据:', res.data);
            // 解析失败时，检查是否为简单的成功响应
            if (res.statusCode === 200) {
              res.data = { error: 0, message: '操作成功' };
            } else {
              res.data = { error: -1, message: 'JSON解析失败' };
              reject(res.data);
              return;
            }
          }
        } else if (res.data && typeof res.data === 'object') {
          res.data = processLargeIntegers(res.data);
        } else if (res.data === null || res.data === undefined) {
          // 空响应，根据状态码判断
          if (res.statusCode === 200) {
            res.data = { error: 0, message: '操作成功' };
          } else {
            res.data = { error: -1, message: '响应数据无效' };
            reject(res.data);
            return;
          }
        }
        
        // 处理登录接口响应，保存Session Cookie
        if (options.url === SPECIAL_URLS.LOGIN && res.statusCode === 200) {
          // 保存Session Cookie
          const cookies = res.header['Set-Cookie'] || res.header['set-cookie'];
          
          if (cookies) {
            let sessionCookie = '';
            
            if (Array.isArray(cookies)) {
              const sessionCookieItem = cookies.find(cookie => 
                cookie.includes('JSESSIONID') || 
                cookie.includes('SESSION') ||
                cookie.includes('session')
              );
              if (sessionCookieItem) {
                sessionCookie = sessionCookieItem.split(';')[0];
              }
            } else if (typeof cookies === 'string') {
              if (cookies.includes('JSESSIONID') || 
                  cookies.includes('SESSION') ||
                  cookies.includes('session')) {
                sessionCookie = cookies.split(';')[0];
              } else {
                sessionCookie = cookies.split(';')[0];
              }
            }
            
            if (sessionCookie) {
              wx.setStorageSync('admin_session_cookie', sessionCookie);
              const app = getApp();
              if (app && app.globalData) {
                app.globalData.sessionCookie = sessionCookie;
              }
            }
          }
          resolve(res.data);
          return;
        }
        
        if (res.statusCode === 200) {
          // 对于某些接口（如菜单），即使没有error:0也认为是成功
          if (options.url.includes(SPECIAL_URLS.MENU_BY_ADMIN_TYPE)) {
            if (res.data) {
              if (res.data.msg) {
                resolve(res.data);
                return;
              }
              else if (res.data.data && Array.isArray(res.data.data)) {
                resolve({ data: res.data.data });
                return;
              }
              else if (Array.isArray(res.data)) {
                resolve(res.data);
                return;
              }
              resolve(res.data);
              return;
            }
          }
          
          // 对于currentUser接口，直接返回数据
          if (options.url === SPECIAL_URLS.CURRENT_USER) {
            resolve(res.data);
            return;
          }
          
          // 检查标准的业务逻辑响应
          if (res.data && typeof res.data === 'object') {
            const { error, msg, body } = res.data;
            if (error === undefined || error === 0) {
              resolve(body || res.data);
            } else if (error === 401) {
              if (options.url === SPECIAL_URLS.LOGIN) {
                reject(res.data);
              } else {
                wx.showToast({
                  title: '登录已失效，请重新登录',
                  icon: 'none',
                  duration: 2000
                });
                clearAuthData();
                wx.reLaunch({ url: '/pages/common/admin-login/login' });
                reject(res.data);
              }
            } else {
              wx.showToast({
                title: msg || '请求失败，请稍后再试',
                icon: 'none',
                duration: 2000
              });
              reject(res.data);
            }
          } else {
            resolve(res.data);
          }
        } else if (res.statusCode === 401) {
          if (options.url === SPECIAL_URLS.LOGIN) {
            reject(res);
          } else {
            wx.showToast({
              title: '登录已过期，请重新登录',
              icon: 'none',
              duration: 2000
            });
            clearAuthData();
            wx.reLaunch({
              url: '/pages/common/admin-login/login'
            });
            reject(res);
          }
        } else if (res.statusCode === 403) {
          wx.showToast({
            title: '权限不足',
            icon: 'none',
            duration: 2000
          });
          reject(res);
        } else {
          wx.showToast({
            title: `请求错误 ${res.statusCode}`,
            icon: 'none',
            duration: 2000
          });
          reject(res);
        }
      },
      fail(err) {
        // 上线前关闭日志打印
        // if (ENABLE_LOG) {
        //   console.error('请求失败:', err);
        // }
        wx.showToast({
          title: '网络连接异常，请检查网络',
          icon: 'none',
          duration: 2000
        });
        reject(err);
      },
      complete() {
        if (!options.hideLoading) {
          wx.hideLoading();
        }
      }
    });
  });
};