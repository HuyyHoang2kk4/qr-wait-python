import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardShell } from '@/components/layout/DashboardShell';

const HOURLY_DATA = [
  { hour: '08:00', tickets: 6, completed: 5 },
  { hour: '09:00', tickets: 10, completed: 8 },
  { hour: '10:00', tickets: 15, completed: 13 },
  { hour: '11:00', tickets: 24, completed: 21 },
  { hour: '12:00', tickets: 32, completed: 29 },
  { hour: '13:00', tickets: 18, completed: 17 },
  { hour: '14:00', tickets: 12, completed: 11 },
  { hour: '15:00', tickets: 13, completed: 12 },
  { hour: '16:00', tickets: 17, completed: 15 },
  { hour: '17:00', tickets: 23, completed: 21 },
  { hour: '18:00', tickets: 28, completed: 26 },
  { hour: '19:00', tickets: 22, completed: 20 },
  { hour: '20:00', tickets: 14, completed: 13 },
  { hour: '21:00', tickets: 6, completed: 6 },
];

interface DashboardQueueRow {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  prefix: string;
  waiting: number;
  eta: string;
  servingTicket: string;
  isOpen: boolean;
}

const INITIAL_QUEUES: DashboardQueueRow[] = [
  {
    id: 'q1',
    name: 'Bàn 1–4 người (Tầng 1)',
    subtitle: 'Luồng khách thường • Khu vực sảnh chính',
    icon: 'person',
    prefix: '#A-',
    waiting: 12,
    eta: 'Dự kiến ~18 phút',
    servingTicket: '#A-025',
    isOpen: true,
  },
  {
    id: 'q2',
    name: 'Bàn nhóm đông 5+ người (Tầng 2)',
    subtitle: 'Bàn gia đình & tiệc họp mặt',
    icon: 'groups',
    prefix: '#B-',
    waiting: 4,
    eta: 'Dự kiến ~8 phút',
    servingTicket: '#B-008',
    isOpen: true,
  },
  {
    id: 'q3',
    name: 'Mang đi & Đặt trước (Takeaway)',
    subtitle: 'Quầy Express • Đơn mang về',
    icon: 'takeout_dining',
    prefix: '#C-',
    waiting: 2,
    eta: 'Dự kiến ~3 phút',
    servingTicket: '#C-014',
    isOpen: true,
  },
];

/**
 * SCR-03: Executive Dashboard (Bám sát SCR-03_Executive_Dashboard.html).
 */
