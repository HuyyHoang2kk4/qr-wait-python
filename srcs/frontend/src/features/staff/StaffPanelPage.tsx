import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { formatMmSs } from '@/lib/formatters';
import { useCallTimer } from './useCallTimer';

interface StaffTicket {
  id: string;
  ticketNumber: string;
  displayName: string;
  partySize: number;
  notes?: string;
  isWalkin: boolean;
  waitMinutes: number;
  status: 'CALLED' | 'SERVING' | 'WAITING' | 'NO_SHOW';
  isAcknowledged?: boolean;
  recallCount: number;
  calledAtIso: string | null;
  noShowRemainingSec?: number;
}

const INITIAL_ACTIVE: StaffTicket = {
  id: 't-25',
  ticketNumber: 'A-025',
  displayName: 'Nguyễn Văn A',
  partySize: 4,
  notes: 'Có ghế trẻ em',
  isWalkin: false,
  waitMinutes: 14,
  status: 'CALLED',
  isAcknowledged: true,
  recallCount: 1,
  calledAtIso: new Date(Date.now() - 18 * 1000).toISOString(),
};

const INITIAL_WAITING: StaffTicket[] = [
  {
    id: 't-26',
    ticketNumber: 'A-026',
    displayName: 'Trần B',
    partySize: 2,
    isWalkin: false,
    waitMinutes: 11,
    status: 'WAITING',
    recallCount: 0,
    calledAtIso: null,
  },
  {
    id: 't-27',
    ticketNumber: 'A-027',
    displayName: 'Lê Văn C',
    partySize: 4,
    isWalkin: true,
    waitMinutes: 9,
    status: 'WAITING',
    recallCount: 0,
    calledAtIso: null,
  },
  {
    id: 't-28',
    ticketNumber: 'A-028',
    displayName: 'Hoàng D',
    partySize: 3,
    notes: 'Bàn cạnh cửa sổ',
    isWalkin: false,
    waitMinutes: 7,
    status: 'WAITING',
    recallCount: 0,
    calledAtIso: null,
  },
  {
    id: 't-29',
    ticketNumber: 'A-029',
    displayName: 'Phạm E',
    partySize: 1,
    isWalkin: true,
    waitMinutes: 4,
    status: 'WAITING',
    recallCount: 0,
    calledAtIso: null,
  },
];

const INITIAL_NOSHOW: StaffTicket[] = [
  {
    id: 't-23',
    ticketNumber: 'A-023',
    displayName: 'Chị Mai',
    partySize: 2,
    isWalkin: false,
    waitMinutes: 20,
    status: 'NO_SHOW',
    recallCount: 3,
    calledAtIso: null,
    noShowRemainingSec: 8 * 60 + 45,
  },
  {
    id: 't-24',
    ticketNumber: 'A-024',
    displayName: 'Anh Tuấn',
    partySize: 3,
    isWalkin: false,
    waitMinutes: 25,
    status: 'NO_SHOW',
    recallCount: 2,
    calledAtIso: null,
    noShowRemainingSec: 3 * 60 + 12,
  },
];

/**
 * SCR-05: Bảng Gọi số 1 chạm cho Nhân viên (Bám sát SCR-05_Staff_Calling_Panel.html).
 * Tuân thủ BRL-011: đồng hồ 2 phút là chỉ báo trực quan, KHÔNG BAO GIỜ khóa thao tác Vắng mặt / Gọi tiếp theo.
 */
