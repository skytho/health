const app = getApp();

Page({
  data: {
    article: null,
    loading: false,
    fontSizeClass: ''
  },

  onLoad(options) {
    this.applyFontSize();
    if (options.id) {
      this.loadArticleDetail(options.id);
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

  loadArticleDetail(id) {
    this.setData({ loading: true });
    
    app.request({
      url: `/article/${id}`,
      method: 'GET'
    }).then((res) => {
      const article = res.data || null;
      if (article && article.content) {
        article.contentArray = article.content.split('\n').filter(item => item.trim());
      }
      this.setData({ 
        article: article, 
        loading: false 
      });
    }).catch(() => {
      this.setData({ loading: false });
    });
  }
});
