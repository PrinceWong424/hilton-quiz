import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { LogOut, User, Calendar, Users } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <div className="navbar-brand-container">
            <Link to="/" className="navbar-brand">
              <h1 className="navbar-title">餐厅</h1>
            </Link>
          </div>

          <div className="navbar-menu">
            {isAuthenticated ? (
              <>
                <Link
                  to="/my-reservations"
                  className="navbar-link"
                >
                  <Calendar className="navbar-icon" />
                  <span>我的预订</span>
                </Link>

                {(user?.role === 'staff' || user?.role === 'admin') && (
                  <Link
                    to="/admin"
                    className="navbar-link"
                  >
                    <Users className="navbar-icon" />
                    <span>管理面板</span>
                  </Link>
                )}

                <div className="navbar-user">
                  <div className="navbar-user-info">
                    <User className="navbar-icon" />
                    <span className="navbar-user-name">{user?.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="navbar-logout"
                  >
                    <LogOut className="navbar-icon" />
                    <span>退出</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="navbar-auth">
                <Link
                  to="/login"
                  className="navbar-link"
                >
                  登录
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                >
                  注册
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};