import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/AuthContext';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

/**
 * SCR-02: Màn hình Đăng nhập & Đăng ký Tổ chức (bám sát SCR-02_Auth_Onboarding.html).
 * Hỗ trợ xem nhanh chế độ Demo Quản lý / Nhân viên trước khi nối API Python thật.
 */
export function AuthFormCard({ initialTab }: { initialTab: 'login' | 'register' }) {
  const { loginDemo } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [orgName, setOrgName] = useState('');
  const [email, setEmail] = useState('admin@qrwait.vn');
  const [password, setPassword] = useState('QrWait2026');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    window.setTimeout(() => {
      loginDemo('OWNER', orgName.trim() || 'Quản trị viên', email.trim() || 'admin@qrwait.vn');
      setIsSubmitting(false);
      navigate('/dashboard');
    }, 450);
  };

  const handleDemoRole = (role: 'OWNER' | 'STAFF') => {
    loginDemo(role);
    navigate(role === 'STAFF' ? '/staff/panel' : '/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-surface font-body text-on-surface dark:bg-slate-950 dark:text-slate-100">
      <header className="flex w-full items-center justify-between px-6 py-6 lg:px-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-on-surface-variant transition-colors hover:text-on-surface dark:text-slate-300"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          <span className="font-label text-sm font-medium">Về trang chủ</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary shadow-sm">
            <span className="material-symbols-outlined text-[22px]">qr_code_2</span>
          </div>
          <span className="font-headline text-lg font-bold tracking-tight text-on-surface dark:text-white">
            QR-Wait
          </span>
        </div>

        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-4">
        <div className="relative w-full max-w-[500px]">
          <div className="pointer-events-none absolute -left-12 -top-12 -z-10 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -right-10 -z-10 h-64 w-64 rounded-full bg-primary-container/10 blur-3xl" />

          <div className="flex w-full flex-col rounded-3xl bg-surface-container-lowest p-8 shadow-[0_20px_60px_-15px_rgba(53,37,205,0.07),0_4px_24px_rgba(0,0,0,0.03)] sm:p-10 dark:border dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col items-center text-center">
              <div className="mb-2 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-container text-on-primary shadow-md shadow-primary/20">
                  <span className="material-symbols-outlined text-[28px]">qr_code_2</span>
                </div>
                <span className="font-headline text-2xl font-extrabold tracking-tight text-on-surface dark:text-white">
                  QR-Wait
                </span>
              </div>
              <p className="mt-1 max-w-sm font-body text-sm leading-relaxed text-on-surface-variant dark:text-slate-400">
                Nền tảng xếp hàng ảo thông minh &amp; gọi số tự động dành cho doanh nghiệp
              </p>
            </div>

            {/* Tabs Switcher */}
            <div className="mt-7 flex items-center justify-between rounded-xl bg-surface-container p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setTab('login')}
                className={`flex w-1/2 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 font-label text-xs transition-all sm:text-sm ${
                  tab === 'login'
                    ? 'bg-surface-container-lowest font-semibold text-primary shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                    : 'font-medium text-on-surface-variant hover:text-on-surface dark:text-slate-400'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">login</span>
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => setTab('register')}
                className={`flex w-1/2 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 font-label text-xs transition-all sm:text-sm ${
                  tab === 'register'
                    ? 'bg-surface-container-lowest font-semibold text-primary shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                    : 'font-medium text-on-surface-variant hover:text-on-surface dark:text-slate-400'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">domain_add</span>
                Đăng ký tổ chức
              </button>
            </div>

            {/* Google SSO Button */}
            <div className="mt-6">
              <button
                type="button"
                onClick={() => handleDemoRole('OWNER')}
                className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-surface-container-low px-4 font-label text-sm font-medium text-on-surface transition-colors hover:bg-surface-container dark:bg-slate-800 dark:text-slate-100"
              >
                <svg aria-hidden="true" className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.34 24 12 24z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.99 0 12s.45 3.85 1.24 5.42l4.04-3.15z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    fill="#EA4335"
                  />
                </svg>
                Tiếp tục với Google Workspace
              </button>
            </div>

            <div className="relative my-6 flex items-center justify-center">
              <div className="h-px w-full bg-surface-container-high dark:bg-slate-800" />
              <span className="absolute bg-surface-container-lowest px-3 font-label text-xs font-medium uppercase tracking-wider text-on-surface-variant dark:bg-slate-900 dark:text-slate-400">
                hoặc sử dụng email
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'register' && (
                <div className="flex flex-col gap-1.5">
                  <label
                    className="flex items-center justify-between font-label text-xs font-semibold text-on-surface dark:text-slate-200"
                    htmlFor="org-name-input"
                  >
                    <span>Tên doanh nghiệp / Cửa hàng</span>
                    <span className="text-[11px] font-normal text-on-surface-variant">
                      Bắt buộc
                    </span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined pointer-events-none absolute left-3.5 text-[20px] text-on-surface-variant">
                      storefront
                    </span>
                    <input
                      id="org-name-input"
                      type="text"
                      required
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder="Ví dụ: The Coffee House - Chi nhánh Quận 1"
                      className="h-12 w-full rounded-xl border border-slate-200 bg-surface-container-lowest pl-11 pr-4 text-sm text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-2 focus:ring-primary-container dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  className="font-label text-xs font-semibold text-on-surface dark:text-slate-200"
                  htmlFor="email-input"
                >
                  Email làm việc
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined pointer-events-none absolute left-3.5 text-[20px] text-on-surface-variant">
                    mail
                  </span>
                  <input
                    id="email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@doanhnghiep.vn"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-surface-container-lowest pl-11 pr-4 text-sm text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-2 focus:ring-primary-container dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  className="font-label text-xs font-semibold text-on-surface dark:text-slate-200"
                  htmlFor="password-input"
                >
                  Mật khẩu
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined pointer-events-none absolute left-3.5 text-[20px] text-on-surface-variant">
                    lock
                  </span>
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-surface-container-lowest pl-11 pr-11 text-sm text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-2 focus:ring-primary-container dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    aria-label="Hiện hoặc ẩn mật khẩu"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 flex items-center justify-center p-1 text-on-surface-variant hover:text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                <span className="mt-0.5 flex items-center gap-1 font-label text-[11px] text-on-surface-variant dark:text-slate-400">
                  <span className="material-symbols-outlined text-[14px]">info</span>
                  Tối thiểu 8 ký tự bao gồm chữ và số
                </span>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary-container font-headline text-sm font-semibold text-on-primary shadow-lg shadow-primary-container/25 transition-all hover:bg-primary disabled:opacity-75"
                >
                  <span>
                    {isSubmitting
                      ? 'Đang đăng nhập...'
                      : tab === 'login'
                        ? 'Đăng nhập vào hệ thống'
                        : 'Tạo tài khoản tổ chức & Dùng thử ngay'}
                  </span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </form>

            {/* Quick Role Demo Access */}
            <div className="mt-5 rounded-xl bg-surface-container-low p-3 dark:bg-slate-800">
              <div className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                Vào nhanh giao diện xem thử theo vai trò
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoRole('OWNER')}
                  className="rounded-lg bg-surface-container-lowest py-2 text-xs font-semibold text-primary shadow-sm hover:bg-primary-fixed dark:bg-slate-900 dark:text-indigo-400"
                >
                  Chủ quán (Dashboard)
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoRole('STAFF')}
                  className="rounded-lg bg-surface-container-lowest py-2 text-xs font-semibold text-on-surface shadow-sm hover:bg-surface-container dark:bg-slate-900 dark:text-slate-200"
                >
                  Nhân viên (Staff Panel)
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 px-2 font-label text-xs text-on-surface-variant sm:flex-row dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-primary">
                verified_user
              </span>
              <span>Bảo mật danh tính &amp; chuẩn mã hoá 256-bit SSL</span>
            </div>
            <span>QR-Wait Auth</span>
          </div>
        </div>
      </main>

      <footer className="flex w-full flex-col items-center justify-between gap-4 px-6 py-5 font-label text-xs text-on-surface-variant sm:flex-row lg:px-12 dark:text-slate-400">
        <span>© 2026 QR-Wait Hệ thống xếp hàng thông minh.</span>
        <span>Hỗ trợ trực tuyến 24/7</span>
      </footer>
    </div>
  );
}
