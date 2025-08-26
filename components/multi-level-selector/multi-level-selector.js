Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 选择器数据
    selectorData: {
      type: Array,
      value: []
    },
    // 是否显示选择器
    show: {
      type: Boolean,
      value: false
    },
    // 搜索占位符
    searchPlaceholder: {
      type: String,
      value: '请选择会议和用户类型'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    currentConferenceId: null, // 当前选中的会议ID（用于显示对应的用户类型）
    currentParticipantTypes: [], // 当前会议对应的用户类型列表
    selectedConferences: [], // 已选择的会议
    selectedTypes: [] // 已选择的用户类型
  },

  /**
   * 组件的方法列表
   */
  methods: {

    /**
     * 选择会议 - 仅用于显示对应的用户类型
     */
    onConferenceSelect(e) {
      const conference = e.currentTarget.dataset.conference;
      
      this.setData({
        currentConferenceId: conference.conferenceId,
        currentParticipantTypes: conference.participantTypes || []
      });
    },

    /**
     * 选择用户类型 - 单选模式，自动确认选择
     */
    onTypeSelect(e) {
      const type = e.currentTarget.dataset.type;
      const conferenceId = e.currentTarget.dataset.conferenceId;
      const { selectorData } = this.properties;
      
      // 找到对应的会议信息
      const conference = selectorData.find(item => item.conferenceId === conferenceId);
      
      // 单选模式：直接替换为新选择的会议和类型
      const selectedConferences = [];
      const selectedTypes = [];
      
      if (conference) {
        selectedConferences.push({
          conferenceId: conference.conferenceId,
          conferenceName: conference.conferenceName
        });
        
        selectedTypes.push({
          ...type,
          conferenceId: conferenceId,
          conferenceName: conference.conferenceName
        });
      }

      this.setData({
        selectedTypes,
        selectedConferences
      });

      // 自动触发确认事件
      this.triggerEvent('confirm', {
        conferences: selectedConferences,
        types: selectedTypes
      });
    },

    /**
     * 清空选择
     */
          onClear() {
        this.setData({
          currentConferenceId: null,
          currentParticipantTypes: [],
          selectedConferences: [],
          selectedTypes: []
        });
        
        // 触发清空事件
        this.triggerEvent('confirm', {
          conferences: [],
          types: []
        });
      },

    /**
     * 取消选择
     */
    onCancel() {
      this.triggerEvent('cancel');
    },

    /**
     * 判断用户类型是否被选中 - 单选模式
     */
    isTypeSelected(typeId) {
      const { currentConferenceId, selectedTypes } = this.data;
      // 单选模式：只检查当前唯一选中的类型
      return selectedTypes.length > 0 && 
             selectedTypes[0].typeId === typeId && 
             selectedTypes[0].conferenceId === currentConferenceId;
    }
  },

  /**
   * 组件的生命周期
   */
  observers: {
    'show': function(newVal) {
      if (newVal) {
        // 显示时重置状态
        this.setData({
          currentConferenceId: null,
          currentParticipantTypes: []
        });
      }
    }
  }
}); 