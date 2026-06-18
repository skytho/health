const express = require('express');
const router = express.Router();
const Response = require('../utils/response');
const { generateToken } = require('../utils/jwt');
const userService = require('../services/userService');

router.post('/wechat-login', async (req, res) => {
  try {
    const { code, userInfo } = req.body;

    if (!code) {
      return res.status(400).json(Response.error('缺少登录凭证', 400));
    }

    let openid;

    if (code.startsWith('dev_') || code.startsWith('test_')) {
      openid = 'dev_openid_' + Date.now();
      console.log('开发环境模拟登录，openid:', openid);
    } else {
      openid = await userService.getWechatOpenid(code);
    }

    let user = await userService.getUserByOpenid(openid);

    if (!user) {
      const username = 'wx_' + openid.substring(openid.length - 8);
      const nickname = userInfo?.nickName || '微信用户';
      const avatar = userInfo?.avatarUrl || '';

      const userId = await userService.createUser({
        openid,
        username,
        nickname,
        avatar,
        userType: 1
      });

      user = await userService.getUserById(userId);
    } else {
      const nickname = userInfo?.nickName;
      const avatar = userInfo?.avatarUrl;

      if (nickname || avatar) {
        const updateData = {};
        if (nickname) updateData.nickname = nickname;
        if (avatar) updateData.avatar = avatar;

        await userService.updateUser(user.id, updateData);
        user = await userService.getUserById(user.id);
      }
    }

    await userService.updateLastLoginTime(user.id);

    const token = generateToken({ userId: user.id, username: user.username });

    const userResponse = {
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      avatar: user.avatar,
      phone: user.phone,
      email: user.email,
      gender: user.gender,
      userType: user.user_type,
      openid: user.openid
    };

    res.json(Response.success('登录成功', {
      token,
      userId: user.id,
      elderlyId: user.id,
      userInfo: userResponse
    }));
  } catch (error) {
    console.error('微信登录错误:', error);
    res.status(500).json(Response.error('登录失败：' + error.message, 500));
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json(Response.error('请输入用户名和密码', 400));
    }

    const user = await userService.getUserByUsername(username);

    if (!user) {
      return res.status(401).json(Response.error('用户不存在', 401));
    }

    const bcrypt = require('bcryptjs');
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json(Response.error('密码错误', 401));
    }

    if (user.status === 0) {
      return res.status(403).json(Response.error('账户已被禁用', 403));
    }

    await userService.updateLastLoginTime(user.id);

    const token = generateToken({ userId: user.id, username: user.username });

    const userResponse = {
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      avatar: user.avatar,
      phone: user.phone,
      email: user.email,
      gender: user.gender,
      userType: user.user_type
    };

    res.json(Response.success('登录成功', {
      token,
      userId: user.id,
      userInfo: userResponse
    }));
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json(Response.error('登录失败', 500));
  }
});

module.exports = router;
