import { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { DashboardShell } from '@/components/layout/DashboardShell';

type TabKey = 'poster' | 'security' | 'gps';
type PaperFormat = 'A4' | 'A5' | 'MICA';

interface QueueQrConfig {
  id: string;
  name: string;
  prefix: string;
  qrSecret: string;
  rotateOnSession: boolean;
  lastRotatedAt: string;
  gpsRequired: boolean;
  gpsRadiusM: number;
}

const BRAND_COLORS = [
  { name: 'Indigo chuẩn', hex: '#4F46E5' },
  { name: 'Xanh dương', hex: '#0284C7' },
  { name: 'Tối giản Slate', hex: '#0F172A' },
  { name: 'Xanh ngọc', hex: '#0D9488' },
  { name: 'Tím hiện đại', hex: '#7C3AED' },
];

const INITIAL_QUEUES: QueueQrConfig[] = [
  {
    id: 'q-ban-2-4',
    name: 'Bàn 2-4 người (Tầng trệt)',
    prefix: 'A',
    qrSecret: 'qr_a91f8c2d_k1',
    rotateOnSession: true,
    lastRotatedAt: 'Hôm nay, 08:00',
    gpsRequired: true,
    gpsRadiusM: 120,
  },
  {
    id: 'q-ban-5-plus',
    name: 'Nhóm đông 5+ người / Gia đình',
    prefix: 'B',
    qrSecret: 'qr_b44e19a0_k1',
    rotateOnSession: true,
    lastRotatedAt: 'Hôm nay, 08:00',
    gpsRequired: true,
    gpsRadiusM: 150,
  },
  {
    id: 'q-mang-ve',
    name: 'Khách mua mang về / Giao hàng',
    prefix: 'C',
    qrSecret: 'qr_c77d02f8_k1',
    rotateOnSession: false,
    lastRotatedAt: '3 ngày trước',
    gpsRequired: false,
    gpsRadiusM: 80,
  },
];

function generateSecret(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `qr_${prefix.toLowerCase()}_${rand}`;
}

export default function QrStudioPage() {
  const [branchName, setBranchName] = useState('Chi nhánh Quận 1 - Nguyễn Huệ');
  const [activeTab, setActiveTab] = useState<TabKey>('poster');
  const [queues, setQueues] = useState<QueueQrConfig[]>(INITIAL_QUEUES);
  const [selectedQueueId, setSelectedQueueId] = useState<string>(INITIAL_QUEUES[0].id);

  // Poster config state
  const [paperFormat, setPaperFormat] = useState<PaperFormat>('A4');
  const [brandColor, setBrandColor] = useState<string>('#4F46E5');
  const [showLogo, setShowLogo] = useState(true);
  const [showCameraGuide, setShowCameraGuide] = useState(true);
  const [showWifi, setShowWifi] = useState(true);
  const [headline, setHeadline] = useState('QUÉT MÃ LẤY SỐ THỨ TỰ');
  const [subline, setSubline] = useState('Không cần tải app — Theo dõi lượt gọi trực tiếp trên điện thoại');
  const [wifiSsid, setWifiSsid] = useState('Bistro_Q1_Guest');
  const [wifiPass, setWifiPass] = useState('bistro8888');

  // Rotate QR & Feedback state
  const [confirmRotateOpen, setConfirmRotateOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const posterWrapRef = useRef<HTMLDivElement>(null);

  const selectedQueue = queues.find((q) => q.id === selectedQueueId) ?? queues[0];
  const checkinUrl = `${window.location.origin}/c/${selectedQueue.qrSecret}`;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const updateSelectedQueue = (patch: Partial<QueueQrConfig>) => {
    setQueues((prev) =>
      prev.map((q) => (q.id === selectedQueue.id ? { ...q, ...patch } : q))
    );
  };

  const handleConfirmRotate = () => {
    const nextSecret = generateSecret(selectedQueue.prefix);
    updateSelectedQueue({
      qrSecret: nextSecret,
      lastRotatedAt: 'Vừa xong',
    });
    setConfirmRotateOpen(false);
    showToast(`Đã cấp mã QR mới (${nextSecret}) cho ${selectedQueue.name}. Mã cũ đã vô hiệu.`);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(checkinUrl);
      showToast('Đã sao chép đường dẫn Check-in vào clipboard.');
    } catch {
      showToast(`Đường dẫn Check-in: ${checkinUrl}`);
    }
  };

  const handleDownloadSvg = () => {
    const svgEl = posterWrapRef.current?.querySelector('svg');
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR-Wait_${selectedQueue.prefix}_${paperFormat}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã tải xuống vector QR chuẩn in ấn (${paperFormat}).`);
  };

  const handlePrintPoster = () => {
    window.print();
  };

  return (
    <DashboardShell branchName={branchName} onBranchChange={setBranchName}>
      <div className="space-y-6">
        {/* Toast notification */}
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl dark:bg-indigo-600">
            <span className="material-symbols-outlined text-lg text-emerald-400 dark:text-white">
              check_circle
            </span>
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Xưởng In ấn &amp; Bảo mật QR (QR Studio)
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Thiết kế poster standee đặt tại quầy, đổi mã QR tĩnh chống quét lậu và cấu hình hàng rào GPS.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <span className="material-symbols-outlined text-base">link</span>
              Copy link Check-in
            </button>
            <button
              type="button"
              onClick={handlePrintPoster}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <span className="material-symbols-outlined text-base">print</span>
              In Poster ({paperFormat})
            </button>
          </div>
        </div>

        {/* 3 Feature Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('poster')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'poster'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-lg">qr_code_2</span>
            Mã QR In ấn
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'security'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-lg">published_with_changes</span>
            Đổi mã QR theo Ca / Thủ công
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('gps')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'gps'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-lg">location_on</span>
            Bảo vệ Vị trí GPS
          </button>
        </div>

        {/* Main 2-column grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Config Column (7 cols) */}
          <div className="space-y-5 lg:col-span-7">
            {/* Shared Queue Picker */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Hàng chờ áp dụng
              </label>
              <select
                value={selectedQueue.id}
                onChange={(e) => setSelectedQueueId(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {queues.map((q) => (
                  <option key={q.id} value={q.id}>
                    [{q.prefix}] {q.name}
                  </option>
                ))}
              </select>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-800/70">
                <span className="text-slate-500 dark:text-slate-400">
                  Link gắn vào mã QR:
                </span>
                <code className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                  /c/{selectedQueue.qrSecret}
                </code>
              </div>
            </div>

            {/* TAB 1: Poster Designer */}
            {activeTab === 'poster' && (
              <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Khổ giấy &amp; Định dạng Standee
                  </label>
                  <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                    {([
                      { id: 'A4', title: 'Khổ A4', desc: 'Treo tường / Kệ quầy' },
                      { id: 'A5', title: 'Khổ A5', desc: 'Đặt bàn nhỏ gọn' },
                      { id: 'MICA', title: 'Standee Mica', desc: 'Chữ A 15x21 cm' },
                    ] as const).map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setPaperFormat(fmt.id)}
                        className={`rounded-xl border p-3 text-left transition ${
                          paperFormat === fmt.id
                            ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/40'
                            : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {fmt.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {fmt.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Màu nhận diện thương hiệu
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-3">
                    {BRAND_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setBrandColor(c.hex)}
                        title={c.name}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          brandColor === c.hex
                            ? 'border-slate-900 bg-slate-100 font-semibold dark:border-white dark:bg-slate-800'
                            : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span className="text-slate-700 dark:text-slate-200">{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Tiêu đề chính Poster
                    </label>
                    <input
                      type="text"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Ghi chú phụ dưới tiêu đề
                    </label>
                    <input
                      type="text"
                      value={subline}
                      onChange={(e) => setSubline(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <label className="flex cursor-pointer items-center justify-between">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      Hiển thị huy hiệu Logo chi nhánh
                    </span>
                    <input
                      type="checkbox"
                      checked={showLogo}
                      onChange={(e) => setShowLogo(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      Hiển thị 4 góc căn khung camera
                    </span>
                    <input
                      type="checkbox"
                      checked={showCameraGuide}
                      onChange={(e) => setShowCameraGuide(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      Kèm thông tin Wi-Fi miễn phí cho khách chờ
                    </span>
                    <input
                      type="checkbox"
                      checked={showWifi}
                      onChange={(e) => setShowWifi(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </label>

                  {showWifi && (
                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Tên Wi-Fi (SSID)
                        </label>
                        <input
                          type="text"
                          value={wifiSsid}
                          onChange={(e) => setWifiSsid(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Mật khẩu Wi-Fi
                        </label>
                        <input
                          type="text"
                          value={wifiPass}
                          onChange={(e) => setWifiPass(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: QR Security (Static QR + Manual Rotate / Rotate on Session) */}
            {activeTab === 'security' && (
              <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start gap-3 rounded-xl bg-indigo-50/70 p-4 dark:bg-indigo-950/40">
                  <span className="material-symbols-outlined text-indigo-600 dark:text-indigo-400">
                    verified_user
                  </span>
                  <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      Cơ chế Mã QR Tĩnh thân thiện in ấn:
                    </strong>{' '}
                    Khác với mã xoay theo giây gây khó quét khi in giấy, QR-Wait dùng mã QR tĩnh cho từng hàng chờ. Khi cần ngăn khách cũ chụp ảnh lấy số từ xa, bạn có thể bấm đổi mã mới thủ công hoặc tự động đổi theo từng Ca làm việc.
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center dark:border-slate-700">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Mã QR Secret hiện tại
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-slate-900 dark:text-white">
                      {selectedQueue.qrSecret}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Cập nhật lần cuối: {selectedQueue.lastRotatedAt}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmRotateOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700"
                  >
                    <span className="material-symbols-outlined text-base">refresh</span>
                    Đổi mã QR mới ngay
                  </button>
                </div>

                <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Tự động đổi mã QR khi Mở Ca / Reset STT mới
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Khuyên dùng cho quầy hiển thị QR trên màn hình Kiosk/Tablet thay vì poster giấy cố định.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedQueue.rotateOnSession}
                    onChange={(e) => {
                      updateSelectedQueue({ rotateOnSession: e.target.checked });
                      showToast(
                        e.target.checked
                          ? 'Đã bật tự động đổi mã QR khi mở ca mới.'
                          : 'Đã tắt tự động đổi mã QR theo ca.'
                      );
                    }}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </label>
              </div>
            )}

            {/* TAB 3: GPS Geofencing */}
            {activeTab === 'gps' && (
              <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Yêu cầu kiểm tra Vị trí GPS khi khách tự Check-in
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Ngăn chặn việc gửi link QR cho bạn bè ở nhà lấy số hộ trước khi tới cửa hàng.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedQueue.gpsRequired}
                    onChange={(e) => {
                      updateSelectedQueue({ gpsRequired: e.target.checked });
                      showToast(
                        e.target.checked
                          ? 'Đã bật hàng rào GPS cho hàng chờ này.'
                          : 'Đã tắt kiểm tra GPS cho hàng chờ này.'
                      );
                    }}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </label>

                <div
                  className={`rounded-xl border border-slate-200 p-4 transition dark:border-slate-700 ${
                    selectedQueue.gpsRequired ? 'opacity-100' : 'pointer-events-none opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Bán kính cho phép quanh chi nhánh
                    </span>
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-sm font-bold text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                      {selectedQueue.gpsRadiusM} m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={500}
                    step={10}
                    value={selectedQueue.gpsRadiusM}
                    onChange={(e) =>
                      updateSelectedQueue({ gpsRadiusM: Number(e.target.value) })
                    }
                    className="mt-4 w-full accent-indigo-600"
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-400">
                    <span>30m (Siết chặt trong quán)</span>
                    <span>250m (Khu phố)</span>
                    <span>500m (Cả tòa nhà / TTTM)</span>
                  </div>
                </div>

                <div className="rounded-xl bg-amber-50 p-3.5 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  <strong>Lưu ý thực tế:</strong> Khách hàng tại quầy luôn có thể nhờ nhân viên tạo vé Walk-in trực tiếp trên Staff Panel nếu trình duyệt từ chối quyền định vị.
                </div>
              </div>
            )}
          </div>

          {/* Right Live Poster Preview Column (5 cols) */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Xem trước Poster ({paperFormat})
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  Live Vector SVG
                </span>
              </div>

              {/* A4/A5 Poster Canvas */}
              <div
                ref={posterWrapRef}
                className="mx-auto flex aspect-[1/1.414] w-full max-w-[380px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg"
              >
                {/* Top Header */}
                <div>
                  {showLogo && (
                    <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: brandColor }}
                      />
                      <span>{branchName}</span>
                    </div>
                  )}
                  <h2
                    className="font-headline text-xl font-extrabold tracking-tight"
                    style={{ color: brandColor }}
                  >
                    {headline || 'QUÉT MÃ LẤY SỐ'}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {subline}
                  </p>
                </div>

                {/* QR Block */}
                <div className="my-auto flex flex-col items-center">
                  <div className="relative rounded-2xl border-2 border-slate-100 bg-white p-4 shadow-sm">
                    {showCameraGuide && (
                      <>
                        <span
                          className="absolute left-2 top-2 h-4 w-4 rounded-tl border-l-4 border-t-4"
                          style={{ borderColor: brandColor }}
                        />
                        <span
                          className="absolute right-2 top-2 h-4 w-4 rounded-tr border-r-4 border-t-4"
                          style={{ borderColor: brandColor }}
                        />
                        <span
                          className="absolute bottom-2 left-2 h-4 w-4 rounded-bl border-b-4 border-l-4"
                          style={{ borderColor: brandColor }}
                        />
                        <span
                          className="absolute bottom-2 right-2 h-4 w-4 rounded-br border-b-4 border-r-4"
                          style={{ borderColor: brandColor }}
                        />
                      </>
                    )}
                    <QRCodeSVG
                      value={checkinUrl}
                      size={188}
                      fgColor={brandColor}
                      bgColor="#FFFFFF"
                      level="M"
                    />
                  </div>
                  <div
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold text-white"
                    style={{ backgroundColor: brandColor }}
                  >
                    <span>Hàng chờ {selectedQueue.prefix}:</span>
                    <span>{selectedQueue.name}</span>
                  </div>
                </div>

                {/* Bottom Wi-Fi & Footer */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  {showWifi && (
                    <div className="flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                      <span className="material-symbols-outlined text-sm text-slate-500">
                        wifi
                      </span>
                      <span>
                        Wi-Fi: <strong>{wifiSsid}</strong> — Pass:{' '}
                        <strong className="font-mono">{wifiPass}</strong>
                      </span>
                    </div>
                  )}
                  <div className="text-[10px] font-medium text-slate-400">
                    Powered by QR-Wait • Zero-PII Check-in
                  </div>
                </div>
              </div>

              {/* Action buttons under preview */}
              <div className="mx-auto grid max-w-[380px] grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <span className="material-symbols-outlined text-base">download</span>
                  Tải SVG Vector
                </button>
                <a
                  href={`/c/${selectedQueue.qrSecret}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700"
                >
                  <span className="material-symbols-outlined text-base">open_in_new</span>
                  Mở thử trang Quét
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Confirm Rotate QR Modal */}
        {confirmRotateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3 text-rose-600">
                <span className="material-symbols-outlined text-2xl">warning</span>
                <h3 className="font-headline text-lg font-bold text-slate-900 dark:text-white">
                  Xác nhận đổi mã QR mới?
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Mã QR hiện tại (<code className="font-mono">{selectedQueue.qrSecret}</code>) sẽ{' '}
                <strong>ngừng hoạt động ngay lập tức</strong>. Bạn cần in lại poster mới hoặc cập nhật màn hình Kiosk cho hàng chờ{' '}
                <strong>{selectedQueue.name}</strong>.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmRotateOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRotate}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  Đổi mã QR ngay
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
