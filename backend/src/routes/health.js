const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Response = require('../utils/response');
const healthService = require('../services/healthService');

router.get('/archive', auth, async (req, res) => {
  try {
    const archive = await healthService.getHealthArchive(req.user.id);
    res.json(Response.success('获取成功', archive));
  } catch (error) {
    console.error('获取健康档案错误:', error);
    res.json(Response.error('获取失败', 500));
  }
});

router.put('/archive', auth, async (req, res) => {
  try {
    await healthService.createOrUpdateHealthArchive(req.user.id, req.body);
    res.json(Response.success('更新成功'));
  } catch (error) {
    console.error('更新健康档案错误:', error);
    res.json(Response.error('更新失败', 500));
  }
});

router.post('/record', auth, async (req, res) => {
  try {
    const id = await healthService.addHealthRecord(req.user.id, req.body);
    res.json(Response.success('添加成功', { id }));
  } catch (error) {
    console.error('添加健康记录错误:', error);
    res.json(Response.error('添加失败', 500));
  }
});

router.get('/records', auth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 30;
    const records = await healthService.getHealthRecords(req.user.id, limit);
    res.json(Response.success('获取成功', records));
  } catch (error) {
    console.error('获取健康记录错误:', error);
    res.json(Response.error('获取失败', 500));
  }
});

router.get('/record/:id', auth, async (req, res) => {
  try {
    const record = await healthService.getHealthRecord(req.user.id, parseInt(req.params.id));
    if (!record) {
      return res.json(Response.error('记录不存在', 404));
    }
    res.json(Response.success('获取成功', record));
  } catch (error) {
    console.error('获取健康记录错误:', error);
    res.json(Response.error('获取失败', 500));
  }
});

router.put('/record/:id', auth, async (req, res) => {
  try {
    await healthService.updateHealthRecord(req.user.id, parseInt(req.params.id), req.body);
    res.json(Response.success('更新成功'));
  } catch (error) {
    console.error('更新健康记录错误:', error);
    res.json(Response.error('更新失败', 500));
  }
});

router.delete('/record/:id', auth, async (req, res) => {
  try {
    await healthService.deleteHealthRecord(req.user.id, parseInt(req.params.id));
    res.json(Response.success('删除成功'));
  } catch (error) {
    console.error('删除健康记录错误:', error);
    res.json(Response.error('删除失败', 500));
  }
});

router.get('/diseases', auth, async (req, res) => {
  try {
    const diseases = await healthService.getChronicDiseases(req.user.id);
    res.json(Response.success('获取成功', diseases));
  } catch (error) {
    console.error('获取慢性病错误:', error);
    res.json(Response.error('获取失败', 500));
  }
});

router.post('/disease', auth, async (req, res) => {
  try {
    const id = await healthService.addChronicDisease(req.user.id, req.body);
    res.json(Response.success('添加成功', { id }));
  } catch (error) {
    console.error('添加慢性病错误:', error);
    res.json(Response.error('添加失败', 500));
  }
});

router.delete('/disease/:id', auth, async (req, res) => {
  try {
    await healthService.deleteChronicDisease(req.user.id, parseInt(req.params.id));
    res.json(Response.success('删除成功'));
  } catch (error) {
    console.error('删除慢性病错误:', error);
    res.json(Response.error('删除失败', 500));
  }
});

router.post('/checkup', auth, async (req, res) => {
  try {
    const id = await healthService.addCheckupRecord(req.user.id, req.body);
    res.json(Response.success('添加成功', { id }));
  } catch (error) {
    console.error('添加体检记录错误:', error);
    res.json(Response.error('添加失败', 500));
  }
});

router.get('/checkups', auth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 30;
    const records = await healthService.getCheckupRecords(req.user.id, limit);
    res.json(Response.success('获取成功', records));
  } catch (error) {
    console.error('获取体检记录错误:', error);
    res.json(Response.error('获取失败', 500));
  }
});

router.get('/checkup/:id', auth, async (req, res) => {
  try {
    const record = await healthService.getCheckupRecord(req.user.id, parseInt(req.params.id));
    if (!record) {
      return res.json(Response.error('记录不存在', 404));
    }
    res.json(Response.success('获取成功', record));
  } catch (error) {
    console.error('获取体检记录错误:', error);
    res.json(Response.error('获取失败', 500));
  }
});

router.put('/checkup/:id', auth, async (req, res) => {
  try {
    await healthService.updateCheckupRecord(req.user.id, parseInt(req.params.id), req.body);
    res.json(Response.success('更新成功'));
  } catch (error) {
    console.error('更新体检记录错误:', error);
    res.json(Response.error('更新失败', 500));
  }
});

router.delete('/checkup/:id', auth, async (req, res) => {
  try {
    await healthService.deleteCheckupRecord(req.user.id, parseInt(req.params.id));
    res.json(Response.success('删除成功'));
  } catch (error) {
    console.error('删除体检记录错误:', error);
    res.json(Response.error('删除失败', 500));
  }
});

router.post('/goal', auth, async (req, res) => {
  try {
    const id = await healthService.addHealthGoal(req.user.id, req.body);
    res.json(Response.success('添加成功', { id }));
  } catch (error) {
    console.error('添加健康目标错误:', error);
    res.json(Response.error('添加失败', 500));
  }
});

router.get('/goals', auth, async (req, res) => {
  try {
    const goals = await healthService.getHealthGoals(req.user.id);
    res.json(Response.success('获取成功', goals));
  } catch (error) {
    console.error('获取健康目标错误:', error);
    res.json(Response.error('获取失败', 500));
  }
});

router.get('/goal/:id', auth, async (req, res) => {
  try {
    const goal = await healthService.getHealthGoal(req.user.id, parseInt(req.params.id));
    if (!goal) {
      return res.json(Response.error('目标不存在', 404));
    }
    res.json(Response.success('获取成功', goal));
  } catch (error) {
    console.error('获取健康目标错误:', error);
    res.json(Response.error('获取失败', 500));
  }
});

router.put('/goal/:id', auth, async (req, res) => {
  try {
    await healthService.updateHealthGoal(req.user.id, parseInt(req.params.id), req.body);
    res.json(Response.success('更新成功'));
  } catch (error) {
    console.error('更新健康目标错误:', error);
    res.json(Response.error('更新失败', 500));
  }
});

router.delete('/goal/:id', auth, async (req, res) => {
  try {
    await healthService.deleteHealthGoal(req.user.id, parseInt(req.params.id));
    res.json(Response.success('删除成功'));
  } catch (error) {
    console.error('删除健康目标错误:', error);
    res.json(Response.error('删除失败', 500));
  }
});

module.exports = router;
