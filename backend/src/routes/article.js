const express = require('express');
const router = express.Router();
const Response = require('../utils/response');
const articleService = require('../services/articleService');

router.get('/list', async (req, res) => {
  try {
    const { category, limit } = req.query;
    const articles = await articleService.getArticles(category, limit);
    res.json(Response.success('获取成功', articles));
  } catch (error) {
    console.error('获取文章列表错误:', error);
    res.json(Response.error('获取失败', 500));
  }
});

router.get('/:id', async (req, res) => {
  try {
    const article = await articleService.getArticleById(parseInt(req.params.id));
    if (!article) {
      return res.json(Response.error('文章不存在', 404));
    }
    res.json(Response.success('获取成功', article));
  } catch (error) {
    console.error('获取文章详情错误:', error);
    res.json(Response.error('获取失败', 500));
  }
});

router.post('/', async (req, res) => {
  try {
    const id = await articleService.createArticle(req.body);
    res.json(Response.success('创建成功', { id }));
  } catch (error) {
    console.error('创建文章错误:', error);
    res.json(Response.error('创建失败', 500));
  }
});

router.put('/:id', async (req, res) => {
  try {
    const success = await articleService.updateArticle(parseInt(req.params.id), req.body);
    if (!success) {
      return res.json(Response.error('文章不存在', 404));
    }
    res.json(Response.success('更新成功'));
  } catch (error) {
    console.error('更新文章错误:', error);
    res.json(Response.error('更新失败', 500));
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await articleService.deleteArticle(parseInt(req.params.id));
    res.json(Response.success('删除成功'));
  } catch (error) {
    console.error('删除文章错误:', error);
    res.json(Response.error('删除失败', 500));
  }
});

module.exports = router;
