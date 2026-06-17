const app = getApp();

Page({
  data: {
    form: {
      checkupDate: '',
      hospital: '',
      checkupType: '',
      height: '',
      weight: '',
      bmi: '',
      bloodPressureSystolic: '',
      bloodPressureDiastolic: '',
      bloodSugar: '',
      totalCholesterol: '',
      triglycerides: '',
      hdlCholesterol: '',
      ldlCholesterol: '',
      heartRate: '',
      visionLeft: '',
      visionRight: '',
      hearingLeft: '',
      hearingRight: '',
      notes: ''
    },
    loading: false,
    fontSizeClass: ''
  },

  onLoad(options) {
    this.checkLogin();
    this.applyFontSize();
    this.setTodayAsDefault();
    
    if (options.id) {
      this.loadRecord(options.id);
    }
  },

  formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  async loadRecord(id) {
    try {
      wx.showLoading({ title: '加载中...' });
      const res = await app.request({
        url: `/health/checkup/${id}`,
        method: 'GET'
      });
      wx.hideLoading();
      
      const record = res.data;
      this.setData({
        'form.checkupDate': this.formatDate(record.checkup_date),
        'form.hospital': record.hospital,
        'form.checkupType': record.checkup_type,
        'form.height': record.height,
        'form.weight': record.weight,
        'form.bmi': record.bmi,
        'form.bloodPressureSystolic': record.blood_pressure_systolic,
        'form.bloodPressureDiastolic': record.blood_pressure_diastolic,
        'form.bloodSugar': record.blood_sugar,
        'form.totalCholesterol': record.total_cholesterol,
        'form.triglycerides': record.triglycerides,
        'form.hdlCholesterol': record.hdl_cholesterol,
        'form.ldlCholesterol': record.ldl_cholesterol,
        'form.heartRate': record.heart_rate,
        'form.visionLeft': record.vision_left,
        'form.visionRight': record.vision_right,
        'form.hearingLeft': record.hearing_left,
        'form.hearingRight': record.hearing_right,
        'form.notes': record.notes,
        recordId: record.id
      });
    } catch (error) {
      wx.hideLoading();
      console.error('加载失败:', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  onShow() {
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
    }
  },

  setTodayAsDefault() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    this.setData({
      'form.checkupDate': dateStr
    });
  },

  goBack() {
    wx.navigateBack();
  },

  onDateChange(e) {
    this.setData({
      'form.checkupDate': e.detail.value
    });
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
    if (!this.data.form.checkupDate) {
      wx.showToast({
        title: '请选择体检日期',
        icon: 'none'
      });
      return;
    }

    this.setData({ loading: true });

    try {
      if (this.data.recordId) {
        await app.request({
          url: `/health/checkup/${this.data.recordId}`,
          method: 'PUT',
          data: this.data.form
        });
      } else {
        await app.request({
          url: '/health/checkup',
          method: 'POST',
          data: this.data.form
        });
      }

      wx.showToast({
        title: this.data.recordId ? '更新成功' : '保存成功',
        icon: 'success'
      });

      setTimeout(() => {
        wx.navigateBack();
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
