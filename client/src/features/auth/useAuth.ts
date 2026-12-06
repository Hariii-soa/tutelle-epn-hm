import { createContext, useContext } from "react";
import type { User } from "../../common/types";

export type Credentials = { identifiant: string; password: string; remember: boolean };
export type PwdChange = { currentPassword: string; newPassword: string; confirmation: string };

export type AuthState = {
  user: User | null;
  loading: boolean;
  login: (c: Credentials) => Promise<User>;
  logout: () => Promise<void>;
  changePassword: (p: PwdChange) => Promise<User>;
};

export const AuthCtx = createContext<AuthState | null>(null);

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth hors AuthProvider");
  return c;
}