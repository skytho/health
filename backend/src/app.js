const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const healthRoutes = require('./routes/health');
const aiRoutes = require('./routes/ai');
const serviceRoutes = require('./routes/service');
const medicationRoutes = require('./routes/medication');
const articleRoutes = require('./routes/article');
const adminRoutes = require('./routes/admin');
const serviceService = require('./services/serviceService');
const articleService = require('./services/articleService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/service', serviceRoutes);
app.use('/api/medication', medicationRoutes);
app.use('/api/article', articleRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'health-platform backend is running'
  });
});

app.get('/healthz', (req, res) => {
  res.status(200).json({
    status: 'ok'
  });
});

app.get('/api/health-check', (req, res) => {
  res.json({ status: 'ok', message: '服务运行正常' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ code: 500, success: false, message: '服务器内部错误', data: null });
});

const initDatabase = async () => {
  try {
    console.log('初始化服务数据...');
    await serviceService.initServices();
    console.log('服务数据初始化完成');
    
    console.log('初始化文章数据...');
    await articleService.initArticles();
    console.log('文章数据初始化完成');
  } catch (error) {
    console.warn('初始化数据失败:', error.message);
    console.warn('请确保数据库已正确配置并已导入数据库表结构');
  }
};

app.listen(PORT, async () => {
  console.log(`========================================`);
  console.log(`健康平台后端服务启动成功！`);
  console.log(`端口: ${PORT}`);
  console.log(`========================================`);
  
  await initDatabase();
});

module.exports = app;
