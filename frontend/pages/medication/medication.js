const app = getApp();

Page({
  data: {
    medications: [],
    todayCheckinMap: {},
    loading: false,
    refreshing: false,
    fontSizeClass: ''
  },

  onLoad() {
    this.checkLogin();
    this.applyFontSize();
  },

  onShow() {
    this.loadMedications();
    this.loadTodayCheckins();
  },

  applyFontSize() {
    const fontSize = app.globalData.fontSize || wx.getStorageSync('fontSize') || 'normal';
    const fontClass = `font-size-${fontSize}`;
    this.setData({ fontSizeClass: fontClass });
  },

  goBack() {
    wx.navigateBack();
  },

  onRefresh() {
    this.setData({ refreshing: true });
    this.loadMedications(() => {
      this.setData({ refreshing: false });
    });
  },

  checkLogin() {
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login'
      });
    }
  },

  loadMedications(callback) {
    this.setData({ loading: true });
    
    app.request({
      url: '/medication/list',
      method: 'GET'
    }).then((res) => {
      const medications = res.data || [];
      wx.setStorageSync('medications_cache', medications);
      this.setData({ medications, loading: false });
      if (callback) callback();
    }).catch(() => {
      this.setData({ loading: false });
      if (callback) callback();
    });
  },

  loadTodayCheckins() {
    const all = wx.getStorageSync('medicationCheckins') || {};
    const today = this.getTodayKey();
    this.setData({
      todayCheckinMap: all[today] || {}
    });
  },

  getTodayKey() {
    const date = new Date();
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  checkinMedication(e) {
    const id = String(e.currentTarget.dataset.id);
    const all = wx.getStorageSync('medicationCheckins') || {};
    const today = this.getTodayKey();
    const todayMap = all[today] || {};

    todayMap[id] = true;
    all[today] = todayMap;
    wx.setStorageSync('medicationCheckins', all);

    this.setData({ todayCheckinMap: todayMap });
    wx.showToast({ title: '打卡成功', icon: 'success' });
  },

  goToStats() {
    wx.navigateTo({
      url: '/pages/medication-stats/medication-stats'
    });
  },

  goToAdd() {
    wx.navigateTo({
      url: '/pages/medication-edit/medication-edit'
    });
  },

  goToEdit(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/medication-edit/medication-edit?id=${id}`
    });
  },

  deleteMedication(e) {
    const id = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个用药提醒吗？',
      success: (res) => {
        if (res.confirm) {
          app.request({
            url: `/medication/${id}`,
            method: 'DELETE'
          }).then(() => {
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });
            this.loadMedications();
          }).catch(() => {
            wx.showToast({
              title: '删除失败',
              icon: 'none'
            });
          });
        }
      }
    });
  }
});
