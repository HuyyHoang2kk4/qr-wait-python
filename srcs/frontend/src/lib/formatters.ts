/**
 * Format seconds into MM:SS countdown/elapsed string (e.g., 02:00, 15:00).
 */
export function formatMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Spell out ticket number for Vietnamese TTS (e.g., "#A-025" -> "A 0 2 5").
 */
export function spellOutTicketNumber(ticketNumber: string): string {
  return ticketNumber
    .replace('#', '')
    .replace('-', ' ')
    .split('')
    .filter((ch) => ch.trim() !== '')
    .join(' ');
}
