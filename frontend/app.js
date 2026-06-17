App({
  onLaunch() {
    const { getConfig } = require('./config/index');
    const config = getConfig();
    this.globalData.config = config;

    // 初始化云开发环境
    wx.cloud.init({
      env: config.cloud.envId,
      traceUser: true
    });

    this.checkLoginStatus();
    this.loadSettings();
  },

  globalData: {
    userInfo: null,
    token: null,
    baseURL: '/api',
    elderlyId: null,
    fontSize: 'normal',
    fontSizeValue: 1.0,
    tencentMapKey: 'YOUR_TENCENT_MAP_KEY',
    config: null
  },

  loadSettings() {
    const fontSize = wx.getStorageSync('fontSize') || 'normal';
    const fontSizeValue = wx.getStorageSync('fontSizeValue') || 1.0;
    this.globalData.fontSize = fontSize;
    this.globalData.fontSizeValue = fontSizeValue;
  },

  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    
    if (token && userInfo) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
    }
  },

  request(options) {
    const token = this.globalData.token || wx.getStorageSync('token');
    const config = this.globalData.config || require('./config/index').getConfig();
    
    return new Promise((resolve, reject) => {
      wx.cloud.callContainer({
        config: {
          env: config.cloud.envId
        },
        path: '/api' + options.url,
        header: {
          'X-WX-SERVICE': config.cloud.serviceName,
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json'
        },
        method: options.method || 'GET',
        data: options.data || {},
        success: (res) => {
          if (res.statusCode === 401) {
            wx.clearStorageSync();
            this.globalData.token = null;
            this.globalData.userInfo = null;
            wx.navigateTo({
              url: '/pages/login/login'
            });
            reject(res);
            return;
          }
          
          if (res.statusCode === 200 && res.data && res.data.success) {
            resolve(res.data);
          } else if (res.statusCode !== 200) {
            wx.showToast({
              title: `请求失败 (${res.statusCode})`,
              icon: 'none'
            });
            reject(res);
          } else {
            wx.showToast({
              title: res.data?.message || '请求失败',
              icon: 'none'
            });
            reject(res);
          }
        },
        fail: (err) => {
          console.error('云调用失败:', err);
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          });
          reject(err);
        }
      });
    });
  }
});
