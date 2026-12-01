/**
 * SCR-06: Form Khách hàng Quét mã QR Lấy số (Công khai trên di động)
 * CẦN LÀM:
 * 1. Đọc `qrToken` từ URL và lấy `getOrCreateDeviceToken()`.
 * 2. Gọi `checkinApi.getContext(qrToken, deviceToken)`; nếu đã có `activeTicketId` -> tự chuyển sang `/ticket/${activeTicketId}` (BRL-009).
 * 3. Nếu chi nhánh bật GPS (`isGeoEnabled`), xin tọa độ qua `navigator.geolocation.getCurrentPosition`.
 * 4. Kiểm tra bắt buộc nhập Tên (2..30 ký tự) & số người trong khoảng [min, max].
 */
export default function CheckinPage() {
  return (
    <main className="mx-auto min-h-screen max-w-md p-4">
      <h1 className="text-2xl font-bold">Lấy số thứ tự (SCR-06)</h1>
      <p className="mt-2 text-slate-500">CẦN LÀM: Hoàn thiện form lấy số không thu thập SĐT (Zero-PII) & kiểm tra GPS.</p>
    </main>
  );
}
