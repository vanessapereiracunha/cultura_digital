import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { Profile } from "../../../domain/enums/profile";
import { useAuth } from "../../hooks/useAuth";
import LoadingState from "../feedback/LoadingState";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedProfiles?: Profile[];
}

export default function ProtectedRoute({ children, allowedProfiles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState message="Carregando sessão..." showSidebar={false} />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedProfiles && !allowedProfiles.includes(user.profile)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <>{children}</>;
}