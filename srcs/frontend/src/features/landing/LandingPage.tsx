import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/AuthContext';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

function formatTicket(num: number): string {
  return `#A-${String(num).padStart(3, '0')}`;
}

/**
 * SCR-01: Landing Page (Bám sát docs/Design/Stitch/SCR-01_Landing_Page.html)
 * Tích hợp Widget Demo tương tác trực tiếp + đường dẫn xem nhanh các màn hình.
 */
export default function LandingPage() {
  const { loginDemo } = useAuth();
  const navigate = useNavigate();

  const [currentNum, setCurrentNum] = useState(25);
  const [queueCount, setQueueCount] = useState(4);
  const [customerName, setCustomerName] = useState('Minh Anh');
  const [nameInput, setNameInput] = useState('');
  const [customerBadge, setCustomerBadge] = useState('ĐANG CHỜ');
  const [customerStatusText, setCustomerStatusText] = useState(
    'Vui lòng chờ, còn 0 người phía trước'
  );
  const [staffState, setStaffState] = useState<'CALLED' | 'SERVING' | 'COMPLETED'>('SERVING');
  const [toastMsg, setToastMsg] = useState(
    'Nhấn "Gọi tiếp theo", "Gọi lại" hoặc "Hoàn tất" để xem đồng bộ tức thì.'
  );

  const currentTicketStr = formatTicket(currentNum);

  const handleDemoCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    const val = nameInput.trim();
    if (!val) {
      setToastMsg('Vui lòng nhập tên khách hàng để lấy số mới.');
      return;
    }
    const nextNum = currentNum + 1;
    const nextQueueCount = queueCount + 1;
    setCurrentNum(nextNum);
    setQueueCount(nextQueueCount);
    setCustomerName(val);
    setCustomerBadge('ĐANG CHỜ');
    setCustomerStatusText(`Xin chào ${val}, có ${nextQueueCount} người đang chờ.`);
    setNameInput('');
    setToastMsg(`Khách hàng ${val} vừa lấy số ${formatTicket(nextNum)} thành công.`);
  };

  const handleCallNext = () => {
    const nextNum = currentNum + 1;
    setCurrentNum(nextNum);
    setQueueCount((prev) => Math.max(0, prev - 1));
    setStaffState('SERVING');
    setCustomerBadge('ĐANG GỌI');
    setCustomerStatusText('Mời bạn đến Quầy 02!');
    setToastMsg(`Đã gọi số tiếp theo: ${formatTicket(nextNum)} (Chuông Ding Dong đã phát).`);
  };

  const handleRecall = () => {
    setCustomerBadge('GỌI LẠI');
    setToastMsg(`Đã phát lại thông báo mời số ${currentTicketStr} trên màn hình TV.`);
  };

  const handleComplete = () => {
    setStaffState('COMPLETED');
    setCustomerBadge('HOÀN TẤT');
    setCustomerStatusText('Cảm ơn bạn đã sử dụng dịch vụ!');
    setToastMsg(`Đã hoàn tất phục vụ lượt vé ${currentTicketStr}.`);
  };

  const handleQuickEnter = (role: 'OWNER' | 'STAFF', path: string) => {
    loginDemo(role);
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-surface font-body text-on-surface dark:bg-slate-950 dark:text-slate-100">
      {/* Header */}
      <header className="fixed top-0 z-50 w-full bg-surface/80 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl dark:border-b dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 lg:px-12">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-container">
              <span className="material-symbols-outlined text-[20px] text-on-primary">
                qr_code_2
              </span>
            </div>
            <span className="font-headline text-xl font-bold tracking-tight text-on-surface dark:text-white">
              QR Wait
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden items-center rounded-lg bg-surface-container p-1 text-xs font-medium sm:flex dark:bg-slate-800">
              <span className="cursor-pointer rounded-md bg-surface-container-lowest px-2.5 py-1 text-on-surface shadow-sm dark:bg-slate-700 dark:text-white">
                VI
              </span>
              <span className="cursor-pointer rounded-md px-2.5 py-1 text-on-surface-variant hover:text-on-surface dark:text-slate-400">
                EN
              </span>
            </div>
            <ThemeToggle />
            <nav className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-primary-container px-4 py-2.5 text-sm font-semibold text-on-primary shadow-[0_2px_10px_rgba(79,70,229,0.25)] transition-colors hover:bg-primary"
              >
                Bắt đầu miễn phí
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="w-full pt-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-16 lg:py-24">
          <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-fixed/40 blur-3xl dark:bg-indigo-950/40" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-secondary-fixed/30 blur-3xl dark:bg-indigo-950/20" />

          <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="flex flex-col items-start lg:col-span-6">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary-fixed px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-on-primary-fixed">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-primary-container" />
                  <span>Xếp hàng thông minh 4.0</span>
                </div>
                <h1 className="mb-6 font-headline text-4xl font-extrabold leading-[1.12] tracking-tight text-on-surface sm:text-5xl lg:text-[52px] dark:text-white">
                  Hệ thống Xếp hàng Ảo qua Mã QR – Không cần máy in phiếu, không cần cài app
                </h1>
                <p className="mb-8 max-w-xl text-base leading-relaxed text-on-surface-variant sm:text-lg dark:text-slate-300">
                  Giải pháp xếp hàng thông minh qua trình duyệt web, tuyệt đối không lưu số điện
                  thoại để bảo vệ quyền riêng tư của khách hàng.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href="#live-demo"
                    className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-primary-container px-7 py-4 text-base font-semibold text-on-primary shadow-[0_8px_24px_rgba(79,70,229,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary"
                  >
                    <span>Dùng thử ngay</span>
                    <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                  </a>
                  <div className="flex items-center gap-3 rounded-xl bg-surface-container-low px-4 py-3 text-sm font-medium text-on-surface-variant dark:bg-slate-900 dark:text-slate-300">
                    <span className="material-symbols-outlined text-[20px] text-primary">
                      verified_user
                    </span>
                    <span>100% Bảo mật danh tính</span>
                  </div>
                </div>

                {/* Quick Screen Switcher Bar for Preview */}
                <div className="mt-7 flex flex-wrap items-center gap-2 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <span className="px-2 text-xs font-bold uppercase tracking-wider text-primary dark:text-indigo-400">
                    Xem nhanh UI:
                  </span>
                  <button
                    onClick={() => handleQuickEnter('OWNER', '/dashboard')}
                    type="button"
                    className="rounded-lg bg-primary-fixed px-3 py-1.5 text-xs font-semibold text-on-primary-fixed hover:bg-primary-fixed-dim"
                  >
                    Quản trị (Dashboard)
                  </button>
                  <button
                    onClick={() => handleQuickEnter('STAFF', '/staff/panel')}
                    type="button"
                    className="rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high dark:bg-slate-800 dark:text-slate-200"
                  >
                    Nhân viên gọi số
                  </button>
                  <Link
                    to="/c/demo-qr"
                    className="rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high dark:bg-slate-800 dark:text-slate-200"
                  >
                    Khách lấy số
                  </Link>
                  <Link
                    to="/ticket/demo-a025"
                    className="rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high dark:bg-slate-800 dark:text-slate-200"
                  >
                    Live Tracking
                  </Link>
                  <Link
                    to="/display/demo-tv"
                    className="rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high dark:bg-slate-800 dark:text-slate-200"
                  >
                    TV Sảnh chờ
                  </Link>
                </div>

                <div className="mt-8 flex items-center gap-8 pt-6 text-sm text-on-surface-variant dark:text-slate-400">
                  <div>
                    <div className="font-headline text-2xl font-bold text-on-surface dark:text-white">
                      &lt; 3 giây
                    </div>
                    <div>Quét mã &amp; lấy số</div>
                  </div>
                  <div className="h-8 w-px bg-outline-variant/40" />
                  <div>
                    <div className="font-headline text-2xl font-bold text-on-surface dark:text-white">
                      0đ
                    </div>
                    <div>Chi phí giấy in nhiệt</div>
                  </div>
                  <div className="h-8 w-px bg-outline-variant/40" />
                  <div>
                    <div className="font-headline text-2xl font-bold text-on-surface dark:text-white">
                      Web PWA
                    </div>
                    <div>Chạy mọi thiết bị</div>
                  </div>
                </div>
              </div>

              {/* Hero TV + Mobile Mockup */}
              <div className="relative flex items-center justify-center lg:col-span-6 lg:justify-end">
                <div className="relative w-full max-w-[580px] pb-10 pt-6">
                  <div className="relative w-full overflow-hidden rounded-2xl bg-inverse-surface p-6 text-inverse-on-surface shadow-2xl sm:p-8">
                    <div className="mb-6 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-tertiary-fixed-dim" />
                        <span className="text-xs font-semibold uppercase tracking-widest text-inverse-on-surface/70">
                          Màn hình TV Sảnh • Quầy 02
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest/10 px-3 py-1 text-xs font-medium text-tertiary-fixed-dim">
                        <span className="material-symbols-outlined text-[16px]">
                          notifications_active
                        </span>
                        <span>Ding Dong</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-12 items-center gap-4">
                      <div className="col-span-7">
                        <div className="mb-1 text-xs uppercase tracking-wider text-inverse-on-surface/60">
                          Đang mời số
                        </div>
                        <div className="whitespace-nowrap font-headline text-5xl font-extrabold tracking-tight text-tertiary-fixed-dim tabular-nums sm:text-6xl">
                          #A-025
                        </div>
                        <div className="mt-3 flex items-center gap-2 text-sm text-inverse-on-surface/80">
                          <span className="material-symbols-outlined text-[18px] text-tertiary-fixed-dim">
                            person
                          </span>
                          <span>Khách hàng: Minh Anh</span>
                        </div>
                      </div>
                      <div className="col-span-5 flex flex-col gap-2 rounded-xl bg-surface-container-lowest/5 p-3.5">
                        <div className="mb-1 text-[11px] uppercase tracking-wider text-inverse-on-surface/50">
                          Sắp tới
                        </div>
                        {[
                          { num: '#A-026', wait: 'Chờ 2p' },
                          { num: '#A-027', wait: 'Chờ 5p' },
                          { num: '#A-028', wait: 'Chờ 8p' },
                        ].map((row) => (
                          <div
                            key={row.num}
                            className="flex items-center justify-between font-headline text-sm font-bold"
                          >
                            <span className="whitespace-nowrap tabular-nums">{row.num}</span>
                            <span className="text-xs font-normal text-inverse-on-surface/60">
                              {row.wait}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="relative z-20 -mt-12 ml-4 w-[240px] rounded-[24px] bg-surface-container-lowest p-4 shadow-[0_24px_48px_rgba(27,27,36,0.18)] sm:-mt-16 sm:-ml-6 sm:w-[260px] dark:border dark:border-slate-700 dark:bg-slate-900">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-on-surface-variant dark:text-slate-400">
                        QR Wait • Vé của bạn
                      </span>
                      <span className="rounded-full bg-primary-fixed px-2 py-0.5 text-[10px] font-bold text-on-primary-fixed">
                        ĐANG GỌI
                      </span>
                    </div>
                    <div className="mb-3 rounded-xl bg-surface-container-low p-4 text-center dark:bg-slate-800">
                      <div className="mb-1 text-xs text-on-surface-variant dark:text-slate-400">
                        Số thứ tự
                      </div>
                      <div className="whitespace-nowrap font-headline text-4xl font-extrabold tracking-tight text-primary tabular-nums dark:text-indigo-400">
                        #A-025
                      </div>
                      <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-on-surface dark:text-slate-200">
                        <span className="material-symbols-outlined text-[15px] text-primary">
                          storefront
                        </span>
                        <span>Quầy giao dịch 02</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between px-1 text-[11px] text-on-surface-variant dark:text-slate-400">
                      <span>Tên: Minh Anh</span>
                      <span className="font-semibold text-primary dark:text-indigo-400">
                        Tới lượt!
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Interactive Demo Section */}
        <section
          className="bg-surface-container-low py-20 lg:py-28 dark:bg-slate-900/60"
          id="live-demo"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <span className="mb-3 inline-block text-xs font-bold uppercase tracking-widest text-primary dark:text-indigo-400">
                Tương tác thời gian thực
              </span>
              <h2 className="mb-4 font-headline text-3xl font-extrabold tracking-tight text-on-surface sm:text-4xl dark:text-white">
                Trải nghiệm tương tác trực tiếp
              </h2>
              <p className="text-base text-on-surface-variant dark:text-slate-300">
                Thử thao tác lấy số trên điện thoại khách hàng và điều phối gọi số trên bảng điều
                khiển nhân viên ngay bên dưới.
              </p>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2 lg:gap-12">
              {/* Customer Demo Card */}
              <div className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-md sm:p-8 dark:border dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-fixed text-on-primary-fixed">
                        <span className="material-symbols-outlined text-[20px]">smartphone</span>
                      </div>
                      <div>
                        <h3 className="font-headline text-base font-bold text-on-surface dark:text-white">
                          Màn hình Khách hàng
                        </h3>
                        <p className="text-xs text-on-surface-variant dark:text-slate-400">
                          Quét QR &amp; nhận vé trên trình duyệt
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface-variant dark:bg-slate-800 dark:text-slate-300">
                      Mobile PWA
                    </span>
                  </div>

                  <div className="mx-auto max-w-[340px] rounded-[28px] bg-surface-container p-4 shadow-inner dark:bg-slate-800">
                    <div className="rounded-[20px] bg-surface-container-lowest p-5 shadow-sm dark:bg-slate-900">
                      <div className="mb-4 flex items-center justify-between">
                        <span className="font-headline text-sm font-bold text-on-surface dark:text-white">
                          The Coffee House
                        </span>
                        <span className="rounded-full bg-primary-fixed px-2.5 py-1 text-[11px] font-bold text-on-primary-fixed">
                          {customerBadge}
                        </span>
                      </div>
                      <div className="mb-5 rounded-xl bg-surface-container-low p-5 text-center dark:bg-slate-800">
                        <div className="mb-1 text-xs text-on-surface-variant dark:text-slate-400">
                          Vé hiện tại của bạn
                        </div>
                        <div className="whitespace-nowrap font-headline text-5xl font-extrabold tracking-tight text-primary tabular-nums dark:text-indigo-400">
                          {currentTicketStr}
                        </div>
                        <div className="mt-2 text-xs font-medium text-on-surface-variant dark:text-slate-300">
                          {customerStatusText}
                        </div>
                      </div>
                      <form onSubmit={handleDemoCheckin} className="flex flex-col gap-3">
                        <label
                          className="text-xs font-semibold text-on-surface dark:text-slate-200"
                          htmlFor="demo-name-input"
                        >
                          Lấy số mới nhanh (Chỉ cần nhập Tên)
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="demo-name-input"
                            type="text"
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            placeholder="Nhập tên của bạn..."
                            className="min-w-0 flex-1 rounded-xl bg-surface-container px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none dark:bg-slate-800 dark:text-white"
                          />
                          <button
                            type="submit"
                            className="min-h-[44px] shrink-0 rounded-xl bg-primary-container px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary"
                          >
                            Lấy số
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-on-surface-variant dark:text-slate-400">
                  <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
                  <span>Không yêu cầu Số điện thoại, Email hay CCCD</span>
                </div>
              </div>

              {/* Staff Demo Card */}
              <div className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-md sm:p-8 dark:border dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-container">
                        <span className="material-symbols-outlined text-[20px]">support_agent</span>
                      </div>
                      <div>
                        <h3 className="font-headline text-base font-bold text-on-surface dark:text-white">
                          Staff Panel (Nhân viên)
                        </h3>
                        <p className="text-xs text-on-surface-variant dark:text-slate-400">
                          Điều phối hàng đợi với 1 chạm
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface-variant dark:bg-slate-800 dark:text-slate-300">
                      Quầy 02
                    </span>
                  </div>

                  <div className="mb-6 rounded-2xl bg-surface-container-low p-6 dark:bg-slate-800">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                        Đang phục vụ
                      </span>
                      <span className="rounded-full bg-primary-container px-2.5 py-0.5 text-[11px] font-bold text-on-primary">
                        {staffState}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="whitespace-nowrap font-headline text-5xl font-extrabold tracking-tight text-on-surface tabular-nums dark:text-white">
                        {currentTicketStr}
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-on-surface dark:text-white">
                          Khách: {customerName}
                        </div>
                        <div className="text-xs text-on-surface-variant dark:text-slate-400">
                          Hàng đợi: {queueCount} người
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <button
                      onClick={handleCallNext}
                      type="button"
                      className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-primary-container px-4 py-3.5 text-sm font-semibold text-on-primary shadow-sm transition-all hover:bg-primary"
                    >
                      <span className="material-symbols-outlined text-[20px]">skip_next</span>
                      <span>Gọi tiếp theo</span>
                    </button>
                    <button
                      onClick={handleRecall}
                      type="button"
                      className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-surface-container px-4 py-3.5 text-sm font-semibold text-on-surface transition-all hover:bg-surface-container-high dark:bg-slate-800 dark:text-slate-200"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        notifications_active
                      </span>
                      <span>Gọi lại</span>
                    </button>
                    <button
                      onClick={handleComplete}
                      type="button"
                      className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-secondary-fixed px-4 py-3.5 text-sm font-semibold text-on-secondary-fixed transition-all hover:bg-secondary-container"
                    >
                      <span className="material-symbols-outlined text-[20px]">check_circle</span>
                      <span>Hoàn tất</span>
                    </button>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-2 rounded-xl bg-surface-container px-4 py-3 text-xs font-medium text-on-surface-variant dark:bg-slate-800 dark:text-slate-300">
                  <span className="material-symbols-outlined text-[18px] text-primary">info</span>
                  <span>{toastMsg}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Cards Section */}
        <section className="py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="mb-3 inline-block text-xs font-bold uppercase tracking-widest text-primary dark:text-indigo-400">
                  Tính năng vượt trội
                </span>
                <h2 className="font-headline text-3xl font-extrabold tracking-tight text-on-surface sm:text-4xl dark:text-white">
                  Tối ưu vận hành cho mọi điểm giao dịch
                </h2>
              </div>
              <p className="max-w-md text-sm text-on-surface-variant sm:text-base dark:text-slate-300">
                Thiết kế tối giản, tập trung vào tốc độ xử lý và sự riêng tư tuyệt đối cho khách
                hàng.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: 'my_location',
                  title: 'Chống gian lận GPS',
                  desc: 'Xác thực vị trí thực tế tại cửa hàng, ngăn chặn lấy số ảo từ xa.',
                  num: '01 / Bảo mật vị trí',
                  badgeCls: 'bg-primary-fixed text-on-primary-fixed',
                },
                {
                  icon: 'qr_code_scanner',
                  title: 'QR Cố định & Đổi theo Ca',
                  desc: 'QR cố định in sẵn tại bàn, hỗ trợ đổi mã QR mới theo ca hoặc bấm nút ngay lập tức.',
                  num: '02 / Chống chụp ảnh',
                  badgeCls: 'bg-secondary-fixed text-on-secondary-fixed',
                },
                {
                  icon: 'tv',
                  title: 'TV Display Ding Dong & TTS',
                  desc: 'Hiển thị màn hình sảnh kèm chuông báo và giọng đọc tiếng Việt theo hàng đợi âm thanh.',
                  num: '03 / Màn hình sảnh',
                  badgeCls: 'bg-tertiary-fixed text-on-tertiary-fixed',
                },
                {
                  icon: 'touch_app',
                  title: 'Thao tác 1 chạm',
                  desc: 'Giao diện nhân viên tối giản, đồng hồ 2 phút trực quan không khóa thao tác.',
                  num: '04 / Tối ưu tốc độ',
                  badgeCls: 'bg-primary-fixed text-on-primary-fixed',
                },
                {
                  icon: 'all_inclusive',
                  title: 'Không giới hạn lượt vé',
                  desc: 'Phục vụ hàng nghìn lượt khách mỗi ngày mượt mà, ổn định.',
                  num: '05 / Hiệu năng cao',
                  badgeCls: 'bg-secondary-fixed text-on-secondary-fixed',
                },
                {
                  icon: 'analytics',
                  title: 'Báo cáo & Xuất CSV',
                  desc: 'Thống kê thời gian chờ trung bình, lưu lượng khách và xuất dữ liệu chuẩn UTF-8.',
                  num: '06 / Dữ liệu trực quan',
                  badgeCls: 'bg-tertiary-fixed text-on-tertiary-fixed',
                },
              ].map((card) => (
                <div
                  key={card.num}
                  className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-7 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl dark:border dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div
                      className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${card.badgeCls}`}
                    >
                      <span className="material-symbols-outlined text-[24px]">{card.icon}</span>
                    </div>
                    <h3 className="mb-2.5 font-headline text-xl font-bold text-on-surface dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-on-surface-variant dark:text-slate-400">
                      {card.desc}
                    </p>
                  </div>
                  <div className="mt-6 text-xs font-semibold text-primary dark:text-indigo-400">
                    {card.num}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full bg-surface-container-low py-10 dark:border-t dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm text-on-surface-variant sm:flex-row lg:px-12 dark:text-slate-400">
          <span>© 2026 QR-Wait — Hệ thống Xếp hàng Ảo Thông minh</span>
          <div className="flex items-center gap-6">
            <Link to="/c/demo-qr" className="hover:text-on-surface dark:hover:text-white">
              Thử Check-in QR
            </Link>
            <Link to="/display/demo-tv" className="hover:text-on-surface dark:hover:text-white">
              Màn hình TV
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
