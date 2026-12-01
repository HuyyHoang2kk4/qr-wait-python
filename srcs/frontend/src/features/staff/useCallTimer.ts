import { useEffect, useState } from 'react';

/**
 * 2-minute visual call timer hook for SCR-05 Staff Panel (BRL-011).
 * NEVER blocks Staff buttons (No-Show / Call Next remain enabled at all times).
 */
export function useCallTimer(calledAtIso: string | null) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!calledAtIso) {
      setElapsedSeconds(0);
      return;
    }
    const update = () => {
      const diffSec = Math.max(0, Math.floor((Date.now() - Date.parse(calledAtIso)) / 1000));
      setElapsedSeconds(diffSec);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [calledAtIso]);

  const remainingSeconds = Math.max(0, 120 - elapsedSeconds);
  const isOverdue = elapsedSeconds >= 120;

  return { elapsedSeconds, remainingSeconds, isOverdue };
}
