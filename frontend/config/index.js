function getEnvVersionSafe() {
  try {
    const info = wx.getAccountInfoSync && wx.getAccountInfoSync();
    return info?.miniProgram?.envVersion || 'release';
  } catch (e) {
    return 'release';
  }
}

function getDemoModeSafe() {
  try {
    return !!wx.getStorageSync('demoMode');
  } catch (e) {
    return false;
  }
}

function getConfig() {
  const ENV = getEnvVersionSafe();
  const demoMode = getDemoModeSafe();

  const base = {
    envVersion: ENV,
    demoMode,
    cloud: {
      envId: 'prod-5g3fzwbg1c0d9bfd',
      serviceName: 'express-ddu6'
    },
    map: {
      tencentMapKey: 'YOUR_TENCENT_MAP_KEY'
    },
    features: {
      articles: true,
      aiAssistant: true,
      mapNearby: true,
      medication: true,
      servicesBooking: true,
      paymentSimulated: true
    }
  };

  const configs = {
    develop: { ...base },
    trial: { ...base },
    release: { ...base }
  };

  const cfg = configs[ENV] || base;

  if (demoMode) {
    // demo mode: force map mock data by using placeholder key
    cfg.map.tencentMapKey = 'YOUR_TENCENT_MAP_KEY';
    cfg.features.paymentSimulated = true;
  }

  return cfg;
}

module.exports = { getConfig };

