const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const Response = require('../utils/response');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (username === 'admin' && password === 'admin123') {
      const token = jwt.sign(
        { userId: 0, username: 'admin', role: 'admin' },
        process.env.JWT_SECRET || 'health_platform_secret_key',
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      return res.json(Response.success('登录成功', { token, username: 'admin' }));
    }

    res.json(Response.error('用户名或密码错误', 401));
  } catch (error) {
    console.error('Admin login error:', error);
    res.json(Response.error('登录失败', 500));
  }
});

router.get('/stats', async (req, res) => {
  try {
    const [users] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [orders] = await pool.query('SELECT COUNT(*) as count FROM service_orders');
    const [services] = await pool.query('SELECT COUNT(*) as count FROM services');
    const [articles] = await pool.query('SELECT COUNT(*) as count FROM articles');

    res.json(Response.success('获取成功', {
      users: users[0].count,
      orders: orders[0].count,
      services: services[0].count,
      articles: articles[0].count
    }));
  } catch (error) {
    console.error('Get stats error:', error);
    res.json(Response.error('获取统计数据失败', 500));
  }
});

router.get('/users', async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, nickname, phone, status, created_time as createdTime FROM users ORDER BY created_time DESC');
    res.json(Response.success('获取成功', users));
  } catch (error) {
    console.error('Get users error:', error);
    res.json(Response.error('获取用户列表失败', 500));
  }
});

router.put('/users/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
    res.json(Response.success('状态更新成功', null));
  } catch (error) {
    console.error('Update user status error:', error);
    res.json(Response.error('更新失败', 500));
  }
});

router.get('/services', async (req, res) => {
  try {
    const [services] = await pool.query('SELECT * FROM services ORDER BY sort_order ASC');
    res.json(Response.success('获取成功', services));
  } catch (error) {
    console.error('Get services error:', error);
    res.json(Response.error('获取服务列表失败', 500));
  }
});

router.post('/services', async (req, res) => {
  try {
    const { name, type, description, price, duration, sort_order, image, status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO services (name, type, description, price, duration, sort_order, image, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, type, description || '', price, duration, sort_order || 0, image || '', status !== undefined ? status : 1]
    );
    res.json(Response.success('添加成功', { id: result.insertId }));
  } catch (error) {
    console.error('Create service error:', error);
    res.json(Response.error('添加失败', 500));
  }
});

router.put('/services/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, description, price, duration, sort_order, image, status } = req.body;
    await pool.query(
      'UPDATE services SET name=?, type=?, description=?, price=?, duration=?, sort_order=?, image=?, status=? WHERE id=?',
      [name, type, description, price, duration, sort_order, image, status, id]
    );
    res.json(Response.success('更新成功', null));
  } catch (error) {
    console.error('Update service error:', error);
    res.json(Response.error('更新失败', 500));
  }
});

router.delete('/services/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM services WHERE id = ?', [id]);
    res.json(Response.success('删除成功', null));
  } catch (error) {
    console.error('Delete service error:', error);
    res.json(Response.error('删除失败', 500));
  }
});

router.get('/orders', async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT o.*, s.name as service_name, u.nickname as user_name
      FROM service_orders o
      LEFT JOIN services s ON o.service_id = s.id
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_time DESC
    `);
    res.json(Response.success('获取成功', orders));
  } catch (error) {
    console.error('Get orders error:', error);
    res.json(Response.error('获取订单列表失败', 500));
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await pool.query('UPDATE service_orders SET status = ? WHERE id = ?', [status, id]);
    res.json(Response.success('状态更新成功', null));
  } catch (error) {
    console.error('Update order status error:', error);
    res.json(Response.error('更新失败', 500));
  }
});

router.get('/articles', async (req, res) => {
  try {
    const [articles] = await pool.query('SELECT id, title, summary, content, category, author, view_count, status, created_time FROM articles ORDER BY created_time DESC');
    res.json(Response.success('获取成功', articles));
  } catch (error) {
    console.error('Get articles error:', error);
    res.json(Response.error('获取文章列表失败', 500));
  }
});

router.post('/articles', async (req, res) => {
  try {
    const { title, category, summary, content, status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO articles (title, category, summary, content, status, view_count, author, publish_time) VALUES (?, ?, ?, ?, ?, 0, ?, NOW())',
      [title, category, summary || '', content || '', status !== undefined ? status : 1, 'admin']
    );
    res.json(Response.success('添加成功', { id: result.insertId }));
  } catch (error) {
    console.error('Create article error:', error);
    res.json(Response.error('添加失败', 500));
  }
});

router.put('/articles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, summary, content, status } = req.body;
    await pool.query(
      'UPDATE articles SET title=?, category=?, summary=?, content=?, status=? WHERE id=?',
      [title, category, summary, content, status, id]
    );
    res.json(Response.success('更新成功', null));
  } catch (error) {
    console.error('Update article error:', error);
    res.json(Response.error('更新失败', 500));
  }
});

router.delete('/articles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM articles WHERE id = ?', [id]);
    res.json(Response.success('删除成功', null));
  } catch (error) {
    console.error('Delete article error:', error);
    res.json(Response.error('删除失败', 500));
  }
});

module.exports = router;
