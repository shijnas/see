import { useEffect } from 'react';
import { wsClient } from '../services/websocket';

export const useWebSocket = (type: string, handler: (data: any) => void) => {
  useEffect(() => {
    const unsubscribe = wsClient.on(type, handler);
    return () => unsubscribe();
  }, [type, handler]);
};
