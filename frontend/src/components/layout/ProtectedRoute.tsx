import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/models';
import { SpinnerIcon } from '../ui/Icons';

interface ProtectedRouteProps {
  allowedRole: UserRole;
  children: ReactNode;
}

export function ProtectedRoute({ allowedRole, children }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center gap-3">
        <SpinnerIcon className="w-8 h-8 text-light-primary animate-spin" />
        <p className="font-body text-body-md text-light-on-surface-variant">
          Verifying your session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === 'ADMIN' ? '/admin' : '/student'}
        replace
      />
    );
  }

  return <>{children}</>;
}
