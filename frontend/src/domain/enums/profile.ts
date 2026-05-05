export const Profile = {
  PROFESSOR: "professor",
  MANAGER: "gestor",
  IPAAGS: "ipaags",
} as const;

export type Profile = (typeof Profile)[keyof typeof Profile];