const pool = require('./src/config/database');

const sql = `
CREATE TABLE IF NOT EXISTS articles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL COMMENT '文章标题',
  summary TEXT COMMENT '文章摘要',
  content TEXT COMMENT '文章内容',
  category VARCHAR(50) NOT NULL COMMENT '分类',
  cover VARCHAR(500) COMMENT '封面图片',
  author VARCHAR(50) COMMENT '作者',
  sort_order INT DEFAULT 0 COMMENT '排序',
  status TINYINT DEFAULT 1 COMMENT '状态 0草稿 1已发布',
  view_count INT DEFAULT 0 COMMENT '浏览次数',
  publish_time DATETIME COMMENT '发布时间',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_status (status),
  INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文章表';
`;

const insertSql = `
INSERT IGNORE INTO articles (title, summary, content, category, cover, author, sort_order, status, publish_time) VALUES
('老年人如何预防高血压', '高血压是老年人常见的慢性病，通过合理饮食、适量运动可以有效预防...', '高血压是老年人常见的慢性病之一，对身体健康影响很大。以下是一些预防高血压的有效方法：

1. 合理饮食：减少盐分摄入，每日不超过6克；多吃新鲜蔬菜和水果；控制脂肪摄入。

2. 适量运动：每周进行3-5次有氧运动，如散步、慢跑、太极拳等，每次30分钟以上。

3. 戒烟限酒：吸烟和过量饮酒都会增加患高血压的风险。

4. 控制体重：保持健康的体重，BMI指数控制在18.5-23.9之间。

5. 定期体检：建议每年至少测量一次血压，有家族史的人群更要注意。

通过以上方法，可以有效预防高血压，保持身体健康。', 'health', '/assets/icons/tip.png', '健康小编', 1, 1, '2024-01-15 10:00:00'),
('春季养生小贴士', '春季是养生的好时节，以下几点建议帮助您健康度过春天...', '春季是万物复苏的季节，也是养生的好时机。以下是一些春季养生的小贴士：

1. 起居调养：早睡早起，适当增加户外活动时间，舒展筋骨。

2. 饮食调理：多吃新鲜蔬菜，如菠菜、芹菜等；适量食用甜食，少食酸味食物。

3. 情绪调节：保持心情舒畅，避免情绪波动过大，可以通过赏花、踏青等方式放松心情。

4. 春捂秋冻：不要过早减少衣物，注意保暖，特别是背部和脚部。

5. 预防疾病：春季是传染病高发季节，注意个人卫生，勤洗手，保持室内通风。

希望这些小贴士能帮助您健康度过美好的春天！', 'health', '/assets/icons/tip.png', '健康小编', 2, 1, '2024-01-14 09:30:00'),
('如何科学补钙', '随着年龄增长，钙质流失加快，科学补钙对老年人至关重要...', '随着年龄的增长，人体钙质流失加快，科学补钙对老年人来说非常重要。以下是科学补钙的方法：

1. 食物补钙：
   - 奶制品：牛奶、酸奶、奶酪等是最好的钙质来源
   - 豆制品：豆腐、豆浆等
   - 海鲜：虾、贝类等
   - 绿叶蔬菜：菠菜、西兰花等

2. 适当补充钙剂：如果饮食中钙质摄入不足，可以在医生指导下适当补充钙剂。

3. 补充维生素D：维生素D有助于钙的吸收，可以通过晒太阳或补充维生素D制剂来获得。

4. 适量运动：运动可以增强骨骼强度，预防骨质疏松。

5. 避免不良习惯：戒烟限酒，少喝浓茶和咖啡，这些都会影响钙的吸收。

科学补钙，让骨骼更健康！', 'nutrition', '/assets/icons/tip.png', '健康小编', 3, 1, '2024-01-13 14:00:00'),
('老年人运动注意事项', '适量运动有益健康，但老年人运动时需要注意以下几点...', '适量运动对老年人的身体健康非常有益，但在运动时需要注意以下事项：

1. 运动前检查：在开始新的运动计划前，最好先进行身体检查，听取医生的建议。

2. 选择适合的运动：
   - 推荐：散步、慢跑、太极拳、游泳、瑜伽等
   - 避免：剧烈运动、对抗性强的运动

3. 循序渐进：运动强度要循序渐进，不要突然增加运动量。

4. 做好热身和拉伸：运动前要热身5-10分钟，运动后要拉伸放松。

5. 注意身体信号：运动中如果出现头晕、胸闷、疼痛等不适，应立即停止运动。

6. 运动时间：每次运动30-60分钟，每周3-5次为宜。

7. 结伴运动：最好和家人或朋友一起运动，既能增加乐趣，也能在需要时互相照应。

科学运动，健康生活！', 'exercise', '/assets/icons/tip.png', '健康小编', 4, 1, '2024-01-12 11:00:00');
`;

const init = async () => {
  try {
    console.log('Creating articles table...');
    await pool.query(sql);
    console.log('✅ Articles table created');

    console.log('Inserting sample articles...');
    await pool.query(insertSql);
    console.log('✅ Sample articles inserted');

    console.log('\n🎉 Done! Articles table is ready.');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

init();
