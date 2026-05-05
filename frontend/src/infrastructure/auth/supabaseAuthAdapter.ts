import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthPort } from "../../application/ports/authPort";
import type { User } from "../../domain/entities/user";
import { backendRequest } from "../http/backendApiClient";

export class SupabaseAuthAdapter implements AuthPort {
  private client: SupabaseClient;
  private readonly inactiveUserMessage = "Usuário desativado. Entre em contato com o administrador.";

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private normalizeAuthErrorMessage(error: { message?: string; code?: string }): string {
    const rawMessage = String(error?.message || "").trim();
    const normalized = rawMessage.toLowerCase();

    if (
      error?.code === "invalid_credentials" ||
      normalized.includes("invalid login credentials") ||
      normalized.includes("invalid credentials")
    ) {
      return "Email ou senha inválidos.";
    }

    return rawMessage || "Falha na autenticação.";
  }

  private async getUserById(userId: string): Promise<User | null> {
    return backendRequest<User>(`/users/${userId}`).catch((error) => {
      const message = error instanceof Error ? error.message.toLowerCase() : "";
      if (message.includes("não encontrado")) {
        return null;
      }
      if (message.includes("sem permissão para visualizar este usuário")) {
        throw new Error("Seu acesso foi atualizado. Faça login novamente.");
      }
      throw error;
    });
  }

  async signIn(email: string, password: string): Promise<User> {
    const normalizedEmail = this.normalizeEmail(email);
    const { data, error } = await this.client.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (error) throw new Error(this.normalizeAuthErrorMessage(error));

    const user = await this.getUserById(data.user.id);
    if (!user) {
      throw new Error("Usuário não encontrado!");
    }

    if (!user.active) {
      await this.signOut();
      throw new Error(this.inactiveUserMessage);
    }

    return user;
  }

  async signOut(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) throw new Error(error.message);
  }

  async recoverPassword(email: string): Promise<void> {
    const normalizedEmail = this.normalizeEmail(email);
    const redirectBase = typeof window !== "undefined"
      ? window.location.origin
      : undefined;

    const { error } = await this.client.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: redirectBase ? `${redirectBase}/login/reset` : undefined,
    });
    if (error) throw new Error(error.message);
  }

  async resetPassword(newPassword: string): Promise<void> {
    const { error } = await this.client.auth.updateUser({
      password: newPassword,
    });
    if (error) throw new Error(error.message);
  }

  async changePassword(email: string, currentPassword: string, newPassword: string): Promise<void> {
    const normalizedEmail = this.normalizeEmail(email);
    const { error: signInError } = await this.client.auth.signInWithPassword({
      email: normalizedEmail,
      password: currentPassword,
    });

    if (signInError) {
      throw new Error("Senha atual incorreta");
    }

    await this.resetPassword(newPassword);
  }

  async clearProvisionalPasswordFlag(userId: string): Promise<void> {
    await backendRequest(`/users/${userId}/clear-provisional-password`, {
      method: "PATCH",
    });
  }

  async getCurrentUser(): Promise<User | null> {
    const {
      data: { user },
    } = await this.client.auth.getUser();

    if (!user) return null;

    const appUser = await this.getUserById(user.id);
    if (!appUser) return null;

    if (!appUser.active) {
      await this.signOut();
      return null;
    }

    return appUser;
  }

  onAuthStateChange(callback: (isAuthenticated: boolean) => void): () => void {
    const {
      data: { subscription },
    } = this.client.auth.onAuthStateChange((_event, session) => {
      callback(Boolean(session));
    });

    return () => {
      subscription.unsubscribe();
    };
  }
}