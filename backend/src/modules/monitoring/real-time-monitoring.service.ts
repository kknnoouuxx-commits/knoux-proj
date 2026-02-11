import { Injectable, OnModuleInit } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer, SubscribeMessage, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import * as os from 'os';
import * as fs from 'fs';

interface LiveMetrics {
  timestamp: Date;
  cpu: {
    usage: number;
    cores: number;
    loadAverage: number[];
  };
  memory: {
    total: number;
    used: number;
    free: number;
    percentage: number;
  };
  disk: {
    total: number;
    used: number;
    free: number;
    percentage: number;
  };
  network: {
    bytesReceived: number;
    bytesSent: number;
  };
}

interface LiveError {
  id: string;
  timestamp: Date;
  projectId: string;
  type: 'runtime' | 'syntax' | 'network' | 'database';
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  stackTrace?: string;
  context?: any;
  resolved: boolean;
}

interface Alert {
  id: string;
  timestamp: Date;
  type: 'cpu' | 'memory' | 'disk' | 'error_spike' | 'slow_response';
  severity: 'critical' | 'warning' | 'info';
  message: string;
  threshold: number;
  currentValue: number;
  autoResolve: boolean;
  resolved: boolean;
}

@Injectable()
@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/monitoring'
})
export class RealTimeMonitoringService implements OnModuleInit {
  @WebSocketServer()
  server: Server;

  private errors: LiveError[] = [];
  private alerts: Alert[] = [];
  private metrics: LiveMetrics[] = [];
  private connectedClients: Map<string, Socket> = new Map();
  
  // Thresholds for alerts
  private readonly THRESHOLDS = {
    CPU_CRITICAL: 90,
    CPU_WARNING: 75,
    MEMORY_CRITICAL: 90,
    MEMORY_WARNING: 75,
    DISK_CRITICAL: 90,
    DISK_WARNING: 80,
    ERROR_SPIKE: 10, // errors per minute
    SLOW_RESPONSE: 3000 // milliseconds
  };

  async onModuleInit() {
    // بدء جمع المقاييس كل 5 ثوانٍ
    setInterval(() => {
      this.collectMetrics();
    }, 5000);

    // تنظيف البيانات القديمة كل ساعة
    setInterval(() => {
      this.cleanupOldData();
    }, 3600000);

    console.log('Real-time Monitoring Service initialized');
  }

  /**
   * جمع مقاييس النظام
   */
  private async collectMetrics() {
    const metrics: LiveMetrics = {
      timestamp: new Date(),
      cpu: this.getCPUMetrics(),
      memory: this.getMemoryMetrics(),
      disk: await this.getDiskMetrics(),
      network: this.getNetworkMetrics()
    };

    this.metrics.push(metrics);
    
    // الاحتفاظ بآخر ساعة فقط (720 نقطة @ 5s intervals)
    if (this.metrics.length > 720) {
      this.metrics.shift();
    }

    // بث المقاييس لجميع العملاء المتصلين
    this.server.emit('metrics', metrics);

    // فحص العتبات وإنشاء تنبيهات
    this.checkThresholds(metrics);
  }

  /**
   * جمع مقاييس CPU
   */
  private getCPUMetrics() {
    const cpus = os.cpus();
    let totalIdle = 0;
    let totalTick = 0;

    cpus.forEach(cpu => {
      for (const type in cpu.times) {
        totalTick += cpu.times[type];
      }
      totalIdle += cpu.times.idle;
    });

    const idle = totalIdle / cpus.length;
    const total = totalTick / cpus.length;
    const usage = 100 - ~~(100 * idle / total);

    return {
      usage,
      cores: cpus.length,
      loadAverage: os.loadavg()
    };
  }

