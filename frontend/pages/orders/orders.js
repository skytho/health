const app = getApp();

Page({
  data: {
    orders: [],
    activeStatus: 'all',
    statusOptions: [
      { key: 'all', label: '全部' },
      { key: 'pending', label: '待确认' },
      { key: 'confirmed', label: '已确认' },
      { key: 'completed', label: '已完成' },
      { key: 'cancelled', label: '已取消' }
    ],
    loading: false,
    refreshing: false,
    fontSizeClass: ''
  },

  onLoad() {
    this.checkLogin();
    this.applyFontSize();
  },

  onShow() {
    this.loadOrders();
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
      return;
    }
  },

  goBack() {
    wx.navigateBack();
  },

  onRefresh() {
    this.setData({ refreshing: true });
    this.loadOrders(() => {
      this.setData({ refreshing: false });
    });
  },

  onStatusChange(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ activeStatus: status });
    this.loadOrders();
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

  loadOrders(callback) {
    this.setData({ loading: true });
    
    const status = this.data.activeStatus === 'all' ? '' : this.data.activeStatus;
    
    app.request({
      url: '/service/orders/list',
      method: 'GET',
      data: { status }
    }).then((res) => {
      const orders = (res.data || []).map(order => ({
        ...order,
        statusText: this.getStatusText(order.status),
        appointmentTime: this.formatDate(order.appointment_time || order.appointmentTime)
      }));
      this.setData({ orders, loading: false });
      if (callback) callback();
    }).catch(() => {
      this.setData({ loading: false });
      if (callback) callback();
    });
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/order-detail/order-detail?id=${id}`
    });
  },



  goToService() {
    wx.switchTab({
      url: '/pages/service/service'
    });
  },

  cancelOrder(e) {
    const id = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个订单吗？',
      success: (res) => {
        if (res.confirm) {
          app.request({
            url: `/service/orders/${id}/cancel`,
            method: 'PUT'
          }).then(() => {
            wx.showToast({
              title: '取消成功',
              icon: 'success'
            });
            this.loadOrders();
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

  getStatusText(status) {
    const statusMap = {
      pending: '待确认',
      confirmed: '已确认',
      completed: '已完成',
      cancelled: '已取消'
    };
    return statusMap[status] || status;
  },

  getStatusColor(status) {
    const colorMap = {
      pending: '#faad14',
      confirmed: '#007aff',
      completed: '#34c759',
      cancelled: '#8e8e93'
    };
    return colorMap[status] || '#333';
  }
});