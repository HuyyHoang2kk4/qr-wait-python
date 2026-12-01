const DEVICE_TOKEN_KEY = 'qrwait_device_token';

/**
 * Retrieve or generate persistent anonymous UUID v4 device_token in localStorage (Zero-PII NFR-006, BRL-009).
 */
export function getOrCreateDeviceToken(): string {
  let token = localStorage.getItem(DEVICE_TOKEN_KEY);
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(DEVICE_TOKEN_KEY, token);
  }
  return token;
}
