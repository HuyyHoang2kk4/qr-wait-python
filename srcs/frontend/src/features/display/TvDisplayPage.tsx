import { ThemeToggle } from '@/components/ui/ThemeToggle';

/**
 * SCR-08: Public Fullscreen TV Display (Light Mode default + Sun/Moon toggle + Audio Queue)
 * TODO:
 * 1. Load bootstrap via `displayApi.getBootstrap(screenToken)`.
 * 2. Subscribe `/topic/branch/{branchId}/tv` for TV_CALL_ANNOUNCE, TV_STATE_SYNC, TV_QR_ROTATED, TV_TTS_TOGGLED.
 * 3. Wire `useTvAudioQueue` + Unlock Audio button + TTS on/off switch.
 */
export default function TvDisplayPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] p-6 dark:bg-[#0F172A]">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Public TV Display (SCR-08)</h1>
        <ThemeToggle />
      </header>
      <p className="mt-4 text-slate-500">
        TODO: Implement Serving Cards, Recent Called list, Live QR display & Audio Queue.
      </p>
    </main>
  );
}
