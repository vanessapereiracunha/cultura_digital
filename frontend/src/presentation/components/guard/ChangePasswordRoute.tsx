import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import LoadingState from "../feedback/LoadingState";

interface ChangePasswordRouteProps {
  children: ReactNode;
}


export default function ChangePasswordRoute({ children }: ChangePasswordRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState message="Carregando sessão..." showSidebar={false} />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.mustChangePassword) {
    return <Navigate to="/login/change-provisional" replace />;
  }

  return <>{children}</>;
}
