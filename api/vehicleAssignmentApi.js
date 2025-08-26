import { request } from '../static/utils/request.js';

/**
 * 获取车辆分配记录列表（对接后端真实接口）
 * @returns {Promise} 返回车辆分配记录列表数据
 */
export function getVehicleAssignmentList() {
  return request({
    url: '/vehicleAssignment/exportAssignmentInfor',
    method: 'GET',
    hideLoading: true
  }).then(response => {
    //console.log('车辆原始接口返回 response:', response);
    if (Array.isArray(response)) {
      let transformedData = response.map(item => {
        // 格式化到达时间
        let formattedArrivalTime = '';
        if (item.participants?.arrivalTime) {
          const date = new Date(item.participants.arrivalTime);
          if (!isNaN(date.getTime())) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            formattedArrivalTime = `${year}/${month}/${day} ${hours}:${minutes}`;
          }
        }
        //新增：交通类型英文转中文映射
        const transportTypeMap = {
          'train': '火车/高铁',
          'plane': '飞机',
          'car': '自驾',
          'bus': '客车'

        };
        const rawTransportType = item.participants?.transportType || '';
        const displayTransportType = transportTypeMap[rawTransportType.toLowerCase()] 
          || rawTransportType; // 如果不在映射中，保持原值
            
        return {
          id: item.assignmentId,
          participantName: item.participants ? item.participants.fullName : '',
          participantGender: item.participants ? (item.participants.gender === 0 || item.participants.gender === null ? 0 : 1) : 0,
          participantGenderText: item.participants ? (item.participants.gender === 0 || item.participants.gender === null ? '男' : '女') : '男',
          conferenceName: item.conferences ? item.conferences.conferenceName : '',
          vehicleAssignment: item.vehicles ? item.vehicles.licensePlate : '未分配',
          phone: item.participants ? item.participants.phoneNumber : '',
          idCardNumber: item.participants?.idCardNumber ? item.participants.idCardNumber.replace(/^(.{6})(?:\d+)(.{4})$/, '$1********$2') : '',
          plateNumber: item.vehicles?.licensePlate || '未分配',
          assignmentType: item.assignmentType === 0 ? '接站'
            : item.assignmentType === 1 ? '会议期间'
            : item.assignmentType === 2 ? '送站'
            : '未知',
          assignmentStatus: item.vehicles ? 1 : 0,
          remark: item.notes || '',
          // 出行信息字段
          //修改交通类型字段
          //transportType: item.participants?.transportType || '--',
          transportType: displayTransportType || '--',
          flightNumber: item.participants?.flightTrainNumber || '--',
          flightNumberLabel: (function () {
            const type = item.participants?.transportType || '';
            if (type.includes('机')) return '航班号';
            if (type.includes('火车') || type.includes('高铁')) return '车次号';
            return '车牌号';
          })(),
          arrivalTime: formattedArrivalTime || '--',
          destination: item.participants?.arrivalLocation || '--'
        };
      });

      return {
        code: 200,
        data: {
          list: transformedData,
          total: transformedData.length
        },
        message: '获取成功'
      };
    } else {
      return {
        code: -1,
        data: { list: [], total: 0, page: 1, pageSize: 10, totalPages: 0 },
        message: '数据格式错误'
      };
    }
  }).catch(error => {
    console.error('获取车辆分配列表失败:', error);
    return {
      code: -1,
      data: { list: [], total: 0, page: 1, pageSize: 10, totalPages: 0 },
      message: error.message || '网络请求失败'
    };
  });
}

/**
 * 生成车辆分配管理模拟数据（备用数据，当后端接口失败时使用）
 */
export function generateMockVehicleAssignments() {
  const participantNames = [
    '张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十',
    '郑十一', '王十二', '冯十三', '陈十四', '褚十五', '卫十六', 
    '蒋十七', '沈十八', '韩十九', '杨二十', '朱二一', '秦二二'
  ];

  const vehicleAssignments = [
    '未分配', '京A12344', '京B67890', '沪C11111', '粤D22222', 
    '川E33333', '鲁F44444', '苏G55555', '浙H66666', '闽I77777'
  ];

  const conferenceNames = [
    '第十届国际科技创新论坛',
    '2025年全国学术交流大会', 
    '科技创新论坛2025',
    '教育发展研讨会',
    '医学前沿会议'
  ];

  const remarks = [
    '机场接送，预计10:30到达',
    '需要特殊照顾',
    'VIP接送服务',
    '团体出行',
    '行动不便，需要轮椅车辆'
  ];

  return Array.from({ length: 25 }, (_, index) => {
    const id = index + 1;
    const participantName = participantNames[index % participantNames.length];
    const genderValue = Math.random() > 0.5 ? 0 : 1; // 0为男，1为女
    const gender = genderValue === 0 ? '男' : '女';
    const vehicleAssignment = vehicleAssignments[Math.floor(Math.random() * vehicleAssignments.length)];
    const conferenceName = conferenceNames[index % conferenceNames.length];
    
    return {
      id,
      participantName: `${participantName}${id > participantNames.length ? Math.floor(id / participantNames.length) : ''}`,
      participantGender: genderValue,
      participantGenderText: gender,
      conferenceName,
      vehicleAssignment,
      phone: `1${Math.floor(Math.random() * 9) + 3}${Math.floor(Math.random() * 90000000) + 10000000}`,
      assignmentStatus: vehicleAssignment === '未分配' ? 0 : 1, // 0-未分配，1-已分配
      remark: Math.random() > 0.6 ? remarks[Math.floor(Math.random() * remarks.length)] : ''
    };
  });
}





 