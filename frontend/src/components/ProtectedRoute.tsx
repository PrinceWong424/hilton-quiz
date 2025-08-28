import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'guest' | 'staff' | 'admin';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole 
}) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();



  if (!isAuthenticated) {

    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
  
    const roleHierarchy = { guest: 1, staff: 2, admin: 3 };
    const userRoleLevel = roleHierarchy[user?.role || 'guest'];
    const requiredRoleLevel = roleHierarchy[requiredRole];



    if (userRoleLevel < requiredRoleLevel) {

      return <Navigate to="/" replace />;
    }
  }


  return <>{children}</>;
};