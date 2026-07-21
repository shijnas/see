type MessageHandler = (data: any) => void;

class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private handlers: Map<string, MessageHandler[]> = new Map();

  constructor(url: string) {
    this.url = url;
  }

  connect() {
    try {
      this.ws = new WebSocket(this.url);
      
      this.ws.onopen = () => {
        console.log('[WebSocket] Connected to AI backend');
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const eventType = data.event || data.type || 'message';
          const typeHandlers = this.handlers.get(eventType) || [];
          typeHandlers.forEach(handler => handler(data));
          
          // Also call wildcards if any
          const anyHandlers = this.handlers.get('*') || [];
          anyHandlers.forEach(handler => handler(data));
        } catch (e) {
          console.error('[WebSocket] Message parse error:', e);
        }
      };

      this.ws.onclose = () => {
        console.log('[WebSocket] Disconnected, reconnecting...');
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('[WebSocket] Connection error:', error);
      };
    } catch (error) {
      console.error('[WebSocket] Setup error:', error);
      this.attemptReconnect();
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => this.connect(), Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 5000));
    }
  }

  on(type: string, handler: MessageHandler) {
    const typeHandlers = this.handlers.get(type) || [];
    this.handlers.set(type, [...typeHandlers, handler]);
    return () => this.off(type, handler);
  }

  off(type: string, handler: MessageHandler) {
    const typeHandlers = this.handlers.get(type) || [];
    this.handlers.set(type, typeHandlers.filter(h => h !== handler));
  }

  send(action: string, payload: any = {}) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ action, ...payload }));
    }
  }
}

export const wsClient = new WebSocketClient('ws://127.0.0.1:8420/ws');
