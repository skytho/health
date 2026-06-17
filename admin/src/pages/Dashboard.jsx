import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Spin } from 'antd';
import { UserOutlined, ShoppingCartOutlined, MedicineBoxOutlined, FileTextOutlined } from '@ant-design/icons';
import request from '../utils/request';

const Dashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    orders: 0,
    services: 0,
    articles: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const res = await request.get('/admin/stats');
      if (res.data) {
        setStats(res.data);
      }
    } catch (error) {
      console.error('Load stats error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>数据看板</h2>
      <Spin spinning={loading}>
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总用户数"
              value={stats.users}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总订单数"
              value={stats.orders}
              prefix={<ShoppingCartOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="服务数量"
              value={stats.services}
              prefix={<MedicineBoxOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="文章数量"
              value={stats.articles}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
      </Row>
      </Spin>
    </div>
  );
};

export default Dashboard;
