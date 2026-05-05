import { Suspense, lazy } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import ProtectedRoute from "../components/guard/ProtectedRoute";
import ChangePasswordRoute from "../components/guard/ChangePasswordRoute";
import ChangeProvisionalPasswordRoute from "../components/guard/ChangeProvisionalPasswordRoute";
import LoadingState from "../components/feedback/LoadingState";
import { Profile } from "../../domain/enums/profile";
import ProfessorUnitMaterialsPage from "../pages/professor/materials/page/ProfessorUnitMaterialsPage";

const LoginPage = lazy(() => import("../pages/login/page/LoginPage"));
const ForgotPasswordPage = lazy(() => import("../pages/auth/forgot-password/page/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("../pages/auth/reset-password/page/ResetPasswordPage"));
const ChangeProvisionalPasswordPage = lazy(() => import("../pages/auth/change-provisional-password/page/ChangeProvisionalPasswordPage"));
const ChangePasswordPage = lazy(() => import("../pages/auth/change-password/page/ChangePasswordPage"));
const ProfessorSubjectsPage = lazy(() => import("../pages/professor/subjects/page/ProfessorSubjectsPage"));
const ProfessorUnitsPage = lazy(() => import("../pages/professor/units/page/ProfessorUnitsPage"));
const SettingsPage = lazy(() => import("../pages/settings/SettingsPage"));
const ManagerDashboardPage = lazy(() => import("../pages/manager/dashboard/page/ManagerDashboardPage"));
const ManagerTeachersPage = lazy(() => import("../pages/manager/teachers/page/ManagerTeachersPage"));
const AdminUsersPage = lazy(() => import("../pages/admin/usuarios/page/AdminUsersPage"));
const AdminProfessoresPage = lazy(() => import("../pages/admin/professor/page/AdminProfessorPage"));
const AdminGestoresPage = lazy(() => import("../pages/admin/gestores/page/AdminGestoresPage"));
const AdminMetricasPage = lazy(() => import("../pages/admin/metricas/page/AdminMetricasPage"));
const AdminPapelTimbradoPage = lazy(() => import("../pages/admin/papel_timbrado/page/AdminPapelTimbradoPage"));
const AdminAuditoriaPage = lazy(() => import("../pages/admin/auditoria/page/AdminAuditoriaPage"));
const ForbiddenPage = lazy(() => import("../pages/common/ForbiddenPage"));

function RouteFallback() {
  return <LoadingState message="Carregando conteúdo..." showSidebar={false} />;
}

function RootLayout() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Outlet />
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: "/",
        element: <Navigate to="/login" replace />,
      },
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/login/forgot",
        element: <ForgotPasswordPage />,
      },
      {
        path: "/login/reset",
        element: <ResetPasswordPage />,
      },
      {
        path: "/login/change-provisional",
        element: (
          <ChangeProvisionalPasswordRoute>
            <ChangeProvisionalPasswordPage />
          </ChangeProvisionalPasswordRoute>
        ),
      },
      {
        path: "/login/change-password",
        element: (
          <ChangePasswordRoute>
            <ChangePasswordPage />
          </ChangePasswordRoute>
        ),
      },
      {
        path: "/forbidden",
        element: (
          <ProtectedRoute>
            <ForbiddenPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/dashboard",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.PROFESSOR]}>
            <Navigate to="/subjects" replace />
          </ProtectedRoute>
        ),
      },
      {
        path: "/manager/dashboard",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.MANAGER, Profile.IPAAGS]}>
            <ManagerDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/manager/professores",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.MANAGER, Profile.IPAAGS]}>
            <ManagerTeachersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/users",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.IPAAGS]}>
            <AdminUsersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/professores",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.IPAAGS]}>
            <AdminProfessoresPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/gestores",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.IPAAGS]}>
            <AdminGestoresPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/metricas",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.IPAAGS]}>
            <AdminMetricasPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/papel-timbrado",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.IPAAGS]}>
            <AdminPapelTimbradoPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/auditoria",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.IPAAGS]}>
            <AdminAuditoriaPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/subjects",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.PROFESSOR]}>
            <ProfessorSubjectsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/subjects/:subjectId/units",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.PROFESSOR]}>
            <ProfessorUnitsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/subjects/:subjectId/units/:unitId/materials",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.PROFESSOR]}>
            <ProfessorUnitMaterialsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/settings",
        element: (
          <ProtectedRoute allowedProfiles={[Profile.PROFESSOR, Profile.MANAGER, Profile.IPAAGS]}>
            <SettingsPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
