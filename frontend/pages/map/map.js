const app = getApp();
const pageBase = require('../../utils/pageBase');

Page({
  data: {
    fontSizeClass: '',
    longitude: 116.397428,
    latitude: 39.90923,
    scale: 15,
    markers: [],
    searchText: '',
    currentFilter: 'all',
    selectedPOI: null,
    poiList: [],
    useMockData: true
  },

  onLoad() {
    this.applyFontSize();
    this.checkMapKey();
    this.getMyLocation();
  },

  onShow() {
    this.applyFontSize();
  },

  applyFontSize() {
    pageBase.applyFontSize(this);
  },

  checkMapKey() {
    const cfg = app.globalData.config || {};
    const mapKey = cfg?.map?.tencentMapKey || app.globalData.tencentMapKey;
    if (!mapKey || mapKey === 'YOUR_TENCENT_MAP_KEY') {
      console.log('未配置腾讯地图 Key，使用模拟数据');
      this.setData({ useMockData: true });
    } else {
      this.setData({ useMockData: false });
    }
  },

  getMyLocation() {
    wx.showLoading({ title: '定位中...' });
    
    console.log('开始获取位置...');
    
    wx.getLocation({
      type: 'gcj02',
      altitude: false,
      isHighAccuracy: false,
      success: (res) => {
        console.log('获取位置成功:', res);
        this.setData({
          longitude: res.longitude,
          latitude: res.latitude
        });
        wx.hideLoading();
        this.searchNearby();
      },
      fail: (err) => {
        console.error('获取位置失败:', err);
        wx.hideLoading();
        
        wx.showModal({
          title: '定位失败',
          content: '无法获取您的位置，请检查位置权限设置',
          showCancel: false,
          confirmText: '确定',
          success: () => {
            this.searchNearby();
          }
        });
      }
    });
  },

  goToMyLocation() {
    this.getMyLocation();
  },

  searchNearby() {
    if (this.data.useMockData) {
      const mockPOIs = this.generateMockPOIs();
      this.updateMarkersAndList(mockPOIs);
      return;
    }

    this.searchNearbyFromTencent();
  },

  searchNearbyFromTencent() {
    const { latitude, longitude, currentFilter } = this.data;
    const keyword = this.getFilterKeyword(currentFilter);
    
    wx.showLoading({ title: '搜索中...' });

    wx.request({
      url: 'https://apis.map.qq.com/ws/place/v1/search',
      data: {
        key: app.globalData.tencentMapKey,
        keyword: keyword,
        boundary: `nearby(${latitude},${longitude},2000)`,
        page_size: 20
      },
      success: (res) => {
        wx.hideLoading();
        if (res.data.status === 0) {
          const pois = this.convertTencentPOIs(res.data.data);
          this.updateMarkersAndList(pois);
        } else {
          console.error('腾讯地图搜索失败:', res.data);
          wx.showToast({
            title: '搜索失败，使用模拟数据',
            icon: 'none'
          });
          const mockPOIs = this.generateMockPOIs();
          this.updateMarkersAndList(mockPOIs);
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('请求失败:', err);
        wx.showToast({
          title: '网络错误，使用模拟数据',
          icon: 'none'
        });
        const mockPOIs = this.generateMockPOIs();
        this.updateMarkersAndList(mockPOIs);
      }
    });
  },

  getFilterKeyword(filter) {
    const keywords = {
      'all': '医院,诊所,疗养院',
      'hospital': '医院',
      'clinic': '诊所',
      'nursing': '疗养院,养老院'
    };
    return keywords[filter] || '医院';
  },

  convertTencentPOIs(tencentData) {
    const typeMap = {
      '医院': 'hospital',
      '诊所': 'clinic',
      '卫生院': 'clinic',
      '疗养院': 'nursing',
      '养老院': 'nursing'
    };

    const iconMap = {
      'hospital': '/assets/icons/health-checkup.png',
      'clinic': '/assets/icons/health.png',
      'nursing': '/assets/icons/home-nursing.png'
    };

    return tencentData.map((item, index) => {
      let type = 'hospital';
      for (const [key, value] of Object.entries(typeMap)) {
        if (item.title.includes(key) || (item.category && item.category.includes(key))) {
          type = value;
          break;
        }
      }

      return {
        id: `poi_${index}`,
        title: item.title,
        type: type,
        typeIcon: iconMap[type],
        address: item.address || '',
        longitude: item.location.lng,
        latitude: item.location.lat,
        distance: item._distance ? `${(item._distance / 1000).toFixed(1)}km` : '',
        phone: item.tel || ''
      };
    });
  },

  generateMockPOIs() {
    const baseLat = this.data.latitude;
    const baseLng = this.data.longitude;
    
    const types = [
      { type: 'hospital', name: '医院', icon: '/assets/icons/health-checkup.png' },
      { type: 'clinic', name: '诊所', icon: '/assets/icons/health.png' },
      { type: 'nursing', name: '疗养院', icon: '/assets/icons/home-nursing.png' }
    ];

    const hospitals = [
      '社区医院',
      '第一人民医院',
      '中心医院',
      '中医医院',
      '康复医院'
    ];

    const clinics = [
      '社区卫生服务中心',
      '康健诊所',
      '仁和诊所',
      '便民诊所',
      '健康诊所'
    ];

    const nursings = [
      '青松康复护理院',
      '爱晚亭养老院',
      '康乐疗养院',
      '幸福之家养老院',
      '温馨养老院'
    ];

    const pois = [];
    
    hospitals.forEach((name, index) => {
      pois.push({
        id: `hospital_${index}`,
        title: name,
        type: 'hospital',
        typeIcon: '/assets/icons/health-checkup.png',
        address: `附近街道${index + 1}号`,
        longitude: baseLng + (Math.random() - 0.5) * 0.02,
        latitude: baseLat + (Math.random() - 0.5) * 0.02,
        distance: `${Math.floor(Math.random() * 3 + 0.5)}km`,
        phone: '010-' + Math.floor(Math.random() * 90000000 + 10000000)
      });
    });

    clinics.forEach((name, index) => {
      pois.push({
        id: `clinic_${index}`,
        title: name,
        type: 'clinic',
        typeIcon: '/assets/icons/health.png',
        address: `附近小区${index + 1}号`,
        longitude: baseLng + (Math.random() - 0.5) * 0.02,
        latitude: baseLat + (Math.random() - 0.5) * 0.02,
        distance: `${Math.floor(Math.random() * 2 + 0.3)}km`,
        phone: '010-' + Math.floor(Math.random() * 90000000 + 10000000)
      });
    });

    nursings.forEach((name, index) => {
      pois.push({
        id: `nursing_${index}`,
        title: name,
        type: 'nursing',
        typeIcon: '/assets/icons/home-nursing.png',
        address: `附近区域${index + 1}号`,
        longitude: baseLng + (Math.random() - 0.5) * 0.02,
        latitude: baseLat + (Math.random() - 0.5) * 0.02,
        distance: `${Math.floor(Math.random() * 5 + 1)}km`,
        phone: '010-' + Math.floor(Math.random() * 90000000 + 10000000)
      });
    });

    return pois;
  },

  updateMarkersAndList(pois) {
    const filter = this.data.currentFilter;
    let filteredPOIs = pois;
    
    if (filter !== 'all') {
      filteredPOIs = pois.filter(poi => poi.type === filter);
    }

    const markers = filteredPOIs.map((poi, index) => ({
      id: index + 1,
      longitude: poi.longitude,
      latitude: poi.latitude,
      iconPath: this.getMarkerIcon(poi.type),
      width: 40,
      height: 40,
      callout: {
        content: poi.title,
        color: '#333333',
        fontSize: 12,
        borderRadius: 4,
        bgColor: '#ffffff',
        padding: 6,
        display: 'ALWAYS'
      },
      poiData: poi
    }));

    this.setData({
      markers,
      poiList: filteredPOIs
    });
  },

  getMarkerIcon(type) {
    const icons = {
      hospital: '/assets/icons/hospital-marker.png',
      clinic: '/assets/icons/clinic-marker.png',
      nursing: '/assets/icons/nursing-marker.png'
    };
    return icons[type] || '/assets/icons/default-marker.png';
  },

  onSearchInput(e) {
    this.setData({ searchText: e.detail.value });
  },

  doSearch() {
    const text = this.data.searchText.trim();
    if (!text) {
      this.searchNearby();
      return;
    }

    if (this.data.useMockData) {
      const allPOIs = this.generateMockPOIs();
      const filteredPOIs = allPOIs.filter(poi => 
        poi.title.includes(text) || poi.address.includes(text)
      );
      this.updateMarkersAndList(filteredPOIs);
      return;
    }

    this.searchFromTencent(text);
  },

  searchFromTencent(keyword) {
    const { latitude, longitude } = this.data;
    
    wx.showLoading({ title: '搜索中...' });

    wx.request({
      url: 'https://apis.map.qq.com/ws/place/v1/search',
      data: {
        key: app.globalData.tencentMapKey,
        keyword: keyword,
        boundary: `nearby(${latitude},${longitude},5000)`,
        page_size: 20
      },
      success: (res) => {
        wx.hideLoading();
        if (res.data.status === 0) {
          const pois = this.convertTencentPOIs(res.data.data);
          this.updateMarkersAndList(pois);
        } else {
          console.error('腾讯地图搜索失败:', res.data);
          wx.showToast({
            title: '搜索失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('请求失败:', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      }
    });
  },

  clearSearch() {
    this.setData({ searchText: '' });
    this.searchNearby();
  },

  setFilter(e) {
    const filter = e.currentTarget.dataset.filter;
    this.setData({ currentFilter: filter });
    this.searchNearby();
  },

  onMarkerTap(e) {
    const markerId = e.detail.markerId;
    const marker = this.data.markers.find(m => m.id === markerId);
    if (marker && marker.poiData) {
      this.selectPOI({ currentTarget: { dataset: { poi: marker.poiData } } });
    }
  },

  onRegionChange(e) {
    if (e.type === 'end') {
      console.log('地图区域变化:', e);
    }
  },

  selectPOI(e) {
    const poi = e.currentTarget.dataset.poi;
    this.setData({
      selectedPOI: poi,
      longitude: poi.longitude,
      latitude: poi.latitude,
      scale: 17
    });
  },

  closePanel() {
    this.setData({ selectedPOI: null });
  },

  openNavigation() {
    const poi = this.data.selectedPOI;
    if (!poi) return;

    wx.openLocation({
      latitude: poi.latitude,
      longitude: poi.longitude,
      name: poi.title,
      address: poi.address,
      scale: 18
    });
  },

  makePhoneCall() {
    const poi = this.data.selectedPOI;
    if (!poi || !poi.phone) return;

    wx.makePhoneCall({
      phoneNumber: poi.phone
    });
  }
});
