import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, message, Modal, Select } from 'antd';
import request from '../utils/request';

const { Option } = Select;

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await request.get('/admin/orders');
      if (res.data) {
        setOrders(res.data);
      }
    } catch (error) {
      console.error('Load orders error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      unpaid: 'orange',
      pending: 'blue',
      confirmed: 'green',
      completed: 'cyan',
      cancelled: 'red'
    };
    return colors[status] || 'default';
  };

  const getStatusText = (status) => {
    const texts = {
      unpaid: '待支付',
      pending: '待确认',
      confirmed: '已确认',
      completed: '已完成',
      cancelled: '已取消'
    };
    return texts[status] || status;
  };

  const handleStatusChange = (record) => {
    setSelectedOrder(record);
    setNewStatus(record.status);
    setStatusModalVisible(true);
  };

  const handleStatusOk = async () => {
    try {
      await request.put(`/admin/orders/${selectedOrder.id}/status`, { status: newStatus });
      message.success('状态更新成功');
      setStatusModalVisible(false);
      loadOrders();
    } catch (error) {
      console.error('Update order status error:', error);
      message.error('更新失败');
    }
  };

  const columns = [
    { title: '订单号', dataIndex: 'order_no', key: 'order_no' },
    { title: '服务名称', dataIndex: 'service_name', key: 'service_name' },
    { title: '用户', dataIndex: 'user_name', key: 'user_name' },
    { title: '金额', dataIndex: 'price', key: 'price', render: (price) => `¥${price}` },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      ),
    },
    { title: '创建时间', dataIndex: 'created_time', key: 'created_time' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="link" onClick={() => handleStatusChange(record)}>更新状态</Button>
          <Button type="link">查看详情</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>订单管理</h2>
      <Table columns={columns} dataSource={orders} loading={loading} rowKey="id" />

      <Modal
        title="更新订单状态"
        open={statusModalVisible}
        onOk={handleStatusOk}
        onCancel={() => setStatusModalVisible(false)}
      >
        <div style={{ marginBottom: 16 }}>
          <span>订单号：{selectedOrder?.order_no}</span>
        </div>
        <div>
          <span style={{ marginRight: 8 }}>新状态：</span>
          <Select value={newStatus} onChange={setNewStatus} style={{ width: 200 }}>
            <Option value="unpaid">待支付</Option>
            <Option value="pending">待确认</Option>
            <Option value="confirmed">已确认</Option>
            <Option value="completed">已完成</Option>
            <Option value="cancelled">已取消</Option>
          </Select>
        </div>
      </Modal>
    </div>
  );
};

export default Orders;
