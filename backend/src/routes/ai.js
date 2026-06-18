const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Response = require('../utils/response');
const aiService = require('../services/aiService');

// All routes require user authentication
router.use(auth);

router.post('/chat', async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json(Response.error('请输入消息', 400));
    }

    const session = sessionId || Date.now().toString();
    const reply = await aiService.chatWithAI(req.user.id, session, message.trim());

    res.json(Response.success('发送成功', {
      reply,
      sessionId: session
    }));
  } catch (error) {
    console.error('AI聊天错误:', error);
    res.status(500).json(Response.error(error.message || '发送失败', 500));
  }
});

router.get('/history', async (req, res) => {
  try {
    const { sessionId } = req.query;
    if (!sessionId) {
      return res.status(400).json(Response.error('请提供会话ID', 400));
    }

    const history = await aiService.getConversationHistory(req.user.id, sessionId, 20);
    res.json(Response.success('获取成功', history));
  } catch (error) {
    console.error('获取对话历史错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

router.post('/advice', async (req, res) => {
  try {
    const advice = await aiService.getHealthAdvice(req.body);
    res.json(Response.success('获取成功', advice));
  } catch (error) {
    console.error('获取健康建议错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

module.exports = router;
