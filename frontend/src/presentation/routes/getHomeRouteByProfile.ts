import { Profile } from "../../domain/enums/profile";
import type { Profile as ProfileType } from "../../domain/enums/profile";

export function getHomeRouteByProfile(profile?: ProfileType): string {
  if (profile === Profile.PROFESSOR) return "/subjects";
  if (profile === Profile.MANAGER) return "/manager/dashboard";
  if (profile === Profile.IPAAGS) return "/admin/professores";
  return "/dashboard";
}