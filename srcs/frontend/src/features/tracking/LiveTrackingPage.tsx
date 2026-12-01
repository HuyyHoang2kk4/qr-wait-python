import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { formatMmSs } from '@/lib/formatters';

type DemoTicketStatus = 'WAITING' | 'CALLED' | 'NO_SHOW' | 'CANCELLED';

interface LocationState {
  ticketNumber?: string;
  displayName?: string;
  partySize?: number;
}

/**
 * SCR-07a..d: Màn hình Khách hàng Theo dõi Lượt chờ (WAITING / CALLED / NO_SHOW / CANCELLED).
 * Bám sát SCR-07a, SCR-07b, SCR-07c, SCR-07d trong docs/Design/Stitch/.
 */
export default function LiveTrackingPage() {
  const { ticketId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const navState = (location.state as LocationState | null) || {};

  const ticketNumber = navState.ticketNumber || 'A-025';
  const displayName = navState.displayName || 'Anh Nam';
  const partySize = navState.partySize || 2;

  const [status, setStatus] = useState<DemoTicketStatus>('WAITING');
  const [acknowledged, setAcknowledged] = useState(false);
  const [noShowSeconds, setNoShowSeconds] = useState(14 * 60 + 59);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showNoShowAckModal, setShowNoShowAckModal] = useState(false);

  // Đếm ngược 15 phút khi ở trạng thái NO_SHOW
  useEffect(() => {
    if (status !== 'NO_SHOW') return;
    const timer = window.setInterval(() => {
      setNoShowSeconds((prev) => {
        if (prev <= 1) {
          setStatus('CANCELLED');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const progressPct = Math.max(0, (noShowSeconds / (15 * 60)) * 100);

  return (
    <div className="flex min-h-screen flex-col bg-surface font-body text-on-surface antialiased dark:bg-slate-950 dark:text-slate-100">
      {/* Thanh chuyển nhanh 4 trạng thái Demo (SCR-07a..d) */}
      <div className="sticky top-0 z-30 border-b border-outline-variant/40 bg-surface-container-lowest/90 px-3 py-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-md flex-wrap items-center justify-between gap-1.5">
          <Link to="/" className="text-xs font-semibold text-primary hover:underline">
            ← Trang chủ
          </Link>
          <div className="flex flex-wrap items-center gap-1">
            {(['WAITING', 'CALLED', 'NO_SHOW', 'CANCELLED'] as DemoTicketStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatus(st);
                  if (st === 'NO_SHOW') setNoShowSeconds(14 * 60 + 59);
                }}
                className={`rounded-md px-2 py-1 text-[10px] font-bold transition ${
                  status === st
                    ? 'bg-primary-container text-white'
                    : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="relative flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-md flex-col space-y-4 px-4 pb-8 pt-3">
          {/* Header */}
          <header className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-surface-container-low px-3 py-1.5 shadow-sm dark:bg-slate-900">
              <span
                className={`h-2 w-2 rounded-full ${
                  status === 'CANCELLED'
                    ? 'bg-error'
                    : status === 'NO_SHOW'
                      ? 'animate-ping bg-amber-500'
                      : 'animate-pulse bg-primary'
                }`}
              />
              <span className="text-xs font-semibold tracking-tight">
                QR-Wait Queue • Chi nhánh Quận 1
              </span>
            </div>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-outline">
              Hàng chờ bàn 1–4 người {ticketId ? `• ${ticketId}` : ''}
            </p>
          </header>

          {/* STATE 1: WAITING (SCR-07a) */}
          {status === 'WAITING' && (
            <>
              <section className="relative flex flex-col items-center overflow-hidden rounded-xl bg-surface-container-lowest p-5 text-center shadow-sm dark:border dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-1 dark:bg-slate-800">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
                  <span className="text-[11px] font-medium text-on-surface-variant dark:text-slate-300">
                    Trực tiếp • Cập nhật tự động
                  </span>
                </div>

                <span className="text-xs font-medium uppercase tracking-wider text-outline">
                  Số thứ tự của bạn
                </span>
                <h1 className="my-1 whitespace-nowrap font-headline text-6xl font-extrabold tracking-tight text-on-surface tabular-nums dark:text-white">
                  #{ticketNumber}
                </h1>

                <div className="mb-3 mt-1 flex items-center justify-center gap-1.5 text-sm font-medium text-on-surface-variant dark:text-slate-300">
                  <span className="material-symbols-outlined text-base text-primary">person</span>
                  <span>
                    Chào bạn,{' '}
                    <strong className="font-semibold text-on-surface dark:text-white">
                      {displayName}
                    </strong>
                  </span>
                  <span>•</span>
                  <span>Nhóm {partySize} người</span>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-fixed px-3 py-1.5 text-xs font-semibold text-on-tertiary-fixed">
                  <span className="material-symbols-outlined text-sm">hourglass_top</span>
                  <span>Đang chờ phục vụ</span>
                </div>
              </section>

              <section className="grid grid-cols-2 gap-3">
                <div className="flex flex-col items-center rounded-xl bg-surface-container-low p-4 text-center shadow-sm dark:bg-slate-900">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-surface-container text-primary dark:bg-slate-800">
                    <span className="material-symbols-outlined text-xl">groups</span>
                  </div>
                  <div className="font-headline text-2xl font-bold text-on-surface dark:text-white">
                    2 nhóm
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium leading-snug text-on-surface-variant dark:text-slate-400">
                    Đang chờ phía trước bạn
                  </p>
                </div>
                <div className="flex flex-col items-center rounded-xl bg-surface-container-low p-4 text-center shadow-sm dark:bg-slate-900">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-surface-container text-primary dark:bg-slate-800">
                    <span className="material-symbols-outlined text-xl">schedule</span>
                  </div>
                  <div className="font-headline text-2xl font-bold text-on-surface dark:text-white">
                    ~10 phút
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium leading-snug text-on-surface-variant dark:text-slate-400">
                    Thời gian chờ ước tính
                  </p>
                </div>
              </section>

              {/* 4-Step Stepper */}
              <section className="rounded-xl bg-surface-container-lowest p-4 shadow-sm dark:border dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                    Tiến trình lượt chờ
                  </span>
                  <span className="rounded-full bg-primary-fixed px-2 py-0.5 text-xs font-medium text-primary">
                    Bước 2 / 4
                  </span>
                </div>
                <div className="relative flex items-center justify-between px-2">
                  <div className="absolute left-6 right-6 top-4 h-0.5 bg-surface-container-highest dark:bg-slate-700" />
                  <div className="absolute left-6 top-4 h-0.5 w-1/3 bg-primary-container" />

                  <div className="z-10 flex w-16 flex-col items-center">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-on-primary shadow-sm">
                      <span className="material-symbols-outlined text-[18px]">check</span>
                    </div>
                    <span className="mt-1.5 text-center text-[11px] font-medium">Đã lấy số</span>
                  </div>
                  <div className="z-10 flex w-16 flex-col items-center">
                    <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-lowest shadow-sm">
                      <span className="absolute inset-0 animate-ping rounded-full bg-primary-container opacity-20" />
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-container font-headline text-xs font-bold text-on-primary">
                        2
                      </span>
                    </div>
                    <span className="mt-1.5 text-center text-[11px] font-bold text-primary">
                      Đang chờ
                    </span>
                  </div>
                  <div className="z-10 flex w-16 flex-col items-center">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-highest font-headline text-xs font-semibold text-outline dark:bg-slate-800">
                      3
                    </div>
                    <span className="mt-1.5 text-center text-[11px] font-medium text-outline">
                      Tới lượt
                    </span>
                  </div>
                  <div className="z-10 flex w-16 flex-col items-center">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-highest font-headline text-xs font-semibold text-outline dark:bg-slate-800">
                      4
                    </div>
                    <span className="mt-1.5 text-center text-[11px] font-medium text-outline">
                      Phục vụ
                    </span>
                  </div>
                </div>
              </section>

              <div className="flex items-start gap-2.5 rounded-xl bg-surface-container-low p-3.5 shadow-sm dark:bg-slate-900">
                <span className="material-symbols-outlined mt-0.5 shrink-0 text-lg text-primary">
                  info
                </span>
                <p className="text-xs leading-relaxed text-on-surface-variant dark:text-slate-300">
                  Vui lòng chú ý thông báo trên màn hình hoặc khi nhân viên gọi số của bạn. Bạn
                  không cần tải ứng dụng, trang web sẽ tự động cập nhật.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCancelModal(true)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-surface-container px-4 py-3 text-xs font-medium text-error transition active:scale-95 dark:bg-slate-900"
              >
                <span className="material-symbols-outlined text-base">cancel</span>
                <span>Hủy lượt chờ này</span>
              </button>
            </>
          )}

          {/* STATE 2: CALLED (SCR-07b) */}
          {status === 'CALLED' && (
            <section className="relative flex flex-col items-center gap-5 overflow-hidden rounded-xl bg-gradient-to-br from-[#10B981] to-[#059669] px-5 py-7 text-center text-on-primary shadow-xl">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-white/10" />

              <div className="relative flex items-center justify-center">
                <div className="absolute h-20 w-20 animate-ping rounded-full bg-white/20" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/25 shadow-md backdrop-blur-sm">
                  <span className="material-symbols-outlined animate-bounce text-4xl text-white">
                    notifications_active
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-3xl font-black tracking-tight text-white drop-shadow-sm">
                  TỚI LƯỢT BẠN!
                </h1>
                <p className="text-sm font-medium text-white/90">Đã đến lượt phục vụ của bạn</p>
              </div>

              <div className="flex w-full flex-col items-center gap-2 rounded-xl bg-white/15 px-4 py-5 shadow-inner backdrop-blur-sm">
                <span className="text-xs font-semibold uppercase tracking-widest text-white/85">
                  Số vé của bạn
                </span>
                <div className="whitespace-nowrap font-headline text-6xl font-black leading-none tracking-tight text-white tabular-nums">
                  #{ticketNumber}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-bold text-[#059669] shadow-sm">
                  <span className="material-symbols-outlined text-base">storefront</span>
                  <span>VUI LÒNG ĐẾN QUẦY 01</span>
                </div>
              </div>

              <div className="mt-1 flex w-full flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => setAcknowledged(true)}
                  className={`flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-headline text-lg font-extrabold tracking-wide shadow-lg transition-all active:scale-[0.98] ${
                    acknowledged ? 'bg-[#064E3B] text-white' : 'bg-white text-[#059669]'
                  }`}
                >
                  <span className="material-symbols-outlined text-2xl">
                    {acknowledged ? 'check_circle' : 'directions_walk'}
                  </span>
                  <span>{acknowledged ? 'ĐÃ XÁC NHẬN ĐANG ĐẾN' : 'TÔI ĐANG ĐẾN'}</span>
                </button>
                <p className="max-w-[290px] text-xs leading-relaxed text-white/90">
                  {acknowledged
                    ? 'Nhân viên tại Quầy 01 đã nhận được thông báo. Hẹn gặp bạn ngay!'
                    : 'Đã thông báo tới nhân viên khi bạn bấm nút. Vui lòng xuất trình màn hình này tại quầy.'}
                </p>
              </div>
            </section>
          )}

          {/* STATE 3: NO_SHOW (SCR-07c) */}
          {status === 'NO_SHOW' && (
            <>
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 p-5 text-white shadow-xl shadow-amber-900/20">
                <div className="relative z-10 flex flex-col items-center space-y-3 text-center">
                  <div className="relative flex items-center justify-center">
                    <div className="absolute h-14 w-14 animate-ping rounded-full bg-white/20 opacity-75" />
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white/25 shadow-inner backdrop-blur-md">
                      <span className="material-symbols-outlined text-3xl text-white">
                        hourglass_bottom
                      </span>
                    </div>
                  </div>

                  <div>
                    <h1 className="font-headline text-xl font-extrabold uppercase tracking-tight text-white">
                      Bạn đang bị đánh dấu vắng mặt
                    </h1>
                    <p className="mt-0.5 text-xs font-medium text-amber-100">
                      Đã quá lượt gọi nhưng nhân viên chưa thấy bạn tại quầy
                    </p>
                  </div>

                  <div className="flex w-full flex-col items-center rounded-2xl bg-white/15 px-4 py-3 shadow-sm backdrop-blur-md">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-amber-200">
                      Số vé của bạn
                    </span>
                    <div className="my-1 whitespace-nowrap font-headline text-4xl font-black tracking-tight text-white tabular-nums sm:text-5xl">
                      #{ticketNumber}
                    </div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-50">
                      <span className="material-symbols-outlined text-sm">person</span>
                      <span>
                        {displayName} • Nhóm {partySize} người
                      </span>
                    </div>
                  </div>

                  <div className="flex w-full flex-col items-center space-y-2 rounded-2xl bg-white/95 p-4 text-on-surface shadow-md">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-700">
                      <span className="material-symbols-outlined text-base">timer</span>
                      <span>Thời gian ân hạn còn lại</span>
                    </div>
                    <div className="py-1 font-headline text-5xl font-black leading-none tracking-tight text-amber-600 tabular-nums">
                      {formatMmSs(noShowSeconds)}
                    </div>
                    <div className="w-full space-y-1">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-1000"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-medium text-outline">
                        <span>00:00 (Hủy vé)</span>
                        <span>15:00 (Tối đa)</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowNoShowAckModal(true)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-4 font-headline text-sm font-black uppercase tracking-wide text-amber-700 shadow-lg hover:bg-amber-50"
                  >
                    <span className="material-symbols-outlined animate-bounce text-xl text-amber-600">
                      location_on
                    </span>
                    <span>Tôi đã có mặt tại Quầy 01</span>
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-surface-container-low p-4 shadow-sm dark:bg-slate-900">
                <div className="mt-0.5 rounded-xl bg-amber-100 p-2 text-amber-800">
                  <span className="material-symbols-outlined text-xl">priority_high</span>
                </div>
                <div className="flex-1 space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                    Quy định giữ chỗ khẩn cấp
                  </div>
                  <p className="text-xs leading-relaxed text-on-surface-variant dark:text-slate-300">
                    Vui lòng quay lại <strong>Quầy 01</strong> và xuất trình màn hình này trong vòng{' '}
                    <strong className="text-amber-700 dark:text-amber-400">15 phút</strong> để được
                    nhân viên phục hồi lượt. Quá 15 phút vé sẽ tự động hủy vĩnh viễn.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* STATE 4: CANCELLED (SCR-07d) */}
          {status === 'CANCELLED' && (
            <>
              <div className="relative space-y-4 overflow-hidden rounded-3xl bg-surface-container-low p-6 text-center shadow-sm dark:bg-slate-900">
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-error-container">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-container-lowest/90 shadow-inner">
                    <span className="material-symbols-outlined text-3xl font-bold text-error">
                      close
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <h1 className="font-headline text-xl font-black uppercase tracking-tight text-on-surface sm:text-2xl dark:text-white">
                    LƯỢT VÉ ĐÃ BỊ HỦY
                  </h1>
                  <p className="px-2 text-xs leading-relaxed text-on-surface-variant sm:text-sm dark:text-slate-300">
                    Vé <span className="font-semibold text-error">#{ticketNumber}</span> đã bị hủy
                    và không còn hiệu lực trong hàng chờ.
                  </p>
                </div>
              </div>

              <div className="space-y-3.5 rounded-2xl bg-surface-container-lowest p-5 shadow-sm dark:border dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-outline">
                    SỐ VÉ ĐÃ HỦY
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-error-container/50 px-2 py-0.5 text-[11px] font-semibold text-error">
                    Hết hiệu lực
                  </span>
                </div>
                <div className="flex items-baseline justify-between py-1">
                  <span className="whitespace-nowrap font-display text-4xl font-black tracking-tight text-outline line-through decoration-error/60 decoration-2 tabular-nums">
                    #{ticketNumber}
                  </span>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-on-surface dark:text-white">
                      {displayName}
                    </div>
                    <div className="text-xs text-on-surface-variant dark:text-slate-400">
                      Nhóm {partySize} người
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/c/demo-qr')}
                className="flex h-14 min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-primary-container text-sm font-bold tracking-wide text-on-primary shadow-md transition-transform active:scale-[0.99]"
              >
                <span className="material-symbols-outlined text-xl">qr_code_scanner</span>
                <span>QUÉT MÃ LẤY SỐ MỚI</span>
              </button>
            </>
          )}

          <div className="flex items-center justify-center gap-1.5 pt-2 text-[11px] text-outline">
            <span className="material-symbols-outlined text-[13px]">verified_user</span>
            <span>Hệ thống xếp hàng tự động QR-Wait</span>
          </div>
        </div>
      </main>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
          <div className="flex w-full max-w-xs flex-col items-center rounded-xl bg-surface-container-lowest p-5 text-center shadow-lg dark:bg-slate-900">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-error-container text-error">
              <span className="material-symbols-outlined text-2xl">warning</span>
            </div>
            <h2 className="mb-1 font-headline text-base font-bold">Xác nhận hủy vé?</h2>
            <p className="mb-4 text-xs text-on-surface-variant dark:text-slate-300">
              Bạn sẽ mất số thứ tự <strong>#{ticketNumber}</strong> và cần lấy lại vé mới nếu muốn
              xếp hàng lại.
            </p>
            <div className="grid w-full grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="rounded-lg bg-surface-container px-3 py-2.5 text-xs font-semibold dark:bg-slate-800"
              >
                Giữ vé lại
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCancelModal(false);
                  setStatus('CANCELLED');
                }}
                className="rounded-lg bg-error px-3 py-2.5 text-xs font-semibold text-on-error"
              >
                Đồng ý hủy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* No-Show ACK Modal */}
      {showNoShowAckModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm space-y-4 rounded-3xl bg-surface-container-lowest p-5 text-center shadow-2xl dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <span className="material-symbols-outlined text-2xl font-bold">check_circle</span>
            </div>
            <div>
              <h3 className="font-headline text-lg font-bold">Đã gửi tín hiệu tới Quầy 01!</h3>
              <p className="mt-1 text-xs text-on-surface-variant dark:text-slate-300">
                Nhân viên đang chuẩn bị phục hồi số{' '}
                <strong className="font-bold text-primary">#{ticketNumber}</strong>. Vui lòng đứng
                tại Quầy 01.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNoShowAckModal(false)}
              className="w-full rounded-xl bg-primary py-3 text-xs font-bold uppercase tracking-wider text-on-primary shadow-md"
            >
              Đã hiểu &amp; Đang chờ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
