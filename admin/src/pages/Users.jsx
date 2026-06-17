import React, { useEffect, useState } from 'react';
import { Table, Button, Space, message, Switch } from 'antd';
import request from '../utils/request';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await request.get('/admin/users');
      if (res.data) {
        setUsers(res.data);
      }
    } catch (error) {
      console.error('Load users error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, checked) => {
    try {
      await request.put(`/admin/users/${id}/status`, { status: checked ? 1 : 0 });
      message.success(`用户 ${checked ? '已启用' : '已禁用'}`);
      loadUsers();
    } catch (error) {
      console.error('Update user status error:', error);
      message.error('更新失败');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
    { title: '手机号', dataIndex: 'phone', key: 'phone' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => (
        <Switch
          checked={status === 1}
          onChange={(checked) => handleStatusChange(record.id, checked)}
        />
      ),
    },
    { title: '注册时间', dataIndex: 'createdTime', key: 'createdTime' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="link">查看</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>用户管理</h2>
      <Table columns={columns} dataSource={users} loading={loading} rowKey="id" />
    </div>
  );
};

export default Users;
