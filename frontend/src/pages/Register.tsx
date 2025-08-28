import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { apiService } from '../services/api';
import { toast } from 'sonner';

export const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('密码确认不匹配');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('密码长度至少为6位');
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiService.register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });
      
      login(response.user, response.access_token);
      toast.success('注册成功！');
      navigate('/');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '注册失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container py-12">
      <div className="max-w-md mx-auto">
        <div className="card">
          <div className="card-body">
            <h2 className="form-title">注册</h2>
            <p className="form-subtitle">
              已有账户？<Link to="/login" className="form-link">立即登录</Link>
            </p>
            <form onSubmit={handleSubmit} className="form">
              <div>
                <label htmlFor="name" className="form-label">姓名</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="请输入您的姓名"
                />
              </div>

              <div>
                <label htmlFor="email" className="form-label">邮箱</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="请输入邮箱地址"
                />
              </div>

              <div>
                <label htmlFor="phone" className="form-label">手机号</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="请输入手机号码"
                />
              </div>

              <div>
                <label htmlFor="password" className="form-label">密码</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="请输入密码（至少6位）"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="form-label">确认密码</label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="请再次输入密码"
                />
              </div>

              <button type="submit" disabled={isLoading} className="btn btn-primary btn-full">
                {isLoading ? '注册中...' : '注册'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};