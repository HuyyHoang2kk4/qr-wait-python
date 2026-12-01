import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useParams } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useTvAudioQueue } from './useTvAudioQueue';

interface ServingCard {
  counterName: string;
  queueTag: string;
  ticketNumber: string;
  displayName: string;
  partySize: number;
  statusText: string;
  isHighlighted?: boolean;
}

const INITIAL_SERVING: ServingCard[] = [
  {
    counterName: 'Quầy 01',
    queueTag: 'Bàn chính (Ưu tiên)',
    ticketNumber: 'A-025',
    displayName: 'Nguyễn Văn A',
    partySize: 4,
    statusText: 'Lần gọi 1',
    isHighlighted: true,
  },
  {
    counterName: 'Quầy 02',
    queueTag: 'Bàn 1–4 người',
    ticketNumber: 'B-008',
    displayName: 'Trần Thị Lan',
    partySize: 2,
    statusText: 'Đang vào quầy',
  },
  {
    counterName: 'Quầy 03',
    queueTag: 'Khách nhóm đông (>5)',
    ticketNumber: 'A-024',
    displayName: 'Phạm Gia Khiêm',
    partySize: 5,
    statusText: 'Đang gọi',
  },
];

const RECENT_CALLED = [
  { ticketNumber: 'A-023', name: 'Lê Minh Khang', ago: 'Cách đây 2 phút', counter: 'Quầy 01' },
  { ticketNumber: 'B-007', name: 'Hoàng Yến', ago: 'Cách đây 5 phút', counter: 'Quầy 02' },
  { ticketNumber: 'A-022', name: 'Vũ Minh Tuấn', ago: 'Cách đây 7 phút', counter: 'Quầy 01' },
  { ticketNumber: 'A-021', name: 'Đặng Thu Trang', ago: 'Cách đây 11 phút', counter: 'Quầy 03' },
];

/**
 * SCR-08: Màn hình TV Sảnh chờ Công cộng (Bám sát SCR-08_Public_TV_Display.html)
 * Mặc định Light Mode + nút chuyển Sáng/Tối + Audio Queue Ding Dong + TTS tiếng Việt.
 */
