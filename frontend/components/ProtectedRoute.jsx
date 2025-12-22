import { Navigate, useLocation } from 'react-router-dom';

export function ProtectedRoute({ children, requiredRole }) {
  const location = useLocation();
  
  const userData = localStorage.getItem('user');
  const token = localStorage.getItem('token');

  // If no token or user data, redirect to login
  if (!userData || !token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If specific role is required, check for it
  if (requiredRole) {
    try {
      const user = JSON.parse(userData);
      console.log('ProtectedRoute: Checking role for user:', user);
      console.log('ProtectedRoute: User roles:', user.roles);
      console.log('ProtectedRoute: Required role:', requiredRole);
      
      const hasRequiredRole = user.roles?.some(role => {
        console.log('ProtectedRoute: Checking role object:', role, 'name:', role.name);
        return role.name === requiredRole;
      });
      
      console.log('ProtectedRoute: Has required role?', hasRequiredRole);
      
      if (!hasRequiredRole) {
        return <Navigate to="/" replace />;
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return <Navigate to="/login" replace />;
    }
  }

  return children;
}

export function AdminRoute({ children }) {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      {children}
    </ProtectedRoute>
  );
}
