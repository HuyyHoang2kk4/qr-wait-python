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
  loginDemo: (role: UserRole, displayName?: string, email?: string) => AuthUser;
  logout: () => void;
}

const AUTH_STORAGE_KEY = 'qrwait_demo_user';
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AuthUser) : null;
    } catch {
      return null;
    }
  });

  const setUser = (nextUser: AuthUser | null) => {
    setUserState(nextUser);
    if (nextUser) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  };

  /** Đăng nhập chế độ xem thử UI trước khi nối API Python thật */
  const loginDemo = (
    role: UserRole,
    displayName = role === 'STAFF' ? 'Nhân viên Quầy 01' : 'Quản trị viên',
    email = role === 'STAFF' ? 'staff@qrwait.vn' : 'admin@qrwait.vn'
  ): AuthUser => {
    const demoUser: AuthUser = {
      id: 'demo-user-001',
      organizationId: 'demo-org-001',
      displayName,
      email,
      role,
      branchIds: ['branch-q1'],
    };
    setUser(demoUser);
    return demoUser;
  };

  const logout = () => {
    // CẦN LÀM: Gọi API POST /api/v1/auth/logout khi đã nối Backend.
    localStorage.removeItem('qrwait_access_token');
    localStorage.removeItem('qrwait_refresh_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loginDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
