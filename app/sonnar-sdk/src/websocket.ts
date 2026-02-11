import { SonnarEvent } from './types';

export class SonnarWebSocket {
  private url: string;
  private apiKey: string;
  private ws?: WebSocket;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private messageQueue: SonnarEvent[] = [];

  constructor(url: string, apiKey: string) {
    this.url = url;
    this.apiKey = apiKey;
    this.connect();
  }

  // Connect to WebSocket
  private connect(): void {
    if (typeof WebSocket === 'undefined') return;

    try {
      this.ws = new WebSocket(`${this.url}?apiKey=${this.apiKey}`);

      this.ws.onopen = () => {
        console.log('SONNAR WebSocket connected');
        this.reconnectAttempts = 0;
        this.flushQueue();
      };

      this.ws.onclose = () => {
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('SONNAR WebSocket error:', error);
      };

      this.ws.onmessage = (event) => {
        this.handleMessage(event.data);
      };
    } catch (error) {
      console.error('Failed to connect to SONNAR WebSocket:', error);
    }
  }

  // Attempt to reconnect
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max WebSocket reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    setTimeout(() => {
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      this.connect();
    }, delay);
  }

  // Send event via WebSocket
  send(event: SonnarEvent): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(event));
    } else {
      this.messageQueue.push(event);
    }
  }

  // Flush queued messages
  private flushQueue(): void {
    while (this.messageQueue.length > 0) {
      const event = this.messageQueue.shift();
      if (event) {
        this.send(event);
      }
    }
  }

  // Handle incoming message
  private handleMessage(data: string): void {
    try {
      const message = JSON.parse(data);
      
      // Handle AI suggestions
      if (message.type === 'ai_suggestion') {
        console.log('SONNAR AI Suggestion:', message.data);
      }
      
      // Handle real-time alerts
      if (message.type === 'alert') {
        console.warn('SONNAR Alert:', message.data);
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  // Check if connected
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  // Disconnect
  disconnect(): void {
    this.ws?.close();
  }
}
