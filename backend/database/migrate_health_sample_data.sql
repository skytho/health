USE health_platform;

-- 插入示例健康档案数据
INSERT INTO health_archives (user_id, medical_history, allergy_history, medication, family_history, lifestyle, health_goals) 
VALUES 
(1, '高血压、糖尿病', '青霉素过敏', '硝苯地平、二甲双胍', '父亲有高血压史', '不吸烟、偶尔饮酒、每周散步2次', '控制血压血糖在正常范围，每周运动3次')
ON DUPLICATE KEY UPDATE 
medical_history = VALUES(medical_history),
allergy_history = VALUES(allergy_history),
medication = VALUES(medication),
family_history = VALUES(family_history),
lifestyle = VALUES(lifestyle),
health_goals = VALUES(health_goals);

-- 插入示例慢性病数据
INSERT INTO chronic_diseases (user_id, disease_name, diagnosis_date, notes) 
VALUES 
(1, '高血压', '2020-05-15', '原发性高血压2级'),
(1, '2型糖尿病', '2021-03-20', '需要控制饮食和药物治疗')
ON DUPLICATE KEY UPDATE 
diagnosis_date = VALUES(diagnosis_date),
notes = VALUES(notes);

-- 插入示例体检记录数据
INSERT INTO checkup_records (user_id, checkup_date, hospital, checkup_type, height, weight, bmi, 
blood_pressure_systolic, blood_pressure_diastolic, blood_sugar, total_cholesterol, triglycerides, 
hdl_cholesterol, ldl_cholesterol, heart_rate, vision_left, vision_right, hearing_left, hearing_right, notes)
VALUES 
(1, '2025-12-15', '社区卫生服务中心', '年度体检', 170.5, 72.5, 24.9, 135, 85, 6.5, 5.2, 1.8, 1.2, 3.5, 78, 1.0, 0.8, '正常', '正常', '血压略高，需要注意控制'),
(1, '2025-06-20', '市人民医院', '常规体检', 170.5, 71.0, 24.4, 130, 82, 6.2, 5.0, 1.6, 1.3, 3.2, 75, 1.0, 0.8, '正常', '正常', '指标正常，继续保持')
ON DUPLICATE KEY UPDATE 
hospital = VALUES(hospital),
checkup_type = VALUES(checkup_type);

-- 插入示例健康目标数据
INSERT INTO health_goals (user_id, goal_type, goal_name, target_value, current_value, unit, start_date, target_date, status, notes)
VALUES 
(1, 'weight', '减轻体重', '70', '72.5', 'kg', '2026-01-01', '2026-06-30', 0, '通过健康饮食和适量运动减重'),
(1, 'bp', '控制血压', '130/80', '135/85', 'mmHg', '2026-01-01', '2026-03-31', 0, '按时服药，定期监测血压'),
(1, 'bs', '控制血糖', '6.0', '6.5', 'mmol/L', '2026-01-01', '2026-03-31', 0, '控制饮食，监测血糖'),
(1, 'exercise', '每周运动', '3', '1', '次', '2026-01-01', '2026-04-30', 0, '每周散步或慢跑3次，每次30分钟')
ON DUPLICATE KEY UPDATE 
target_value = VALUES(target_value),
current_value = VALUES(current_value),
status = VALUES(status);
