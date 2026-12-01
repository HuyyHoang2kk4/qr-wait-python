/**
 * TicketBadge: Enforce `whitespace-nowrap tabular-nums` so ticket codes like `#A-025`
 * never wrap across lines (Detailed Design Section 3.2).
 */
export function TicketBadge({ ticketNumber }: { ticketNumber: string }) {
  return (
    <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 font-semibold text-primary whitespace-nowrap tabular-nums dark:bg-indigo-950 dark:text-indigo-300">
      #{ticketNumber}
    </span>
  );
}
