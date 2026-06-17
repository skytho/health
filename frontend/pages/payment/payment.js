const app = getApp();
const pageBase = require('../../utils/pageBase');

Page({
  data: {
    orderId: null,
    order: null,
    payMethod: 'wechat',
    payMethods: [
      { key: 'wechat', name: '微信支付', iconPath: '/assets/icons/wechat-pay.png' },
      { key: 'alipay', name: '支付宝', iconPath: '/assets/icons/alipay.png' },
      { key: 'balance', name: '余额支付', iconPath: '/assets/icons/balance-pay.png' }
    ],
    loading: false,
    countdown: 900,
    countdownText: '15:00',
    fontSizeClass: ''
  },

  onLoad(options) {
    this.applyFontSize();
    if (options.orderId) {
      this.setData({ orderId: options.orderId });
      this.loadOrderDetail(options.orderId);
      this.startCountdown();
    }
  },

  onShow() {
    this.applyFontSize();
  },

  applyFontSize() {
    pageBase.applyFontSize(this);
  },

  onUnload() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  },

  loadOrderDetail(id) {
    app.request({
      url: `/service/orders/${id}`,
      method: 'GET'
    }).then((res) => {
      this.setData({ order: res.data });
    });
  },

  startCountdown() {
    this.timer = setInterval(() => {
      let countdown = this.data.countdown - 1;
      if (countdown <= 0) {
        clearInterval(this.timer);
        wx.showModal({
          title: '支付超时',
          content: '订单已超时，请重新预约',
          showCancel: false,
          success: () => {
            wx.navigateBack({ delta: 2 });
          }
        });
        return;
      }
      const minutes = Math.floor(countdown / 60);
      const seconds = countdown % 60;
      this.setData({
        countdown,
        countdownText: `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      });
    }, 1000);
  },

  onPayMethodChange(e) {
    const method = e.currentTarget.dataset.method;
    this.setData({ payMethod: method });
  },

  async confirmPay() {
    this.setData({ loading: true });

    try {
      await app.request({
        url: `/service/orders/${this.data.orderId}/pay`,
        method: 'POST',
        data: { payMethod: this.data.payMethod }
      });

      clearInterval(this.timer);

      wx.showModal({
        title: '支付成功',
        content: '订单已支付，请等待服务人员联系',
        showCancel: false,
        success: () => {
          wx.redirectTo({
            url: `/pages/order-detail/order-detail?id=${this.data.orderId}`
          });
        }
      });
    } catch (error) {
      wx.showToast({
        title: '支付失败',
        icon: 'none'
      });
      this.setData({ loading: false });
    }
  },

  cancelPay() {
    wx.showModal({
      title: '取消支付',
      content: '确定要取消支付吗？订单将保留在待支付状态',
      success: (res) => {
        if (res.confirm) {
          clearInterval(this.timer);
          wx.switchTab({
            url: '/pages/index/index'
          });
        }
      }
    });
  }
});