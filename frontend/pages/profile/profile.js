const app = getApp();

Page({
  data: {
    userInfo: null,
    loading: false,
    fontSizeClass: ''
  },

  onLoad() {
    this.loadUserInfo();
    this.applyFontSize();
  },

  applyFontSize() {
    const fontSize = app.globalData.fontSize || wx.getStorageSync('fontSize') || 'normal';
    const fontClass = `font-size-${fontSize}`;
    this.setData({ fontSizeClass: fontClass });
  },

  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    this.setData({ userInfo });
  },

  goBack() {
    wx.navigateBack();
  },

  onNicknameChange(e) {
    this.setData({
      'userInfo.nickname': e.detail.value
    });
  },

  onPhoneChange(e) {
    this.setData({
      'userInfo.phone': e.detail.value
    });
  },

  onEmailChange(e) {
    this.setData({
      'userInfo.email': e.detail.value
    });
  },

  async saveProfile() {
    if (!this.data.userInfo.nickname) {
      wx.showToast({
        title: '请输入昵称',
        icon: 'none'
      });
      return;
    }

    this.setData({ loading: true });

    try {
      await app.request({
        url: '/user/profile',
        method: 'PUT',
        data: {
          nickname: this.data.userInfo.nickname,
          phone: this.data.userInfo.phone,
          email: this.data.userInfo.email
        }
      });

      wx.setStorageSync('userInfo', this.data.userInfo);
      
      wx.showToast({
        title: '保存成功',
        icon: 'success'
      });

      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (error) {
      this.setData({ loading: false });
    }
  }
});
