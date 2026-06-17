const app = getApp();
const config = require('../../config/index').getConfig();
const pageBase = require('../../utils/pageBase');

Page({
  data: {
    banners: [
      { id: 1, image: '/assets/icons/1.png' },
      { id: 2, image: '/assets/icons/2.png'},
      { id: 3, image: '/assets/icons/3.png' }
    ],
    quickActions: [
      { 
        iconPath: '/assets/icons/health-records.png', 
        name: '健康记录', 
        url: '/pages/health-record/health-record' 
      },
      { 
        iconPath: '/assets/icons/medication-reminder.png', 
        name: '用药提醒', 
        url: '/pages/medication/medication' 
      },
      { 
        iconPath: '/assets/icons/ai-assistant.png', 
        name: 'AI助手', 
        url: '/pages/ai-assistant/ai-assistant' 
      },
      { 
        iconPath: '/assets/icons/booking.png', 
        name: '预约服务', 
        url: '/pages/service/service' 
      },
      { 
        iconPath: '/image/nearby.png', 
        name: '附近医院', 
        url: '/pages/map/map' 
      }
    ],
    healthTips: [
      '每天运动30分钟，有益身心健康',
      '多喝水，保持充足水分',
      '定期体检，预防胜于治疗',
      '合理饮食，营养均衡'
    ],
    currentTip: '',
    articles: [],
    fontSizeClass: ''
  },

  onLoad() {
    this.applyFeatureSwitches();
    this.setRandomTip();
    this.applyFontSize();
    this.loadArticles();
  },
  applyFeatureSwitches() {
    const features = config.features || {};
    const filtered = (this.data.quickActions || []).filter((item) => {
      if (item.url === '/pages/ai-assistant/ai-assistant') return features.aiAssistant !== false;
      if (item.url === '/pages/map/map') return features.mapNearby !== false;
      if (item.url === '/pages/medication/medication') return features.medication !== false;
      if (item.url === '/pages/service/service') return features.servicesBooking !== false;
      return true;
    });
    this.setData({ quickActions: filtered });
  },

  onShow() {
    this.applyFontSize();
  },

  getArticleCover(title) {
    const coverMap = {
      '高血压': '/assets/icons/hypertension.png',
      '春季养生': '/assets/icons/spring-health-care.png',
      '补钙': '/assets/icons/calcium.png',
      '运动': '/assets/icons/exercise-precautions.png',
      '糖尿病': '/assets/icons/hypertension.png',
      '健康': '/assets/icons/tip.png',
      '饮食': '/assets/icons/introduction.png'
    };

    for (const [keyword, cover] of Object.entries(coverMap)) {
      if (title.includes(keyword)) {
        return cover;
      }
    }

    return '/assets/icons/tip.png';
  },

  loadArticles() {
    app.request({
      url: '/article/list',
      method: 'GET',
      data: { limit: 3 }
    }).then((res) => {
      const articles = (res.data || []).map(article => ({
        ...article,
        cover: article.cover || this.getArticleCover(article.title || '')
      }));
      this.setData({ articles: articles });
    }).catch(() => {
    });
  },

  applyFontSize() {
    pageBase.applyFontSize(this);
  },

  setRandomTip() {
    const tips = this.data.healthTips;
    const randomIndex = Math.floor(Math.random() * tips.length);
    this.setData({ currentTip: tips[randomIndex] });
  },

  goToPage(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) {
      wx.showToast({
        title: '功能开发中',
        icon: 'none'
      });
      return;
    }

    const tabBarPages = [
      '/pages/index/index',
      '/pages/health/health',
      '/pages/service/service',
      '/pages/mine/mine'
    ];

    if (tabBarPages.includes(url)) {
      wx.switchTab({ url });
    } else {
      wx.navigateTo({ url });
    }
  },

  goToArticles() {
    wx.navigateTo({
      url: '/pages/articles/articles'
    });
  },

  goToArticleDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/article-detail/article-detail?id=${id}`
    });
  },

  goToSearch() {
    wx.navigateTo({
      url: '/pages/search/search'
    });
  }
});
