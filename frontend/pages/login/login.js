const app = getApp();
const pageBase = require('../../utils/pageBase');

Page({
  data: {
    loading: false,
    avatarUrl: '',
    nickname: '',
    fontSizeClass: ''
  },

  onLoad() {
    this.checkLoginStatus();
    this.applyFontSize();
  },

  applyFontSize() {
    pageBase.applyFontSize(this);
  },

  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    if (token) {
      wx.switchTab({
        url: '/pages/index/index'
      });
    }
  },

  onChooseAvatar(e) {
    const { avatarUrl } = e.detail;
    this.setData({ avatarUrl });
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value });
  },

  onWechatLogin() {
    if (!this.data.avatarUrl || !this.data.nickname) {
      wx.showToast({
        title: '请先选择头像和昵称',
        icon: 'none'
      });
      return;
    }

    this.setData({ loading: true });

    wx.login({
      success: (loginRes) => {
        if (loginRes.code) {
          const userInfo = {
            nickName: this.data.nickname,
            avatarUrl: this.data.avatarUrl
          };
          this.performLogin(loginRes.code, userInfo);
        } else {
          this.setData({ loading: false });
          wx.showToast({
            title: '登录失败，请重试',
            icon: 'none'
          });
        }
      },
      fail: () => {
        this.setData({ loading: false });
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        });
      }
    });
  },

  performLogin(code, userInfo) {
    app.request({
      url: '/auth/wechat-login',
      method: 'POST',
      data: {
        code: code,
        userInfo: userInfo
      }
    }).then((res) => {
      this.setData({ loading: false });
      
      if (res && res.success) {
        const resultData = res.data;
        app.globalData.token = resultData.token;
        app.globalData.userInfo = resultData.userInfo;
        app.globalData.elderlyId = resultData.elderlyId;

        wx.setStorageSync('token', resultData.token);
        wx.setStorageSync('userInfo', resultData.userInfo);
        wx.setStorageSync('elderlyId', resultData.elderlyId);

        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });

        setTimeout(() => {
          wx.switchTab({
            url: '/pages/index/index'
          });
        }, 1500);
      } else {
        wx.showToast({
          title: res?.message || '登录失败',
          icon: 'none'
        });
      }
    }).catch((err) => {
      this.setData({ loading: false });
      console.error('微信登录失败:', err);
      wx.showToast({
        title: '网络错误，请稍后重试',
        icon: 'none'
      });
    });
  },

  showAgreement() {
    wx.showToast({
      title: '用户协议',
      icon: 'none'
    });
  },

  showPrivacy() {
    wx.showToast({
      title: '隐私政策',
      icon: 'none'
    });
  }
});
