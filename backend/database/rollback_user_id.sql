-- ========================================
-- 回滚：用户ID从随机ID恢复为自增
-- 执行：mysql -h 10.31.102.23 -u health_user -p _db < rollback_user_id.sql
-- ========================================

-- Step 1: 恢复 users 表 id 为 INT AUTO_INCREMENT
ALTER TABLE users MODIFY id INT NOT NULL AUTO_INCREMENT;

-- Step 2: 恢复关联表 user_id 列类型为 INT
ALTER TABLE health_records MODIFY user_id INT NOT NULL;
ALTER TABLE health_archives MODIFY user_id INT NOT NULL;
ALTER TABLE chronic_diseases MODIFY user_id INT NOT NULL;
ALTER TABLE service_orders MODIFY user_id INT NOT NULL;
ALTER TABLE service_orders MODIFY elderly_id INT;
ALTER TABLE medications MODIFY user_id INT NOT NULL;
ALTER TABLE notifications MODIFY user_id INT NOT NULL;
ALTER TABLE family_bindings MODIFY elderly_id INT NOT NULL;
ALTER TABLE family_bindings MODIFY family_member_id INT NOT NULL;
ALTER TABLE ai_conversations MODIFY user_id INT NOT NULL;

-- 完成
SELECT '回滚完成：用户ID已恢复为自增模式' AS result;
