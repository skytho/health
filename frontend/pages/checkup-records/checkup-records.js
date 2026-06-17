const app = getApp();

Page({
  data: {
    records: [],
    loading: false,
    refreshing: false,
    fontSizeClass: ''
  },

  onLoad() {
    this.checkLogin();
    this.applyFontSize();
  },

  onShow() {
    this.applyFontSize();
    this.loadRecords();
  },

  onPullDownRefresh() {
    this.onRefresh();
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
    } else {
      this.loadRecords();
    }
  },

  goBack() {
    wx.navigateBack();
  },

  goToAdd() {
    wx.navigateTo({
      url: '/pages/checkup-edit/checkup-edit'
    });
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/checkup-detail/checkup-detail?id=${id}`
    });
  },

  editRecord(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/checkup-edit/checkup-edit?id=${id}`
    });
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除这条体检记录吗？',
      success: (res) => {
        if (res.confirm) {
          this.doDelete(id);
        }
      }
    });
  },

  async doDelete(id) {
    try {
      wx.showLoading({ title: '删除中...' });
      await app.request({
        url: `/health/checkup/${id}`,
        method: 'DELETE'
      });
      wx.hideLoading();
      wx.showToast({ title: '删除成功', icon: 'success' });
      this.loadRecords();
    } catch (error) {
      wx.hideLoading();
      console.error('删除失败:', error);
      wx.showToast({ title: '删除失败', icon: 'none' });
    }
  },

  onRefresh() {
    this.setData({ refreshing: true });
    this.loadRecords().then(() => {
      this.setData({ refreshing: false });
      wx.stopPullDownRefresh();
    });
  },

  async loadRecords() {
    try {
      const res = await app.request({
        url: '/health/checkups',
        method: 'GET'
      });
      this.setData({ records: res.data || [] });
    } catch (error) {
      console.error('加载体检记录失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  }
});
