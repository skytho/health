const app = getApp();
const pageBase = require('../../utils/pageBase');

Page({
  data: {
    services: [],
    activeType: 'all',
    types: [
      { key: 'all', name: '全部' },
      { key: 'medical', name: '医疗服务' },
      { key: 'life', name: '生活服务' }
    ],
    loading: false,
    fontSizeClass: ''
  },

  onLoad() {
    this.checkLogin();
    this.applyFontSize();
  },

  onShow() {
    this.checkLogin();
    this.applyFontSize();
  },

  applyFontSize() {
    pageBase.applyFontSize(this);
  },

  checkLogin() {
    if (!pageBase.requireLogin(this)) return;
    this.loadServices();
  },

  loadServices() {
    this.setData({ loading: true });
    
    const type = this.data.activeType === 'all' ? '' : this.data.activeType;
    
    app.request({
      url: '/service/list',
      method: 'GET',
      data: { type }
    }).then((res) => {
      this.setData({ services: res.data || [], loading: false });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  onTypeChange(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ activeType: type });
    this.loadServices();
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/service-detail/service-detail?id=${id}`
    });
  }
});
