/**
 * SCR-04: Quản lý Hàng chờ & Quầy phục vụ (OWNER, MANAGER)
 * CẦN LÀM: Thêm hộp thoại xác nhận 'Mở phiên mới (Reset 001)' có cảnh báo chuyển vé tồn sang EXPIRED (BRL-010).
 */
export default function QueuesPage() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Quản lý Hàng chờ & Quầy (SCR-04)</h1>
      <p className="mt-2 text-slate-500">CẦN LÀM: Thêm/sửa Hàng chờ, đổi trạng thái Mở/Tạm dừng/Đóng, gán Quầy & Reset phiên.</p>
    </main>
  );
}
