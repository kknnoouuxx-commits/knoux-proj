// SONNAR SDK Types

export interface SonnarConfig {
  apiKey: string;
  apiUrl?: string;
  wsUrl?: string;
  projectId?: string;
  environment?: 'development' | 'staging' | 'production';
  autoInstrument?: boolean;
  captureErrors?: boolean;
  capturePerformance?: boolean;
  captureConsole?: boolean;
  captureNetwork?: boolean;
  maxBreadcrumbs?: number;
  beforeSend?: (event: SonnarEvent) => SonnarEvent | null;
}

export interface SonnarEvent {
  id: string;
  type: 'error' | 'performance' | 'breadcrumb' | 'transaction';
  timestamp: number;
  sessionId: string;
  projectId?: string;
  user?: SonnarUser;
  error?: SonnarError;
  performance?: SonnarPerformance;
  breadcrumb?: SonnarBreadcrumb;
  tags?: Record<string, string>;
  context?: Record<string, any>;
}

export interface SonnarError {
  name: string;
  message: string;
  stack?: string;
  filename?: string;
  lineno?: number;
  colno?: number;
  type: 'javascript' | 'resource' | 'unhandledrejection' | 'fetch';
}

export interface SonnarPerformance {
  name: string;
  entryType: string;
  startTime: number;
  duration: number;
  details?: Record<string, any>;
}

export interface SonnarBreadcrumb {
  message: string;
  category?: string;
  level: 'debug' | 'info' | 'warning' | 'error';
  timestamp: number;
  data?: Record<string, any>;
}

export interface SonnarUser {
  id: string;
  email?: string;
  username?: string;
  ip?: string;
  [key: string]: any;
}

export interface SonnarSession {
  id: string;
  startedAt: number;
  userAgent: string;
  url: string;
}

export interface ErrorReport {
  id: string;
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  filePath: string;
  lineNumber: number;
  message: string;
  stackTrace?: string;
  suggestion?: string;
  fixed: boolean;
  createdAt: string;
}

export interface PerformanceReport {
  stressTest: StressTestResult;
  loadTest: LoadTestResult;
  bottlenecks: Bottleneck[];
  memoryLeaks: MemoryLeak[];
}

export interface StressTestResult {
  maxUsers: number;
  breakingPoint: number;
  avgResponseTime: number;
  errors: number;
  passed: boolean;
}

export interface LoadTestResult {
  users: number;
  avgResponseTime: number;
  p95ResponseTime: number;
  errorRate: number;
  passed: boolean;
}

export interface Bottleneck {
  type: 'cpu' | 'memory' | 'network' | 'database';
  location: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  suggestion: string;
}

export interface MemoryLeak {
  location: string;
  size: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

export interface AIPrediction {
  id: string;
  type: 'error' | 'performance' | 'security';
  confidence: number;
  location: string;
  description: string;
  recommendation: string;
  predictedAt: string;
}
