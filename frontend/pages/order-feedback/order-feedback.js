const pageBase = require('../../utils/pageBase');

Page({
  data: {
    orderId: '',
    rating: 5,
    tags: ['服务态度好', '响应及时', '专业可靠', '价格合理'],
    selectedTags: [],
    comment: '',
    fontSizeClass: ''
  },

  onLoad(options) {
    pageBase.applyFontSize(this);
    this.setData({ orderId: options.orderId || '' });
    this.loadExisting();
  },

  onShow() {
    pageBase.applyFontSize(this);
  },

  loadExisting() {
    const all = wx.getStorageSync('orderFeedbacks') || {};
    const current = all[this.data.orderId];
    if (current) {
      this.setData({
        rating: current.rating || 5,
        selectedTags: current.tags || [],
        comment: current.comment || ''
      });
    }
  },

  changeRating(e) {
    this.setData({ rating: Number(e.currentTarget.dataset.value) });
  },

  toggleTag(e) {
    const value = e.currentTarget.dataset.value;
    const selected = [...this.data.selectedTags];
    const idx = selected.indexOf(value);
    if (idx >= 0) selected.splice(idx, 1);
    else selected.push(value);
    this.setData({ selectedTags: selected });
  },

  onCommentInput(e) {
    this.setData({ comment: e.detail.value });
  },

  submitFeedback() {
    const all = wx.getStorageSync('orderFeedbacks') || {};
    all[this.data.orderId] = {
      rating: this.data.rating,
      tags: this.data.selectedTags,
      comment: (this.data.comment || '').trim(),
      updatedAt: Date.now()
    };
    wx.setStorageSync('orderFeedbacks', all);
    wx.showToast({ title: '评价已提交', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 600);
  }
});

