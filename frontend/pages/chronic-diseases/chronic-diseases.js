const app = getApp();

Page({
  data: {
    diseases: [],
    showDialog: false,
    diseaseForm: {
      diseaseName: '',
      diagnosisDate: '',
      notes: ''
    },
    loading: false,
    refreshing: false,
    saving: false,
    fontSizeClass: ''
  },

  onLoad() {
    this.checkLogin();
    this.applyFontSize();
  },

  onShow() {
    this.applyFontSize();
    this.loadDiseases();
  },

  onPullDownRefresh() {
    this.onRefresh();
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
    } else {
      this.loadDiseases();
    }
  },

  goBack() {
    wx.navigateBack();
  },

  showAddDialog() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    
    this.setData({
      showDialog: true,
      diseaseForm: {
        diseaseName: '',
        diagnosisDate: dateStr,
        notes: ''
      }
    });
  },

  hideDialog() {
    this.setData({ showDialog: false });
  },

  stopPropagation() {
    
  },

  onDiseaseInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`diseaseForm.${field}`]: value
    });
  },

  onDiagnosisDateChange(e) {
    this.setData({
      'diseaseForm.diagnosisDate': e.detail.value
    });
  },

  async saveDisease() {
    if (!this.data.diseaseForm.diseaseName) {
      wx.showToast({
        title: '请输入疾病名称',
        icon: 'none'
      });
      return;
    }

    this.setData({ saving: true });

    try {
      await app.request({
        url: '/health/disease',
        method: 'POST',
        data: this.data.diseaseForm
      });

      wx.showToast({
        title: '保存成功',
        icon: 'success'
      });

      this.hideDialog();
      this.loadDiseases();
    } catch (error) {
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      });
    } finally {
      this.setData({ saving: false });
    }
  },

  deleteDisease(e) {
    const id = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条慢性病记录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await app.request({
              url: `/health/disease/${id}`,
              method: 'DELETE'
            });

            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });

            this.loadDiseases();
          } catch (error) {
            wx.showToast({
              title: '删除失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  onRefresh() {
    this.setData({ refreshing: true });
    this.loadDiseases().then(() => {
      this.setData({ refreshing: false });
      wx.stopPullDownRefresh();
    });
  },

  async loadDiseases() {
    try {
      const res = await app.request({
        url: '/health/diseases',
        method: 'GET'
      });
      this.setData({ diseases: res.data || [] });
    } catch (error) {
      console.error('加载慢性病失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  }
});
