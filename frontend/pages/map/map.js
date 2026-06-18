const app = getApp();
const pageBase = require('../../utils/pageBase');

const HOT_CITIES = ['北京', '上海', '广州', '深圳', '成都', '杭州', '武汉', '南京', '重庆', '天津'];

const CITY_COORDS = {
  '北京': [116.407, 39.904],
  '上海': [121.474, 31.230],
  '广州': [113.264, 23.129],
  '深圳': [114.058, 22.543],
  '成都': [104.066, 30.573],
  '杭州': [120.155, 30.274],
  '武汉': [114.305, 30.593],
  '南京': [118.797, 32.061],
  '重庆': [106.551, 29.563],
  '天津': [117.190, 39.125]
};

Page({
  data: {
    fontSizeClass: '',
    longitude: 116.397428,
    latitude: 39.90923,
    scale: 15,
    markers: [],
    searchText: '',
    areaText: '',
    currentCity: '北京',
    showCityPanel: false,
    hotCities: HOT_CITIES,
    listExpanded: true,
    currentFilter: 'all',
    selectedPOI: null,
    poiList: [],
    useMockData: true
  },

  onLoad() {
    this.applyFontSize();
    this.checkMapKey();
    this.searchNearby();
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
    this.setData({ useMockData: !mapKey || mapKey === 'YOUR_TENCENT_MAP_KEY' });
  },

  goBack() {
    wx.navigateBack({ delta: 1 });
  },

  /* ---- 城市切换 ---- */
  showCityInput() {
    this.setData({ showCityPanel: true, selectedPOI: null });
  },

  hideCityInput() {
    this.setData({ showCityPanel: false, areaText: '' });
  },

  quickCity(e) {
    const city = e.currentTarget.dataset.city;
    this.setData({ areaText: city });
    this.doChangeArea(city);
  },

  onAreaInput(e) {
    this.setData({ areaText: e.detail.value });
  },

  changeArea() {
    const area = this.data.areaText.trim();
    if (!area) return;
    this.doChangeArea(area);
  },

  doChangeArea(area) {
    wx.showLoading({ title: '切换中...' });
    const mapKey = app.globalData.config?.map?.tencentMapKey || app.globalData.tencentMapKey;

    if (mapKey && mapKey !== 'YOUR_TENCENT_MAP_KEY') {
      wx.request({
        url: 'https://apis.map.qq.com/ws/geocoder/v1/',
        data: { address: area, key: mapKey },
        success: (res) => {
          wx.hideLoading();
          if (res.data.status === 0 && res.data.result) {
            const loc = res.data.result.location;
            this.setData({
              longitude: loc.lng,
              latitude: loc.lat,
              scale: 14,
              currentCity: area,
              showCityPanel: false,
              areaText: '',
              selectedPOI: null
            });
            this.searchNearby();
          } else {
            wx.showToast({ title: '未找到该地区', icon: 'none' });
          }
        },
        fail: () => {
          wx.hideLoading();
          wx.showToast({ title: '网络错误', icon: 'none' });
        }
      });
    } else {
      wx.hideLoading();
      let matched = false;
      for (const [city, coords] of Object.entries(CITY_COORDS)) {
        if (area.includes(city)) {
          this.setData({
            longitude: coords[0],
            latitude: coords[1],
            scale: 14,
            currentCity: city,
            showCityPanel: false,
            areaText: '',
            selectedPOI: null
          });
          matched = true;
          break;
        }
      }
      if (!matched) {
        wx.showToast({ title: '请输入具体城市名', icon: 'none' });
        return;
      }
      this.searchNearby();
    }
  },

  /* ---- 搜索 ---- */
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
      const all = this.generateMockPOIs();
      const filtered = all.filter(p => p.title.includes(text) || p.address.includes(text));
      this.updateMarkersAndList(filtered);
    } else {
      this.searchFromTencent(text);
    }
  },

  clearSearch() {
    this.setData({ searchText: '' });
    this.searchNearby();
  },

  /* ---- 筛选 ---- */
  setFilter(e) {
    const filter = e.currentTarget.dataset.filter;
    this.setData({ currentFilter: filter });
    this.searchNearby();
  },

  /* ---- 周边搜索 ---- */
  searchNearby() {
    if (this.data.useMockData) {
      this.updateMarkersAndList(this.generateMockPOIs());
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
        key: app.globalData.config?.map?.tencentMapKey || app.globalData.tencentMapKey,
        keyword,
        boundary: `nearby(${latitude},${longitude},2000)`,
        page_size: 20
      },
      success: (res) => {
        wx.hideLoading();
        if (res.data.status === 0) {
          this.updateMarkersAndList(this.convertTencentPOIs(res.data.data));
        } else {
          this.updateMarkersAndList(this.generateMockPOIs());
        }
      },
      fail: () => {
        wx.hideLoading();
        this.updateMarkersAndList(this.generateMockPOIs());
      }
    });
  },

  searchFromTencent(keyword) {
    const { latitude, longitude } = this.data;
    wx.showLoading({ title: '搜索中...' });
    wx.request({
      url: 'https://apis.map.qq.com/ws/place/v1/search',
      data: {
        key: app.globalData.config?.map?.tencentMapKey || app.globalData.tencentMapKey,
        keyword,
        boundary: `nearby(${latitude},${longitude},5000)`,
        page_size: 20
      },
      success: (res) => {
        wx.hideLoading();
        if (res.data.status === 0) {
          this.updateMarkersAndList(this.convertTencentPOIs(res.data.data));
        } else {
          wx.showToast({ title: '未找到结果', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  /* ---- POI 数据 ---- */
  getFilterKeyword(filter) {
    const map = {
      all: '医院,诊所,疗养院',
      hospital: '医院',
      clinic: '诊所',
      nursing: '疗养院,养老院'
    };
    return map[filter] || '医院';
  },

  convertTencentPOIs(tencentData) {
    const typeMap = { '医院': 'hospital', '诊所': 'clinic', '卫生院': 'clinic', '疗养院': 'nursing', '养老院': 'nursing' };
    const labelMap = { hospital: '医院', clinic: '诊所', nursing: '疗养院' };

    return tencentData.map((item, i) => {
      let type = 'hospital';
      for (const [k, v] of Object.entries(typeMap)) {
        if (item.title.includes(k) || (item.category && item.category.includes(k))) {
          type = v;
          break;
        }
      }
      return {
        id: `poi_${i}`,
        title: item.title,
        type,
        typeLabel: labelMap[type] || '医院',
        address: item.address || '',
        longitude: item.location.lng,
        latitude: item.location.lat,
        distance: item._distance ? `${(item._distance / 1000).toFixed(1)}km` : '',
        phone: item.tel || ''
      };
    });
  },

  generateMockPOIs() {
    const base = { lat: this.data.latitude, lng: this.data.longitude };
    const hospitals = ['社区医院', '第一人民医院', '中心医院', '中医医院', '康复医院'];
    const clinics = ['社区卫生服务中心', '康健诊所', '仁和诊所', '便民诊所', '健康诊所'];
    const nursings = ['青松康复护理院', '爱晚亭养老院', '康乐疗养院', '幸福之家养老院', '温馨养老院'];

    const pois = [];
    const jitter = () => (Math.random() - 0.5) * 0.02;

    hospitals.forEach((name, i) => {
      pois.push({
        id: `h_${i}`, title: name, type: 'hospital', typeLabel: '医院',
        address: `街道${i + 1}号`,
        longitude: base.lng + jitter(), latitude: base.lat + jitter(),
        distance: `${(Math.random() * 2.5 + 0.5).toFixed(1)}km`,
        phone: '010-' + Math.floor(Math.random() * 90000000 + 10000000)
      });
    });
    clinics.forEach((name, i) => {
      pois.push({
        id: `c_${i}`, title: name, type: 'clinic', typeLabel: '诊所',
        address: `小区${i + 1}号`,
        longitude: base.lng + jitter(), latitude: base.lat + jitter(),
        distance: `${(Math.random() * 1.5 + 0.3).toFixed(1)}km`,
        phone: '010-' + Math.floor(Math.random() * 90000000 + 10000000)
      });
    });
    nursings.forEach((name, i) => {
      pois.push({
        id: `n_${i}`, title: name, type: 'nursing', typeLabel: '疗养院',
        address: `区域${i + 1}号`,
        longitude: base.lng + jitter(), latitude: base.lat + jitter(),
        distance: `${(Math.random() * 4 + 1).toFixed(1)}km`,
        phone: '010-' + Math.floor(Math.random() * 90000000 + 10000000)
      });
    });
    return pois;
  },

  updateMarkersAndList(pois) {
    const filter = this.data.currentFilter;
    let filtered = filter === 'all' ? pois : pois.filter(p => p.type === filter);

    const markers = filtered.map((poi, i) => ({
      id: i + 1,
      longitude: poi.longitude,
      latitude: poi.latitude,
      iconPath: this.getMarkerIcon(poi.type),
      width: 36,
      height: 36,
      callout: {
        content: poi.title,
        color: '#333333',
        fontSize: 13,
        borderRadius: 8,
        bgColor: '#ffffff',
        padding: 8,
        display: 'BYCLICK'
      },
      poiData: poi
    }));

    this.setData({ markers, poiList: filtered });
  },

  getMarkerIcon(type) {
    const icons = { hospital: '/assets/icons/hospital-marker.png', clinic: '/assets/icons/clinic-marker.png', nursing: '/assets/icons/nursing-marker.png' };
    return icons[type] || '/assets/icons/default-marker.png';
  },

  /* ---- 交互 ---- */
  onMarkerTap(e) {
    const m = this.data.markers.find(mm => mm.id === e.detail.markerId);
    if (m && m.poiData) {
      this.selectPOI({ currentTarget: { dataset: { poi: m.poiData } } });
    }
  },

  selectPOI(e) {
    const poi = e.currentTarget.dataset.poi;
    this.setData({
      selectedPOI: poi,
      longitude: poi.longitude,
      latitude: poi.latitude,
      scale: 17,
      showCityPanel: false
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
    wx.makePhoneCall({ phoneNumber: poi.phone });
  },

  toggleListExpand() {
    this.setData({ listExpanded: !this.data.listExpanded });
  },

  onRegionChange(e) {
    // 地图区域变化
  }
});
