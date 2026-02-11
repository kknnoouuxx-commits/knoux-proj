import { SonnarConfig, SonnarEvent } from './types';

export class SonnarAPI {
  private config: SonnarConfig;
  private queue: SonnarEvent[] = [];
  private flushInterval?: NodeJS.Timeout;

  constructor(config: SonnarConfig) {
    this.config = config;
    this.startFlushInterval();
  }

  // Send event to API
  async sendEvent(event: SonnarEvent): Promise<void> {
    this.queue.push(event);
    
    // Flush immediately for errors
    if (event.type === 'error') {
      await this.flush();
    }
  }

  // Flush queued events
  async flush(): Promise<void> {
    if (this.queue.length === 0) return;

    const events = [...this.queue];
    this.queue = [];

    try {
      const response = await fetch(`${this.config.apiUrl}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({ events }),
      });

      if (!response.ok) {
        // Re-queue events on failure
        this.queue.unshift(...events);
        throw new Error(`Failed to send events: ${response.statusText}`);
      }
    } catch (error) {
      // Re-queue events on failure
      this.queue.unshift(...events);
      console.error('Failed to send events to SONNAR API:', error);
    }
  }

  // Start flush interval
  private startFlushInterval(): void {
    this.flushInterval = setInterval(() => {
      this.flush();
    }, 5000); // Flush every 5 seconds
  }

  // Stop flush interval
  stopFlushInterval(): void {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
    }
  }
}
