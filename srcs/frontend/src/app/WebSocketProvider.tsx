import React, { createContext, useContext, useEffect } from 'react';
import { wsClient, QrWaitWsClient } from '@/lib/wsClient';

const WebSocketContext = createContext<QrWaitWsClient>(wsClient);

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    wsClient.connect();
    return () => wsClient.disconnect();
  }, []);

  return <WebSocketContext.Provider value={wsClient}>{children}</WebSocketContext.Provider>;
}

export function useWebSocketClient(): QrWaitWsClient {
  return useContext(WebSocketContext);
}
