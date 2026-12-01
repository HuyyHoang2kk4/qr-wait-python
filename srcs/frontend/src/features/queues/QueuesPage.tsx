import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardShell } from '@/components/layout/DashboardShell';

interface QueueItem {
  id: string;
  name: string;
  description: string;
  prefix: string;
  accentColor: string;
  isOpen: boolean;
  servingTicket: string;
  nextTicket: string;
  waitingGroups: number;
  etaText: string;
  avgMinutes: number;
  minParty: number;
  maxParty: number;
  counters: string;
}

const INITIAL_ITEMS: QueueItem[] = [
  {
    id: 'q-a',
    name: 'Bàn 1–4 người (Tầng 1)',
    description: 'Khu vực phòng ăn chính & ban công ven phố',
    prefix: 'A',
    accentColor: 'bg-primary-container',
    isOpen: true,
    servingTicket: '#A-025',
    nextTicket: '#A-026',
    waitingGroups: 12,
    etaText: '~18 phút',
    avgMinutes: 10,
    minParty: 1,
    maxParty: 4,
    counters: 'Quầy 01, Quầy 02',
  },
  {
    id: 'q-b',
    name: 'Bàn nhóm đông 5+ người (Tầng 2)',
    description: 'Phù hợp tiệc gia đình, hội nhóm & phòng riêng',
    prefix: 'B',
    accentColor: 'bg-blue-500',
    isOpen: true,
    servingTicket: '#B-008',
    nextTicket: '#B-009',
    waitingGroups: 4,
    etaText: '~8 phút',
    avgMinutes: 15,
    minParty: 5,
    maxParty: 12,
    counters: 'Quầy 03',
  },
  {
    id: 'q-c',
    name: 'Mang đi & Đặt trước (Takeaway)',
    description: 'Đóng gói mang đi, giao nhanh tại quầy sảnh trước',
    prefix: 'C',
    accentColor: 'bg-amber-500',
    isOpen: false,
    servingTicket: '#C-014',
    nextTicket: '#C-015',
    waitingGroups: 2,
    etaText: '~3 phút',
    avgMinutes: 5,
    minParty: 1,
    maxParty: 1,
    counters: 'Quầy Express',
  },
];

/**
 * SCR-04: Quản lý Hàng chờ & Quầy (Bám sát SCR-04_Queue_Management.html)
 * Bao gồm Slide-Over Drawer cấu hình & Modal xác nhận Reset phiên về 001 (BRL-010).
 */
