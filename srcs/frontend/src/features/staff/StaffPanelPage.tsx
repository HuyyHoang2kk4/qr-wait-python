/**
 * SCR-05: One-Tap Staff Calling Panel (STAFF, MANAGER, OWNER)
 * TODO:
 * 1. Enforce Counter selection before enabling Call Next (`ERR_COUNTER_REQUIRED`).
 * 2. Display 2-min visual indicator using `useCallTimer` without locking buttons (BRL-011).
 * 3. Subscribe `/topic/staff/{branchId}` for STAFF_QUEUE_UPDATED, STAFF_CUSTOMER_ACK, STAFF_USER_REVOKED.
 * 4. Include Walk-in modal (M9), Transfer modal (FR-030), and 15-min No-Show Restore tab (FR-032).
 */
export default function StaffPanelPage() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Staff Calling Panel (SCR-05)</h1>
      <p className="mt-2 text-slate-500">TODO: Implement 1-tap calling panel, 2-min visual timer & Walk-in.</p>
    </main>
  );
}
