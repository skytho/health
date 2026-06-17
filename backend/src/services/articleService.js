const pool = require('../config/database');

const ensureArticlesTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS articles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      summary TEXT NULL,
      content LONGTEXT NULL,
      category VARCHAR(100) NULL,
      cover VARCHAR(255) NULL,
      author VARCHAR(100) NULL,
      view_count INT DEFAULT 0,
      sort_order INT DEFAULT 0,
      status TINYINT DEFAULT 1,
      publish_time DATETIME NULL,
      created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
};

const getArticles = async (category, limit) => {
  let query = 'SELECT * FROM articles WHERE status = 1';
  const params = [];

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  query += ' ORDER BY sort_order ASC, publish_time DESC';

  if (limit) {
    query += ' LIMIT ?';
    params.push(parseInt(limit));
  }

  const [articles] = await pool.query(query, params);
  return articles.map(article => ({
    ...article,
    publishTime: article.publish_time ? article.publish_time.toISOString().split('T')[0] : ''
  }));
};

const getArticleById = async (id) => {
  const [articles] = await pool.query('SELECT * FROM articles WHERE id = ?', [id]);
  if (!articles[0]) return null;

  const article = articles[0];
  
  await pool.query('UPDATE articles SET view_count = view_count + 1 WHERE id = ?', [id]);

  return {
    ...article,
    publishTime: article.publish_time ? article.publish_time.toISOString().split('T')[0] : ''
  };
};

const createArticle = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO articles (title, summary, content, category, cover, author, sort_order, status, publish_time) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [data.title, data.summary, data.content, data.category, data.cover, data.author, data.sortOrder || 0, data.status || 1, data.publishTime || new Date()]
  );
  return result.insertId;
};

const updateArticle = async (id, data) => {
  const updates = [];
  const params = [];

  if (data.title !== undefined) {
    updates.push('title = ?');
    params.push(data.title);
  }
  if (data.summary !== undefined) {
    updates.push('summary = ?');
    params.push(data.summary);
  }
  if (data.content !== undefined) {
    updates.push('content = ?');
    params.push(data.content);
  }
  if (data.category !== undefined) {
    updates.push('category = ?');
    params.push(data.category);
  }
  if (data.cover !== undefined) {
    updates.push('cover = ?');
    params.push(data.cover);
  }
  if (data.author !== undefined) {
    updates.push('author = ?');
    params.push(data.author);
  }
  if (data.sortOrder !== undefined) {
    updates.push('sort_order = ?');
    params.push(data.sortOrder);
  }
  if (data.status !== undefined) {
    updates.push('status = ?');
    params.push(data.status);
  }
  if (data.publishTime !== undefined) {
    updates.push('publish_time = ?');
    params.push(data.publishTime);
  }

  if (updates.length === 0) return false;

  params.push(id);

  await pool.query(`UPDATE articles SET ${updates.join(', ')} WHERE id = ?`, params);
  return true;
};

const deleteArticle = async (id) => {
  await pool.query('DELETE FROM articles WHERE id = ?', [id]);
  return true;
};

