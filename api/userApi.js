import { request } from '../static/utils/request.js';

/**
 * 人员类型映射表
 */
const identityMap = {
  1: '学生',
  2: '老师',
  3: '嘉宾',
  4: '志愿者',
  5: '工作人员'
  // 根据后端实际 typeId 值补充更多映射
};

/**
 * 获取用户列表（真实数据）
 * @returns {Promise} 用户列表数据
 */
export function getUserList() {
  return request({
    url: '/participants/pageSelect',
    method: 'GET',
    data: {
      page: 1,
      size: 3000 // 一次性拉取所有用户
    },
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
      const transformedData = list.map(item => {
        // console.log('处理单个用户数据:', item);
        // 规范化布尔/开关型字段
        const normalizeFlag = (val) => {
          if (val === undefined || val === null || val === '') return undefined;
          if (typeof val === 'boolean') return val;
          if (typeof val === 'number') return val === 1;
          if (typeof val === 'string') {
            const lower = val.toLowerCase();
            return lower === '1' || lower === 'true';
          }
          return undefined;
        };
        let formattedArrivalTime = '';
        if (item.arrivalTime) {
          const date = new Date(item.arrivalTime);
          if (!isNaN(date.getTime())) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            formattedArrivalTime = `${year}/${month}/${day} ${hours}:${minutes}`;
          }
        }

        return {
          id: item.participantId,
          name: `${item.fullName}（${item.gender === 1 ? '女' : '男'}）`,
          displayName: item.fullName || '',
          genderLabel: item.gender === 1 ? '女' : '男',
          gender: item.gender === 1 ? 1 : 0, // 性别为null时默认为男性(0)
          phone: item.phoneNumber,
          idCard: item.idCardNumber,
          province: item.province,
          conference: item.conferences?.conferenceName || '',
          transportType: item.transportType,
          flightNumberLabel: (function () {
            const type = item.transportType || '';
            if (type.toLowerCase().includes('train') || type.includes('火车') || type.includes('高铁')) return '车次号';
            if (type.includes('机')) return '航班号';
            return '车牌号';
          })(),
          arrivalTime: formattedArrivalTime,
          destination: item.arrivalLocation,
          identity: identityMap[item.typeId] || '--',
          school: item.affiliation ? item.affiliation.trim() : '--', // 简化无效值检查
          hasLunch: item.needsLunch === 1 ? true : false, // 午餐为1表示需要午餐
          hasDinner: item.needsDinner === 1 ? true : false, // 晚餐为1表示需要晚餐
          // 是否吃前一天晚餐：兼容多种后端字段名
          hasPrevDinner: (function () {
            const candidateKeys = [
              'needsPreDinner',  // 实际的后端字段名
              'needsPrevDinner',
              'needsDinnerPreviousDay', 
              'needsYesterdayDinner',
              'yesterdayDinner',
              'previousDayDinner',
              'prevDayDinner',
              'dinnerPreviousDay',
              'needsDinnerBefore',
              'needsDinner15'
            ];
            let raw;
            for (let i = 0; i < candidateKeys.length; i += 1) {
              const key = candidateKeys[i];
              if (Object.prototype.hasOwnProperty.call(item, key) && item[key] !== undefined && item[key] !== null && item[key] !== '') {
                raw = item[key];
                break;
              }
            }
            const normalized = normalizeFlag(raw);
            // 当状态未知时，默认为false（无8月15日晚餐）
            return normalized !== undefined ? normalized : false;
          })(),
          flightNumber: item.flightTrainNumber || '--',
          checkinStatus: item.signedIn === 1, // 签到状态为1表示已签到
          paymentStatus: item.hasPaidConferenceFee === 1, // 缴费状态为1表示已缴费
          notes: item.notes,
          createTime: item.createTime || new Date().toISOString(),
          updateTime: item.updateTime || new Date().toISOString()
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
    } else {
      // console.error('后端数据格式错误:', response);
      return {
        code: -1,
        data: { list: [], total: 0 },
        message: '数据格式错误'
      };
    }
  }).catch(error => {
    // console.error('获取用户列表失败:', error);
    return {
      code: -1,
      data: { list: [], total: 0 },
      message: error.message || '网络请求失败'
    };
  });
}

/**
 * 生成模拟用户数据（仅用于调试，不自动调用）
 */
export function generateMockUsers() {
  const names = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'];
  const conferences = ['2025年全国学术交流大会1', '科技创新论坛2025'];
  const provinces = ['广东省', '北京市', '上海市'];
  const transportTypes = ['火车', '飞机', '高铁', '汽车'];
  const destinations = ['贵阳北站', '贵阳机场', '花溪大学城'];
  const identities = ['学生', '老师', '嘉宾', '志愿者', '工作人员'];
  const schools = ['北京大学', '清华大学', '复旦大学', '上海交通大学', '浙江大学'];

  return Array.from({ length: 20 }, (_, index) => {
    const id = index + 1;
    const baseName = names[index % names.length];
    const gender = Math.random() > 0.5 ? 1 : 0;
    const phone = `1${Math.floor(Math.random() * 9) + 3}${Math.floor(Math.random() * 90000000) + 10000000}`;
    const transportType = transportTypes[Math.floor(Math.random() * transportTypes.length)];
    const destination = destinations[Math.floor(Math.random() * destinations.length)];

    const idCard = `${Math.floor(Math.random() * 900000) + 100000}19900101${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
    const flightNumber = transportType === '飞机'
      ? `CA${Math.floor(Math.random() * 9000) + 1000}`
      : transportType === '高铁'
      ? `G${Math.floor(Math.random() * 9000) + 1000}`
      : `粤A${Math.floor(Math.random() * 90000) + 10000}`;

    const arrivalTime = `2025/04/14 14:30`;

    return {
      id,
      name: `${baseName}${id}（${gender === 1 ? '女' : '男'}）`,
      displayName: `${baseName}${id}`,
      genderLabel: gender === 1 ? '女' : '男',
      gender,
      phone,
      idCard,
      conference: conferences[index % conferences.length],
      province: provinces[index % provinces.length],
      transportType,
      flightNumber,
      flightNumberLabel: (function () {
        const type = transportType || '';
        if (type.includes('机')) return '航班号';
        if (type.includes('火车') || type.includes('高铁')) return '车次号';
        return '车牌号';
      })(),
      arrivalTime,
      destination,
      identity: identities[Math.floor(Math.random() * identities.length)],
      school: schools[Math.floor(Math.random() * schools.length)],
      hasLunch: Math.random() > 0.5, // 保持随机生成
      hasDinner: Math.random() > 0.5, // 保持随机生成
      hasPrevDinner: Math.random() > 0.5, // 新增：前一日晚餐
      checkinStatus: Math.random() > 0.3, // 保持随机生成，但逻辑已在上面修改
      paymentStatus: Math.random() > 0.4, // 保持随机生成，但逻辑已在上面修改
      notes: '测试数据',
      createTime: new Date().toISOString(),
      updateTime: new Date().toISOString()
    };
  });
}