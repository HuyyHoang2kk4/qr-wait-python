/**
 * SCR-06: Customer Check-in Form (Public Mobile)
 * TODO:
 * 1. Read `qrToken` from route param & `getOrCreateDeviceToken()`.
 * 2. Call `checkinApi.getContext(qrToken, deviceToken)`; if `activeTicketId` present -> redirect `/ticket/${activeTicketId}` (BRL-009).
 * 3. If `isGeoEnabled`, request GPS via `navigator.geolocation.getCurrentPosition`.
 * 4. Validate mandatory `displayName` (2..30 chars) & `partySize` within [min, max].
 */
export default function CheckinPage() {
  return (
    <main className="mx-auto min-h-screen max-w-md p-4">
      <h1 className="text-2xl font-bold">Lấy số thứ tự (SCR-06)</h1>
      <p className="mt-2 text-slate-500">TODO: Implement SCR-06 Zero-PII Check-in & GPS validation.</p>
    </main>
  );
}