const initArticles = async () => {
  await ensureArticlesTable();

  const articles = [
    { title: '老年人如何预防高血压', summary: '高血压是老年人常见的慢性病，通过合理饮食、适量运动可以有效预防...', content: '高血压是老年人常见的慢性病之一，对身体健康影响很大。以下是一些预防高血压的有效方法：\n\n1. 合理饮食：减少盐分摄入，每日不超过6克；多吃新鲜蔬菜和水果；控制脂肪摄入。\n\n2. 适量运动：每周进行3-5次有氧运动，如散步、慢跑、太极拳等，每次30分钟以上。\n\n3. 戒烟限酒：吸烟和过量饮酒都会增加患高血压的风险。\n\n4. 控制体重：保持健康的体重，BMI指数控制在18.5-23.9之间。\n\n5. 定期体检：建议每年至少测量一次血压，有家族史的人群更要注意。\n\n通过以上方法，可以有效预防高血压，保持身体健康。', category: '疾病预防', cover: '/assets/icons/tip.png', author: '健康小编', sortOrder: 1, publishTime: '2024-01-15 10:00:00' },
    { title: '春季养生小贴士', summary: '春季是养生的好时节，以下几点建议帮助您健康度过春天...', content: '春季是万物复苏的季节，也是养生的好时机。以下是一些春季养生的小贴士：\n\n1. 起居调养：早睡早起，适当增加户外活动时间，舒展筋骨。\n\n2. 饮食调理：多吃新鲜蔬菜，如菠菜、芹菜等；适量食用甜食，少食酸味食物。\n\n3. 情绪调节：保持心情舒畅，避免情绪波动过大，可以通过赏花、踏青等方式放松心情。\n\n4. 春捂秋冻：不要过早减少衣物，注意保暖，特别是背部和脚部。\n\n5. 预防疾病：春季是传染病高发季节，注意个人卫生，勤洗手，保持室内通风。\n\n希望这些小贴士能帮助您健康度过美好的春天！', category: '季节养生', cover: '/assets/icons/tip.png', author: '健康小编', sortOrder: 2, publishTime: '2024-01-14 09:30:00' },
    { title: '如何科学补钙', summary: '随着年龄增长，钙质流失加快，科学补钙对老年人至关重要...', content: '随着年龄的增长，人体钙质流失加快，科学补钙对老年人来说非常重要。以下是科学补钙的方法：\n\n1. 食物补钙：\n   - 奶制品：牛奶、酸奶、奶酪等是最好的钙质来源\n   - 豆制品：豆腐、豆浆等\n   - 海鲜：虾、贝类等\n   - 绿叶蔬菜：菠菜、西兰花等\n\n2. 适当补充钙剂：如果饮食中钙质摄入不足，可以在医生指导下适当补充钙剂。\n\n3. 补充维生素D：维生素D有助于钙的吸收，可以通过晒太阳或补充维生素D制剂来获得。\n\n4. 适量运动：运动可以增强骨骼强度，预防骨质疏松。\n\n5. 避免不良习惯：戒烟限酒，少喝浓茶和咖啡，这些都会影响钙的吸收。\n\n科学补钙，让骨骼更健康！', category: '营养健康', cover: '/assets/icons/tip.png', author: '健康小编', sortOrder: 3, publishTime: '2024-01-13 14:00:00' },
    { title: '老年人运动注意事项', summary: '适量运动有益健康，但老年人运动时需要注意以下几点...', content: '适量运动对老年人的身体健康非常有益，但在运动时需要注意以下事项：\n\n1. 运动前检查：在开始新的运动计划前，最好先进行身体检查，听取医生的建议。\n\n2. 选择适合的运动：\n   - 推荐：散步、慢跑、太极拳、游泳、瑜伽等\n   - 避免：剧烈运动、对抗性强的运动\n\n3. 循序渐进：运动强度要循序渐进，不要突然增加运动量。\n\n4. 做好热身和拉伸：运动前要热身5-10分钟，运动后要拉伸放松。\n\n5. 注意身体信号：运动中如果出现头晕、胸闷、疼痛等不适，应立即停止运动。\n\n6. 运动时间：每次运动30-60分钟，每周3-5次为宜。\n\n7. 结伴运动：最好和家人或朋友一起运动，既能增加乐趣，也能在需要时互相照应。\n\n科学运动，健康生活！', category: '运动健身', cover: '/assets/icons/tip.png', author: '健康小编', sortOrder: 4, publishTime: '2024-01-12 11:00:00' }
  ];

  for (const article of articles) {
    const [existing] = await pool.query('SELECT id FROM articles WHERE title = ?', [article.title]);
    if (existing.length === 0) {
      await pool.query(
        'INSERT INTO articles (title, summary, content, category, cover, author, sort_order, status, publish_time) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)',
        [article.title, article.summary, article.content, article.category, article.cover, article.author, article.sortOrder, article.publishTime]
      );
    }
  }
};

module.exports = {
  ensureArticlesTable,
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  initArticles
};
