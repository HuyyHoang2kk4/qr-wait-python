/**
 * SCR-07a..d: Live Tracking (WAITING / CALLED / NO_SHOW / CANCELLED)
 * TODO:
 * 1. Subscribe `/topic/ticket/{ticketId}` and `/topic/queue/{queueId}`.
 * 2. Switch UI state smoothly between WAITING, CALLED (vibrate + chime + ACK button),
 *    NO_SHOW (15-min countdown from `cancelScheduledAt - serverNow`), and CANCELLED/EXPIRED.
 */
export default function LiveTrackingPage() {
  return (
    <main className="mx-auto min-h-screen max-w-md p-4">
      <h1 className="text-2xl font-bold">Theo dõi lượt chờ (SCR-07)</h1>
      <p className="mt-2 text-slate-500">TODO: Implement SCR-07 Live Tracking states & 2-way ACK.</p>
    </main>
  );
}
