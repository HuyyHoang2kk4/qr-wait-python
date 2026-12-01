/**
 * TicketBadge: Bắt buộc gắn `whitespace-nowrap tabular-nums` để mã vé (như `#A-025`)
 * không bao giờ bị xuống dòng giữa chữ và số (Thiết kế chi tiết Mục 3.2).
 */
export function TicketBadge({ ticketNumber }: { ticketNumber: string }) {
  return (
    <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 font-semibold text-primary whitespace-nowrap tabular-nums dark:bg-indigo-950 dark:text-indigo-300">
      #{ticketNumber}
    </span>
  );
}
