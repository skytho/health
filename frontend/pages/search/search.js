const app = getApp();
const pageBase = require('../../utils/pageBase');

Page({
  data: {
    searchText: '',
    inputFocus: true,
    fontSizeClass: '',
    hotSearches: [
      '健康档案',
      'AI 助手',
      '预约服务',
      '高血压',
      '健康科普'
    ],
    searchHistory: [],
    results: {
      features: [],
      articles: [],
      services: []
    },
    hasResults: false,
    allFeatures: [
      {
        name: '健康档案',
        desc: '记录和管理您的健康数据',
        iconPath: '/assets/icons/health-records.png',
        url: '/pages/health-record/health-record'
      },
      {
        name: 'AI 助手',
        desc: '智能解答您的健康问题',
        iconPath: '/assets/icons/ai-assistant.png',
        url: '/pages/ai-assistant/ai-assistant'
      },
      {
        name: 'AI 健康助手',
        desc: '智能解答您的健康问题',
        iconPath: '/assets/icons/ai-assistant.png',
        url: '/pages/ai-assistant/ai-assistant'
      },
      {
        name: '服务预约',
        desc: '预约医疗和生活服务',
        iconPath: '/assets/icons/booking.png',
        url: '/pages/service/service'
      },
      {
        name: '我的订单',
        desc: '查看您的订单记录',
        iconPath: '/assets/icons/orders.png',
        url: '/pages/orders/orders'
      },
      {
        name: '健康科普',
        desc: '了解更多健康知识',
        iconPath: '/assets/icons/articles.png',
        url: '/pages/articles/articles'
      },
      {
        name: '个人中心',
        desc: '管理您的个人信息',
        iconPath: '/assets/icons/mine.png',
        url: '/pages/mine/mine'
      },
      {
        name: '设置',
        desc: '调整应用设置',
        iconPath: '/assets/icons/settings.png',
        url: '/pages/settings/settings'
      }
    ],
    allArticles: [],
    allServices: []
  },

  onLoad() {
    this.applyFontSize();
    this.loadSearchHistory();
    this.loadAllData();
  },

  onShow() {
    this.applyFontSize();
    this.setData({ inputFocus: true });
  },

  applyFontSize() {
    pageBase.applyFontSize(this);
  },

  loadSearchHistory() {
    const history = wx.getStorageSync('searchHistory') || [];
    this.setData({ searchHistory: history });
  },

  loadAllData() {
    this.loadArticles();
    this.loadServices();
  },

  loadArticles() {
    app.request({
      url: '/article/list',
      method: 'GET'
    }).then((res) => {
      if (res && res.success) {
        this.setData({ allArticles: res.data });
      }
    }).catch((err) => {
      console.error('加载文章失败:', err);
    });
  },

  loadServices() {
    app.request({
      url: '/service/list',
      method: 'GET'
    }).then((res) => {
      if (res && res.success) {
        this.setData({ allServices: res.data });
      }
    }).catch((err) => {
      console.error('加载服务失败:', err);
    });
  },

  onInput(e) {
    const value = e.detail.value;
    this.setData({ searchText: value });
    
    if (value.trim()) {
      this.doSearchWithText(value);
    } else {
      this.clearResults();
    }
  },

  doSearch() {
    const text = this.data.searchText.trim();
    if (text) {
      this.addToHistory(text);
      this.doSearchWithText(text);
    }
  },

  doSearchWithText(text) {
    const keyword = text.toLowerCase().replace(/\s+/g, '');
    
    const features = this.data.allFeatures.filter(item => {
      const name = item.name.toLowerCase().replace(/\s+/g, '');
      const desc = item.desc.toLowerCase().replace(/\s+/g, '');
      return name.includes(keyword) || desc.includes(keyword);
    });

    const articles = this.data.allArticles.filter(item => {
      const title = (item.title || '').toLowerCase().replace(/\s+/g, '');
      const summary = (item.summary || '').toLowerCase().replace(/\s+/g, '');
      return title.includes(keyword) || summary.includes(keyword);
    });

    const services = this.data.allServices.filter(item => {
      const name = item.name.toLowerCase().replace(/\s+/g, '');
      const description = item.description.toLowerCase().replace(/\s+/g, '');
      return name.includes(keyword) || description.includes(keyword);
    });

    const hasResults = features.length > 0 || articles.length > 0 || services.length > 0;

    this.setData({
      results: { features, articles, services },
      hasResults
    });
  },

  clearSearch() {
    this.setData({ 
      searchText: '',
      inputFocus: true
    });
    this.clearResults();
  },

  clearResults() {
    this.setData({
      results: {
        features: [],
        articles: [],
        services: []
      },
      hasResults: false
    });
  },

  searchHotWord(e) {
    const word = e.currentTarget.dataset.word;
    this.setData({ searchText: word });
    this.addToHistory(word);
    this.doSearchWithText(word);
  },

  searchHistoryWord(e) {
    const word = e.currentTarget.dataset.word;
    this.setData({ searchText: word });
    this.doSearchWithText(word);
  },

  addToHistory(word) {
    let history = this.data.searchHistory.filter(item => item !== word);
    history.unshift(word);
    history = history.slice(0, 10);
    
    this.setData({ searchHistory: history });
    wx.setStorageSync('searchHistory', history);
  },

  clearHistory() {
    wx.showModal({
      title: '提示',
      content: '确定要清空搜索历史吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({ searchHistory: [] });
          wx.setStorageSync('searchHistory', []);
        }
      }
    });
  },

  focusInput() {
    this.setData({ inputFocus: true });
  },

  goToFeature(e) {
    const url = e.currentTarget.dataset.url;
    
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

  goToArticle(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/article-detail/article-detail?id=${id}`
    });
  },

  goToService(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/service-detail/service-detail?id=${id}`
    });
  }
});
