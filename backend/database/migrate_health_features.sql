-- 体检记录表
CREATE TABLE IF NOT EXISTS checkup_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  checkup_date DATE NOT NULL COMMENT '体检日期',
  hospital VARCHAR(200) COMMENT '体检医院',
  checkup_type VARCHAR(100) COMMENT '体检类型',
  height DECIMAL(5,2) COMMENT '身高 cm',
  weight DECIMAL(5,2) COMMENT '体重 kg',
  bmi DECIMAL(4,2) COMMENT 'BMI',
  blood_pressure_systolic INT COMMENT '收缩压',
  blood_pressure_diastolic INT COMMENT '舒张压',
  blood_sugar DECIMAL(5,2) COMMENT '血糖 mmol/L',
  total_cholesterol DECIMAL(5,2) COMMENT '总胆固醇 mmol/L',
  triglycerides DECIMAL(5,2) COMMENT '甘油三酯 mmol/L',
  hdl_cholesterol DECIMAL(5,2) COMMENT '高密度脂蛋白 mmol/L',
  ldl_cholesterol DECIMAL(5,2) COMMENT '低密度脂蛋白 mmol/L',
  heart_rate INT COMMENT '心率',
  vision_left DECIMAL(3,1) COMMENT '左眼视力',
  vision_right DECIMAL(3,1) COMMENT '右眼视力',
  hearing_left VARCHAR(50) COMMENT '左耳听力',
  hearing_right VARCHAR(50) COMMENT '右耳听力',
  notes TEXT COMMENT '备注',
  report_image VARCHAR(500) COMMENT '体检报告图片',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_checkup_date (checkup_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='体检记录表';

-- 健康目标表
CREATE TABLE IF NOT EXISTS health_goals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  goal_type VARCHAR(50) NOT NULL COMMENT '目标类型 weight/bp/bs/exercise/other',
  goal_name VARCHAR(100) NOT NULL COMMENT '目标名称',
  target_value VARCHAR(100) COMMENT '目标值',
  current_value VARCHAR(100) COMMENT '当前值',
  unit VARCHAR(20) COMMENT '单位',
  start_date DATE COMMENT '开始日期',
  target_date DATE COMMENT '目标日期',
  status TINYINT DEFAULT 0 COMMENT '状态 0进行中 1已完成 2已取消',
  notes TEXT COMMENT '备注',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='健康目标表';
