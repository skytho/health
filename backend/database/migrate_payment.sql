USE health_platform;

ALTER TABLE service_orders 
ADD COLUMN pay_status TINYINT DEFAULT 0 COMMENT '支付状态 0未支付 1已支付' AFTER status,
ADD COLUMN pay_method VARCHAR(20) COMMENT '支付方式 wechat/alipay/balance' AFTER pay_status,
ADD COLUMN pay_time DATETIME COMMENT '支付时间' AFTER pay_method;

UPDATE service_orders SET pay_status = 1, pay_time = created_time WHERE status > 0;
