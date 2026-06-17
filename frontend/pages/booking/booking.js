const app = getApp();

Page({
  data: {
    service: null,
    form: {
      appointmentTime: '',
      address: '',
      contactName: '',
      contactPhone: '',
      notes: ''
    },
    loading: false,
    fontSizeClass: ''
  },

  onLoad(options) {
    this.checkLogin();
    this.applyFontSize();
    if (options.id) {
      this.loadServiceDetail(options.id);
    }
  },

  onShow() {
    this.applyFontSize();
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
    }
  },

  loadServiceDetail(id) {
    app.request({
      url: `/service/${id}`,
      method: 'GET'
    }).then((res) => {
      this.setData({ 
        service: res.data,
        'form.serviceId': res.data.id,
        'form.serviceName': res.data.name,
        'form.serviceType': res.data.type,
        'form.price': res.data.price
      });
    });
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({
      [`form.${field}`]: e.detail.value
    });
  },

  onDateChange(e) {
    this.setData({
      'form.appointmentTime': e.detail.value
    });
  },

  goBack() {
    wx.navigateBack();
  },

  async submitBooking() {
    if (!this.data.form.appointmentTime) {
      wx.showToast({ title: '请选择预约时间', icon: 'none' });
      return;
    }
    if (!this.data.form.contactName) {
      wx.showToast({ title: '请输入联系人', icon: 'none' });
      return;
    }
    if (!this.data.form.contactPhone) {
      wx.showToast({ title: '请输入联系电话', icon: 'none' });
      return;
    }

    this.setData({ loading: true });

    try {
      const res = await app.request({
        url: '/service/order',
        method: 'POST',
        data: this.data.form
      });

      wx.showToast({
        title: '预约成功',
        icon: 'success'
      });

      setTimeout(() => {
        wx.redirectTo({
          url: `/pages/order-detail/order-detail?id=${res.data.id}`
        });
      }, 1000);
    } catch (error) {
      this.setData({ loading: false });
    }
  }
});