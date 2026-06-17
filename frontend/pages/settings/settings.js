const app = getApp();
const pageBase = require('../../utils/pageBase');
const configModule = require('../../config/index');

Page({
  data: {
    fontSizeOptions: [
      { key: 'small', label: '小', value: 0.9 },
      { key: 'normal', label: '标准', value: 1.0 },
      { key: 'large', label: '大', value: 1.1 },
      { key: 'xlarge', label: '特大', value: 1.25 }
    ],
    currentFontSize: 'normal',
    fontSizeValue: 1.0,
    fontSizeIndex: 1,
    currentFontSizeLabel: '标准',
    fontSizeClass: '',
    demoMode: false
  },

  onLoad() {
    this.loadSettings();
    this.applyFontSize();
  },

  applyFontSize() {
    pageBase.applyFontSize(this);
  },

  loadSettings() {
    const fontSize = wx.getStorageSync('fontSize') || 'normal';
    const fontSizeValue = wx.getStorageSync('fontSizeValue') || 1.0;
    const demoMode = !!wx.getStorageSync('demoMode');
    const options = this.data.fontSizeOptions;
    const index = options.findIndex(item => item.key === fontSize);
    const label = options[index]?.label || '标准';
    
    this.setData({ 
      currentFontSize: fontSize,
      fontSizeValue: fontSizeValue,
      fontSizeIndex: index >= 0 ? index : 1,
      currentFontSizeLabel: label,
      demoMode
    });
  },

  goBack() {
    wx.navigateBack();
  },

  onFontSizeChange(e) {
    const index = e.detail.value;
    const option = this.data.fontSizeOptions[index];
    
    this.setData({
      currentFontSize: option.key,
      fontSizeValue: option.value,
      fontSizeIndex: index,
      currentFontSizeLabel: option.label,
      fontSizeClass: `font-size-${option.key}`
    });

    wx.setStorageSync('fontSize', option.key);
    wx.setStorageSync('fontSizeValue', option.value);
    app.globalData.fontSize = option.key;
    app.globalData.fontSizeValue = option.value;

    wx.showToast({
      title: '设置已保存',
      icon: 'success',
      duration: 1500
    });
  },

  onDemoModeChange(e) {
    const demoMode = !!e.detail.value;
    wx.setStorageSync('demoMode', demoMode);

    app.globalData.config = configModule.getConfig();

    wx.showToast({
      title: demoMode ? '已开启演示模式' : '已关闭演示模式',
      icon: 'success',
      duration: 1200
    });

    setTimeout(() => {
      wx.reLaunch({ url: '/pages/index/index' });
    }, 800);
  },

  resetSettings() {
    wx.showModal({
      title: '重置设置',
      content: '确定要重置所有设置吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            currentFontSize: 'normal',
            fontSizeValue: 1.0,
            fontSizeIndex: 1,
            currentFontSizeLabel: '标准',
            fontSizeClass: 'font-size-normal'
          });

          wx.setStorageSync('fontSize', 'normal');
          wx.setStorageSync('fontSizeValue', 1.0);
          wx.setStorageSync('demoMode', false);
          app.globalData.fontSize = 'normal';
          app.globalData.fontSizeValue = 1.0;
          app.globalData.config = configModule.getConfig();

          wx.showToast({
            title: '已重置',
            icon: 'success'
          });
        }
      }
    });
  }
});
