import { Profile } from "../../../../domain/enums/profile";
import { AdminSidebar } from "../../admin/components/AdminSidebar";
import { Sidebar } from "../../../components/layout/Sidebar";
import { ManagerSidebar } from "../../manager/components/ManagerSidebar";

interface SettingsSidebarProps {
  profile?: Profile;
  isOpen?: boolean;
  onClose?: () => void;
}

export function SettingsSidebar({ profile, isOpen = false, onClose }: SettingsSidebarProps) {
  if (profile === Profile.IPAAGS) {
    return <AdminSidebar activeItem="configuracoes" isOpen={isOpen} onClose={onClose} />;
  }

  if (profile === Profile.MANAGER) {
    return <ManagerSidebar activeItem="configuracoes" isOpen={isOpen} onClose={onClose} />;
  }

  return <Sidebar activeItem="configuracoes" isOpen={isOpen} onClose={onClose} />;
}
