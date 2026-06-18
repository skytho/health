const app = getApp();

Page({
  data: {
    record: null,
    loading: true,
    fontSizeClass: ''
  },

  onLoad(options) {
    this.applyFontSize();
    const id = options.id;
    if (id) {
      this.loadRecord(id);
    } else {
      wx.showToast({ title: '参数错误', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  onShow() {
    this.applyFontSize();
  },

  applyFontSize() {
    const fontSize = app.globalData.fontSize || wx.getStorageSync('fontSize') || 'normal';
    this.setData({ fontSizeClass: `font-size-${fontSize}` });
  },

  goBack() {
    wx.navigateBack();
  },

  async loadRecord(id) {
    try {
      wx.showLoading({ title: '加载中...' });
      const res = await app.request({
        url: `/health/checkup/${id}`,
        method: 'GET'
      });
      wx.hideLoading();
      this.setData({ record: res.data, loading: false });
    } catch (error) {
      wx.hideLoading();
      console.error('加载失败:', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  editRecord() {
    const id = this.data.record.id;
    wx.navigateTo({
      url: `/pages/checkup-edit/checkup-edit?id=${id}`
    });
  },

  deleteRecord() {
    wx.showModal({
      title: '提示',
      content: '确定要删除这条体检记录吗？',
      success: (res) => {
        if (res.confirm) {
          this.doDelete();
        }
      }
    });
  },

  async doDelete() {
    try {
      wx.showLoading({ title: '删除中...' });
      await app.request({
        url: `/health/checkup/${this.data.record.id}`,
        method: 'DELETE'
      });
      wx.hideLoading();
      wx.showToast({ title: '删除成功', icon: 'success' });
      setTimeout(() => wx.navigateBack(), 1500);
    } catch (error) {
      wx.hideLoading();
      wx.showToast({ title: '删除失败', icon: 'none' });
    }
  },

  previewImage() {
    if (this.data.record.report_image) {
      wx.previewImage({
        urls: [this.data.record.report_image],
        current: this.data.record.report_image
      });
    }
  },

  formatValue(val, unit) {
    if (val === null || val === undefined || val === '') return '--';
    return unit ? `${val} ${unit}` : val;
  }
});
