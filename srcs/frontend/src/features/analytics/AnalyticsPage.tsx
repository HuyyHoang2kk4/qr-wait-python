import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardShell } from '@/components/layout/DashboardShell';

type DateRangeKey = 'today' | '7d' | '30d';

interface HourlyPoint {
  hour: string;
  count: number;
  isPeak: boolean;
}

interface StaffRow {
  id: string;
  name: string;
  counter: string;
  servedCount: number;
  avgMinutes: number;
  noShowRate: number;
  ratingLabel: string;
}

const BASE_HOURLY: HourlyPoint[] = [
  { hour: '08h', count: 24, isPeak: false },
  { hour: '09h', count: 48, isPeak: false },
  { hour: '10h', count: 72, isPeak: false },
  { hour: '11h', count: 138, isPeak: true },
  { hour: '12h', count: 186, isPeak: true },
  { hour: '13h', count: 154, isPeak: true },
  { hour: '14h', count: 84, isPeak: false },
  { hour: '15h', count: 62, isPeak: false },
  { hour: '16h', count: 71, isPeak: false },
  { hour: '17h', count: 96, isPeak: false },
  { hour: '18h', count: 149, isPeak: true },
  { hour: '19h', count: 162, isPeak: true },
  { hour: '20h', count: 108, isPeak: false },
  { hour: '21h', count: 42, isPeak: false },
];

const STAFF_BASE: StaffRow[] = [
  {
    id: 'st-1',
    name: 'Trần Thị Mai',
    counter: 'Quầy 1 (Tầng trệt)',
    servedCount: 382,
    avgMinutes: 9.4,
    noShowRate: 3.1,
    ratingLabel: 'Xuất sắc',
  },
  {
    id: 'st-2',
    name: 'Lê Hoàng Nam',
    counter: 'Quầy 2 (Tầng trệt)',
    servedCount: 341,
    avgMinutes: 10.8,
    noShowRate: 4.0,
    ratingLabel: 'Tốt',
  },
  {
    id: 'st-3',
    name: 'Phạm Quốc Huy',
    counter: 'Quầy 3 (Khu gia đình)',
    servedCount: 294,
    avgMinutes: 12.1,
    noShowRate: 4.9,
    ratingLabel: 'Ổn định',
  },
  {
    id: 'st-4',
    name: 'Nguyễn Thu Trang',
    counter: 'Quầy 4 (Mang về)',
    servedCount: 267,
    avgMinutes: 7.5,
    noShowRate: 4.6,
    ratingLabel: 'Tốt',
  },
];

const RANGE_META: Record<DateRangeKey, { label: string; factor: number; subtext: string }> = {
  today: { label: 'Hôm nay', factor: 0.16, subtext: '01/12/2026 • Cập nhật trực tiếp' },
  '7d': { label: '7 ngày qua', factor: 1, subtext: '25/11/2026 — 01/12/2026' },
  '30d': { label: '30 ngày qua', factor: 4.1, subtext: '02/11/2026 — 01/12/2026' },
};

const QUEUE_FACTOR: Record<string, number> = {
  all: 1,
  'q-a': 0.56,
  'q-b': 0.28,
  'q-c': 0.16,
};

