/**
 * SCR-03: Bảng điều khiển Tổng quan (OWNER, MANAGER)
 * CẦN LÀM: Lắng nghe kênh `/topic/staff/{branchId}` để cập nhật số liệu trực tiếp + bộ lọc chi nhánh + nút Sáng/Tối.
 */
export default function DashboardPage() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Tổng quan Vận hành (SCR-03)</h1>
      <p className="mt-2 text-slate-500">CẦN LÀM: Hiển thị thẻ chỉ số chi nhánh và trạng thái hàng chờ trực tiếp.</p>
    </main>
  );
}
