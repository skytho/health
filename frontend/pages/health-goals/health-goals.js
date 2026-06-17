const app = getApp();

Page({
  data: {
    goals: [],
    loading: false,
    refreshing: false,
    fontSizeClass: ''
  },

  onLoad() {
    this.checkLogin();
    this.applyFontSize();
  },

  onShow() {
    this.applyFontSize();
    this.loadGoals();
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
      this.loadGoals();
    }
  },

  goBack() {
    wx.navigateBack();
  },

  goToAdd() {
    wx.navigateTo({
      url: '/pages/health-goal-edit/health-goal-edit'
    });
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/health-goal-detail/health-goal-detail?id=${id}`
    });
  },

  editGoal(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/health-goal-edit/health-goal-edit?id=${id}`
    });
  },

  deleteGoal(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除这个健康目标吗？',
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
        url: `/health/goal/${id}`,
        method: 'DELETE'
      });
      wx.hideLoading();
      wx.showToast({ title: '删除成功', icon: 'success' });
      this.loadGoals();
    } catch (error) {
      wx.hideLoading();
      console.error('删除失败:', error);
      wx.showToast({ title: '删除失败', icon: 'none' });
    }
  },

  onRefresh() {
    this.setData({ refreshing: true });
    this.loadGoals().then(() => {
      this.setData({ refreshing: false });
      wx.stopPullDownRefresh();
    });
  },

  getTypeEmoji(type) {
    const emojis = {
      weight: '⚖️',
      bp: '❤️',
      bs: '🩸',
      exercise: '🏃',
      other: '🎯'
    };
    return emojis[type] || '🎯';
  },

  getStatusClass(status) {
    const classes = {
      0: 'active',
      1: 'completed',
      2: 'cancelled'
    };
    return classes[status] || 'active';
  },

  getStatusText(status) {
    const texts = {
      0: '进行中',
      1: '已完成',
      2: '已取消'
    };
    return texts[status] || '进行中';
  },

  getProgress(item) {
    const current = parseFloat(item.current_value) || 0;
    const target = parseFloat(item.target_value) || 1;
    let progress = (current / target) * 100;
    
    if (item.goal_type === 'weight') {
      if (current < target) {
        progress = 100;
      }
    }
    
    return Math.min(Math.max(progress, 0), 100);
  },

  async loadGoals() {
    try {
      const res = await app.request({
        url: '/health/goals',
        method: 'GET'
      });
      this.setData({ goals: res.data || [] });
    } catch (error) {
      console.error('加载健康目标失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  }
});
