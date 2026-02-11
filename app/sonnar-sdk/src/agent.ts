import {
  SonnarConfig,
  SonnarEvent,
  SonnarError,
  SonnarPerformance,
  SonnarBreadcrumb,
  SonnarUser,
  SonnarSession,
} from './types';
import { SonnarAPI } from './api';
import { SonnarWebSocket } from './websocket';

export class SonnarAgent {
  private config: SonnarConfig;
  private api: SonnarAPI;
  private ws?: SonnarWebSocket;
  private session: SonnarSession;
  private user?: SonnarUser;
  private breadcrumbs: SonnarBreadcrumb[] = [];
  private tags: Record<string, string> = {};
  private errorHandlers: ((event: ErrorEvent) => void)[] = [];
  private unhandledRejectionHandlers: ((event: PromiseRejectionEvent) => void)[] = [];
  private performanceObserver?: PerformanceObserver;

  constructor(config: SonnarConfig) {
    this.config = config;
    this.api = new SonnarAPI(config);
    this.session = this.createSession();
  }

  // Initialize instrumentation
  instrument(): void {
    if (this.config.captureErrors) {
      this.setupErrorHandling();
    }
    if (this.config.capturePerformance) {
      this.setupPerformanceMonitoring();
    }
    if (this.config.captureConsole) {
      this.setupConsoleCapture();
    }
    if (this.config.captureNetwork) {
      this.setupNetworkCapture();
    }
    this.setupWebSocket();
  }

  // Create new session
  private createSession(): SonnarSession {
    return {
      id: this.generateId(),
      startedAt: Date.now(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'node',
      url: typeof window !== 'undefined' ? window.location.href : '',
    };
  }

  // Generate unique ID
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Setup global error handling
  private setupErrorHandling(): void {
    if (typeof window === 'undefined') return;

    const errorHandler = (event: ErrorEvent) => {
      this.reportError(event.error || new Error(event.message), {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    };

    const rejectionHandler = (event: PromiseRejectionEvent) => {
      this.reportError(
        event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
        { type: 'unhandledrejection' }
      );
    };

    window.addEventListener('error', errorHandler);
    window.addEventListener('unhandledrejection', rejectionHandler);

    this.errorHandlers.push(errorHandler);
    this.unhandledRejectionHandlers.push(rejectionHandler);
  }

  // Setup performance monitoring
  private setupPerformanceMonitoring(): void {
    if (typeof window === 'undefined' || !('PerformanceObserver' in window)) return;

    this.performanceObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.sendPerformance({
          name: entry.name,
          entryType: entry.entryType,
          startTime: entry.startTime,
          duration: entry.duration,
          details: this.serializeEntry(entry),
        });
      }
    });

    this.performanceObserver.observe({ entryTypes: ['navigation', 'resource', 'measure', 'longtask'] });
  }

  // Setup console capture
  private setupConsoleCapture(): void {
    if (typeof window === 'undefined') return;

    const levels = ['log', 'info', 'warn', 'error', 'debug'] as const;
    
    levels.forEach((level) => {
      const original = console[level];
      console[level] = (...args: any[]) => {
        original.apply(console, args);
        
        if (level === 'error' || level === 'warn') {
          this.addBreadcrumb(
            args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '),
            'console',
            { level }
          );
        }
      };
    });
  }

  // Setup network capture
  private setupNetworkCapture(): void {
    if (typeof window === 'undefined') return;

    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const startTime = performance.now();
      const [url, options] = args;
      
      try {
        const response = await originalFetch.apply(window, args);
        
        this.addBreadcrumb(`fetch: ${url}`, 'http', {
          method: options?.method || 'GET',
          status: response.status,
          duration: performance.now() - startTime,
        });
        
        return response;
      } catch (error) {
        this.addBreadcrumb(`fetch failed: ${url}`, 'http', {
          method: options?.method || 'GET',
          error: error.message,
        });
        throw error;
      }
    };

    // Capture XMLHttpRequest
    const originalXHROpen = XMLHttpRequest.prototype.open;
    const originalXHRSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function(method: string, url: string, ...rest: any[]) {
      (this as any)._knouxData = { method, url, startTime: performance.now() };
      return originalXHROpen.apply(this, [method, url, ...rest]);
    };