export default function StaffPanelPage() {
  const [counterName, setCounterName] = useState('Quầy 01 • Bàn chính');
  const [currentTicket, setCurrentTicket] = useState<StaffTicket | null>(INITIAL_ACTIVE);
  const [waitingList, setWaitingList] = useState<StaffTicket[]>(INITIAL_WAITING);
  const [noShowList, setNoShowList] = useState<StaffTicket[]>(INITIAL_NOSHOW);
  const [activeTab, setActiveTab] = useState<'waiting' | 'noshow'>('waiting');
  const [recallCooldown, setRecallCooldown] = useState(0);
  const [nextWalkinSeq, setNextWalkinSeq] = useState(30);
  const [walkinOpen, setWalkinOpen] = useState(false);
  const [walkinName, setWalkinName] = useState('');
  const [walkinParty, setWalkinParty] = useState(2);
  const [toast, setToast] = useState<string | null>(null);

  const { remainingSeconds, isOverdue } = useCallTimer(
    currentTicket?.status === 'CALLED' ? currentTicket.calledAtIso : null
  );

  useEffect(() => {
    if (recallCooldown <= 0) return;
    const t = window.setTimeout(() => setRecallCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [recallCooldown]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const handleCallNext = () => {
    if (waitingList.length === 0) {
      showToast('Hiện không có khách nào đang chờ.');
      return;
    }
    const [nextTicket, ...rest] = waitingList;
    setWaitingList(rest);
    setCurrentTicket({
      ...nextTicket,
      status: 'CALLED',
      calledAtIso: new Date().toISOString(),
      recallCount: 0,
      isAcknowledged: false,
    });
    setRecallCooldown(0);
    showToast(`Đã gọi vé #${nextTicket.ticketNumber} (${nextTicket.displayName})`);
  };

  const handleStartServing = () => {
    if (!currentTicket) return;
    setCurrentTicket({ ...currentTicket, status: 'SERVING' });
    showToast(`Bắt đầu phục vụ #${currentTicket.ticketNumber}`);
  };

  const handleRecall = () => {
    if (!currentTicket || currentTicket.recallCount >= 3 || recallCooldown > 0) return;
    setCurrentTicket({
      ...currentTicket,
      recallCount: currentTicket.recallCount + 1,
    });
    setRecallCooldown(15);
    showToast(`Đã phát lại chuông gọi #${currentTicket.ticketNumber}`);
  };

  const handleMarkNoShow = () => {
    if (!currentTicket) return;
    setNoShowList((prev) => [
      { ...currentTicket, status: 'NO_SHOW', noShowRemainingSec: 15 * 60 },
      ...prev,
    ]);
    showToast(`Đã chuyển #${currentTicket.ticketNumber} sang Vắng mặt 15 phút.`);
    setCurrentTicket(null);
  };

  const handleComplete = () => {
    if (!currentTicket) return;
    showToast(`Đã hoàn tất phục vụ vé #${currentTicket.ticketNumber}`);
    setCurrentTicket(null);
  };

  const handleRestoreNoShow = (ticket: StaffTicket) => {
    setNoShowList((prev) => prev.filter((t) => t.id !== ticket.id));
    setWaitingList((prev) => [{ ...ticket, status: 'WAITING' }, ...prev]);
    showToast(`Đã phục hồi vé #${ticket.ticketNumber} lên đầu hàng chờ!`);
  };

  const handleAddWalkin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkinName.trim()) return;
    const numStr = `A-${String(nextWalkinSeq).padStart(3, '0')}`;
    setNextWalkinSeq((n) => n + 1);
    setWaitingList((prev) => [
      ...prev,
      {
        id: `walkin-${Date.now()}`,
        ticketNumber: numStr,
        displayName: walkinName.trim(),
        partySize: walkinParty,
        isWalkin: true,
        waitMinutes: 0,
        status: 'WAITING',
        recallCount: 0,
        calledAtIso: null,
      },
    ]);
    setWalkinName('');
    setWalkinOpen(false);
    showToast(`Đã thêm khách Walk-in #${numStr}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] font-sans text-gray-900 antialiased dark:bg-slate-950 dark:text-slate-100">
      {/* Top Header */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 font-mono text-sm font-bold text-white shadow-sm">
              Q
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold tracking-tight">QR-Wait</span>
              <span className="text-xs font-medium text-gray-400">/</span>
              <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
                Quầy gọi số
              </span>
            </div>
          </Link>
          <div className="hidden h-4 w-px bg-gray-200 sm:block dark:bg-slate-700" />
          <nav className="hidden items-center gap-2 text-xs font-medium md:flex">
            <span className="rounded-md bg-gray-100 px-3 py-1.5 font-semibold dark:bg-slate-800">
              Bàn Gọi Số
            </span>
            <Link
              to="/dashboard"
              className="rounded-md px-3 py-1.5 text-gray-600 hover:bg-gray-50 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Về Dashboard
            </Link>
            <Link
              to="/display/demo-tv"
              target="_blank"
              className="rounded-md px-3 py-1.5 text-gray-600 hover:bg-gray-50 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Mở TV Display
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <select
              aria-label="Chọn quầy"
              value={counterName}
              onChange={(e) => setCounterName(e.target.value)}
              className="cursor-pointer bg-transparent font-medium focus:outline-none"
            >
              <option className="dark:bg-slate-900">Quầy 01 • Bàn chính</option>
              <option className="dark:bg-slate-900">Quầy 02 • Sảnh B</option>
              <option className="dark:bg-slate-900">Quầy 03 • Tầng 2</option>
            </select>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 pb-28 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              <span className="material-symbols-outlined text-[20px]">table_restaurant</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight">Hàng chờ bàn 1–4 người</h1>
                <span className="inline-flex items-center gap-1.5 rounded border border-emerald-200/60 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Đang hoạt động
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                {counterName} • {waitingList.length} khách đang đợi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setWalkinOpen(true)}
            className="flex h-9 items-center gap-2 self-start rounded-lg border border-gray-200 bg-white px-3.5 text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50 sm:self-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <span className="material-symbols-outlined text-[18px] text-gray-500">person_add</span>
            <span>+ Thêm khách (Walk-in)</span>
          </button>
        </div>

        {/* Active Hero Card */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          {currentTicket ? (
            <>
              <div className="flex flex-col justify-between gap-6 border-b border-gray-100 pb-5 lg:flex-row lg:items-center dark:border-slate-800">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                  <div className="flex min-w-[140px] flex-col">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-600 dark:text-indigo-400">
                      {currentTicket.status === 'SERVING' ? 'Đang phục vụ' : 'Đang gọi ra quầy'}
                    </span>
                    <div className="mt-1 whitespace-nowrap font-mono text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
                      #{currentTicket.ticketNumber}
                    </div>
                  </div>
                  <div className="hidden h-14 w-px bg-gray-200 sm:block dark:bg-slate-700" />
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold">{currentTicket.displayName}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs font-medium text-gray-600 dark:text-slate-300">
                        Nhóm {currentTicket.partySize} người
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">schedule</span>
                        Đã chờ: <strong>{currentTicket.waitMinutes} phút</strong>
                      </span>
                      {currentTicket.notes && (
                        <span className="inline-flex items-center gap-1 rounded border border-amber-200/60 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                          <span className="material-symbols-outlined text-[14px]">sticky_note_2</span>
                          {currentTicket.notes}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: 2-Min Non-Blocking Visual Timer + ACK Badge */}
                <div className="flex items-start justify-between gap-2 border-t border-gray-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 dark:border-slate-800">
                  {currentTicket.isAcknowledged ? (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                      <span>Khách báo đã tới</span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600">
                      <span>Chưa bấm xác nhận</span>
                    </div>
                  )}

                  {currentTicket.status === 'CALLED' && (
                    <div
                      className={`text-xs font-medium ${
                        isOverdue ? 'text-rose-600' : 'text-gray-500 dark:text-slate-400'
                      }`}
                    >
                      {isOverdue ? 'Đã quá 2 phút chưa thấy khách!' : 'Đang chờ ra quầy:'}{' '}
                      <span className="font-mono font-semibold tabular-nums">
                        {formatMmSs(remainingSeconds)}
                      </span>{' '}
                      <span className="text-gray-400">/ 02:00</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons (Never blocked by 2-min timer per BRL-011) */}
              <div className="flex flex-wrap items-center gap-2.5 pt-4">
                {currentTicket.status === 'CALLED' && (
                  <button
                    type="button"
                    onClick={handleStartServing}
                    className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 text-xs font-semibold tracking-wide text-white shadow-sm hover:bg-brand-700 sm:flex-initial"
                  >
                    <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                    <span>BẮT ĐẦU PHỤC VỤ</span>
                  </button>
                )}

                {currentTicket.status === 'CALLED' && (
                  <button
                    type="button"
                    disabled={currentTicket.recallCount >= 3 || recallCooldown > 0}
                    onClick={handleRecall}
                    className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <span className="material-symbols-outlined text-[18px] text-gray-500">
                      notifications_active
                    </span>
                    <span>
                      Gọi lại ({currentTicket.recallCount}/3
                      {recallCooldown > 0 ? ` • ${recallCooldown}s` : ''})
                    </span>
                  </button>
                )}

                {currentTicket.status === 'CALLED' && (
                  <button
                    type="button"
                    onClick={handleMarkNoShow}
                    className="flex h-10 items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-4 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-800 dark:text-rose-400"
                  >
                    <span className="material-symbols-outlined text-[18px] text-rose-500">
                      person_off
                    </span>
                    <span>Vắng mặt</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleComplete}
                  className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <span className="material-symbols-outlined text-[18px] text-emerald-600">
                    check_circle
                  </span>
                  <span>Hoàn tất</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
                Quầy đang trống. Nhấn <strong>&ldquo;GỌI TIẾP THEO&rdquo;</strong> bên dưới để mời
                khách kế tiếp.
              </p>
            </div>
          )}
        </section>

        {/* Waiting & No-Show Tabs */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-5 pt-3.5 dark:border-slate-800">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveTab('waiting')}
                className={`flex items-center gap-2 border-b-2 pb-3 text-xs font-semibold transition-colors ${
                  activeTab === 'waiting'
                    ? 'border-brand-600 text-brand-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <span>Đang chờ</span>
                <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[11px] font-bold text-brand-700">
                  {waitingList.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('noshow')}
                className={`flex items-center gap-2 border-b-2 pb-3 text-xs font-semibold transition-colors ${
                  activeTab === 'noshow'
                    ? 'border-brand-600 text-brand-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <span>Vắng mặt 15p</span>
                <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[11px] font-medium text-gray-600 dark:bg-slate-800 dark:text-slate-300">
                  {noShowList.length}
                </span>
              </button>
            </div>
            <div className="flex items-center gap-1.5 pb-3 text-xs text-gray-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Đồng bộ thời gian thực</span>
            </div>
          </div>

          {activeTab === 'waiting' ? (
            <div className="divide-y divide-gray-100 dark:divide-slate-800">
              {waitingList.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex flex-col justify-between gap-3 px-5 py-3 hover:bg-gray-50/70 sm:flex-row sm:items-center dark:hover:bg-slate-800/40"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-24 min-w-[96px] whitespace-nowrap rounded-md border border-gray-200/80 bg-gray-100 px-2.5 py-1.5 text-center font-mono text-sm font-bold tabular-nums dark:border-slate-700 dark:bg-slate-800">
                      #{ticket.ticketNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold">{ticket.displayName}</span>
                        <span className="text-[11px] text-gray-400">•</span>
                        <span className="text-xs text-gray-600 dark:text-slate-300">
                          {ticket.partySize} người
                        </span>
                        <span className="rounded border border-gray-200/60 bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {ticket.isWalkin ? 'Walk-in' : 'Online QR'}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-500 dark:text-slate-400">
                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                        Chờ {ticket.waitMinutes} phút
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {waitingList.length === 0 && (
                <div className="p-6 text-center text-xs text-gray-400">
                  Không còn khách nào đang đợi trong hàng chờ.
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-slate-800">
              {noShowList.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex flex-col justify-between gap-3 px-5 py-3 hover:bg-gray-50/70 sm:flex-row sm:items-center dark:hover:bg-slate-800/40"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-24 min-w-[96px] whitespace-nowrap rounded-md border border-rose-200/80 bg-rose-50 px-2.5 py-1.5 text-center font-mono text-sm font-bold text-gray-700 tabular-nums">
                      #{ticket.ticketNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold">{ticket.displayName}</span>
                        <span className="text-[11px] text-gray-400">•</span>
                        <span className="text-xs text-gray-600 dark:text-slate-300">
                          {ticket.partySize} người
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-rose-600">
                        <span className="material-symbols-outlined text-[14px]">timer</span>
                        Ân hạn còn:{' '}
                        <strong className="ml-0.5 font-mono">
                          {formatMmSs(ticket.noShowRemainingSec ?? 900)}
                        </strong>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRestoreNoShow(ticket)}
                    className="flex h-8 items-center gap-1 self-end rounded-md border border-gray-200 px-3.5 text-xs font-medium hover:bg-gray-50 sm:self-center dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                    <span>Phục hồi vé</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Sticky Bottom Calling Bar */}
      <aside className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white/95 px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.03)] backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 bg-gray-100 text-gray-600 dark:border-slate-700 dark:bg-slate-800">
              <span className="material-symbols-outlined text-[18px]">skip_next</span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                Kế tiếp trong hàng
              </span>
              {waitingList[0] ? (
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <span className="whitespace-nowrap font-mono font-bold text-brand-700 tabular-nums dark:text-indigo-400">
                    #{waitingList[0].ticketNumber}
                  </span>
                  <span>•</span>
                  <span>{waitingList[0].displayName}</span>
                  <span className="font-normal text-gray-400">
                    ({waitingList[0].partySize} người)
                  </span>
                </div>
              ) : (
                <span className="text-xs text-gray-400">Hàng chờ trống</span>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={waitingList.length === 0}
            onClick={handleCallNext}
            className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 text-xs font-semibold uppercase tracking-wide text-white shadow-sm transition-all hover:bg-brand-700 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">campaign</span>
            <span>
              GỌI TIẾP THEO {waitingList[0] ? `(#${waitingList[0].ticketNumber})` : ''}
            </span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </aside>

      {/* Walk-in Modal */}
      {walkinOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-brand-600">
                  person_add
                </span>
                <h2 className="text-sm font-semibold">Thêm khách Walk-in</h2>
              </div>
              <button
                type="button"
                onClick={() => setWalkinOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <form onSubmit={handleAddWalkin} className="flex flex-col gap-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Tên khách hàng <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={walkinName}
                  onChange={(e) => setWalkinName(e.target.value)}
                  placeholder="Ví dụ: Bác Hùng..."
                  className="h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-xs focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Số lượng khách</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 5].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setWalkinParty(sz)}
                      className={`h-8 rounded text-xs font-semibold ${
                        walkinParty === sz
                          ? 'bg-brand-600 text-white'
                          : 'border border-gray-200 hover:bg-gray-50 dark:border-slate-700'
                      }`}
                    >
                      {sz === 5 ? '5+' : sz}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWalkinOpen(false)}
                  className="h-9 flex-1 rounded-md border border-gray-200 text-xs font-medium hover:bg-gray-50 dark:border-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="h-9 flex-1 rounded-md bg-brand-600 text-xs font-semibold text-white shadow-sm hover:bg-brand-700"
                >
                  Lấy vé ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-16 right-6 z-50 flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <span className="material-symbols-outlined text-[16px] text-emerald-400">
            check_circle
          </span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
