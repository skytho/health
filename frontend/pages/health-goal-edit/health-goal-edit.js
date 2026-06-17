const app = getApp();

Page({
  data: {
    form: {
      goalType: 'other',
      goalName: '',
      currentValue: '',
      targetValue: '',
      unit: '',
      startDate: '',
      targetDate: '',
      notes: ''
    },
    goalTypeIndex: 4,
    goalTypeOptions: [
      { label: '体重管理', value: 'weight' },
      { label: '血压控制', value: 'bp' },
      { label: '血糖控制', value: 'bs' },
      { label: '运动目标', value: 'exercise' },
      { label: '其他', value: 'other' }
    ],
    loading: false,
    fontSizeClass: ''
  },

  onLoad(options) {
    this.checkLogin();
    this.applyFontSize();
    this.setTodayAsDefault();
    
    if (options.id) {
      this.loadGoal(options.id);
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

  async loadGoal(id) {
    try {
      wx.showLoading({ title: '加载中...' });
      const res = await app.request({
        url: `/health/goal/${id}`,
        method: 'GET'
      });
      wx.hideLoading();
      
      const goal = res.data;
      const goalTypeIndex = this.data.goalTypeOptions.findIndex(item => item.value === goal.goal_type);
      
      this.setData({
        'form.goalType': goal.goal_type,
        'form.goalName': goal.goal_name,
        'form.currentValue': goal.current_value,
        'form.targetValue': goal.target_value,
        'form.unit': goal.unit,
        'form.startDate': this.formatDate(goal.start_date),
        'form.targetDate': this.formatDate(goal.target_date),
        'form.notes': goal.notes,
        goalTypeIndex: goalTypeIndex >= 0 ? goalTypeIndex : 4,
        goalId: goal.id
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
      'form.startDate': dateStr
    });
  },

  goBack() {
    wx.navigateBack();
  },

  onGoalTypeChange(e) {
    const index = e.detail.value;
    this.setData({
      goalTypeIndex: index,
      'form.goalType': this.data.goalTypeOptions[index].value
    });
  },

  onStartDateChange(e) {
    this.setData({
      'form.startDate': e.detail.value
    });
  },

  onTargetDateChange(e) {
    this.setData({
      'form.targetDate': e.detail.value
    });
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`form.${field}`]: value
    });
  },

  async saveGoal() {
    if (!this.data.form.goalName) {
      wx.showToast({
        title: '请输入目标名称',
        icon: 'none'
      });
      return;
    }

    if (!this.data.form.targetValue) {
      wx.showToast({
        title: '请输入目标值',
        icon: 'none'
      });
      return;
    }

    this.setData({ loading: true });

    try {
      if (this.data.goalId) {
        await app.request({
          url: `/health/goal/${this.data.goalId}`,
          method: 'PUT',
          data: this.data.form
        });
      } else {
        await app.request({
          url: '/health/goal',
          method: 'POST',
          data: this.data.form
        });
      }

      wx.showToast({
        title: this.data.goalId ? '更新成功' : '保存成功',
        icon: 'success'
      });

      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (error) {
      this.setData({ loading: false });
      wx.showToast({
        title: this.data.goalId ? '更新失败' : '保存失败',
        icon: 'none'
      });
    }
  }
});
