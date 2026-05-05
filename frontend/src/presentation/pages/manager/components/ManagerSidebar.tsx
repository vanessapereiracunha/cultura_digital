import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";

interface ManagerSidebarProps {
  activeItem?: "dashboard" | "professores" | "configuracoes";
  isOpen?: boolean;
  onClose?: () => void;
}

export function ManagerSidebar({ activeItem, isOpen = false, onClose }: ManagerSidebarProps) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const userInitial = (user?.name || "G").charAt(0).toUpperCase();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-white/10 bg-deep-blue text-white shadow-xl transition-transform duration-300 ease-in-out md:relative md:inset-auto md:z-auto md:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex flex-col gap-4 border-b border-white/10 p-6">
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-primary bg-slate-300">
            <div className="flex h-full w-full items-center justify-center font-bold text-deep-blue">{userInitial}</div>
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-semibold tracking-wide text-white">IPAAGS Digital</h1>
            <p className="text-xs font-medium text-primary">Portal do Gestor</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-6">
        <ul className="space-y-2">
          <li>
            <button
              onClick={() => { navigate("/manager/dashboard"); onClose?.(); }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                activeItem === "dashboard"
                  ? "bg-primary/20 text-white hover:bg-primary hover:text-deep-blue"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="material-symbols-outlined text-xl">grid_view</span>
              <span className="text-sm font-medium">Dashboard</span>
            </button>
          </li>

          <li>
            <button
              onClick={() => { navigate("/manager/professores"); onClose?.(); }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                activeItem === "professores"
                  ? "bg-primary/20 text-white hover:bg-primary hover:text-deep-blue"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="material-symbols-outlined text-xl">group</span>
              <span className="text-sm font-medium">Professores</span>
            </button>
          </li>

          <li>
            <button
              onClick={() => { navigate("/settings"); onClose?.(); }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                activeItem === "configuracoes"
                  ? "bg-primary/20 text-white hover:bg-primary hover:text-deep-blue"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="material-symbols-outlined text-xl">settings</span>
              <span className="text-sm font-medium">Configurações</span>
            </button>
          </li>
        </ul>
      </nav>

      <div className="mt-auto border-t border-white/10 p-4">
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <span className="material-symbols-outlined text-xl">logout</span>
          <span className="font-medium">Sair</span>
        </button>
      </div>
      </aside>
    </>
  );
}