export default function QueuesPage() {
  const navigate = useNavigate();
  const [queues, setQueues] = useState<QueueItem[]>(INITIAL_ITEMS);
  const [editingQueue, setEditingQueue] = useState<QueueItem | null>(null);
  const [resetTarget, setResetTarget] = useState<QueueItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const toggleOpen = (id: string) => {
    setQueues((prev) => prev.map((q) => (q.id === id ? { ...q, isOpen: !q.isOpen } : q)));
  };

  const handleSaveDrawer = () => {
    if (!editingQueue) return;
    setQueues((prev) => {
      const exists = prev.some((q) => q.id === editingQueue.id);
      if (exists) {
        return prev.map((q) => (q.id === editingQueue.id ? editingQueue : q));
      }
      return [...prev, editingQueue];
    });
    showToast(`Đã lưu cấu hình hàng chờ [${editingQueue.prefix}]`);
    setEditingQueue(null);
  };

  const handleConfirmReset = () => {
    if (!resetTarget) return;
    setQueues((prev) =>
      prev.map((q) =>
        q.id === resetTarget.id
          ? {
              ...q,
              servingTicket: `#${q.prefix}-000`,
              nextTicket: `#${q.prefix}-001`,
              waitingGroups: 0,
              etaText: '0 phút',
            }
          : q
      )
    );
    showToast(`Đã mở phiên mới! Số vé tiếp theo của [${resetTarget.prefix}] bắt đầu từ ${resetTarget.prefix}-001.`);
    setResetTarget(null);
  };

  const openNewDrawer = () => {
    setEditingQueue({
      id: `q-${Date.now()}`,
      name: '',
      description: 'Hàng chờ dịch vụ mới',
      prefix: 'D',
      accentColor: 'bg-primary-container',
      isOpen: true,
      servingTicket: '#D-000',
      nextTicket: '#D-001',
      waitingGroups: 0,
      etaText: '0 phút',
      avgMinutes: 10,
      minParty: 1,
      maxParty: 4,
      counters: 'Quầy 01',
    });
  };

  return (
    <DashboardShell>
      <div className="flex w-full flex-col gap-6">
        {/* Top Action Bar */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary dark:text-indigo-400">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-primary-container" />
              <span>Cấu hình &amp; Vận hành dịch vụ</span>
              <span className="text-outline-variant">•</span>
              <span className="font-medium text-on-surface-variant dark:text-slate-400">
                Chi nhánh Quận 1
              </span>
            </div>
            <h1 className="font-headline text-2xl font-bold tracking-tight lg:text-3xl">
              Quản lý Hàng chờ
            </h1>
            <p className="max-w-2xl text-sm text-on-surface-variant dark:text-slate-400">
              Thiết lập phân luồng khách hàng, tiền tố số vé và cấu hình lượt phục vụ theo bàn/khu
              vực thông minh.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewDrawer}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-md transition-all hover:bg-primary-container"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            <span>Tạo hàng chờ mới</span>
          </button>
        </div>

        {/* Quick Stats Summary */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl bg-surface-container-lowest p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4 dark:border dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3.5 rounded-xl bg-surface-container-low/60 p-3 dark:bg-slate-800">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container/10 text-primary-container">
              <span className="material-symbols-outlined text-[24px]">view_timeline</span>
            </div>
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                Hàng chờ hoạt động
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-xl font-bold">
                  0{queues.filter((q) => q.isOpen).length} luồng
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-xl bg-surface-container-low/60 p-3 dark:bg-slate-800">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <span className="material-symbols-outlined text-[24px]">group</span>
            </div>
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                Tổng khách đang chờ
              </span>
              <div className="font-headline text-xl font-bold">
                {queues.reduce((sum, q) => sum + q.waitingGroups, 0)} nhóm
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-xl bg-surface-container-low/60 p-3 dark:bg-slate-800">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
              <span className="material-symbols-outlined text-[24px]">hourglass_top</span>
            </div>
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                Thời gian phục vụ TB
              </span>
              <div className="font-headline text-xl font-bold">~11 phút</div>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-xl bg-surface-container-low/60 p-3 dark:bg-slate-800">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary-fixed/50 text-secondary">
              <span className="material-symbols-outlined text-[24px]">restart_alt</span>
            </div>
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                Reset số theo phiên
              </span>
              <div className="font-headline text-sm font-bold">Thủ công theo Ca (BRL-010)</div>
            </div>
          </div>
        </div>

        {/* Queue Cards Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {queues.map((queue) => (
            <div
              key={queue.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm transition-shadow hover:shadow-md dark:border dark:border-slate-800 dark:bg-slate-900"
            >
              <div className={`h-1.5 w-full ${queue.accentColor}`} />
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-lg bg-primary-fixed px-3 py-1 font-mono text-base font-bold tracking-wide text-primary">
                      [{queue.prefix}]
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                        queue.isOpen
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-100/70 text-amber-900'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          queue.isOpen ? 'animate-pulse bg-emerald-500' : 'bg-amber-500'
                        }`}
                      />
                      {queue.isOpen ? 'Đang mở nhận khách' : 'Tạm ngưng nhận khách'}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Bật tắt hàng chờ"
                    onClick={() => toggleOpen(queue.id)}
                    className={`relative flex h-6 w-10 items-center rounded-full p-0.5 transition-colors ${
                      queue.isOpen ? 'bg-emerald-500' : 'bg-surface-variant dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-white transition-transform ${
                        queue.isOpen ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="mb-4">
                  <h2 className="font-headline text-lg font-bold leading-tight">{queue.name}</h2>
                  <p className="mt-1 text-xs text-on-surface-variant dark:text-slate-400">
                    {queue.description}
                  </p>
                </div>

                <div className="mb-5 flex items-center justify-between rounded-xl bg-surface-container-low p-3.5 dark:bg-slate-800">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                      Đang phục vụ
                    </span>
                    <span className="whitespace-nowrap font-headline text-2xl font-black tracking-tight text-primary tabular-nums dark:text-indigo-400">
                      {queue.servingTicket}
                    </span>
                  </div>
                  <div className="flex flex-col items-end text-right">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                      Kế tiếp
                    </span>
                    <span className="whitespace-nowrap font-headline text-base font-bold tabular-nums">
                      {queue.nextTicket}
                    </span>
                  </div>
                </div>

                <div className="mb-6 flex flex-1 flex-col gap-2.5 text-xs">
                  <div className="flex items-center justify-between border-b border-surface-container py-1.5 dark:border-slate-800">
                    <span className="flex items-center gap-1.5 text-on-surface-variant dark:text-slate-400">
                      <span className="material-symbols-outlined text-[16px] text-amber-500">
                        schedule
                      </span>
                      Số nhóm đang chờ
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{queue.waitingGroups} nhóm</span>
                      <span className="rounded-md bg-amber-100/70 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                        {queue.etaText}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-b border-surface-container py-1.5 dark:border-slate-800">
                    <span className="flex items-center gap-1.5 text-on-surface-variant dark:text-slate-400">
                      <span className="material-symbols-outlined text-[16px] text-secondary">
                        speed
                      </span>
                      Thời gian phục vụ TB
                    </span>
                    <span className="font-semibold">~{queue.avgMinutes} phút / lượt</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-surface-container py-1.5 dark:border-slate-800">
                    <span className="flex items-center gap-1.5 text-on-surface-variant dark:text-slate-400">
                      <span className="material-symbols-outlined text-[16px] text-secondary">
                        person
                      </span>
                      Giới hạn nhóm
                    </span>
                    <span className="font-semibold">
                      {queue.minParty} – {queue.maxParty} người
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="flex items-center gap-1.5 text-on-surface-variant dark:text-slate-400">
                      <span className="material-symbols-outlined text-[16px] text-secondary">
                        table_restaurant
                      </span>
                      Quầy phụ trách
                    </span>
                    <span className="text-right font-semibold">{queue.counters}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-surface-container pt-3 dark:border-slate-800">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingQueue(queue)}
                      className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-surface-container-low px-3 text-xs font-semibold transition-colors hover:bg-surface-container dark:bg-slate-800"
                    >
                      <span className="material-symbols-outlined text-[17px]">edit</span>
                      <span>Chỉnh sửa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/qr-studio')}
                      className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-surface-container-low px-3 text-xs font-semibold transition-colors hover:bg-surface-container dark:bg-slate-800"
                    >
                      <span className="material-symbols-outlined text-[17px]">qr_code</span>
                      <span>Xuất Poster QR</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setResetTarget(queue)}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-amber-50 px-3 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100"
                  >
                    <span className="material-symbols-outlined text-[17px] text-amber-700">
                      restart_alt
                    </span>
                    <span>Bắt đầu phiên mới (Reset số về 001)</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Slide-Over Edit/Create Drawer */}
      {editingQueue && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm"
          onClick={() => setEditingQueue(null)}
        >
          <div
            className="flex h-full w-full max-w-xl flex-col bg-surface-container-lowest shadow-2xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-surface-container-low px-6 py-5 dark:bg-slate-800">
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-primary-fixed px-2.5 py-1 font-mono text-base font-bold text-primary">
                  [{editingQueue.prefix}]
                </span>
                <h3 className="font-headline text-base font-bold">
                  {editingQueue.name ? `Chỉnh sửa Hàng chờ [${editingQueue.prefix}]` : 'Tạo Hàng chờ mới'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingQueue(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface-variant dark:hover:bg-slate-700"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold">Tên hàng chờ hiển thị *</label>
                <input
                  type="text"
                  value={editingQueue.name}
                  onChange={(e) => setEditingQueue({ ...editingQueue, name: e.target.value })}
                  placeholder="Ví dụ: Bàn VIP Tầng 2"
                  className="w-full rounded-xl bg-surface-container-low px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold">Mã tiền tố (Prefix)</label>
                  <input
                    type="text"
                    maxLength={3}
                    value={editingQueue.prefix}
                    onChange={(e) =>
                      setEditingQueue({ ...editingQueue, prefix: e.target.value.toUpperCase() })
                    }
                    className="w-full rounded-xl bg-surface-container-low px-3.5 py-2.5 text-center font-mono text-base font-bold uppercase text-primary focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-800"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold">Thời gian phục vụ TB (phút)</label>
                  <input
                    type="number"
                    min={1}
                    value={editingQueue.avgMinutes}
                    onChange={(e) =>
                      setEditingQueue({
                        ...editingQueue,
                        avgMinutes: Number(e.target.value) || 10,
                      })
                    }
                    className="w-full rounded-xl bg-surface-container-low px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-xl bg-surface-container-low p-4 dark:bg-slate-800">
                <span className="text-xs font-bold uppercase tracking-wide">
                  Quy mô nhóm khách (Party Size)
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[11px] font-medium text-on-surface-variant">
                      Tối thiểu
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={editingQueue.minParty}
                      onChange={(e) =>
                        setEditingQueue({
                          ...editingQueue,
                          minParty: Number(e.target.value) || 1,
                        })
                      }
                      className="mt-1 w-full rounded-lg bg-surface-container-lowest px-3 py-2 text-sm font-semibold dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-on-surface-variant">Tối đa</span>
                    <input
                      type="number"
                      min={1}
                      value={editingQueue.maxParty}
                      onChange={(e) =>
                        setEditingQueue({
                          ...editingQueue,
                          maxParty: Number(e.target.value) || 4,
                        })
                      }
                      className="mt-1 w-full rounded-lg bg-surface-container-lowest px-3 py-2 text-sm font-semibold dark:bg-slate-900"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 bg-surface-container-low p-4 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setEditingQueue(null)}
                className="rounded-xl bg-surface-container-lowest px-5 py-2.5 text-xs font-semibold dark:bg-slate-900"
              >
                Hủy thao tác
              </button>
              <button
                type="button"
                onClick={handleSaveDrawer}
                className="flex items-center gap-1.5 rounded-xl bg-primary px-6 py-2.5 text-xs font-bold text-on-primary shadow-md hover:bg-primary-container"
              >
                <span className="material-symbols-outlined text-[17px]">save</span>
                <span>Lưu thay đổi</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Reset Session Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-2xl dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2.5 text-amber-700">
              <span className="material-symbols-outlined text-2xl">warning</span>
              <h3 className="font-headline text-lg font-bold">
                Xác nhận Mở phiên mới (Reset {resetTarget.prefix}-001)?
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-on-surface-variant dark:text-slate-300">
              Toàn bộ <strong>{resetTarget.waitingGroups} vé đang chờ</strong> chưa hoàn tất của
              hàng chờ <strong>{resetTarget.name}</strong> sẽ chuyển sang trạng thái{' '}
              <code>EXPIRED</code>. Dữ liệu thống kê cũ vẫn được giữ nguyên.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-xl bg-surface-container px-4 py-2.5 text-xs font-semibold dark:bg-slate-800"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-amber-600"
              >
                Đồng ý Reset về {resetTarget.prefix}-001
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-inverse-surface px-4 py-3 text-xs font-medium text-inverse-on-surface shadow-xl">
          <span className="material-symbols-outlined text-[18px] text-emerald-400">
            check_circle
          </span>
          <span>{toast}</span>
        </div>
      )}
    </DashboardShell>
  );
}
