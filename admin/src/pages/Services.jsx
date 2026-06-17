import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, message, Modal, Form, Input, InputNumber, Select } from 'antd';
import request from '../utils/request';

const { Option } = Select;

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      setLoading(true);
      const res = await request.get('/admin/services');
      if (res.data) {
        setServices(res.data);
      }
    } catch (error) {
      console.error('Load services error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingService(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingService(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await request.delete(`/admin/services/${id}`);
      message.success('删除成功');
      loadServices();
    } catch (error) {
      console.error('Delete service error:', error);
      message.error('删除失败');
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingService) {
        await request.put(`/admin/services/${editingService.id}`, values);
        message.success('编辑成功');
      } else {
        await request.post('/admin/services', values);
        message.success('添加成功');
      }
      setModalVisible(false);
      loadServices();
    } catch (error) {
      console.error('Save service error:', error);
      message.error('保存失败');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '服务名称', dataIndex: 'name', key: 'name' },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => (
        <Tag color={type === 'medical' ? 'blue' : 'green'}>
          {type === 'medical' ? '医疗服务' : '生活服务'}
        </Tag>
      ),
    },
    { title: '价格', dataIndex: 'price', key: 'price', render: (price) => `¥${price}` },
    { title: '时长(分钟)', dataIndex: 'duration', key: 'duration' },
    { title: '排序', dataIndex: 'sort_order', key: 'sort_order' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 1 ? 'green' : 'red'}>
          {status === 1 ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="link" onClick={() => handleEdit(record)}>编辑</Button>
          <Button type="link" danger onClick={() => handleDelete(record.id)}>删除</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0 }}>服务管理</h2>
        <Button type="primary" onClick={handleAdd}>添加服务</Button>
      </div>
      <Table columns={columns} dataSource={services} loading={loading} rowKey="id" />

      <Modal
        title={editingService ? '编辑服务' : '添加服务'}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="服务名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="服务类型" rules={[{ required: true }]}>
            <Select>
              <Option value="medical">医疗服务</Option>
              <Option value="life">生活服务</Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="服务描述">
            <Input.TextArea />
          </Form.Item>
          <Form.Item name="price" label="价格" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="duration" label="时长(分钟)" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Form.Item name="sort_order" label="排序">
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true }]}>
            <Select>
              <Option value={1}>启用</Option>
              <Option value={0}>禁用</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Services;
