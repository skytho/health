const app = getApp();

Page({
  data: {
    healthRecords: [],
    healthArchive: null,
    chronicDiseases: [],
    loading: false,
    fontSizeClass: '',
    latestRecord: {
      bp: '--/--',
      bs: '--',
      hr: '--'
    },
    userName: ''
  },

  onLoad() {
    this.loadUserName();
    this.checkLogin();
    this.applyFontSize();
  },

  onShow() {
    this.loadUserName();
    this.checkLogin();
    this.applyFontSize();
  },

  loadUserName() {
    const userInfo = wx.getStorageSync('userInfo');
    const userName = (userInfo && userInfo.nickname) ? userInfo.nickname : '';
    this.setData({ userName });
  },

  applyFontSize() {
    const fontSize = app.globalData.fontSize || wx.getStorageSync('fontSize') || 'normal';
    const fontClass = `font-size-${fontSize}`;
    this.setData({ fontSizeClass: fontClass });
  },

  checkLogin() {
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login'
      });
      return;
    }
    this.loadHealthData();
  },

  loadHealthData() {
    this.setData({ loading: true });
    
    Promise.all([
      this.loadHealthRecords(),
      this.loadHealthArchive(),
      this.loadChronicDiseases()
    ]).finally(() => {
      this.setData({ loading: false });
    });
  },

  async loadHealthRecords() {
    try {
      const res = await app.request({
        url: '/health/records',
        method: 'GET',
        data: { limit: 5 }
      });
      const records = res.data || [];
      this.setData({ healthRecords: records });
      this.updateLatestRecord(records);
    } catch (error) {
      console.error('加载健康记录失败:', error);
    }
  },

  updateLatestRecord(records) {
    if (records.length > 0) {
      const latest = records[0];
      const latestRecord = {
        bp: latest.blood_pressure_systolic ? `${latest.blood_pressure_systolic}/${latest.blood_pressure_diastolic}` : '--/--',
        bs: latest.blood_sugar || '--',
        hr: latest.heart_rate || '--'
      };
      this.setData({ latestRecord });
    }
  },

  async loadHealthArchive() {
    try {
      const res = await app.request({
        url: '/health/archive',
        method: 'GET'
      });
      this.setData({ healthArchive: res.data });
    } catch (error) {
      console.error('加载健康档案失败:', error);
    }
  },

  async loadChronicDiseases() {
    try {
      const res = await app.request({
        url: '/health/diseases',
        method: 'GET'
      });
      this.setData({ chronicDiseases: res.data || [] });
    } catch (error) {
      console.error('加载慢性病失败:', error);
    }
  },

  goToAddRecord() {
    wx.navigateTo({
      url: '/pages/health-record/health-record?mode=add'
    });
  },

  goToHealthRecords() {
    wx.navigateTo({
      url: '/pages/health-record/health-record?mode=list'
    });
  },

  goToCheckup() {
    wx.navigateTo({
      url: '/pages/checkup-records/checkup-records'
    });
  },

  goToMedication() {
    wx.navigateTo({
      url: '/pages/medication/medication'
    });
  },

  goToArchive() {
    wx.navigateTo({
      url: '/pages/health-archive-edit/health-archive-edit'
    });
  },

  goToGoals() {
    wx.navigateTo({
      url: '/pages/health-goals/health-goals'
    });
  },

  goToDiseases() {
    wx.navigateTo({
      url: '/pages/chronic-diseases/chronic-diseases'
    });
  },

  viewRecord(e) {
    const id = e.currentTarget.dataset.id;
    wx.showToast({
      title: '查看记录详情',
      icon: 'none'
    });
  },

  goToAiAssistant() {
    wx.navigateTo({
      url: '/pages/ai-assistant/ai-assistant'
    });
  },

  goToAnalysis() {
    wx.navigateTo({
      url: '/pages/health-analysis/health-analysis'
    });
  }
});
