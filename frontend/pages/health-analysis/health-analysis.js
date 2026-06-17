const app = getApp();

Page({
  data: {
    healthScore: 0,
    scoreDesc: '',
    updateTime: '',
    chartLabels: [],
    bpData: [],
    bsData: [],
    hrData: [],
    healthTips: [],
    fontSizeClass: ''
  },

  onLoad() {
    this.applyFontSize();
    this.loadData();
  },

  onShow() {
    this.applyFontSize();
  },

  applyFontSize() {
    const fontSize = app.globalData.fontSize || wx.getStorageSync('fontSize') || 'normal';
    const fontClass = `font-size-${fontSize}`;
    this.setData({ fontSizeClass: fontClass });
  },

  loadData() {
    this.loadHealthRecords();
    this.generateHealthTips();
  },

  loadHealthRecords() {
    wx.showLoading({ title: '加载中...' });
    
    console.log('开始加载健康记录...');
    
    app.request({
      url: '/health/records',
      method: 'GET',
      data: { limit: 30 }
    }).then((res) => {
      console.log('API返回数据:', res);
      const records = res.data || [];
      console.log('处理记录:', records);
      
      if (records && records.length > 0) {
        this.processRecords(records);
        this.calculateHealthScore();
        console.log('使用真实数据');
      } else {
        console.log('没有数据，使用模拟数据');
        this.generateMockData();
        this.calculateHealthScore();
      }
      wx.hideLoading();
    }).catch((err) => {
      console.error('加载健康记录失败:', err);
      console.log('API失败，使用模拟数据');
      this.generateMockData();
      this.calculateHealthScore();
      wx.hideLoading();
    });
  },

  processRecords(records) {
    const today = new Date();
    const labels = [];
    const bpData = [];
    const bsData = [];
    const hrData = [];

    const recordMap = {};
    
    records.forEach(record => {
      const recordDate = new Date(record.record_time);
      const dateKey = `${recordDate.getFullYear()}-${recordDate.getMonth()}-${recordDate.getDate()}`;
      recordMap[dateKey] = record;
    });

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      labels.push(`${month}/${day}`);
      
      const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      const record = recordMap[dateKey];
      
      if (record) {
        const systolic = parseFloat(record.blood_pressure_systolic) || 120;
        const diastolic = parseFloat(record.blood_pressure_diastolic) || 80;
        bpData.push({
          systolic,
          diastolic,
          systolicHeight: Math.max(0, Math.min(100, ((systolic - 60) / 90) * 100)),
          diastolicHeight: Math.max(0, Math.min(100, ((diastolic - 60) / 90) * 100))
        });

        const bs = parseFloat(record.blood_sugar) || 5.5;
        bsData.push({
          value: bs.toFixed(1),
          left: ((6 - i) / 6) * 100,
          height: Math.max(0, Math.min(100, ((bs - 3) / 9) * 100))
        });

        const hr = parseFloat(record.heart_rate) || 72;
        hrData.push({
          value: hr,
          left: ((6 - i) / 6) * 100,
          height: Math.max(0, Math.min(100, ((hr - 60) / 60) * 100))
        });
      } else {
        bpData.push({
          systolic: 0,
          diastolic: 0,
          systolicHeight: 0,
          diastolicHeight: 0
        });
        bsData.push({
          value: '-',
          left: ((6 - i) / 6) * 100,
          height: 0
        });
        hrData.push({
          value: '-',
          left: ((6 - i) / 6) * 100,
          height: 0
        });
      }
    }

    this.setData({
      chartLabels: labels,
      bpData,
      bsData,
      hrData,
      updateTime: `${today.getMonth() + 1}月${today.getDate()}日 ${today.getHours()}:${String(today.getMinutes()).padStart(2, '0')}`
    });
  },

  generateMockData() {
    const today = new Date();
    const labels = [];
    const bpData = [];
    const bsData = [];
    const hrData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      labels.push(`${month}/${day}`);

      const systolic = 110 + Math.floor(Math.random() * 30);
      const diastolic = 70 + Math.floor(Math.random() * 20);
      bpData.push({
        systolic,
        diastolic,
        systolicHeight: ((systolic - 60) / 90) * 100,
        diastolicHeight: ((diastolic - 60) / 90) * 100
      });

      const bs = 4.5 + Math.random() * 3;
      bsData.push({
        value: bs.toFixed(1),
        left: ((6 - i) / 6) * 100,
        height: ((bs - 3) / 9) * 100
      });

      const hr = 65 + Math.floor(Math.random() * 25);
      hrData.push({
        value: hr,
        left: ((6 - i) / 6) * 100,
        height: ((hr - 60) / 60) * 100
      });
    }

    this.setData({
      chartLabels: labels,
      bpData,
      bsData,
      hrData,
      updateTime: `${today.getMonth() + 1}月${today.getDate()}日 ${today.getHours()}:${String(today.getMinutes()).padStart(2, '0')}`
    });
  },

  calculateHealthScore() {
    let score = 75;

    const bpData = this.data.bpData;
    const validBpData = bpData.filter(item => item.systolic > 0 && item.diastolic > 0);
    if (validBpData.length > 0) {
      const avgSystolic = validBpData.reduce((sum, item) => sum + item.systolic, 0) / validBpData.length;
      const avgDiastolic = validBpData.reduce((sum, item) => sum + item.diastolic, 0) / validBpData.length;

      if (avgSystolic >= 120 && avgSystolic <= 130 && avgDiastolic >= 70 && avgDiastolic <= 85) {
        score += 10;
      } else if (avgSystolic > 140 || avgDiastolic > 90) {
        score -= 10;
      }
    }

    const bsData = this.data.bsData;
    const validBsData = bsData.filter(item => item.value !== '-');
    if (validBsData.length > 0) {
      const avgBs = validBsData.reduce((sum, item) => sum + parseFloat(item.value), 0) / validBsData.length;
      if (avgBs >= 4.0 && avgBs <= 6.1) {
        score += 10;
      } else if (avgBs > 7.0) {
        score -= 10;
      }
    }

    const hrData = this.data.hrData;
    const validHrData = hrData.filter(item => item.value !== '-');
    if (validHrData.length > 0) {
      const avgHr = validHrData.reduce((sum, item) => sum + parseFloat(item.value), 0) / validHrData.length;
      if (avgHr >= 60 && avgHr <= 80) {
        score += 5;
      }
    }

    score = Math.max(0, Math.min(100, score));

    let scoreDesc = '';
    if (score >= 90) {
      scoreDesc = '优秀！继续保持健康的生活方式';
    } else if (score >= 80) {
      scoreDesc = '良好！还有小进步空间';
    } else if (score >= 70) {
      scoreDesc = '一般，建议多关注健康指标';
    } else if (score >= 60) {
      scoreDesc = '需要注意，建议咨询医生';
    } else {
      scoreDesc = '建议尽快就医检查';
    }

    this.setData({
      healthScore: score,
      scoreDesc
    });
  },

  generateHealthTips() {
    const tips = [
      {
        icon: '💧',
        text: '每天喝足够的水，建议8杯（约2000ml）'
      },
      {
        icon: '🏃',
        text: '保持适度运动，每周至少150分钟中等强度运动'
      },
      {
        icon: '🥗',
        text: '均衡饮食，多吃蔬菜水果，减少盐和油的摄入'
      },
      {
        icon: '😴',
        text: '保证充足睡眠，每天7-8小时为宜'
      },
      {
        icon: '📊',
        text: '定期记录健康数据，及时发现异常'
      }
    ];

    this.setData({ healthTips: tips });
  },

  goBack() {
    wx.navigateBack();
  }
});
