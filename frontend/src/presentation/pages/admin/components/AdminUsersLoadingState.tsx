import { AdminSidebar } from "./AdminSidebar";
import type { AdminSidebarItem } from "../types/AdminUsersTypes";

export function AdminUsersLoadingState({
  message,
  activeItem,
}: {
  message: string;
  activeItem?: AdminSidebarItem;
}) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <AdminSidebar activeItem={activeItem} />
      <main className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <div className="relative mx-auto mb-4 h-12 w-12">
            <div className="absolute h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-primary"></div>
          </div>
          <p className="text-sm font-medium text-slate-600">{message}</p>
        </div>
      </main>
    </div>
  );
}

