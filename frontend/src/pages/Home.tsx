import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

export const Home: React.FC = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="container py-12">
      <div className="hero">
        <h1>欢迎来到餐厅</h1>
        <div className="hero-buttons">
          {isAuthenticated ? (
            <Link to="/book" className="btn btn-primary">
              立即预订
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary">
                注册预订
              </Link>
              <Link to="/login" className="btn btn-secondary">
                登录
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};