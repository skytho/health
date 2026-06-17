CREATE DATABASE IF NOT EXISTS health_platform DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE health_platform;

CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  openid VARCHAR(100) UNIQUE COMMENT '微信openid',
  username VARCHAR(50) UNIQUE COMMENT '用户名',
  password VARCHAR(255) COMMENT '密码',
  nickname VARCHAR(100) COMMENT '昵称',
  avatar VARCHAR(500) COMMENT '头像',
  phone VARCHAR(20) COMMENT '手机号',
  email VARCHAR(100) COMMENT '邮箱',
  gender TINYINT DEFAULT 0 COMMENT '性别 0未知 1男 2女',
  birthday DATE COMMENT '生日',
  id_card VARCHAR(18) COMMENT '身份证号',
  user_type TINYINT DEFAULT 1 COMMENT '用户类型 1老人 2家属 3服务人员 4管理员',
  status TINYINT DEFAULT 1 COMMENT '状态 0禁用 1正常',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_login_time DATETIME,
  INDEX idx_openid (openid),
  INDEX idx_phone (phone),
  INDEX idx_user_type (user_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

CREATE TABLE IF NOT EXISTS family_bindings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  elderly_id INT NOT NULL COMMENT '老人ID',
  family_member_id INT NOT NULL COMMENT '家属ID',
  relation VARCHAR(50) COMMENT '关系',
  is_primary TINYINT DEFAULT 0 COMMENT '是否主要联系人',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_elderly_family (elderly_id, family_member_id),
  INDEX idx_elderly_id (elderly_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='亲情绑定表';

CREATE TABLE IF NOT EXISTS health_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  height DECIMAL(5,2) COMMENT '身高 cm',
  weight DECIMAL(5,2) COMMENT '体重 kg',
  bmi DECIMAL(4,2) COMMENT 'BMI',
  blood_pressure_systolic INT COMMENT '收缩压',
  blood_pressure_diastolic INT COMMENT '舒张压',
  blood_sugar DECIMAL(5,2) COMMENT '血糖 mmol/L',
  heart_rate INT COMMENT '心率',
  oxygen_saturation DECIMAL(4,1) COMMENT '血氧饱和度 %',
  temperature DECIMAL(4,1) COMMENT '体温 ℃',
  notes TEXT COMMENT '备注',
  record_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_record_time (record_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='健康监测数据';

CREATE TABLE IF NOT EXISTS health_archives (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  medical_history TEXT COMMENT '病史',
  allergy_history TEXT COMMENT '过敏史',
  medication TEXT COMMENT '用药情况',
  family_history TEXT COMMENT '家族病史',
  lifestyle TEXT COMMENT '生活习惯',
  health_goals TEXT COMMENT '健康目标',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='健康档案';

CREATE TABLE IF NOT EXISTS chronic_diseases (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  disease_name VARCHAR(100) NOT NULL COMMENT '疾病名称',
  diagnosis_date DATE COMMENT '确诊日期',
  notes TEXT COMMENT '备注',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='慢性病记录表';

CREATE TABLE IF NOT EXISTS ai_conversations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  session_id VARCHAR(100) NOT NULL COMMENT '会话ID',
  role VARCHAR(20) NOT NULL COMMENT '角色 user assistant',
  content TEXT NOT NULL COMMENT '内容',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_session (user_id, session_id),
  INDEX idx_created_time (created_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI对话历史';

CREATE TABLE IF NOT EXISTS services (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL COMMENT '服务名称',
  type VARCHAR(50) NOT NULL COMMENT '服务类型 medical/life',
  description TEXT COMMENT '服务描述',
  price DECIMAL(10,2) COMMENT '价格',
  duration INT COMMENT '服务时长 分钟',
  image VARCHAR(500) COMMENT '图片',
  status TINYINT DEFAULT 1 COMMENT '状态 0下架 1上架',
  sort_order INT DEFAULT 0 COMMENT '排序',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_type (type),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='服务项目';

CREATE TABLE IF NOT EXISTS service_orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_no VARCHAR(50) UNIQUE NOT NULL COMMENT '订单号',
  user_id INT NOT NULL COMMENT '用户ID',
  elderly_id INT COMMENT '老人ID',
  service_id INT NOT NULL COMMENT '服务ID',
  service_name VARCHAR(100) COMMENT '服务名称快照',
  service_type VARCHAR(50) COMMENT '服务类型快照',
  price DECIMAL(10,2) COMMENT '价格',
  appointment_time DATETIME COMMENT '预约时间',
  address VARCHAR(500) COMMENT '服务地址',
  contact_name VARCHAR(50) COMMENT '联系人',
  contact_phone VARCHAR(20) COMMENT '联系电话',
  notes TEXT COMMENT '备注',
  status TINYINT DEFAULT 0 COMMENT '状态 0待支付 1待服务 2服务中 3已完成 4已取消',
  pay_status TINYINT DEFAULT 0 COMMENT '支付状态 0未支付 1已支付',
  pay_method VARCHAR(20) COMMENT '支付方式 wechat/alipay/balance',
  pay_time DATETIME COMMENT '支付时间',
  service_start_time DATETIME COMMENT '服务开始时间',
  service_end_time DATETIME COMMENT '服务结束时间',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_appointment_time (appointment_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='服务订单';

CREATE TABLE IF NOT EXISTS medications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  name VARCHAR(100) NOT NULL COMMENT '药品名称',
  dosage VARCHAR(100) COMMENT '剂量',
  frequency VARCHAR(50) COMMENT '服用频率',
  reminder_time TIME COMMENT '提醒时间',
  is_reminder_enabled TINYINT DEFAULT 1 COMMENT '是否开启提醒',
  notes TEXT COMMENT '备注',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用药提醒';

CREATE TABLE IF NOT EXISTS notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  type VARCHAR(50) NOT NULL COMMENT '通知类型 medication/appointment/health',
  title VARCHAR(200) COMMENT '标题',
  content TEXT COMMENT '内容',
  related_id INT COMMENT '关联ID',
  is_read TINYINT DEFAULT 0 COMMENT '是否已读',
  send_time DATETIME COMMENT '发送时间',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read),
  INDEX idx_send_time (send_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知消息';

CREATE TABLE IF NOT EXISTS knowledge_base (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category VARCHAR(50) NOT NULL COMMENT '分类 disease/drug/health/hospital',
  title VARCHAR(200) NOT NULL COMMENT '标题',
  content TEXT COMMENT '内容',
  keywords VARCHAR(500) COMMENT '关键词',
  status TINYINT DEFAULT 1 COMMENT '状态 0禁用 1启用',
  view_count INT DEFAULT 0 COMMENT '浏览次数',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_status (status),
  INDEX idx_keywords (keywords(191))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库';