  /**
   * جمع مقاييس الذاكرة
   */
  private getMemoryMetrics() {
    const total = os.totalmem();
    const free = os.freemem();
    const used = total - free;
    const percentage = (used / total) * 100;

    return {
      total: Math.round(total / 1024 / 1024), // MB
      used: Math.round(used / 1024 / 1024),
      free: Math.round(free / 1024 / 1024),
      percentage: Math.round(percentage)
    };
  }

  /**
   * جمع مقاييس القرص
   */
  private async getDiskMetrics() {
    try {
      const stats = await this.getDiskSpace('/');
      return {
        total: Math.round(stats.total / 1024 / 1024 / 1024), // GB
        used: Math.round(stats.used / 1024 / 1024 / 1024),
        free: Math.round(stats.available / 1024 / 1024 / 1024),
        percentage: Math.round((stats.used / stats.total) * 100)
      };
    } catch (error) {
      return {
        total: 0,
        used: 0,
        free: 0,
        percentage: 0
      };
    }
  }

  /**
   * حساب مساحة القرص
   */
  private getDiskSpace(path: string): Promise<any> {
    return new Promise((resolve, reject) => {
      // في بيئة production، استخدم مكتبة مثل diskusage
      // هنا نستخدم تقديرات بسيطة
      try {
        const stats = fs.statfsSync ? fs.statfsSync(path) : null;
        if (stats) {
          resolve({
            total: stats.blocks * stats.bsize,
            used: (stats.blocks - stats.bfree) * stats.bsize,
            available: stats.bavail * stats.bsize
          });
        } else {
          // fallback for environments without statfs
          resolve({
            total: 100 * 1024 * 1024 * 1024, // 100GB estimate
            used: 50 * 1024 * 1024 * 1024,
            available: 50 * 1024 * 1024 * 1024
          });
        }
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * جمع مقاييس الشبكة
   */
  private getNetworkMetrics() {
    // في بيئة production، استخدم مكتبة مثل systeminformation
    return {
      bytesReceived: 0,
      bytesSent: 0
    };
  }

  /**
   * فحص العتبات وإنشاء تنبيهات
   */
  private checkThresholds(metrics: LiveMetrics) {
    // فحص CPU
    if (metrics.cpu.usage >= this.THRESHOLDS.CPU_CRITICAL) {
      this.createAlert({
        type: 'cpu',
        severity: 'critical',
        message: `استخدام CPU حرج: ${metrics.cpu.usage}%`,
        threshold: this.THRESHOLDS.CPU_CRITICAL,
        currentValue: metrics.cpu.usage
      });
    } else if (metrics.cpu.usage >= this.THRESHOLDS.CPU_WARNING) {
      this.createAlert({
        type: 'cpu',
        severity: 'warning',
        message: `استخدام CPU مرتفع: ${metrics.cpu.usage}%`,
        threshold: this.THRESHOLDS.CPU_WARNING,
        currentValue: metrics.cpu.usage
      });
    }

    // فحص الذاكرة
    if (metrics.memory.percentage >= this.THRESHOLDS.MEMORY_CRITICAL) {
      this.createAlert({
        type: 'memory',
        severity: 'critical',
        message: `استخدام الذاكرة حرج: ${metrics.memory.percentage}%`,
        threshold: this.THRESHOLDS.MEMORY_CRITICAL,
        currentValue: metrics.memory.percentage
      });
    } else if (metrics.memory.percentage >= this.THRESHOLDS.MEMORY_WARNING) {
      this.createAlert({
        type: 'memory',
        severity: 'warning',
        message: `استخدام الذاكرة مرتفع: ${metrics.memory.percentage}%`,
        threshold: this.THRESHOLDS.MEMORY_WARNING,
        currentValue: metrics.memory.percentage
      });
    }

    // فحص القرص
    if (metrics.disk.percentage >= this.THRESHOLDS.DISK_CRITICAL) {
      this.createAlert({
        type: 'disk',
        severity: 'critical',
        message: `مساحة القرص حرجة: ${metrics.disk.percentage}%`,
        threshold: this.THRESHOLDS.DISK_CRITICAL,
        currentValue: metrics.disk.percentage
      });
    } else if (metrics.disk.percentage >= this.THRESHOLDS.DISK_WARNING) {
      this.createAlert({
        type: 'disk',
        severity: 'warning',
        message: `مساحة القرص منخفضة: ${metrics.disk.percentage}%`,
        threshold: this.THRESHOLDS.DISK_WARNING,
        currentValue: metrics.disk.percentage
      });
    }

    // فحص زيادة الأخطاء
    const recentErrors = this.getErrorsInLastMinute();
    if (recentErrors.length >= this.THRESHOLDS.ERROR_SPIKE) {
      this.createAlert({
        type: 'error_spike',
        severity: 'critical',
        message: `زيادة مفاجئة في الأخطاء: ${recentErrors.length} خطأ في الدقيقة الأخيرة`,
        threshold: this.THRESHOLDS.ERROR_SPIKE,
        currentValue: recentErrors.length
      });
    }
  }

  /**
   * إنشاء تنبيه
   */
  private createAlert(alert: Partial<Alert>) {
    // تجنب التكرار - تحقق من وجود تنبيه مشابه غير محلول
    const existingAlert = this.alerts.find(
      a => a.type === alert.type && 
           a.severity === alert.severity && 
           !a.resolved
    );

    if (!existingAlert) {
      const newAlert: Alert = {
        id: `alert-${Date.now()}-${Math.random()}`,
        timestamp: new Date(),
        type: alert.type!,
        severity: alert.severity!,
        message: alert.message!,
        threshold: alert.threshold!,
        currentValue: alert.currentValue!,
        autoResolve: true,
        resolved: false
      };

      this.alerts.push(newAlert);
      this.server.emit('alert', newAlert);

      console.log(`[ALERT] ${newAlert.severity.toUpperCase()}: ${newAlert.message}`);
    }
  }

  /**
   * تتبع خطأ مباشر
   */
  trackLiveError(error: Partial<LiveError>) {
    const liveError: LiveError = {
      id: `error-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      projectId: error.projectId || 'unknown',
      type: error.type || 'runtime',
      severity: error.severity || 'medium',
      message: error.message || 'Unknown error',
      stackTrace: error.stackTrace,
      context: error.context,
      resolved: false
    };

    this.errors.push(liveError);
    this.server.emit('error', liveError);

    console.error(`[ERROR] ${liveError.severity.toUpperCase()}: ${liveError.message}`);
  }

  /**
   * الحصول على الأخطاء في الدقيقة الأخيرة
   */
  private getErrorsInLastMinute(): LiveError[] {
    const oneMinuteAgo = new Date(Date.now() - 60000);
    return this.errors.filter(e => e.timestamp >= oneMinuteAgo && !e.resolved);
  }

  /**
   * تنظيف البيانات القديمة
   */
  private cleanupOldData() {
    const oneDayAgo = new Date(Date.now() - 86400000); // 24 hours

    // حذف الأخطاء القديمة المحلولة
    this.errors = this.errors.filter(e => 
      e.timestamp >= oneDayAgo || !e.resolved
    );

    // حذف التنبيهات القديمة المحلولة
    this.alerts = this.alerts.filter(a => 
      a.timestamp >= oneDayAgo || !a.resolved
    );

    console.log('Cleaned up old monitoring data');
  }

  /**
   * WebSocket Handlers
   */
  @SubscribeMessage('subscribe')
  handleSubscribe(@ConnectedSocket() client: Socket, data: any) {
    this.connectedClients.set(client.id, client);
    console.log(`Client ${client.id} subscribed to monitoring`);

    // إرسال آخر المقاييس
    if (this.metrics.length > 0) {
      client.emit('metrics', this.metrics[this.metrics.length - 1]);
    }

    // إرسال الأخطاء النشطة
    const activeErrors = this.errors.filter(e => !e.resolved);
    client.emit('errors', activeErrors);

    // إرسال التنبيهات النشطة
    const activeAlerts = this.alerts.filter(a => !a.resolved);
    client.emit('alerts', activeAlerts);
  }

  @SubscribeMessage('unsubscribe')
  handleUnsubscribe(@ConnectedSocket() client: Socket) {
    this.connectedClients.delete(client.id);
    console.log(`Client ${client.id} unsubscribed from monitoring`);
  }

  @SubscribeMessage('resolve_error')
  handleResolveError(@ConnectedSocket() client: Socket, data: { errorId: string }) {
    const error = this.errors.find(e => e.id === data.errorId);
    if (error) {
      error.resolved = true;
      this.server.emit('error_resolved', error);
      console.log(`Error ${error.id} resolved by client ${client.id}`);
    }
  }

  @SubscribeMessage('resolve_alert')
  handleResolveAlert(@ConnectedSocket() client: Socket, data: { alertId: string }) {
    const alert = this.alerts.find(a => a.id === data.alertId);
    if (alert) {
      alert.resolved = true;
      this.server.emit('alert_resolved', alert);
      console.log(`Alert ${alert.id} resolved by client ${client.id}`);
    }
  }

  /**
   * Public API Methods
   */
  
  getMetricsHistory(duration: '1h' | '6h' | '24h' = '1h'): LiveMetrics[] {
    const now = Date.now();
    const durations = {
      '1h': 3600000,
      '6h': 21600000,
      '24h': 86400000
    };
    
    const cutoff = new Date(now - durations[duration]);
    return this.metrics.filter(m => m.timestamp >= cutoff);
  }

  getActiveErrors(): LiveError[] {
    return this.errors.filter(e => !e.resolved);
  }

  getActiveAlerts(): Alert[] {
    return this.alerts.filter(a => !a.resolved);
  }

  getCurrentMetrics(): LiveMetrics | undefined {
    return this.metrics[this.metrics.length - 1];
  }

  /**
   * إرسال تنبيه مخصص
   */
  sendCustomAlert(message: string, severity: 'critical' | 'warning' | 'info' = 'info') {
    this.createAlert({
      type: 'error_spike', // نوع عام
      severity,
      message,
      threshold: 0,
      currentValue: 0
    });
  }

  /**
   * إحصائيات سريعة
   */
  getQuickStats() {
    const currentMetrics = this.getCurrentMetrics();
    const activeErrors = this.getActiveErrors();
    const activeAlerts = this.getActiveAlerts();
    
    return {
      currentMetrics,
      errorCount: activeErrors.length,
      criticalErrors: activeErrors.filter(e => e.severity === 'critical').length,
      alertCount: activeAlerts.length,
      criticalAlerts: activeAlerts.filter(a => a.severity === 'critical').length,
      systemHealth: this.calculateSystemHealth(currentMetrics)
    };
  }

  /**
   * حساب صحة النظام
   */
  private calculateSystemHealth(metrics?: LiveMetrics): 'healthy' | 'warning' | 'critical' {
    if (!metrics) return 'warning';

    const issues = [];
    
    if (metrics.cpu.usage >= this.THRESHOLDS.CPU_CRITICAL) issues.push('cpu');
    if (metrics.memory.percentage >= this.THRESHOLDS.MEMORY_CRITICAL) issues.push('memory');
    if (metrics.disk.percentage >= this.THRESHOLDS.DISK_CRITICAL) issues.push('disk');
    
    if (issues.length >= 2) return 'critical';
    if (issues.length === 1) return 'warning';
    
    if (metrics.cpu.usage >= this.THRESHOLDS.CPU_WARNING ||
        metrics.memory.percentage >= this.THRESHOLDS.MEMORY_WARNING ||
        metrics.disk.percentage >= this.THRESHOLDS.DISK_WARNING) {
      return 'warning';
    }
    
    return 'healthy';
  }
}
