import { ThemeToggle } from '@/components/ui/ThemeToggle';

/**
 * SCR-08: Màn hình TV Display công cộng (Mặc định Light Mode + nút Sáng/Tối + Hàng đợi âm thanh)
 * CẦN LÀM:
 * 1. Tải dữ liệu ban đầu qua `displayApi.getBootstrap(screenToken)`.
 * 2. Lắng nghe `/topic/branch/{branchId}/tv` nhận sự kiện TV_CALL_ANNOUNCE, TV_STATE_SYNC, TV_QR_ROTATED, TV_TTS_TOGGLED.
 * 3. Gắn hook `useTvAudioQueue` + nút 'Kích hoạt âm thanh' + công tắc Bật/Tắt đọc TTS.
 */
export default function TvDisplayPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] p-6 dark:bg-[#0F172A]">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Màn hình TV Sảnh chờ (SCR-08)</h1>
        <ThemeToggle />
      </header>
      <p className="mt-4 text-slate-500">
        CẦN LÀM: Hiển thị thẻ số đang gọi tại các quầy, danh sách vừa gọi, mã QR lấy số & loa thông báo.
      </p>
    </main>
  );
}
