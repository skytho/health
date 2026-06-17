import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, message, Modal, Form, Input, Select } from 'antd';
import request from '../utils/request';

const { Option } = Select;
const { TextArea } = Input;

const Articles = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      setLoading(true);
      const res = await request.get('/admin/articles');
      if (res.data) {
        setArticles(res.data);
      }
    } catch (error) {
      console.error('Load articles error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingArticle(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingArticle(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await request.delete(`/admin/articles/${id}`);
      message.success('删除成功');
      loadArticles();
    } catch (error) {
      console.error('Delete article error:', error);
      message.error('删除失败');
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingArticle) {
        await request.put(`/admin/articles/${editingArticle.id}`, values);
        message.success('编辑成功');
      } else {
        await request.post('/admin/articles', values);
        message.success('添加成功');
      }
      setModalVisible(false);
      loadArticles();
    } catch (error) {
      console.error('Save article error:', error);
      message.error('保存失败');
    }
  };

  const getCategoryText = (category) => {
    const texts = { health: '健康科普', nutrition: '营养饮食', exercise: '运动健身' };
    return texts[category] || category;
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '标题', dataIndex: 'title', key: 'title' },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      render: (category) => <Tag>{getCategoryText(category)}</Tag>,
    },
    { title: '作者', dataIndex: 'author', key: 'author' },
    { title: '浏览量', dataIndex: 'view_count', key: 'view_count' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 1 ? 'green' : 'red'}>
          {status === 1 ? '已发布' : '草稿'}
        </Tag>
      ),
    },
    { title: '创建时间', dataIndex: 'created_time', key: 'created_time' },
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
        <h2 style={{ margin: 0 }}>文章管理</h2>
        <Button type="primary" onClick={handleAdd}>添加文章</Button>
      </div>
      <Table columns={columns} dataSource={articles} loading={loading} rowKey="id" />

      <Modal
        title={editingArticle ? '编辑文章' : '添加文章'}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true }]}>
            <Select>
              <Option value="health">健康科普</Option>
              <Option value="nutrition">营养饮食</Option>
              <Option value="exercise">运动健身</Option>
            </Select>
          </Form.Item>
          <Form.Item name="author" label="作者">
            <Input />
          </Form.Item>
          <Form.Item name="summary" label="摘要">
            <TextArea rows={3} />
          </Form.Item>
          <Form.Item name="content" label="内容">
            <TextArea rows={10} />
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true }]}>
            <Select>
              <Option value={1}>发布</Option>
              <Option value={0}>草稿</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Articles;
