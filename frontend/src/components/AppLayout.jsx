import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Layout, Menu, Button, Typography, Avatar, Dropdown, Modal, Form, Input, message } from "antd";
import {
  DashboardOutlined, TeamOutlined, LogoutOutlined,
  UserOutlined, MenuFoldOutlined, MenuUnfoldOutlined,
  LockOutlined, DollarCircleOutlined,
} from "@ant-design/icons";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm();

  const menuItems = [
    { key: "/", icon: <DashboardOutlined />, label: "Dashboard" },
    { key: "/employees", icon: <TeamOutlined />, label: "Employees" },
  ];

  const handleChangePassword = async (values) => {
    setChangingPassword(true);
    try {
      await authAPI.changePassword({
        current_password: values.current_password,
        new_password: values.new_password,
      });
      message.success("Password changed successfully");
      setPasswordModalOpen(false);
      form.resetFields();
    } catch (error) {
      message.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setChangingPassword(false);
    }
  };

  const userMenuItems = [
    {
      key: "password",
      icon: <LockOutlined />,
      label: "Change Password",
      onClick: () => setPasswordModalOpen(true),
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      danger: true,
      onClick: () => { logout(); navigate("/login"); },
    },
  ];

  const getSelectedKey = () => {
    if (location.pathname.startsWith("/employees")) return "/employees";
    return "/";
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        breakpoint="lg"
        onBreakpoint={(broken) => setCollapsed(broken)}
        style={{ background: "#fff" }}
      >
        <div
          style={{
            height: 64, display: "flex", alignItems: "center",
            justifyContent: "center", borderBottom: "1px solid #f0f0f0",
          }}
        >
          <DollarCircleOutlined style={{ fontSize: 22, color: "#1677ff", marginRight: collapsed ? 0 : 8 }} />
          {!collapsed && (
            <Text strong style={{ fontSize: 16 }}>ACME Salary</Text>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[getSelectedKey()]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: "0 24px", background: "#fff",
            display: "flex", alignItems: "center",
            justifyContent: "space-between", borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
          />
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              <Avatar icon={<UserOutlined />} style={{ backgroundColor: "#1677ff" }} />
              <Text className="user-name-text">{user?.name}</Text>
            </div>
          </Dropdown>
        </Header>
        <Content
          style={{
            margin: "16px 12px", padding: "16px 12px", background: "#fff",
            borderRadius: 8, minHeight: 280,
          }}
          className="app-content"
        >
          <Outlet />
        </Content>
      </Layout>

      <Modal
        title="Change Password"
        open={passwordModalOpen}
        onCancel={() => { setPasswordModalOpen(false); form.resetFields(); }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleChangePassword}>
          <Form.Item
            name="current_password"
            label="Current Password"
            rules={[{ required: true, message: "Enter your current password" }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="new_password"
            label="New Password"
            rules={[
              { required: true, message: "Enter a new password" },
              { min: 6, message: "Password must be at least 6 characters" },
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirm_password"
            label="Confirm New Password"
            dependencies={["new_password"]}
            rules={[
              { required: true, message: "Confirm your new password" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("new_password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match"));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={changingPassword} block>
              Update Password
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}
