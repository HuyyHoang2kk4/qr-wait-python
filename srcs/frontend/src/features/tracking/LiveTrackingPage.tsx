/**
 * SCR-07a..d: Màn hình Khách hàng Theo dõi Lượt chờ (WAITING / CALLED / NO_SHOW / CANCELLED)
 * CẦN LÀM:
 * 1. Lắng nghe kênh `/topic/ticket/{ticketId}` và `/topic/queue/{queueId}`.
 * 2. Tự đổi giao diện theo trạng thái: WAITING, CALLED (rung + chuông + nút 'Tôi đang đến'),
 *    NO_SHOW (đếm ngược 15 phút từ `cancelScheduledAt - serverNow`), và CANCELLED/EXPIRED.
 */
export default function LiveTrackingPage() {
  return (
    <main className="mx-auto min-h-screen max-w-md p-4">
      <h1 className="text-2xl font-bold">Theo dõi lượt chờ (SCR-07)</h1>
      <p className="mt-2 text-slate-500">CẦN LÀM: Hoàn thiện 4 trạng thái theo dõi & nút xác nhận đã tới.</p>
    </main>
  );
}
