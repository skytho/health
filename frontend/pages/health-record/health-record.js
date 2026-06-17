const app = getApp();

Page({
  data: {
    showList: true,
    records: [],
    form: {
      height: '',
      weight: '',
      bmi: '',
      bloodPressureSystolic: '',
      bloodPressureDiastolic: '',
      bloodSugar: '',
      bloodSugarType: 'fasting',
      heartRate: '',
      oxygenSaturation: '',
      temperature: '',
      temperatureUnit: 'celsius',
      notes: ''
    },
    bloodSugarTypeIndex: 0,
    temperatureUnitIndex: 0,
    bloodSugarOptions: [
      { label: '空腹血糖', value: 'fasting' },
      { label: '餐后2小时', value: 'postprandial' },
      { label: '随机血糖', value: 'random' }
    ],
    temperatureUnitOptions: [
      { label: '摄氏度 (℃)', value: 'celsius' },
      { label: '华氏度 (℉)', value: 'fahrenheit' }
    ],
    loading: false,
    refreshing: false,
    fontSizeClass: '',
    recordId: null
  },

  onLoad(options) {
    this.checkLogin();
    this.applyFontSize();
    
    if (options.mode === 'add') {
      this.showAddForm();
    } else {
      this.loadRecords();
    }
  },

  onShow() {
    this.applyFontSize();
    if (this.data.showList) {
      this.loadRecords();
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

  goBack() {
    wx.navigateBack();
  },

  async loadRecords() {
    try {
      const res = await app.request({
        url: '/health/records',
        method: 'GET'
      });
      this.setData({ records: res.data || [] });
    } catch (error) {
      console.error('加载健康记录失败:', error);
    }
  },

  showAddForm() {
    this.setData({ 
      showList: false,
      recordId: null,
      form: {
        height: '',
        weight: '',
        bmi: '',
        bloodPressureSystolic: '',
        bloodPressureDiastolic: '',
        bloodSugar: '',
        bloodSugarType: 'fasting',
        heartRate: '',
        oxygenSaturation: '',
        temperature: '',
        temperatureUnit: 'celsius',
        notes: ''
      },
      bloodSugarTypeIndex: 0,
      temperatureUnitIndex: 0
    });
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/health-record-detail/health-record-detail?id=${id}`
    });
  },

  editRecord(e) {
    const id = e.currentTarget.dataset.id;
    this.loadRecord(id);
  },

  async loadRecord(id) {
    try {
      wx.showLoading({ title: '加载中...' });
      const res = await app.request({
        url: `/health/record/${id}`,
        method: 'GET'
      });
      wx.hideLoading();
      
      const record = res.data;
      const bloodSugarTypeIndex = this.data.bloodSugarOptions.findIndex(item => item.value === record.blood_sugar_type);
      const temperatureUnitIndex = this.data.temperatureUnitOptions.findIndex(item => item.value === record.temperature_unit);
      
      this.setData({
        showList: false,
        recordId: record.id,
        'form.height': record.height,
        'form.weight': record.weight,
        'form.bmi': record.bmi,
        'form.bloodPressureSystolic': record.blood_pressure_systolic,
        'form.bloodPressureDiastolic': record.blood_pressure_diastolic,
        'form.bloodSugar': record.blood_sugar,
        'form.bloodSugarType': record.blood_sugar_type || 'fasting',
        'form.heartRate': record.heart_rate,
        'form.oxygenSaturation': record.oxygen_saturation,
        'form.temperature': record.temperature,
        'form.temperatureUnit': record.temperature_unit || 'celsius',
        'form.notes': record.notes,
        bloodSugarTypeIndex: bloodSugarTypeIndex >= 0 ? bloodSugarTypeIndex : 0,
        temperatureUnitIndex: temperatureUnitIndex >= 0 ? temperatureUnitIndex : 0
      });
    } catch (error) {
      wx.hideLoading();
      console.error('加载失败:', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除这条健康记录吗？',
      success: (res) => {
        if (res.confirm) {
          this.doDelete(id);
        }
      }
    });
  },

  async doDelete(id) {
    try {
      wx.showLoading({ title: '删除中...' });
      await app.request({
        url: `/health/record/${id}`,
        method: 'DELETE'
      });
      wx.hideLoading();
      wx.showToast({ title: '删除成功', icon: 'success' });
      this.loadRecords();
    } catch (error) {
      wx.hideLoading();
      console.error('删除失败:', error);
      wx.showToast({ title: '删除失败', icon: 'none' });
    }
  },

  hideAddForm() {
    this.setData({ showList: true });
    this.loadRecords();
  },

  onRefresh() {
    this.setData({ refreshing: true });
    
    if (this.data.showList) {
      this.loadRecords();
    }
    
    setTimeout(() => {
      this.setData({ refreshing: false });
    }, 1000);
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`form.${field}`]: value
    });

    if (field === 'height' || field === 'weight') {
      this.calculateBMI();
    }
  },

  onPickerChange(e) {
    const field = e.currentTarget.dataset.field;
    const options = e.currentTarget.dataset.options;
    const index = e.detail.value;
    const value = options[index].value;
    
    this.setData({
      [`form.${field}`]: value,
      [`${field}Index`]: index
    });
  },

  calculateBMI() {
    const height = parseFloat(this.data.form.height);
    const weight = parseFloat(this.data.form.weight);
    
    if (height && weight && height > 0) {
      const bmi = (weight / ((height / 100) * (height / 100))).toFixed(1);
      this.setData({
        'form.bmi': bmi
      });
    }
  },

  async saveRecord() {
    this.setData({ loading: true });

    try {
      if (this.data.recordId) {
        await app.request({
          url: `/health/record/${this.data.recordId}`,
          method: 'PUT',
          data: this.data.form
        });
      } else {
        await app.request({
          url: '/health/record',
          method: 'POST',
          data: this.data.form
        });
      }

      wx.showToast({
        title: this.data.recordId ? '更新成功' : '保存成功',
        icon: 'success'
      });

      setTimeout(() => {
        this.setData({ showList: true });
        this.loadRecords();
      }, 1500);
    } catch (error) {
      this.setData({ loading: false });
      wx.showToast({
        title: this.data.recordId ? '更新失败' : '保存失败',
        icon: 'none'
      });
    }
  }
});
