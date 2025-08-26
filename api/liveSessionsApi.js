/**
 * 直播管理相关API
 * 对接 live-sessions-controller 接口
 */

import { request } from '../static/utils/request.js';

/**
 * 开始直播
 * @param {Object} params - 直播参数
 * @returns {Promise}
 */
export const startLive = (params) => {
  return request({
    url: '/liveSessions/startLive',
    method: 'POST',
    data: params
  });
};

/**
 * 结束直播
 * @param {Object} params - 直播参数
 * @returns {Promise}
 */
export const endLive = (params) => {
  return request({
    url: '/liveSessions/endLive',
    method: 'POST',
    data: params
  });
};

/**
 * 编辑直播
 * @param {Object} params - 直播参数
 * @returns {Promise}
 */
export const editLive = (params) => {
  return request({
    url: '/liveSessions/edit',
    method: 'POST',
    data: params
  });
};

/**
 * 添加直播
 * @param {Object} params - 直播参数
 * @returns {Promise}
 */
export const addLive = (params) => {
  return request({
    url: '/liveSessions/add',
    method: 'POST',
    data: params
  });
};

/**
 * 分页查询直播列表
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getLiveSessionsList = (params = {}) => {
  // 根据接口文档，title 和 status 是必需参数
  // 后端服务层已将 page(页码) 转换为 offset: (page-1)*size，因此这里传"页码"
  const pageSize = params.size || 50;
  const currentPage = params.page || 1;
  const requestData = {
    page: currentPage, // 传页码，从1开始
    size: pageSize,
    title: params.title || '',
    status: params.status || ''
  };
  
  // 可选参数
  if (params.conferenceId) {
    requestData.conferenceId = params.conferenceId;
  }
  
  return request({
    url: '/liveSessions/pageSelect',
    method: 'GET',
    data: requestData,
    hideLoading: true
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

    if (Array.isArray(list)) {
      // 直接返回数组格式，与 userApi 和 ordersApi 保持一致
      const transformedData = list.map(item => {
        const rawStatus = (item.status || '').toString().toLowerCase();
        let statusDisplay = '预设/未启用';
        if (rawStatus === 'running' || rawStatus === 'live') statusDisplay = '直播中';
        else if (rawStatus === 'ended' || rawStatus === 'finish' || rawStatus === 'finished') statusDisplay = '已结束';

        // 禁止观看类型：与后端保持一致（支持英文/中文与逗号分隔）
        const blockedRaw = item.blockedParticipantTypes || item.blocked_participant_types || '';
        const blockedTokens = blockedRaw
          ? blockedRaw.toString().split(/[，,\s]+/).map(t => t.trim()).filter(Boolean)
          : [];
        const blockedLower = blockedTokens.map(t => t.toLowerCase());
        let studentBlocked = blockedLower.includes('student') || blockedLower.includes('学生') || blockedLower.includes('1');
        let teacherBlocked = blockedLower.includes('teacher') || blockedLower.includes('老师') || blockedLower.includes('2');
        let guestBlocked = blockedLower.includes('guest') || blockedLower.includes('嘉宾') || blockedLower.includes('attendee') || blockedLower.includes('参会') || blockedLower.includes('参会者') || blockedLower.includes('3');

        // 若后端未返回限制，按"骨伤302教室=老师，其余=学生"规则推断
        if (!blockedTokens.length) {
          if ((item.title || '').includes('骨伤302教室')) {
            teacherBlocked = true;
            studentBlocked = false;
          } else {
            studentBlocked = true;
            teacherBlocked = false;
          }
        }
        const blockedDisplayList = [];
        if (studentBlocked) blockedDisplayList.push('学生');
        if (guestBlocked) blockedDisplayList.push('嘉宾');
        if (teacherBlocked) blockedDisplayList.push('老师');
        const blockedDisplay = blockedDisplayList.length ? blockedDisplayList.join('、') : '无';

        return {
          ...item,
          // 确保必要字段存在
          id: item.id || item.liveId || item.liveSessionId,
          title: item.title || item.sessionTitle || '未命名直播',
          status: statusDisplay,
          blockedParticipantTypes: blockedRaw,
          blockedDisplay,
          studentBlocked,
          teacherBlocked,
          guestBlocked,
          attendeeBlocked: guestBlocked, // 兼容字段
          streamName: item.streamName || item.streamKey || '',
          startTime: item.startTime,
          endTime: item.endTime,
          createTime: item.createTime,
          updateTime: item.updateTime,
          conferenceId: item.conferenceId,
          conferenceName: item.conferenceName || (item.conferences && (item.conferences.name || item.conferences.title)) || '未关联',
          viewerCount: item.viewerCount || 0,
          description: item.description || '',
          pushUrl: item.pushUrl || '',
          playUrl: item.playUrl || ''
        };
      });

      return {
        code: 0,
        data: {
          list: transformedData,
          total: total || transformedData.length
        },
        message: '获取成功'
      };
    } else if (response && response.records && Array.isArray(response.records)) {
      // 分页格式响应（保留兜底分支以兼容旧逻辑）
      const transformedData = response.records.map(item => {
        const rawStatus = (item.status || '').toString().toLowerCase();
        let statusDisplay = '预设/未启用';
        if (rawStatus === 'running' || rawStatus === 'live') statusDisplay = '直播中';
        else if (rawStatus === 'ended' || rawStatus === 'finish' || rawStatus === 'finished') statusDisplay = '已结束';

        const blockedRaw = item.blockedParticipantTypes || item.blocked_participant_types || '';
        const blockedTokens = blockedRaw
          ? blockedRaw.toString().split(/[，,\s]+/).map(t => t.trim()).filter(Boolean)
          : [];
        const blockedLower = blockedTokens.map(t => t.toLowerCase());
        let studentBlocked = blockedLower.includes('student') || blockedLower.includes('学生') || blockedLower.includes('1');
        let teacherBlocked = blockedLower.includes('teacher') || blockedLower.includes('老师') || blockedLower.includes('2');
        let guestBlocked = blockedLower.includes('guest') || blockedLower.includes('嘉宾') || blockedLower.includes('attendee') || blockedLower.includes('参会') || blockedLower.includes('参会者') || blockedLower.includes('3');

        if (!blockedTokens.length) {
          if ((item.title || '').includes('骨伤302教室')) {
            teacherBlocked = true;
            studentBlocked = false;
          } else {
            studentBlocked = true;
            teacherBlocked = false;
          }
        }
        const blockedDisplayList = [];
        if (studentBlocked) blockedDisplayList.push('学生');
        if (guestBlocked) blockedDisplayList.push('嘉宾');
        if (teacherBlocked) blockedDisplayList.push('老师');
        const blockedDisplay = blockedDisplayList.length ? blockedDisplayList.join('、') : '无';

        return {
          ...item,
          id: item.id || item.liveId || item.liveSessionId,
          title: item.title || item.sessionTitle || '未命名直播',
          status: statusDisplay,
          blockedParticipantTypes: blockedRaw,
          blockedDisplay,
          studentBlocked,
          teacherBlocked,
          guestBlocked,
          attendeeBlocked: guestBlocked, // 兼容字段
          streamName: item.streamName || item.streamKey || '',
          conferenceName: item.conferenceName || (item.conferences && (item.conferences.name || item.conferences.title)) || '未关联',
          viewerCount: item.viewerCount || 0,
          description: item.description || '',
          pushUrl: item.pushUrl || '',
          playUrl: item.playUrl || ''
        };
      });

      return {
        code: 0,
        data: {
          list: transformedData,
          total: response.total || transformedData.length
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
    // 根据错误类型提供更具体的错误信息
    let errorMessage = '网络请求失败';
    if (error.statusCode === 400) {
      errorMessage = '请求参数错误 (400)';
    } else if (error.statusCode === 401) {
      errorMessage = '未授权访问 (401)';
    } else if (error.statusCode === 403) {
      errorMessage = '权限不足 (403)';
    } else if (error.statusCode === 404) {
      errorMessage = '接口不存在 (404)';
    } else if (error.statusCode === 405) {
      errorMessage = '请求方法不允许 (405)';
    } else if (error.statusCode === 500) {
      errorMessage = '服务器内部错误 (500)';
    }
    
    return {
      code: -1,
      data: { list: [], total: 0 },
      message: errorMessage
    };
  });
};

/**
 * 根据ID删除直播
 * @param {number} id - 直播ID
 * @returns {Promise}
 */
