import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getHomeRouteByProfile } from "../../routes/getHomeRouteByProfile";
import LoadingState from "../feedback/LoadingState";

interface ChangeProvisionalPasswordRouteProps {
  children: ReactNode;
}
export default function ChangeProvisionalPasswordRoute({ children }: ChangeProvisionalPasswordRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState message="Carregando sessão..." showSidebar={false} />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.mustChangePassword) {
    const homeRoute = getHomeRouteByProfile(user.profile);
    return <Navigate to={homeRoute} replace />;
  }

  return <>{children}</>;
}
