const app = getApp();

const bannerMap = {
  '远程问诊': '/assets/icons/remote.png',
  '上门护理': '/assets/icons/1.png',
  '健康体检': '/assets/icons/physical.png',
  '助餐服务': '/image/Meal-Service1.png',
  '助浴服务': '/image/bath-service1.png',
  '陪护服务': '/image/companion-service1.png',
  '家政服务': '/image/housekeeping1.png'
};

Page({
  data: {
    service: null,
    loading: false,
    bannerImage: ''
  },

  onLoad(options) {
    this.checkLogin();
    if (options.id) {
      this.loadServiceDetail(options.id);
    }
  },

  checkLogin() {
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login'
      });
    }
  },

  loadServiceDetail(id) {
    this.setData({ loading: true });
    
    app.request({
      url: `/service/${id}`,
      method: 'GET'
    }).then((res) => {
      const service = res.data;
      const bannerImage = bannerMap[service.name] || '/assets/icons/1.png';
      this.setData({ service, bannerImage, loading: false });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  goToBooking() {
    wx.navigateTo({
      url: '/pages/booking/booking?id=' + this.data.service.id
    });
  }
});
