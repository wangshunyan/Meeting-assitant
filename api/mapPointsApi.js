// 封装景点管理相关的API接口

import { request } from '../static/utils/request.js';

/**
 * 获取所有景点列表
 * @returns {Promise} 返回景点列表数据
 */
export function getMapPointsList() {
  // 参照酒店管理，一次性获取所有数据
  return request({
    url: '/mapPoints/pageSelect',
    method: 'GET',
    data: {
      page: 1,
      size: 3000, // 设置一个足够大的size来获取所有数据
      name: ''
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
      const pointTypeMap = {
        'conference_location': '会议地点',
        'landmark': '周边景观',
        'food': '特色美食'
      };

      const transformedList = list.map(item => ({
        id: item.pointId,
        conferenceName: item.conferences ? item.conferences.conferenceName : '未知会议',
        pointType: pointTypeMap[item.pointType] || item.pointType || '其他',
        pointName: item.name || '未知地点',
        description: item.description || '暂无介绍',
        address: item.address || '地址未知',
        imgUrl: item.imageUrl, // 严格使用后端返回的图片URL
        latitude: item.latitude,
        longitude: item.longitude
      }));

      return {
        code: 0,
        data: {
          list: transformedList,
          total: total || transformedList.length
        },
        message: '获取成功'
      };
    } else {
      console.error("获取景点列表失败，返回数据格式不正确", response);
      return {
        code: -1,
        data: { list: [], total: 0 },
        message: '数据格式错误'
      };
    }
  }).catch(error => {
    console.error('获取景点列表异常:', error);
    return {
      code: -1,
      data: { list: [], total: 0 },
      message: error.message || '网络请求失败'
    };
  });
};

/**
 * 生成模拟景点数据（开发备用）
 * @returns {Array} 景点列表
 */
export function generateMockMapPoints() {
  return [
    { id: 1, conferenceName: '2025年全国学术交流大会', pointType: '会议地点', pointName: '贵阳国际生态会议中心', description: '贵阳市重要的会议会展场所，毗邻观山湖公园，是大数据博览会的举办地之一。', address: '贵阳市观山湖区林城东路9号', imgUrl: 'https://picsum.photos/400/300?random=1' },
    { id: 2, conferenceName: '2025年全国学术交流大会', pointType: '会议地点', pointName: '贵阳凯宾斯基大酒店会议室', description: '位于市中心，交通便利的五星级酒店，提供多个会议厅和宴会厅。', address: '贵阳市中华南路1号', imgUrl: 'https://picsum.photos/400/300?random=2' },
    { id: 3, conferenceName: '2025年全国学术交流大会', pointType: '周边景观', pointName: '甲秀楼', description: '贵阳的标志性建筑，矗立在南明河上，是历史文化的象征，夜景尤其迷人。', address: '贵州省贵阳市南明区翠微巷8号', imgUrl: 'https://picsum.photos/400/300?random=3' },
    { id: 4, conferenceName: '2025年全国学术交流大会', pointType: '周边景观', pointName: '黔灵山公园', description: '贵阳市中心的大型综合性公园，有寺庙、湖泊、猕猴，是市民休闲的好去处。', address: '贵阳市云岩区枣山路187号', imgUrl: 'https://picsum.photos/400/300?random=4' },
    { id: 5, conferenceName: '2025年全国学术交流大会', pointType: '美食', pointName: '青岩古镇肠旺面', description: '贵州特色小吃，汤底鲜美，肠旺面是青岩古镇的招牌美食。', address: '贵阳市花溪区青岩镇下院街', imgUrl: 'https://picsum.photos/400/300?random=5' },
    { id: 6, conferenceName: '第十届国际科技创新论坛', pointType: '会议地点', pointName: '上海世博中心', description: '位于黄浦江畔的大型展览中心，承办过众多国际会议和展览。', address: '上海市浦东新区国展路1099号', imgUrl: 'https://picsum.photos/400/300?random=6' }
  ];
}