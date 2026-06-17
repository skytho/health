const app = getApp();

Page({
  data: {
    form: {
      medicalHistory: '',
      allergyHistory: '',
      medication: '',
      familyHistory: '',
      lifestyle: '',
      healthGoals: ''
    },
    loading: false,
    fontSizeClass: ''
  },

  onLoad() {
    this.checkLogin();
    this.applyFontSize();
  },

  onShow() {
    this.applyFontSize();
    this.loadArchive();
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

  goBack() {
    wx.navigateBack();
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`form.${field}`]: value
    });
  },

  async loadArchive() {
    try {
      const res = await app.request({
        url: '/health/archive',
        method: 'GET'
      });
      
      if (res.data) {
        this.setData({
          form: {
            medicalHistory: res.data.medical_history || '',
            allergyHistory: res.data.allergy_history || '',
            medication: res.data.medication || '',
            familyHistory: res.data.family_history || '',
            lifestyle: res.data.lifestyle || '',
            healthGoals: res.data.health_goals || ''
          }
        });
      }
    } catch (error) {
      console.error('加载健康档案失败:', error);
    }
  },

  async saveArchive() {
    this.setData({ loading: true });

    try {
      await app.request({
        url: '/health/archive',
        method: 'PUT',
        data: this.data.form
      });

      wx.showToast({
        title: '保存成功',
        icon: 'success'
      });

      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (error) {
      this.setData({ loading: false });
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      });
    }
  }
});
