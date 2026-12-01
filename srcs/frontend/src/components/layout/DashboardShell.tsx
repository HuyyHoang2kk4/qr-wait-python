import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/AuthContext';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface DashboardShellProps {
  children: React.ReactNode;
  branchName?: string;
  onBranchChange?: (branch: string) => void;
}

const NAV_ITEMS = [
  { to: '/dashboard', icon: 'dashboard', label: 'Tổng quan' },
  { to: '/queues', icon: 'table_restaurant', label: 'Hàng chờ' },
  { to: '/qr-studio', icon: 'qr_code_2', label: 'QR Studio' },
  { to: '/analytics', icon: 'analytics', label: 'Báo cáo & CSV' },
  { to: '/settings', icon: 'manage_accounts', label: 'Cài đặt & Đội ngũ' },
];

const BRANCH_OPTIONS = ['Chi nhánh Quận 1', 'Chi nhánh Quận 3', 'Chi nhánh Ba Đình'];

/**
 * Khung giao diện chuẩn cho các màn hình Quản trị (SCR-03, SCR-04, SCR-09, SCR-10, SCR-11).
 */
export function DashboardShell({
  children,
  branchName,
  onBranchChange,
}: DashboardShellProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [selectedBranch, setSelectedBranch] = useState(branchName || BRANCH_OPTIONS[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeBranch = branchName || selectedBranch;

  const handleBranchSelect = (next: string) => {
    setSelectedBranch(next);
    onBranchChange?.(next);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface font-body text-on-surface dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-64 flex-col justify-between bg-surface-container-lowest px-4 py-6 shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform dark:border-r dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-2">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container font-headline text-lg font-bold tracking-wider text-on-primary">
                QR
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-lg font-bold leading-none tracking-tight text-on-surface dark:text-white">
                  QR-Wait
                </span>
                <span className="mt-1 font-label text-[11px] font-medium uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                  Hệ thống vé số
                </span>
              </div>
            </Link>
            <button
              aria-label="Đóng menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
              type="button"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  isActive
                    ? 'flex items-center gap-3.5 rounded-xl bg-primary-container px-3.5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-all'
                    : 'flex items-center gap-3.5 rounded-xl px-3.5 py-3 font-label text-sm text-on-surface-variant transition-all hover:bg-surface-container-low hover:text-on-surface dark:text-slate-300 dark:hover:bg-slate-800'
                }
              >
                <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}

            <div className="my-2 h-px bg-surface-container dark:bg-slate-800" />

            <Link
              to="/staff/panel"
              className="flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 font-label text-sm font-medium text-primary-container transition-all hover:bg-primary-fixed/40 dark:text-indigo-400 dark:hover:bg-slate-800"
            >
              <span className="material-symbols-outlined text-[20px]">support_agent</span>
              <span>Mở Staff Panel</span>
            </Link>
          </nav>
        </div>

        <div className="flex flex-col gap-3 px-2">
          <Link
            to="/display/demo-tv"
            target="_blank"
            className="group flex items-center gap-3 rounded-xl bg-surface-container-low p-3.5 transition-colors hover:bg-surface-container-high dark:bg-slate-800"
          >
            <div className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-emerald-500" />
            <div className="flex flex-1 flex-col">
              <span className="text-xs font-semibold text-on-surface group-hover:text-primary dark:text-slate-100">
                Màn hình TV Display
              </span>
              <span className="text-[11px] text-on-surface-variant dark:text-slate-400">
                Đang kết nối: TV-01
              </span>
            </div>
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover:text-primary">
              open_in_new
            </span>
          </Link>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="lg:pl-64">
        <header className="fixed left-0 right-0 top-0 z-30 flex h-16 items-center justify-between bg-surface/85 px-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl dark:border-b dark:border-slate-800 dark:bg-slate-900/90 lg:left-64 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              aria-label="Mở menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-lowest text-on-surface shadow-sm lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
              type="button"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>

            <div className="flex items-center gap-2 rounded-xl bg-surface-container-lowest px-3 py-1.5 shadow-sm dark:bg-slate-800">
              <span className="material-symbols-outlined text-[18px] text-primary">store</span>
              <span className="hidden text-xs font-medium text-on-surface-variant sm:inline dark:text-slate-400">
                Chi nhánh:
              </span>
              <select
                aria-label="Chọn chi nhánh"
                className="cursor-pointer bg-transparent text-xs font-semibold text-on-surface focus:outline-none sm:text-sm dark:text-white"
                value={activeBranch}
                onChange={(e) => handleBranchSelect(e.target.value)}
              >
                {BRANCH_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="dark:bg-slate-900">
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden items-center gap-2 rounded-lg bg-surface-container-low px-3 py-1.5 sm:flex dark:bg-slate-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-on-surface-variant dark:text-slate-300">
                Đồng bộ trực tiếp
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <div className="flex items-center gap-3 pl-2">
              <div className="hidden flex-col text-right sm:flex">
                <span className="text-sm font-semibold leading-tight text-on-surface dark:text-white">
                  {user?.displayName || 'Quản trị viên'}
                </span>
                <span className="text-xs text-on-surface-variant dark:text-slate-400">
                  {user?.role || 'OWNER'} • QR-Wait
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Đăng xuất"
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-on-primary shadow-sm transition hover:bg-primary-container"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="relative mx-auto min-h-screen w-full max-w-[1440px] px-4 pb-12 pt-22 sm:px-8" style={{ paddingTop: '5.5rem' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
