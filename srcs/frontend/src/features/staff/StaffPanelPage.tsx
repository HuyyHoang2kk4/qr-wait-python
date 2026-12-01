/**
 * SCR-05: Bảng Gọi số 1 chạm cho Nhân viên (STAFF, MANAGER, OWNER)
 * CẦN LÀM:
 * 1. Bắt buộc chọn Quầy trực trước khi bấm Gọi tiếp theo (`ERR_COUNTER_REQUIRED`).
 * 2. Hiển thị đồng hồ 2 phút bằng hook `useCallTimer` nhưng không khóa nút bấm (BRL-011).
 * 3. Lắng nghe kênh `/topic/staff/{branchId}` để nhận STAFF_QUEUE_UPDATED, STAFF_CUSTOMER_ACK, STAFF_USER_REVOKED.
 * 4. Làm hộp thoại thêm khách vãng lai (M9), chuyển quầy (FR-030), và tab Phục hồi vé vắng mặt trong 15p (FR-032).
 */
export default function StaffPanelPage() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Bảng điều khiển Nhân viên (SCR-05)</h1>
      <p className="mt-2 text-slate-500">CẦN LÀM: Hoàn thiện thao tác gọi số 1 chạm, đồng hồ 2 phút & khách Walk-in.</p>
    </main>
  );
}
