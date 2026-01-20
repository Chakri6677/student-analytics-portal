import { Navigate } from 'react-router-dom';
import { isAuthenticated, getRole } from '../auth/auth';

const ProtectedRoute = ({ children, requiredRole }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const userRole = getRole();
  
  if (requiredRole && userRole !== requiredRole) {
    // Redirect based on role
    if (userRole === 'TEACHER') {
      return <Navigate to="/teacher/dashboard" replace />;
    } else {
      return <Navigate to="/student/dashboard" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;