export default function DashboardPage() {
  const navigate = useNavigate();
  const [queues, setQueues] = useState<DashboardQueueRow[]>(INITIAL_QUEUES);

  const toggleQueueStatus = (id: string) => {
    setQueues((prev) => prev.map((q) => (q.id === id ? { ...q, isOpen: !q.isOpen } : q)));
  };

  return (
    <DashboardShell>
      <div className="flex w-full flex-col gap-8">
        {/* 1. Header & Live Toolbar */}
        <section className="flex flex-col justify-between gap-4 pb-2 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface-variant dark:bg-slate-800 dark:text-slate-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                <span>Đang đồng bộ trực tiếp (2s)</span>
              </span>
              <span className="flex items-center gap-1 text-xs font-medium text-on-surface-variant dark:text-slate-400">
                <span className="material-symbols-outlined text-[15px]">sensors</span>
                Hệ thống quản trị thời gian thực
              </span>
            </div>
            <div className="flex items-baseline gap-3">
              <h1 className="font-headline text-2xl font-bold tracking-tight text-on-surface lg:text-3xl dark:text-white">
                Tổng quan điều hành
              </h1>
              <span className="text-sm font-medium text-on-surface-variant dark:text-slate-400">
                Hôm nay
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/analytics"
              className="inline-flex items-center gap-2 rounded-xl bg-surface-container-lowest px-4 py-2.5 text-sm font-medium text-on-surface shadow-sm transition-all hover:bg-surface-container dark:border dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <span className="material-symbols-outlined text-[19px] text-on-surface-variant">
                download
              </span>
              <span>Xem báo cáo &amp; CSV</span>
            </Link>
            <button
              type="button"
              onClick={() => navigate('/queues')}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-container px-4 py-2.5 text-sm font-semibold text-on-primary shadow-md shadow-primary-container/20 transition-all hover:bg-primary"
            >
              <span className="material-symbols-outlined text-[19px]">add_circle</span>
              <span>+ Tạo hàng chờ mới</span>
            </button>
          </div>
        </section>

        {/* 2. KPI Metric Cards */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-5 shadow-sm transition-all hover:shadow-md dark:border dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                Tổng số vé hôm nay
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-container-low text-primary-container dark:bg-slate-800">
                <span className="material-symbols-outlined text-[20px]">confirmation_number</span>
              </div>
            </div>
            <div>
              <div className="mb-2 font-headline text-3xl font-extrabold leading-none tracking-tight lg:text-4xl">
                142
              </div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <span className="material-symbols-outlined text-[16px]">trending_up</span>
                <span>+14.8% so với hôm qua</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-5 shadow-sm transition-all hover:shadow-md dark:border dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                Đang chờ
              </span>
              <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Đang tải
              </span>
            </div>
            <div>
              <div className="mb-2 font-headline text-3xl font-extrabold leading-none tracking-tight lg:text-4xl">
                18{' '}
                <span className="text-lg font-normal text-on-surface-variant dark:text-slate-400">
                  khách
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-on-surface-variant dark:text-slate-400">
                <span className="material-symbols-outlined text-[16px] text-amber-500">
                  schedule
                </span>
                <span>
                  Thời gian chờ TB:{' '}
                  <strong className="font-semibold text-on-surface dark:text-white">
                    ~11 phút
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-5 shadow-sm transition-all hover:shadow-md dark:border dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                Đang phục vụ
              </span>
              <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Hoạt động tốt
              </span>
            </div>
            <div>
              <div className="mb-2 font-headline text-3xl font-extrabold leading-none tracking-tight lg:text-4xl">
                4{' '}
                <span className="text-lg font-normal text-on-surface-variant dark:text-slate-400">
                  quầy/bàn
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-on-surface-variant dark:text-slate-400">
                <span className="material-symbols-outlined text-[16px] text-emerald-600">
                  check_circle
                </span>
                <span>Tất cả quầy đang vận hành</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-5 shadow-sm transition-all hover:shadow-md dark:border dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant dark:text-slate-400">
                Tỷ lệ hoàn tất
              </span>
              <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
                129 / 142 vé
              </span>
            </div>
            <div>
              <div className="mb-2 flex items-end justify-between">
                <div className="font-headline text-3xl font-extrabold leading-none tracking-tight lg:text-4xl">
                  91%
                </div>
                <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400">
                  Vắng mặt/Hủy: 9%
                </span>
              </div>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-surface-container dark:bg-slate-800">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: '91%' }} />
              </div>
            </div>
          </div>
        </section>

        {/* 3. Real-time Hourly Traffic Chart */}
        <section className="flex flex-col gap-6 rounded-xl bg-surface-container-lowest p-6 shadow-sm dark:border dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-headline text-lg font-bold">
                Mật độ lưu lượng khách theo khung giờ hôm nay
              </h2>
              <p className="mt-0.5 text-xs text-on-surface-variant dark:text-slate-400">
                Theo dõi giờ cao điểm để chủ động phân bổ nhân sự quầy
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-md bg-primary-container" />
                <span>Lượt khách lấy vé</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-md bg-emerald-500" />
                <span>Lượt hoàn tất phục vụ</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HOURLY_DATA} barGap={4}>
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
                <Tooltip />
                <Bar dataKey="tickets" name="Lượt lấy vé" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar
                  dataKey="completed"
                  name="Hoàn tất"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 4. Queue Overview Table */}
        <section className="flex flex-col overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm dark:border dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <h2 className="font-headline text-lg font-bold">Trạng thái các Hàng chờ trực tiếp</h2>
              <span className="rounded-full bg-primary-container/10 px-2.5 py-0.5 text-xs font-semibold text-primary-container dark:text-indigo-400">
                {queues.filter((q) => q.isOpen).length} hàng chờ đang mở
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant dark:text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>Cập nhật theo thời gian thực từ Staff Panel</span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-low text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant dark:bg-slate-800 dark:text-slate-300">
                  <th className="px-6 py-3.5">Tên Hàng Chờ &amp; Phân Loại</th>
                  <th className="px-4 py-3.5">Mã Tiền Tố</th>
                  <th className="px-4 py-3.5">Khách Đang Chờ</th>
                  <th className="px-4 py-3.5">Đang Phục Vụ</th>
                  <th className="px-4 py-3.5 text-center">Trạng Thái</th>
                  <th className="px-6 py-3.5 text-right">Thao Tác Nhanh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container text-sm dark:divide-slate-800">
                {queues.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-surface-container-low/50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container text-primary-container dark:bg-slate-800">
                          <span className="material-symbols-outlined text-[20px]">{row.icon}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold leading-tight">{row.name}</span>
                          <span className="text-xs text-on-surface-variant dark:text-slate-400">
                            {row.subtitle}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-block rounded-lg bg-surface-container px-2.5 py-1 font-headline text-xs font-bold tracking-wider text-primary-container dark:bg-slate-800 dark:text-indigo-400">
                        {row.prefix}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-headline text-lg font-bold">{row.waiting}</span>
                          <span className="text-xs text-on-surface-variant dark:text-slate-400">
                            khách
                          </span>
                        </div>
                        <span className="text-xs font-medium text-amber-600">{row.eta}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-1.5 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
                        <span className="whitespace-nowrap font-headline text-sm font-bold tabular-nums">
                          {row.servingTicket}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => toggleQueueStatus(row.id)}
                        className="inline-flex items-center gap-2"
                      >
                        <div
                          className={`relative flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                            row.isOpen ? 'bg-emerald-500' : 'bg-surface-dim dark:bg-slate-700'
                          }`}
                        >
                          <div
                            className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                              row.isOpen ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            row.isOpen ? 'text-emerald-700 dark:text-emerald-400' : 'text-outline'
                          }`}
                        >
                          {row.isOpen ? 'OPEN' : 'PAUSED'}
                        </span>
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to="/staff/panel"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary-container/10 px-3 py-2 text-xs font-semibold text-primary-container transition-all hover:bg-primary-container hover:text-on-primary dark:text-indigo-400"
                        >
                          <span className="material-symbols-outlined text-[16px]">call</span>
                          <span>Mở Staff Panel</span>
                        </Link>
                        <Link
                          to="/display/demo-tv"
                          target="_blank"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container px-3 py-2 text-xs font-medium text-on-surface-variant transition-all hover:bg-surface-container-high dark:bg-slate-800 dark:text-slate-300"
                        >
                          <span className="material-symbols-outlined text-[16px]">tv</span>
                          <span>Mở TV</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
