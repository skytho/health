-- ========================================
-- 迁移：用户ID从自增改为随机ID
-- 适用：已有 _db 数据库
-- 执行：mysql -u root -p _db < migrate_user_id.sql
-- ========================================

-- Step 1: 将 users 表 id 从 INT AUTO_INCREMENT 改为 BIGINT（去掉自增）
ALTER TABLE users MODIFY id BIGINT NOT NULL;

-- Step 2: 修改关联表的 user_id / elderly_id / family_member_id 列类型以匹配
ALTER TABLE health_records MODIFY user_id BIGINT NOT NULL;
ALTER TABLE health_archives MODIFY user_id BIGINT NOT NULL;
ALTER TABLE chronic_diseases MODIFY user_id BIGINT NOT NULL;
ALTER TABLE service_orders MODIFY user_id BIGINT NOT NULL;
ALTER TABLE service_orders MODIFY elderly_id BIGINT;
ALTER TABLE medications MODIFY user_id BIGINT NOT NULL;
ALTER TABLE notifications MODIFY user_id BIGINT NOT NULL;
ALTER TABLE family_bindings MODIFY elderly_id BIGINT NOT NULL;
ALTER TABLE family_bindings MODIFY family_member_id BIGINT NOT NULL;
ALTER TABLE ai_conversations MODIFY user_id BIGINT NOT NULL;

-- 完成
SELECT '迁移完成：用户ID已改为随机ID模式' AS result;
