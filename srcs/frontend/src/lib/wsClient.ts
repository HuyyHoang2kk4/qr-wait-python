export type WsEventHandler = (payload: Record<string, unknown>) => void;

/**
 * Native WebSocket JSON Pub/Sub client connecting to `/ws-qrwait`
 * with 3-second auto-reconnect (NFR-005).
 */
export class QrWaitWsClient {
  private socket: WebSocket | null = null;
  private listeners = new Map<string, Set<WsEventHandler>>();
  private reconnectTimer: number | null = null;
  private shouldReconnect = false;

  connect(): void {
    this.shouldReconnect = true;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl =
      import.meta.env.VITE_WS_URL || `${protocol}//${window.location.host}/ws-qrwait`;

    this.socket = new WebSocket(wsUrl);
    this.socket.onopen = () => {
      for (const topic of this.listeners.keys()) {
        this.sendFrame({ action: 'subscribe', topic });
      }
    };
    this.socket.onmessage = (event) => {
      const msg = JSON.parse(event.data) as { topic?: string; payload?: Record<string, unknown> };
      if (msg.topic && msg.payload) {
        this.listeners.get(msg.topic)?.forEach((handler) => handler(msg.payload!));
      }
    };
    this.socket.onclose = () => {
      if (this.shouldReconnect) {
        this.reconnectTimer = window.setTimeout(() => this.connect(), 3000);
      }
    };
  }

  disconnect(): void {
    this.shouldReconnect = false;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
    }
    this.socket?.close();
    this.socket = null;
  }

  subscribe(topic: string, handler: WsEventHandler): () => void {
    if (!this.listeners.has(topic)) {
      this.listeners.set(topic, new Set());
      if (this.socket?.readyState === WebSocket.OPEN) {
        this.sendFrame({ action: 'subscribe', topic });
      }
    }
    this.listeners.get(topic)!.add(handler);
    return () => {
      const set = this.listeners.get(topic);
      set?.delete(handler);
      if (set && set.size === 0) {
        this.listeners.delete(topic);
        if (this.socket?.readyState === WebSocket.OPEN) {
          this.sendFrame({ action: 'unsubscribe', topic });
        }
      }
    };
  }

  private sendFrame(frame: Record<string, unknown>): void {
    this.socket?.send(JSON.stringify(frame));
  }
}

export const wsClient = new QrWaitWsClient();
