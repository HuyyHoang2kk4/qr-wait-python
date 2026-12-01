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
 * Hàng đợi phát âm thanh tuần tự FIFO cho màn hình TV Display SCR-08 (Thiết kế chi tiết Mục 5.6).
 * Phát chuông `/sounds/ding-dong.mp3` trước, sau đó đọc loa tiếng Việt (`vi-VN`) lần lượt không bị đè tiếng.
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

    // Bước A: Phát chuông Ding Dong (tự qua bước sau tối đa 1.5 giây để tránh kẹt)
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

    // Bước B: Đọc giọng nói TTS nếu cả chi nhánh và công tắc trên TV đều đang BẬT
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
