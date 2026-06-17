const app = getApp();

Page({
  data: {
    id: null,
    name: '',
    dosage: '',
    frequency: '',
    reminderTime: '',
    isReminderEnabled: true,
    notes: '',
    loading: false,
    submitting: false,
    fontSizeClass: ''
  },

  onLoad(options) {
    this.checkLogin();
    this.applyFontSize();
    if (options.id) {
      this.setData({ id: options.id });
      this.loadMedication(options.id);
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

  loadMedication(id) {
    this.setData({ loading: true });
    
    app.request({
      url: `/medication/${id}`,
      method: 'GET'
    }).then((res) => {
      const med = res.data;
      this.setData({
        name: med.name || '',
        dosage: med.dosage || '',
        frequency: med.frequency || '',
        reminderTime: med.reminder_time || '',
        isReminderEnabled: med.is_reminder_enabled === 1,
        notes: med.notes || '',
        loading: false
      });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  onDosageInput(e) {
    this.setData({ dosage: e.detail.value });
  },

  onFrequencyInput(e) {
    this.setData({ frequency: e.detail.value });
  },

  onReminderTimeChange(e) {
    this.setData({ reminderTime: e.detail.value });
  },

  onReminderToggle(e) {
    this.setData({ isReminderEnabled: e.detail.value });
  },

  onNotesInput(e) {
    this.setData({ notes: e.detail.value });
  },

  onSubmit() {
    if (!this.data.name.trim()) {
      wx.showToast({
        title: '请填写药品名称',
        icon: 'none'
      });
      return;
    }

    this.setData({ submitting: true });

    const data = {
      name: this.data.name,
      dosage: this.data.dosage,
      frequency: this.data.frequency,
      reminderTime: this.data.reminderTime,
      isReminderEnabled: this.data.isReminderEnabled ? 1 : 0,
      notes: this.data.notes
    };

    let request;
    if (this.data.id) {
      request = app.request({
        url: `/medication/${this.data.id}`,
        method: 'PUT',
        data: data
      });
    } else {
      request = app.request({
        url: '/medication',
        method: 'POST',
        data: data
      });
    }

    request.then(() => {
      wx.showToast({
        title: this.data.id ? '更新成功' : '添加成功',
        icon: 'success'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }).catch(() => {
      this.setData({ submitting: false });
      wx.showToast({
        title: this.data.id ? '更新失败' : '添加失败',
        icon: 'none'
      });
    });
  }
});
