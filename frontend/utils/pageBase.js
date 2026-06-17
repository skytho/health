const app = getApp();

function applyFontSize(page) {
  const fontSize = app.globalData.fontSize || wx.getStorageSync('fontSize') || 'normal';
  page.setData({ fontSizeClass: `font-size-${fontSize}` });
}

function requireLogin(page, { redirectUrl } = {}) {
  const token = wx.getStorageSync('token');
  if (token) return true;

  const url = redirectUrl || '/pages/login/login';
  wx.navigateTo({ url });
  return false;
}

function withLoading(page, updater) {
  page.setData({ loading: true });
  return Promise.resolve()
    .then(updater)
    .finally(() => {
      page.setData({ loading: false });
    });
}

module.exports = {
  applyFontSize,
  requireLogin,
  withLoading
};

