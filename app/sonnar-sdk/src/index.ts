import { SonnarAgent } from './agent';
import { SonnarConfig } from './types';

export * from './types';
export { SonnarAgent };

// Main SDK Class
export class KnouxSonnar {
  private agent: SonnarAgent;
  private config: SonnarConfig;

  constructor(config: SonnarConfig) {
    this.config = {
      apiUrl: 'https://api.knoux.ai',
      wsUrl: 'wss://ws.knoux.ai',
      autoInstrument: true,
      captureErrors: true,
      capturePerformance: true,
      ...config,
    };
    this.agent = new SonnarAgent(this.config);
  }

  // Initialize the SDK
  init(): void {
    if (this.config.autoInstrument) {
      this.agent.instrument();
    }
    console.log('🚀 KNOUX SONNAR SDK initialized');
  }

  // Report an error manually
  reportError(error: Error, context?: Record<string, any>): void {
    this.agent.reportError(error, context);
  }

  // Start performance monitoring
  startPerformanceMonitoring(): void {
    this.agent.startPerformanceMonitoring();
  }

  // Stop performance monitoring
  stopPerformanceMonitoring(): void {
    this.agent.stopPerformanceMonitoring();
  }

  // Set user context
  setUser(userId: string, userInfo?: Record<string, any>): void {
    this.agent.setUser(userId, userInfo);
  }

  // Add custom tag
  setTag(key: string, value: string): void {
    this.agent.setTag(key, value);
  }

  // Add breadcrumb
  addBreadcrumb(message: string, category?: string, data?: Record<string, any>): void {
    this.agent.addBreadcrumb(message, category, data);
  }

  // Get current session ID
  getSessionId(): string {
    return this.agent.getSessionId();
  }

  // Flush pending data
  async flush(): Promise<void> {
    await this.agent.flush();
  }

  // Destroy SDK instance
  destroy(): void {
    this.agent.destroy();
  }
}

// Default export
export default KnouxSonnar;

// Browser global
if (typeof window !== 'undefined') {
  (window as any).KnouxSonnar = KnouxSonnar;
}
