const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Response = require('../utils/response');
const serviceService = require('../services/serviceService');

// ==================== Public routes ====================

router.get('/list', async (req, res) => {
  try {
    const { type } = req.query;
    const services = await serviceService.getServices(type);
    res.json(Response.success('获取成功', services));
  } catch (error) {
    console.error('获取服务列表错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

router.get('/:id', async (req, res) => {
  try {
    const service = await serviceService.getServiceById(parseInt(req.params.id));
    if (!service) {
      return res.status(404).json(Response.error('服务不存在', 404));
    }
    res.json(Response.success('获取成功', service));
  } catch (error) {
    console.error('获取服务详情错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

// ==================== Protected routes (auth required) ====================
router.use(auth);

router.post('/order', async (req, res) => {
  try {
    const { serviceId, appointmentTime, address, contactName, contactPhone } = req.body;

    if (!serviceId) {
      return res.status(400).json(Response.error('请选择服务', 400));
    }
    if (!appointmentTime) {
      return res.status(400).json(Response.error('请选择预约时间', 400));
    }
    if (!contactName || !contactName.trim()) {
      return res.status(400).json(Response.error('请填写联系人姓名', 400));
    }
    if (!contactPhone || !/^1[3-9]\d{9}$/.test(contactPhone)) {
      return res.status(400).json(Response.error('请填写正确的联系电话', 400));
    }

    const id = await serviceService.createOrder(req.user.id, req.body);
    res.status(201).json(Response.success('预约成功', { id }));
  } catch (error) {
    console.error('创建订单错误:', error);
    res.status(500).json(Response.error(error.message || '预约失败', 500));
  }
});

router.get('/orders/list', async (req, res) => {
  try {
    const { status } = req.query;
    const orders = await serviceService.getOrders(req.user.id, status);
    res.json(Response.success('获取成功', orders));
  } catch (error) {
    console.error('获取订单列表错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

router.get('/orders/:id', async (req, res) => {
  try {
    const order = await serviceService.getOrderById(parseInt(req.params.id), req.user.id);
    if (!order) {
      return res.status(404).json(Response.error('订单不存在', 404));
    }
    res.json(Response.success('获取成功', order));
  } catch (error) {
    console.error('获取订单详情错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

router.post('/orders/:id/pay', async (req, res) => {
  try {
    const { payMethod } = req.body;
    if (!payMethod) {
      return res.status(400).json(Response.error('请选择支付方式', 400));
    }
    await serviceService.payOrder(parseInt(req.params.id), req.user.id, payMethod);
    res.json(Response.success('支付成功'));
  } catch (error) {
    console.error('支付订单错误:', error);
    res.status(500).json(Response.error(error.message || '支付失败', 500));
  }
});

router.put('/orders/:id/cancel', async (req, res) => {
  try {
    await serviceService.cancelOrder(parseInt(req.params.id), req.user.id);
    res.json(Response.success('取消成功'));
  } catch (error) {
    console.error('取消订单错误:', error);
    res.status(500).json(Response.error(error.message || '取消失败', 500));
  }
});

module.exports = router;
