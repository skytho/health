const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const https = require('https');
require('dotenv').config();

const getUserByOpenid = async (openid) => {
  const [users] = await pool.query('SELECT * FROM users WHERE openid = ?', [openid]);
  return users[0] || null;
};

const getUserById = async (id) => {
  const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  return users[0] || null;
};

const getUserByUsername = async (username) => {
  const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
  return users[0] || null;
};

const createUser = async (userData) => {
  const { openid, username, nickname, avatar, userType = 1 } = userData;
  const [result] = await pool.query(
    'INSERT INTO users (openid, username, nickname, avatar, user_type, status) VALUES (?, ?, ?, ?, ?, 1)',
    [openid, username, nickname, avatar, userType]
  );
  return result.insertId;
};

const updateUser = async (id, data) => {
  const updates = [];
  const values = [];

  Object.keys(data).forEach(key => {
    const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
    updates.push(`${dbKey} = ?`);
    values.push(data[key]);
  });

  values.push(id);

  await pool.query(
    `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
    values
  );
};

const updateLastLoginTime = async (id) => {
  await pool.query('UPDATE users SET last_login_time = NOW() WHERE id = ?', [id]);
};

const getWechatOpenid = async (code) => {
  const appid = process.env.WECHAT_APPID;
  const secret = process.env.WECHAT_SECRET;

  if (!appid || !secret) {
    throw new Error('微信配置未设置');
  }

  try {
    const response = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
      params: {
        appid,
        secret,
        js_code: code,
        grant_type: 'authorization_code'
      },
      httpsAgent: new https.Agent({
        rejectUnauthorized: false
      })
    });

    if (response.data.errcode) {
      throw new Error(response.data.errmsg);
    }

    return response.data.openid;
  } catch (error) {
    console.error('获取微信openid失败:', error);
    throw error;
  }
};

module.exports = {
  getUserByOpenid,
  getUserById,
  getUserByUsername,
  createUser,
  updateUser,
  updateLastLoginTime,
  getWechatOpenid
};
