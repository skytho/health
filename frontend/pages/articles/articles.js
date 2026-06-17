const app = getApp();
const pageBase = require('../../utils/pageBase');

Page({
  data: {
    articles: [],
    loading: false,
    fontSizeClass: ''
  },

  onLoad() {
    this.applyFontSize();
    this.loadArticles();
  },

  onShow() {
    this.applyFontSize();
  },

  applyFontSize() {
    pageBase.applyFontSize(this);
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

    return '/assets/icons/spring-health-care.png';
  },

  loadArticles() {
    this.setData({ loading: true });
    
    app.request({
      url: '/article/list',
      method: 'GET'
    }).then((res) => {
      const articles = (res.data || []).map(article => ({
        ...article,
        cover: article.cover || this.getArticleCover(article.title || '')
      }));
      this.setData({ articles: articles, loading: false });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/article-detail/article-detail?id=${id}`
    });
  }
});
