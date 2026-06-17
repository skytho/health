const pageBase = require('../../utils/pageBase');

Page({
  data: {
    summary: {
      totalPlans: 0,
      checkedToday: 0,
      missedToday: 0,
      adherenceRate: 0
    },
    recentDays: [],
    fontSizeClass: ''
  },

  onLoad() {
    pageBase.applyFontSize(this);
    this.loadStats();
  },

  onShow() {
    pageBase.applyFontSize(this);
    this.loadStats();
  },

  loadStats() {
    const medications = wx.getStorageSync('medications_cache') || [];
    const checkins = wx.getStorageSync('medicationCheckins') || {};

    const totalPlans = medications.length;
    const today = this.getDayKey(0);
    const todayMap = checkins[today] || {};
    const checkedToday = Object.keys(todayMap).length;
    const missedToday = Math.max(0, totalPlans - checkedToday);
    const adherenceRate = totalPlans ? Math.round((checkedToday / totalPlans) * 100) : 0;

    const recentDays = [];
    for (let i = 0; i < 7; i += 1) {
      const key = this.getDayKey(i);
      const count = Object.keys(checkins[key] || {}).length;
      recentDays.push({
        date: key,
        checked: count,
        total: totalPlans
      });
    }

    this.setData({
      summary: { totalPlans, checkedToday, missedToday, adherenceRate },
      recentDays
    });
  },

  getDayKey(offset) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
});

