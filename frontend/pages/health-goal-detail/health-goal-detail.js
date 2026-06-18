const app = getApp();

Page({
  data: {
    goal: null,
    loading: true,
    fontSizeClass: '',
    progressPercent: 0
  },

  onLoad(options) {
    this.applyFontSize();
    const id = options.id;
    if (id) {
      this.loadGoal(id);
    } else {
      wx.showToast({ title: '参数错误', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  onShow() {
    this.applyFontSize();
  },

  applyFontSize() {
    const fontSize = app.globalData.fontSize || wx.getStorageSync('fontSize') || 'normal';
    this.setData({ fontSizeClass: `font-size-${fontSize}` });
  },

  goBack() {
    wx.navigateBack();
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
      const progress = this.calcProgress(goal);
      this.setData({ goal, progressPercent: progress, loading: false });
    } catch (error) {
      wx.hideLoading();
      console.error('加载失败:', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  calcProgress(item) {
    if (!item) return 0;
    const current = parseFloat(item.current_value) || 0;
    const target = parseFloat(item.target_value) || 1;
    let progress = (current / target) * 100;
    if (item.goal_type === 'weight' && current < target) {
      progress = 100;
    }
    return Math.min(Math.max(progress, 0), 100);
  },

  editGoal() {
    const id = this.data.goal.id;
    wx.navigateTo({
      url: `/pages/health-goal-edit/health-goal-edit?id=${id}`
    });
  },

  deleteGoal() {
    wx.showModal({
      title: '提示',
      content: '确定要删除这个健康目标吗？',
      success: (res) => {
        if (res.confirm) {
          this.doDelete();
        }
      }
    });
  },

  async doDelete() {
    try {
      wx.showLoading({ title: '删除中...' });
      await app.request({
        url: `/health/goal/${this.data.goal.id}`,
        method: 'DELETE'
      });
      wx.hideLoading();
      wx.showToast({ title: '删除成功', icon: 'success' });
      setTimeout(() => wx.navigateBack(), 1500);
    } catch (error) {
      wx.hideLoading();
      wx.showToast({ title: '删除失败', icon: 'none' });
    }
  },

  getTypeEmoji(type) {
    const emojis = { weight: '⚖️', bp: '❤️', bs: '🩸', exercise: '🏃', other: '🎯' };
    return emojis[type] || '🎯';
  },

  getTypeLabel(type) {
    const labels = { weight: '体重', bp: '血压', bs: '血糖', exercise: '运动', other: '其他' };
    return labels[type] || '其他';
  },

  getStatusLabel(status) {
    const labels = { 0: '进行中', 1: '已完成', 2: '已取消' };
    return labels[status] || '未知';
  },

  getStatusClass(status) {
    const classes = { 0: 'status-active', 1: 'status-completed', 2: 'status-cancelled' };
    return classes[status] || '';
  }
});
