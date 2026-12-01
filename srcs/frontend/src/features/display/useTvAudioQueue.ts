import { useCallback, useRef, useState } from 'react';
import { spellOutTicketNumber } from '@/lib/formatters';

export interface TvAnnouncementItem {
  id: string;
  ticketNumber: string;
  displayName: string;
  counterName: string;
  ttsEnabled: boolean;
}

/**
 * Sequential FIFO Audio Queue for SCR-08 TV Display (Detailed Design Section 5.6).
 * Plays `/sounds/ding-dong.mp3` first, then optional Vietnamese TTS (`vi-VN`) without overlap.
 */
export function useTvAudioQueue(localTtsSwitch: boolean) {
  const queueRef = useRef<TvAnnouncementItem[]>([]);
  const isPlayingRef = useRef(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  const unlockAudio = useCallback(() => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      void ctx.resume();
    }
    window.speechSynthesis?.cancel();
    setAudioUnlocked(true);
  }, []);

  const processNext = useCallback(async () => {
    const nextItem = queueRef.current.shift();
    if (!nextItem) {
      isPlayingRef.current = false;
      return;
    }
    isPlayingRef.current = true;

    // Step A: Play Ding Dong chime with 1.5s safety timeout
    await new Promise<void>((resolve) => {
      const audio = new Audio('/sounds/ding-dong.mp3');
      const timer = window.setTimeout(resolve, 1500);
      audio.onended = () => {
        window.clearTimeout(timer);
        resolve();
      };
      audio.onerror = () => {
        window.clearTimeout(timer);
        resolve();
      };
      void audio.play().catch(() => {
        window.clearTimeout(timer);
        resolve();
      });
    });

    // Step B: Play TTS if both branch & local switch are enabled
    if (nextItem.ttsEnabled && localTtsSwitch && 'speechSynthesis' in window) {
      await new Promise<void>((resolve) => {
        const spokenNumber = spellOutTicketNumber(nextItem.ticketNumber);
        const utterance = new SpeechSynthesisUtterance(
          `Xin mời khách hàng số ${spokenNumber}, ${nextItem.displayName}, đến ${nextItem.counterName}`
        );
        utterance.lang = 'vi-VN';
        utterance.rate = 0.95;
        const timer = window.setTimeout(resolve, 8000);
        utterance.onend = () => {
          window.clearTimeout(timer);
          resolve();
        };
        utterance.onerror = () => {
          window.clearTimeout(timer);
          resolve();
        };
        window.speechSynthesis.speak(utterance);
      });
    }

    await processNext();
  }, [localTtsSwitch]);

  const enqueueAnnouncement = useCallback(
    (item: TvAnnouncementItem) => {
      queueRef.current.push(item);
      if (!isPlayingRef.current) {
        void processNext();
      }
    },
    [processNext]
  );

  return { audioUnlocked, unlockAudio, enqueueAnnouncement };
}
