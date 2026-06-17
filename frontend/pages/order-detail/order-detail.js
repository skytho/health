const app = getApp();

Page({
  data: {
    order: null,
    loading: false,
    refreshing: false,
    fontSizeClass: ''
  },

  onLoad(options) {
    this.checkLogin();
    this.applyFontSize();
    if (options.id) {
      this.loadOrderDetail(options.id);
    }
  },

  onShow() {
    this.applyFontSize();
    if (this.data.order) {
      this.loadOrderDetail(this.data.order.id);
    }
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

  formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hour}:${minute}`;
  },

  loadOrderDetail(id) {
    this.setData({ loading: true });
    
    app.request({
      url: `/service/orders/${id}`,
      method: 'GET'
    }).then((res) => {
      const order = res.data;
      const feedbacks = wx.getStorageSync('orderFeedbacks') || {};
      order.hasFeedback = !!feedbacks[String(order.id)];
      order.statusText = this.getStatusText(order.status);
      order.appointmentTime = this.formatDate(order.appointment_time || order.appointmentTime);
      order.createdTime = this.formatDate(order.created_time || order.createdTime);
      this.setData({ order, loading: false, refreshing: false });
    }).catch(() => {
      this.setData({ loading: false, refreshing: false });
    });
  },

  onRefresh() {
    this.setData({ refreshing: true });
    this.loadOrderDetail(this.data.order.id);
  },

  getStatusText(status) {
    const statusMap = {
      pending: '待确认',
      confirmed: '已确认',
      completed: '已完成',
      cancelled: '已取消'
    };
    return statusMap[status] || status;
  },

  cancelOrder() {
    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个订单吗？',
      success: (res) => {
        if (res.confirm) {
          app.request({
            url: `/service/orders/${this.data.order.id}/cancel`,
            method: 'PUT'
          }).then(() => {
            wx.showToast({
              title: '取消成功',
              icon: 'success'
            });
            this.loadOrderDetail(this.data.order.id);
          }).catch(() => {
            wx.showToast({
              title: '取消失败',
              icon: 'none'
            });
          });
        }
      }
    });
  },

  goBack() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  goToFeedback() {
    if (!this.data.order?.id) return;
    wx.navigateTo({
      url: `/pages/order-feedback/order-feedback?orderId=${this.data.order.id}`
    });
  }
});