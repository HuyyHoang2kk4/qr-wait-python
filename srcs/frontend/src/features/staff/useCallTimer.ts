import { useEffect, useState } from 'react';

/**
 * Bộ đếm thời gian 2 phút khi gọi khách cho màn hình Nhân viên SCR-05 (BRL-011).
 * Lưu ý: Chỉ mang tính chỉ báo trực quan, KHÔNG BAO GIỜ khóa nút Vắng mặt hay Gọi tiếp theo.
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
