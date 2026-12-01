import React, { createContext, useContext, useState } from 'react';

export type UserRole = 'SUPER_ADMIN' | 'OWNER' | 'MANAGER' | 'STAFF';

export interface AuthUser {
  id: string;
  organizationId: string | null;
  displayName: string;
  email: string;
  role: UserRole;
  branchIds: string[];
}

interface AuthContextValue {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const logout = () => {
    // CẦN LÀM: Gọi API POST /api/v1/auth/logout kèm refreshToken rồi xóa bộ nhớ tạm.
    localStorage.removeItem('qrwait_access_token');
    localStorage.removeItem('qrwait_refresh_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
