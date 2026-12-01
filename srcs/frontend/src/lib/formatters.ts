/**
 * Định dạng số giây thành chuỗi MM:SS để đếm giờ (ví dụ: 02:00, 15:00).
 */
export function formatMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Tách từng ký tự số vé để giọng đọc TTS tiếng Việt đọc rõ từng chữ số (ví dụ: "#A-025" -> "A 0 2 5").
 */
export function spellOutTicketNumber(ticketNumber: string): string {
  return ticketNumber
    .replace('#', '')
    .replace('-', ' ')
    .split('')
    .filter((ch) => ch.trim() !== '')
    .join(' ');
}