export default function AnalyticsPage() {
  const [branchName, setBranchName] = useState('Chi nhánh Quận 1 - Nguyễn Huệ');
  const [selectedQueue, setSelectedQueue] = useState('all');
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const scale = RANGE_META[dateRange].factor * (QUEUE_FACTOR[selectedQueue] ?? 1);

  const kpi = useMemo(() => {
    const totalTickets = Math.max(18, Math.round(1284 * scale));
    const completed = Math.round(totalTickets * 0.885);
    const cancelled = Math.round(totalTickets * 0.073);
    const noShow = Math.max(1, totalTickets - completed - cancelled);
    const avgWait = selectedQueue === 'q-c' ? 6 : selectedQueue === 'q-b' ? 14 : 11;
    const avgServe = selectedQueue === 'q-c' ? 8 : selectedQueue === 'q-b' ? 24 : 18;
    const noShowPct = ((noShow / totalTickets) * 100).toFixed(1).replace('.', ',');

    return {
      totalTickets,
      completed,
      cancelled,
      noShow,
      avgWait,
      avgServe,
      noShowPct,
    };
  }, [scale, selectedQueue]);

  const hourlyData = useMemo(
    () =>
      BASE_HOURLY.map((pt) => ({
        ...pt,
        count: Math.max(2, Math.round(pt.count * scale)),
      })),
    [scale]
  );

  const statusPieData = useMemo(
    () => [
      {
        name: 'Hoàn tất phục vụ',
        value: kpi.completed,
        percent: '88.5%',
        color: '#10B981',
      },
      {
        name: 'Khách tự hủy vé',
        value: kpi.cancelled,
        percent: '7.3%',
        color: '#94A3B8',
      },
      {
        name: 'Vắng mặt (No-Show)',
        value: kpi.noShow,
        percent: `${kpi.noShowPct}%`,
        color: '#F43F5E',
      },
    ],
    [kpi]
  );

  const staffRows = useMemo(
    () =>
      STAFF_BASE.map((s) => ({
        ...s,
        servedCount: Math.max(8, Math.round(s.servedCount * scale)),
      })),
    [scale]
  );

  const handleExportCsv = () => {
    const headers = [
      'Chi nhanh',
      'Ky bao cao',
      'Nhan vien',
      'Quay phuc vu',
      'So luot hoan tat',
      'Thoi gian phuc vu TB (phut)',
      'Ti le No-Show (%)',
    ];
    const rows = staffRows.map((r) => [
      branchName,
      RANGE_META[dateRange].label,
      r.name,
      r.counter,
      String(r.servedCount),
      String(r.avgMinutes),
      String(r.noShowRate),
    ]);
    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
        .join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `qr-wait-thong-ke-${dateRange}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    setExportMessage('Đã xuất file CSV chuẩn UTF-8 BOM (mở trực tiếp bằng Excel không lỗi font).');
    window.setTimeout(() => setExportMessage(null), 3500);
  };

  return (
    <DashboardShell branchName={branchName} onBranchChange={setBranchName}>
      <div className="space-y-6">
        {exportMessage && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl dark:bg-indigo-600">
            <span className="material-symbols-outlined text-lg text-emerald-400 dark:text-white">
              download_done
            </span>
            <span>{exportMessage}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Thống kê &amp; Xuất Báo cáo (Analytics)
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Phân tích khung giờ cao điểm, tỉ lệ vắng mặt và năng suất gọi số theo quầy.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <span className="material-symbols-outlined text-lg">download</span>
            Xuất file CSV (Excel)
          </button>
        </div>

        {/* Horizontal Filter Strip */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedQueue}
              onChange={(e) => setSelectedQueue(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">Tất cả hàng chờ</option>
              <option value="q-a">[A] Bàn 2-4 người (Tầng trệt)</option>
              <option value="q-b">[B] Nhóm đông 5+ người</option>
              <option value="q-c">[C] Khách mua mang về</option>
            </select>

            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Kỳ dữ liệu: <strong className="text-slate-700 dark:text-slate-200">{RANGE_META[dateRange].subtext}</strong>
            </span>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(['today', '7d', '30d'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setDateRange(key)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  dateRange === key
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {RANGE_META[key].label}
              </button>
            ))}
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Tổng lượt Check-in
              </span>
              <span className="material-symbols-outlined rounded-lg bg-indigo-50 p-1.5 text-lg text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                confirmation_number
              </span>
            </div>
            <div className="mt-3 font-headline text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {kpi.totalTickets.toLocaleString('vi-VN')} lượt
            </div>
            <div className="mt-1 text-xs font-medium text-emerald-600">
              +14,2% so với kỳ trước
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Thời gian chờ trung bình
              </span>
              <span className="material-symbols-outlined rounded-lg bg-amber-50 p-1.5 text-lg text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                hourglass_bottom
              </span>
            </div>
            <div className="mt-3 font-headline text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {kpi.avgWait} phút
            </div>
            <div className="mt-1 text-xs font-medium text-emerald-600">
              Nhanh hơn 2 phút nhờ gọi 2 chiều
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Thời gian phục vụ TB
              </span>
              <span className="material-symbols-outlined rounded-lg bg-sky-50 p-1.5 text-lg text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
                timer
              </span>
            </div>
            <div className="mt-3 font-headline text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {kpi.avgServe} phút / lượt
            </div>
            <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Đo từ lúc bấm &quot;Vào phục vụ&quot;
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Tỉ lệ Vắng mặt (No-Show)
              </span>
              <span className="material-symbols-outlined rounded-lg bg-rose-50 p-1.5 text-lg text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                person_off
              </span>
            </div>
            <div className="mt-3 font-headline text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {kpi.noShowPct}% ({kpi.noShow} vé)
            </div>
            <div className="mt-1 text-xs font-medium text-emerald-600">
              Giảm mạnh nhờ cảnh báo âm thanh TV
            </div>
          </div>
        </div>

        {/* 2-col Charts Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Hourly Traffic Bar Chart (7 cols) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-base font-bold text-slate-900 dark:text-white">
                  Lưu lượng khách theo khung giờ (08h – 21h)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Màu Indigo đậm đánh dấu khung giờ cao điểm (11h–13h &amp; 18h–19h).
                </p>
              </div>
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                Cao điểm: 12:00 – 13:00
              </span>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val) => [`${val ?? 0} lượt`, 'Số vé']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {hourlyData.map((entry) => (
                      <Cell
                        key={entry.hour}
                        fill={entry.isPeak ? '#4F46E5' : '#C7D2FE'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Status Ratio Donut Chart (5 cols) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-headline text-base font-bold text-slate-900 dark:text-white">
              Tỉ lệ Trạng thái Vé
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tổng cộng {kpi.totalTickets.toLocaleString('vi-VN')} vé đã phát hành trong kỳ.
            </p>
            <div className="mt-2 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {statusPieData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [`${val ?? 0} vé`, 'Số lượng']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
              {statusPieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {item.name}
                    </span>
                  </div>
                  <div className="font-mono font-semibold text-slate-900 dark:text-white">
                    {item.value.toLocaleString('vi-VN')} vé ({item.percent})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Staff Productivity Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <h2 className="font-headline text-base font-bold text-slate-900 dark:text-white">
              Hiệu suất Nhân viên Gọi số
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tổng hợp số lượt gọi hoàn tất và tốc độ xử lý trung bình từng quầy.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Nhân viên</th>
                  <th className="px-5 py-3">Quầy phụ trách</th>
                  <th className="px-5 py-3 text-right">Đã phục vụ</th>
                  <th className="px-5 py-3 text-right">TB / lượt</th>
                  <th className="px-5 py-3 text-right">No-Show</th>
                  <th className="px-5 py-3">Đánh giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {staffRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {row.name}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {row.counter}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      {row.servedCount.toLocaleString('vi-VN')}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.avgMinutes} phút
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.noShowRate}%
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          row.ratingLabel === 'Xuất sắc'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : row.ratingLabel === 'Tốt'
                            ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {row.ratingLabel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
