const express = require('express');
const router = express.Router();
const Response = require('../utils/response');
const articleService = require('../services/articleService');

// GET routes — used by the mini program
router.get('/list', async (req, res) => {
  try {
    const { category, limit } = req.query;
    const articles = await articleService.getArticles(category, limit);
    res.json(Response.success('获取成功', articles));
  } catch (error) {
    console.error('获取文章列表错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

router.get('/:id', async (req, res) => {
  try {
    const article = await articleService.getArticleById(parseInt(req.params.id));
    if (!article) {
      return res.status(404).json(Response.error('文章不存在', 404));
    }
    res.json(Response.success('获取成功', article));
  } catch (error) {
    console.error('获取文章详情错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

module.exports = router;