    XMLHttpRequest.prototype.send = function(...args: any[]) {
      this.addEventListener('loadend', function() {
        const data = (this as any)._knouxData;
        if (data) {
          (window as any).knouxSonnarAgent?.addBreadcrumb(`xhr: ${data.url}`, 'http', {
            method: data.method,
            status: this.status,
            duration: performance.now() - data.startTime,
          });
        }
      });
      return originalXHRSend.apply(this, args);
    };
  }

  // Setup WebSocket connection
  private setupWebSocket(): void {
    if (this.config.wsUrl) {
      this.ws = new SonnarWebSocket(this.config.wsUrl, this.config.apiKey);
    }
  }

  // Report an error
  reportError(error: Error, context?: Record<string, any>): void {
    const sonnarError: SonnarError = {
      name: error.name,
      message: error.message,
      stack: error.stack,
      type: 'javascript',
      ...context,
    };

    const event: SonnarEvent = {
      id: this.generateId(),
      type: 'error',
      timestamp: Date.now(),
      sessionId: this.session.id,
      projectId: this.config.projectId,
      user: this.user,
      error: sonnarError,
      tags: this.tags,
      context,
    };

    this.sendEvent(event);
  }

  // Send performance data
  private sendPerformance(performance: SonnarPerformance): void {
    const event: SonnarEvent = {
      id: this.generateId(),
      type: 'performance',
      timestamp: Date.now(),
      sessionId: this.session.id,
      projectId: this.config.projectId,
      user: this.user,
      performance,
      tags: this.tags,
    };

    this.sendEvent(event);
  }

  // Add breadcrumb
  addBreadcrumb(message: string, category?: string, data?: Record<string, any>): void {
    const breadcrumb: SonnarBreadcrumb = {
      message,
      category,
      level: 'info',
      timestamp: Date.now(),
      data,
    };

    this.breadcrumbs.push(breadcrumb);

    // Limit breadcrumbs
    const maxBreadcrumbs = this.config.maxBreadcrumbs || 100;
    if (this.breadcrumbs.length > maxBreadcrumbs) {
      this.breadcrumbs = this.breadcrumbs.slice(-maxBreadcrumbs);
    }

    const event: SonnarEvent = {
      id: this.generateId(),
      type: 'breadcrumb',
      timestamp: Date.now(),
      sessionId: this.session.id,
      projectId: this.config.projectId,
      breadcrumb,
      tags: this.tags,
    };

    this.sendEvent(event);
  }

  // Send event to API
  private sendEvent(event: SonnarEvent): void {
    // Apply beforeSend hook
    if (this.config.beforeSend) {
      const modified = this.config.beforeSend(event);
      if (!modified) return;
      event = modified;
    }

    // Send via WebSocket if available
    if (this.ws?.isConnected()) {
      this.ws.send(event);
    } else {
      // Send via HTTP API
      this.api.sendEvent(event).catch(console.error);
    }
  }

  // Set user
  setUser(userId: string, userInfo?: Record<string, any>): void {
    this.user = {
      id: userId,
      ...userInfo,
    };
  }

  // Set tag
  setTag(key: string, value: string): void {
    this.tags[key] = value;
  }

  // Get session ID
  getSessionId(): string {
    return this.session.id;
  }

  // Start performance monitoring
  startPerformanceMonitoring(): void {
    this.setupPerformanceMonitoring();
  }

  // Stop performance monitoring
  stopPerformanceMonitoring(): void {
    if (this.performanceObserver) {
      this.performanceObserver.disconnect();
    }
  }

  // Flush pending data
  async flush(): Promise<void> {
    await this.api.flush();
  }

  // Destroy agent
  destroy(): void {
    // Remove event listeners
    if (typeof window !== 'undefined') {
      this.errorHandlers.forEach(handler => {
        window.removeEventListener('error', handler as any);
      });
      this.unhandledRejectionHandlers.forEach(handler => {
        window.removeEventListener('unhandledrejection', handler as any);
      });
    }

    // Disconnect WebSocket
    this.ws?.disconnect();

    // Stop performance monitoring
    this.stopPerformanceMonitoring();
  }

  // Serialize performance entry
  private serializeEntry(entry: PerformanceEntry): Record<string, any> {
    const serialized: Record<string, any> = {};
    
    for (const key in entry) {
      try {
        const value = (entry as any)[key];
        if (typeof value !== 'function') {
          serialized[key] = value;
        }
      } catch (e) {
        // Skip non-serializable properties
      }
    }
    
    return serialized;
  }
}

// Global agent reference for XMLHttpRequest capture
if (typeof window !== 'undefined') {
  (window as any).knouxSonnarAgent = null;
}
