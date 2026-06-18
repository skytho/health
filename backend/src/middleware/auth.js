const { verifyToken } = require('../utils/jwt');
const Response = require('../utils/response');
const pool = require('../config/database');

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json(Response.error('请先登录', 401));
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json(Response.error('登录已过期，请重新登录', 401));
    }

    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [decoded.userId]);
    if (users.length === 0) {
      return res.status(401).json(Response.error('用户不存在', 401));
    }

    if (users[0].status === 0) {
      return res.status(403).json(Response.error('账户已被禁用', 403));
    }

    req.user = users[0];
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json(Response.error('认证失败', 500));
  }
};

module.exports = auth;
