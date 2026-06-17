const pool = require('../config/database');

const STATUS_MAP = {
  unpaid: 0,
  pending: 1,
  confirmed: 2,
  completed: 3,
  cancelled: 4
};

const STATUS_TEXT_MAP = {
  0: 'pending',
  1: 'pending',
  2: 'confirmed',
  3: 'completed',
  4: 'cancelled'
};

const getServices = async (type) => {
  let query = 'SELECT * FROM services WHERE status = 1';
  const params = [];

  if (type) {
    query += ' AND type = ?';
    params.push(type);
  }

  query += ' ORDER BY sort_order ASC, created_time DESC';

  const [services] = await pool.query(query, params);
  return services;
};

const getServiceById = async (id) => {
  const [services] = await pool.query('SELECT * FROM services WHERE id = ?', [id]);
  return services[0] || null;
};

const createOrder = async (userId, data) => {
  const orderNo = 'ORD' + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();

  const [result] = await pool.query(
    `INSERT INTO service_orders 
      (order_no, user_id, elderly_id, service_id, service_name, service_type, 
       price, appointment_time, address, contact_name, contact_phone, notes, status, pay_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0)`,
    [orderNo, userId, data.elderlyId, data.serviceId, data.serviceName, data.serviceType,
     data.price, data.appointmentTime, data.address, data.contactName, data.contactPhone, data.notes]
  );

  return result.insertId;
};

const getOrders = async (userId, status) => {
  let query = 'SELECT * FROM service_orders WHERE user_id = ?';
  const params = [userId];

  if (status !== undefined && status !== null && status !== '') {
    if (status === 'pending') {
      query += ' AND status IN (0, 1)';
    } else {
      const statusCode = STATUS_MAP[status];
      if (statusCode !== undefined) {
        query += ' AND status = ?';
        params.push(statusCode);
      }
    }
  }

  query += ' ORDER BY created_time DESC';

  const [orders] = await pool.query(query, params);
  
  return orders.map(order => ({
    ...order,
    status: STATUS_TEXT_MAP[order.status] || order.status
  }));
};

const getOrderById = async (id, userId) => {
  const [orders] = await pool.query('SELECT * FROM service_orders WHERE id = ? AND user_id = ?', [id, userId]);
  if (!orders[0]) return null;
  
  const order = orders[0];
  return {
    ...order,
    status: STATUS_TEXT_MAP[order.status] || order.status
  };
};

const payOrder = async (id, userId, payMethod) => {
  const order = await getOrderById(id, userId);
  if (!order) {
    throw new Error('订单不存在');
  }
  
  const payStatus = typeof order.pay_status === 'number' ? order.pay_status : parseInt(order.pay_status);
  if (payStatus === 1) {
    throw new Error('订单已支付');
  }

  if (order.status === 'cancelled' || order.status === 'completed') {
    throw new Error('订单状态不允许支付');
  }

  await pool.query(
    `UPDATE service_orders 
     SET status = 1, pay_status = 1, pay_method = ?, pay_time = NOW() 
     WHERE id = ? AND user_id = ?`,
    [payMethod, id, userId]
  );
};

const cancelOrder = async (id, userId) => {
  const order = await getOrderById(id, userId);
  if (!order) {
    throw new Error('订单不存在');
  }
  
  if (order.status === 'completed' || order.status === 'cancelled') {
    throw new Error('订单状态不允许取消');
  }

  await pool.query('UPDATE service_orders SET status = 4 WHERE id = ? AND user_id = ?', [id, userId]);
};

const initServices = async () => {
  const services = [
    { name: '远程问诊', type: 'medical', description: '在线医生咨询，视频问诊服务', price: 50, duration: 30, sort_order: 1, image: '/assets/icons/remote-consultation.png' },
    { name: '上门护理', type: 'medical', description: '专业护士上门护理服务', price: 150, duration: 60, sort_order: 2, image: '/assets/icons/home-nursing.png' },
    { name: '健康体检', type: 'medical', description: '全面健康检查服务', price: 300, duration: 120, sort_order: 3, image: '/assets/icons/health-checkup.png' },
    { name: '助餐服务', type: 'life', description: '营养配餐，送餐上门', price: 30, duration: 30, sort_order: 1, image: '/assets/icons/meal-service.png' },
    { name: '助浴服务', type: 'life', description: '协助洗澡，安全护理', price: 80, duration: 45, sort_order: 2, image: '/assets/icons/bath-service.png' },
    { name: '陪护服务', type: 'life', description: '日常陪伴，聊天解闷', price: 50, duration: 60, sort_order: 3, image: '/assets/icons/companion-service.png' },
    { name: '家政服务', type: 'life', description: '打扫卫生，整理家务', price: 100, duration: 120, sort_order: 4, image: '/assets/icons/housekeeping.png' }
  ];

  for (const service of services) {
    const [existing] = await pool.query('SELECT id FROM services WHERE name = ?', [service.name]);
    if (existing.length === 0) {
      await pool.query(
        'INSERT INTO services (name, type, description, price, duration, sort_order, image, status) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
        [service.name, service.type, service.description, service.price, service.duration, service.sort_order, service.image]
      );
    }
  }
};

module.exports = {
  getServices,
  getServiceById,
  createOrder,
  getOrders,
  getOrderById,
  payOrder,
  cancelOrder,
  initServices
};