export const deleteLiveById = (id) => {
  return request({
    url: `/liveSessions/delById?liveId=${id}`,
    method: 'DELETE'
  });
};

/**
 * 生成模拟直播数据（备用数据）- 根据网页端设置更新
 * @param {number} count - 生成数量
 * @returns {Array}
 */
export const generateMockLiveSessions = (count = 10) => {
  const mockData = [];
  // 根据网页端的状态值更新
  const statuses = ['预设/未启用', '直播中', '已结束'];
  const watchTypes = ['公开', '仅参会者', '学生'];
  const conferences = [
    '第三届全国中医骨伤科学专业本科学生临床技能竞赛',
    '第二届全国中医内科学专业技能大赛',
    '全国中医药高等教育教学改革研讨会',
    '中医药传承与创新发展论坛',
    '全国中医临床技能培训班'
  ];
  const classrooms = [
    '骨伤303教室',
    '内科201教室', 
    '针灸305教室',
    '推拿402教室',
    '中药学实验室',
    '诊断学实训室',
    '模拟病房A区',
    '技能考核中心'
  ];
  const streamNames = [
    'gushang303sch',
    'neike201sch',
    'zhenjiu305sch',
    'tuina402sch',
    'zhongyao101sch',
    'zhenduan202sch',
    'moni301sch',
    'kaohea401sch'
  ];

  for (let i = 1; i <= count; i++) {
    const conferenceIndex = Math.floor(Math.random() * conferences.length);
    const classroomIndex = Math.floor(Math.random() * classrooms.length);
    const streamIndex = Math.floor(Math.random() * streamNames.length);
    
    mockData.push({
      id: i,
      title: classrooms[classroomIndex], // 直播场次标题
      conferenceId: conferenceIndex + 1,
      conferenceName: conferences[conferenceIndex], // 关联会议
      status: statuses[Math.floor(Math.random() * statuses.length)], // 直播状态
      watchType: watchTypes[Math.floor(Math.random() * watchTypes.length)], // 禁止观看类型
      streamName: streamNames[streamIndex], // 直播流名称
      startTime: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      endTime: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(),
      viewerCount: Math.floor(Math.random() * 500),
      description: `${classrooms[classroomIndex]}的直播课程，隶属于${conferences[conferenceIndex]}`,
      // 推流URL
      pushUrl: `rtmp://push.yidakangtuilu.top/live/${streamNames[streamIndex]}?key=abc${i}`,
      // 播流URL - 根据图片中的格式
      playUrl: `https://play.yidakangtuilu.top/sch/${streamNames[streamIndex]}.m3u8?auth_key=175463097${i}-0-0-23ec5d9cc64557deda08a15afee44f5`,
      createTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      updateTime: new Date().toISOString()
    });
  }

  return mockData;
};
