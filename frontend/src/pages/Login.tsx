import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { apiService } from '../services/api';
import { toast } from 'sonner';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await apiService.login({ email, password });
      
      login(response.user, response.access_token);
      toast.success('登录成功！');
      navigate(from, { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '登录失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container py-12">
      <div className="max-w-md mx-auto">
        <div className="card">
          <div className="card-body">
            <h2 className="form-title">登录</h2>
            <form onSubmit={handleSubmit} className="form">
              <div>
                <label htmlFor="email" className="form-label">
                  邮箱
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  placeholder="请输入邮箱"
                />
              </div>

              <div>
                <label htmlFor="password" className="form-label">
                  密码
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input"
                  placeholder="请输入密码"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary btn-full"
              >
                {isLoading ? '登录中...' : '登录'}
              </button>
            </form>
            
            <div className="form-footer">
              <Link to="/register" className="form-link">注册</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};