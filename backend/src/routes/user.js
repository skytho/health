const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Response = require('../utils/response');
const userService = require('../services/userService');

router.get('/info', auth, async (req, res) => {
  try {
    const user = req.user;
    const userResponse = {
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      avatar: user.avatar,
      phone: user.phone,
      email: user.email,
      gender: user.gender,
      birthday: user.birthday,
      idCard: user.id_card,
      userType: user.user_type
    };

    res.json(Response.success('获取成功', userResponse));
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

router.put('/profile', auth, async (req, res) => {
  try {
    const { nickname, avatar, phone, email, gender, birthday, idCard } = req.body;

    if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json(Response.error('手机号格式不正确', 400));
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json(Response.error('邮箱格式不正确', 400));
    }

    if (idCard && idCard.length !== 18) {
      return res.status(400).json(Response.error('身份证号格式不正确', 400));
    }

    await userService.updateUser(req.user.id, {
      nickname,
      avatar,
      phone,
      email,
      gender,
      birthday,
      idCard
    });

    res.json(Response.success('更新成功'));
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json(Response.error('更新失败', 500));
  }
});

module.exports = router;