export default function TvDisplayPage() {
  const { screenToken } = useParams();
  const [localTtsEnabled, setLocalTtsEnabled] = useState(true);
  const [servingCards, setServingCards] = useState<ServingCard[]>(INITIAL_SERVING);
  const [demoSeq, setDemoSeq] = useState(26);
  const [now, setNow] = useState(() => new Date());

  const { audioUnlocked, unlockAudio, enqueueAnnouncement } = useTvAudioQueue(localTtsEnabled);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  const secs = String(now.getSeconds()).padStart(2, '0');
  const dateLabel = now.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const handleTestAnnounce = () => {
    if (!audioUnlocked) unlockAudio();
    const ticketCode = `A-${String(demoSeq).padStart(3, '0')}`;
    setDemoSeq((n) => n + 1);
    setServingCards((prev) => [
      {
        ...prev[0],
        ticketNumber: ticketCode,
        displayName: 'Khách hàng Mới',
        isHighlighted: true,
      },
      ...prev.slice(1).map((c) => ({ ...c, isHighlighted: false })),
    ]);
    enqueueAnnouncement({
      id: `${Date.now()}`,
      ticketNumber: `#${ticketCode}`,
      displayName: 'Khách hàng Mới',
      counterName: 'Quầy 01',
      ttsEnabled: localTtsEnabled,
    });
  };

  const checkinUrl = `${window.location.origin}/c/${screenToken || 'demo-qr'}`;

  return (
    <div className="flex min-h-screen w-screen flex-col justify-between overflow-x-hidden bg-[#F8FAFC] p-4 font-sans text-slate-800 select-none sm:p-6 dark:bg-[#0F172A] dark:text-slate-100">
      {/* TOP HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white/95 px-6 py-4 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md">
            <span className="material-symbols-outlined text-2xl">qr_code_2</span>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                QR-WAIT
              </span>
              <span className="rounded border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
                Hệ thống gọi số
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="material-symbols-outlined text-sm text-indigo-600">location_on</span>
              Chi nhánh Quận 1 • Sảnh Khách Chờ Chính
            </p>
          </div>
        </div>

        {/* Audio & Theme Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <span className="material-symbols-outlined text-base text-amber-500">
              notifications_active
            </span>
            <span>
              Ding Dong: <span className="font-bold text-emerald-600">Bật</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setLocalTtsEnabled((v) => !v)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <span className="material-symbols-outlined text-base text-indigo-600">
              record_voice_over
            </span>
            <span>
              Giọng đọc TTS:{' '}
              <span className={localTtsEnabled ? 'font-bold text-emerald-600' : 'font-bold text-rose-600'}>
                {localTtsEnabled ? 'Bật' : 'Tắt'}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={unlockAudio}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold shadow-sm transition-all ${
              audioUnlocked
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            <span className="material-symbols-outlined text-base">volume_up</span>
            <span>{audioUnlocked ? 'Âm thanh đã bật' : 'Kích hoạt âm thanh'}</span>
          </button>

          <button
            type="button"
            onClick={handleTestAnnounce}
            className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300"
          >
            <span className="material-symbols-outlined text-base">campaign</span>
            <span>Gọi thử số mới</span>
          </button>

          <ThemeToggle />
        </div>

        {/* Digital Clock */}
        <div className="flex items-center gap-4 text-right">
          <div className="hidden border-r border-slate-200 pr-4 sm:block dark:border-slate-700">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Hôm nay</p>
            <p className="text-xs font-bold capitalize text-slate-700 dark:text-slate-300">
              {dateLabel}
            </p>
          </div>
          <div className="flex items-center gap-0.5 font-mono text-3xl font-black tracking-tight text-slate-900 tabular-nums dark:text-white">
            <span>
              {hours}:{mins}
            </span>
            <span className="animate-pulse text-indigo-600 dark:text-indigo-400">:</span>
            <span className="text-indigo-600 dark:text-indigo-400">{secs}</span>
          </div>
        </div>
      </header>

      {/* MAIN BODY */}
      <main className="my-5 grid flex-1 grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: SERVING COUNTERS */}
        <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="h-7 w-3 rounded-full bg-indigo-600" />
              <h2 className="flex flex-wrap items-center gap-3 text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
                ĐANG PHỤC VỤ
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold normal-case text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
                  Mời quý khách đến đúng quầy tiếp nhận
                </span>
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
              {servingCards.length} Quầy đang hoạt động
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4 pt-5">
            {servingCards.map((card) => (
              <div
                key={card.counterName}
                className={`relative flex flex-col items-center justify-between gap-4 rounded-2xl p-5 transition-all sm:flex-row ${
                  card.isHighlighted
                    ? 'border-2 border-indigo-600 bg-gradient-to-r from-indigo-50/70 to-white shadow-md dark:from-indigo-950/60 dark:to-slate-900'
                    : 'border border-slate-200 bg-slate-50/70 shadow-sm dark:border-slate-800 dark:bg-slate-800/60'
                }`}
              >
                {card.isHighlighted && (
                  <div className="absolute -top-3 left-6 flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white shadow">
                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                    VỪA GỌI MỚI NHẤT
                  </div>
                )}

                <div className="w-full text-center sm:w-1/4 sm:text-left">
                  <span className="mb-0.5 block text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                    Khu vực tiếp nhận
                  </span>
                  <div className="text-3xl font-black text-slate-900 dark:text-white">
                    {card.counterName}
                  </div>
                  <span className="mt-1.5 inline-flex items-center rounded border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    ● {card.queueTag}
                  </span>
                </div>

                <div className="flex-1 border-slate-200 px-6 text-center sm:border-x dark:border-slate-700">
                  <span className="mb-0.5 block text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    SỐ THỨ TỰ
                  </span>
                  <div className="inline-flex items-center justify-center whitespace-nowrap font-mono text-5xl font-black tracking-tight text-indigo-600 tabular-nums sm:text-6xl dark:text-indigo-400">
                    #{card.ticketNumber}
                  </div>
                </div>

                <div className="w-full text-center sm:w-1/3 sm:pl-4 sm:text-right">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Khách hàng
                  </span>
                  <div className="mt-0.5 truncate text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {card.displayName}
                  </div>
                  <p className="mt-1 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 sm:justify-end dark:text-slate-400">
                    <span>Nhóm {card.partySize} người</span>
                    <span>•</span>
                    <span className="rounded bg-indigo-50 px-2 py-0.5 font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                      {card.statusText}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT: RECENT CALLED + LIVE QR */}
        <aside className="flex flex-col justify-between gap-5 lg:col-span-4">
          <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="h-5 w-2 rounded-full bg-indigo-600" />
                <h3 className="text-base font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
                  VỪA GỌI GẦN ĐÂY
                </h3>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                4 Lượt trước
              </span>
            </div>

            <div className="mt-3 grid flex-1 grid-cols-1 gap-2">
              {RECENT_CALLED.map((item) => (
                <div
                  key={item.ticketNumber}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/70"
                >
                  <div className="flex items-center gap-3">
                    <span className="whitespace-nowrap font-mono text-xl font-black text-indigo-700 tabular-nums dark:text-indigo-400">
                      #{item.ticketNumber}
                    </span>
                    <div>
                      <p className="max-w-[140px] truncate text-xs font-bold text-slate-900 dark:text-white">
                        {item.name}
                      </p>
                      <p className="text-[10px] text-slate-400">{item.ago}</p>
                    </div>
                  </div>
                  <span className="rounded border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-bold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    {item.counter}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex w-full items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                MÃ QR VÀO HÀNG CHỜ
              </span>
              <span className="text-[11px] font-semibold text-slate-400">Tại sảnh chờ</span>
            </div>
            <div className="my-3 flex w-full items-center justify-center gap-4">
              <div className="shrink-0 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm">
                <QRCodeSVG value={checkinUrl} size={108} fgColor="#0F172A" />
              </div>
              <div className="flex-1 text-left">
                <h4 className="text-base font-extrabold leading-snug tracking-tight text-slate-900 dark:text-white">
                  Quét mã để lấy số thứ tự
                </h4>
                <p className="mt-1 text-[11px] font-medium leading-relaxed text-slate-500 dark:text-slate-400">
                  Dùng camera điện thoại quét mã theo dõi trực tiếp, không cần tải app.
                </p>
              </div>
            </div>
            <div className="flex w-full items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span className="flex items-center gap-1 font-medium">
                <span className="material-symbols-outlined text-xs text-indigo-600">verified</span>
                Mã QR hiện hành
              </span>
              <span>Cập nhật theo phiên</span>
            </div>
          </div>
        </aside>
      </main>

      {/* BOTTOM FOOTER */}
      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-6 py-3 text-xs font-medium text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span className="rounded border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
            Lưu ý
          </span>
          <span>
            Quý khách vui lòng chuẩn bị sẵn màn hình điện thoại khi đến lượt. Vé quá hạn 15 phút sẽ
            tự động hủy.
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono">
          <span>
            Đang chờ: <b className="font-sans font-bold text-slate-900 dark:text-white">12 nhóm</b>
          </span>
          <span>•</span>
          <span>
            Chờ TB: <b className="font-sans font-bold text-indigo-600 dark:text-indigo-400">~10 phút</b>
          </span>
        </div>
      </footer>
    </div>
  );
}
