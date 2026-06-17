const { verifyToken } = require('../utils/jwt');
const Response = require('../utils/response');
const pool = require('../config/database');

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.json(Response.error('请先登录', 401));
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return res.json(Response.error('登录已过期，请重新登录', 401));
    }

    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [decoded.userId]);
    if (users.length === 0) {
      return res.json(Response.error('用户不存在', 401));
    }

    if (users[0].status === 0) {
      return res.json(Response.error('账户已被禁用', 403));
    }

    req.user = users[0];
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.json(Response.error('认证失败', 500));
  }
};

module.exports = auth;
