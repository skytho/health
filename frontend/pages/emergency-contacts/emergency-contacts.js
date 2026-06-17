const pageBase = require('../../utils/pageBase');

Page({
  data: {
    contacts: [],
    name: '',
    phone: '',
    relation: '',
    fontSizeClass: ''
  },

  onLoad() {
    pageBase.applyFontSize(this);
    this.loadContacts();
  },

  onShow() {
    pageBase.applyFontSize(this);
  },

  loadContacts() {
    const contacts = wx.getStorageSync('emergencyContacts') || [];
    this.setData({ contacts });
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  onRelationInput(e) {
    this.setData({ relation: e.detail.value });
  },

  addContact() {
    const name = (this.data.name || '').trim();
    const phone = (this.data.phone || '').trim();
    const relation = (this.data.relation || '').trim();

    if (!name || !phone) {
      wx.showToast({ title: '请填写姓名和电话', icon: 'none' });
      return;
    }

    const contacts = [...(this.data.contacts || [])];
    contacts.unshift({
      id: Date.now(),
      name,
      phone,
      relation: relation || '家人'
    });

    wx.setStorageSync('emergencyContacts', contacts);
    if (contacts[0]?.phone) {
      wx.setStorageSync('emergencyPhone', contacts[0].phone);
    }

    this.setData({ contacts, name: '', phone: '', relation: '' });
    wx.showToast({ title: '已添加', icon: 'success' });
  },

  deleteContact(e) {
    const id = e.currentTarget.dataset.id;
    const contacts = (this.data.contacts || []).filter((item) => item.id !== id);
    wx.setStorageSync('emergencyContacts', contacts);
    wx.setStorageSync('emergencyPhone', contacts[0]?.phone || '');
    this.setData({ contacts });
  },

  callContact(e) {
    const phone = e.currentTarget.dataset.phone;
    if (!phone) return;
    wx.makePhoneCall({ phoneNumber: phone });
  }
});

