import type { User } from "../../domain/entities/user";

export interface AuthPort {
  signIn(email: string, password: string): Promise<User>;
  signOut(): Promise<void>;
  recoverPassword(email: string): Promise<void>;
  resetPassword(newPassword: string): Promise<void>;
  changePassword?(email: string, currentPassword: string, newPassword: string): Promise<void>;
  clearProvisionalPasswordFlag?(userId: string): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  onAuthStateChange?(callback: (isAuthenticated: boolean) => void): () => void;
}