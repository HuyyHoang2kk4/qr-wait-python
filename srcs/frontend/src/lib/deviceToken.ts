const DEVICE_TOKEN_KEY = 'qrwait_device_token';

/**
 * Lấy hoặc tự tạo mã UUID v4 ngẫu nhiên cho trình duyệt khách hàng lưu trong localStorage (Zero-PII NFR-006, BRL-009).
 */
export function getOrCreateDeviceToken(): string {
  let token = localStorage.getItem(DEVICE_TOKEN_KEY);
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(DEVICE_TOKEN_KEY, token);
  }
  return token;
}
