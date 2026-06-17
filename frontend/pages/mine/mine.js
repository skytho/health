const app = getApp();
const pageBase = require('../../utils/pageBase');

Page({
  data: {
    userInfo: null,
    healthStats: {
      records: 0,
      checkups: 0,
      goals: 0
    },
    fontSizeClass: ''
  },

  onShow() {
    this.loadUserInfo();
    this.loadHealthStats();
    this.applyFontSize();
  },

  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    this.setData({ userInfo });
  },

  loadHealthStats() {
    Promise.all([
      this.loadHealthRecordsCount(),
      this.loadCheckupsCount(),
      this.loadGoalsCount()
    ]).catch(() => {});
  },

  loadHealthRecordsCount() {
    return app.request({
      url: '/health/records',
      method: 'GET'
    }).then((res) => {
      const records = res.data || [];
      this.setData({
        'healthStats.records': records.length
      });
    }).catch(() => {});
  },

  loadCheckupsCount() {
    return app.request({
      url: '/health/checkups',
      method: 'GET'
    }).then((res) => {
      const checkups = res.data || [];
      this.setData({
        'healthStats.checkups': checkups.length
      });
    }).catch(() => {});
  },

  loadGoalsCount() {
    return app.request({
      url: '/health/goals',
      method: 'GET'
    }).then((res) => {
      const goals = res.data || [];
      this.setData({
        'healthStats.goals': goals.length
      });
    }).catch(() => {});
  },

  applyFontSize() {
    pageBase.applyFontSize(this);
  },

  onHeaderTap() {
    if (!this.data.userInfo) {
      wx.navigateTo({
        url: '/pages/login/login'
      });
    }
  },

  goToLogin() {
    if (!this.data.userInfo) {
      wx.navigateTo({
        url: '/pages/login/login'
      });
    }
  },

  goToProfile() {
    if (!this.data.userInfo) {
      this.goToLogin();
      return;
    }
    wx.navigateTo({
      url: '/pages/profile/profile'
    });
  },

  goToOrders() {
    if (!this.data.userInfo) {
      this.goToLogin();
      return;
    }
    wx.navigateTo({
      url: '/pages/orders/orders'
    });
  },

  goToSettings() {
    wx.navigateTo({
      url: '/pages/settings/settings'
    });
  },

  contactService() {
    wx.showActionSheet({
      itemList: ['在线客服', '客服电话', '客服微信'],
      success: (res) => {
        if (res.tapIndex === 0) {
          wx.showToast({
            title: '正在连接客服...',
            icon: 'loading'
          });
          setTimeout(() => {
            wx.showModal({
              title: '在线客服',
              content: '客服工作时间：9:00-18:00\n如有紧急问题，请拨打客服电话',
              showCancel: false,
              confirmText: '知道了'
            });
          }, 1000);
        } else if (res.tapIndex === 1) {
          wx.makePhoneCall({
            phoneNumber: '400-888-8888'
          });
        } else if (res.tapIndex === 2) {
          wx.setClipboardData({
            data: 'health_service2024',
            success: () => {
              wx.showToast({
                title: '已复制微信号',
                icon: 'success'
              });
            }
          });
        }
      }
    });
  },

  emergencyHelp() {
    wx.showActionSheet({
      itemList: ['拨打紧急联系人', '拨打 120', '发送当前位置（复制）'],
      success: (res) => {
        if (res.tapIndex === 0) {
          const phone = wx.getStorageSync('emergencyPhone') || '400-888-8888';
          wx.makePhoneCall({ phoneNumber: phone });
        } else if (res.tapIndex === 1) {
          wx.makePhoneCall({ phoneNumber: '120' });
        } else if (res.tapIndex === 2) {
          wx.getLocation({
            type: 'gcj02',
            success: (loc) => {
              const text = `我在这里：${loc.latitude},${loc.longitude}`;
              wx.setClipboardData({
                data: text,
                success: () => {
                  wx.showToast({ title: '已复制位置', icon: 'success' });
                }
              });
            },
            fail: () => {
              wx.showToast({ title: '获取位置失败', icon: 'none' });
            }
          });
        }
      }
    });
  },

  goToEmergencyContacts() {
    wx.navigateTo({
      url: '/pages/emergency-contacts/emergency-contacts'
    });
  },

  goToAbout() {
    wx.showModal({
      title: '关于我们',
      content: '智慧健康养老平台\n\n版本号：1.0.0\n\n致力于为老年人提供便捷的健康管理、医疗预约、生活服务等功能，让健康养老更简单。',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.clearStorageSync();
          app.globalData.token = null;
          app.globalData.userInfo = null;
          
          this.setData({ userInfo: null });
          
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          });
        }
      }
    });
  }
});
