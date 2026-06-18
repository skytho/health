const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Response = require('../utils/response');
const medicationService = require('../services/medicationService');

// All routes require user authentication
router.use(auth);

router.get('/list', async (req, res) => {
  try {
    const medications = await medicationService.getMedications(req.user.id);
    res.json(Response.success('获取成功', medications));
  } catch (error) {
    console.error('获取用药列表错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

router.get('/:id', async (req, res) => {
  try {
    const medication = await medicationService.getMedicationById(req.params.id, req.user.id);
    if (!medication) {
      return res.status(404).json(Response.error('用药记录不存在', 404));
    }
    res.json(Response.success('获取成功', medication));
  } catch (error) {
    console.error('获取用药详情错误:', error);
    res.status(500).json(Response.error('获取失败', 500));
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, dosage, frequency, reminderTime, isReminderEnabled, notes } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json(Response.error('请填写药品名称', 400));
    }

    const id = await medicationService.createMedication(req.user.id, {
      name: name.trim(),
      dosage,
      frequency,
      reminderTime,
      isReminderEnabled,
      notes
    });

    res.status(201).json(Response.success('添加成功', { id }));
  } catch (error) {
    console.error('添加用药错误:', error);
    res.status(500).json(Response.error('添加失败', 500));
  }
});

router.put('/:id', async (req, res) => {
  try {
    const medication = await medicationService.getMedicationById(req.params.id, req.user.id);
    if (!medication) {
      return res.status(404).json(Response.error('用药记录不存在', 404));
    }

    const { name } = req.body;
    if (name !== undefined && !name.trim()) {
      return res.status(400).json(Response.error('药品名称不能为空', 400));
    }

    await medicationService.updateMedication(req.params.id, req.user.id, req.body);
    res.json(Response.success('更新成功'));
  } catch (error) {
    console.error('更新用药错误:', error);
    res.status(500).json(Response.error('更新失败', 500));
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const medication = await medicationService.getMedicationById(req.params.id, req.user.id);
    if (!medication) {
      return res.status(404).json(Response.error('用药记录不存在', 404));
    }

    await medicationService.deleteMedication(req.params.id, req.user.id);
    res.json(Response.success('删除成功'));
  } catch (error) {
    console.error('删除用药错误:', error);
    res.status(500).json(Response.error('删除失败', 500));
  }
});

module.exports = router;
