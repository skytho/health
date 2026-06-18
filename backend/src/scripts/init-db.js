/**
 * Database initialization script.
 * Seeds default services and articles into the database.
 * Usage: npm run init-db
 */
require('dotenv').config();

const serviceService = require('../services/serviceService');
const articleService = require('../services/articleService');

async function initDatabase() {
  try {
    console.log('=== 数据库初始化开始 ===');

    console.log('初始化服务数据...');
    await serviceService.initServices();
    console.log('服务数据初始化完成');

    console.log('初始化文章数据...');
    await articleService.initArticles();
    console.log('文章数据初始化完成');

    console.log('=== 数据库初始化完成 ===');
    process.exit(0);
  } catch (error) {
    console.error('初始化失败:', error.message);
    console.error('请确保数据库已正确配置并已导入数据库表结构');
    process.exit(1);
  }
}

initDatabase();
