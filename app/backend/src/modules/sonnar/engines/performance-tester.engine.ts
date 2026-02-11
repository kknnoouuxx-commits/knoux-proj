import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

interface PerformanceResult {
  stressTest: StressTestResult;
  loadTest: LoadTestResult;
  bottlenecks: Bottleneck[];
  memoryLeaks: MemoryLeak[];
}

interface StressTestResult {
  maxUsers: number;
  breakingPoint: number;
  avgResponseTime: number;
  errors: number;
  passed: boolean;
}

interface LoadTestResult {
  users: number;
  avgResponseTime: number;
  p95ResponseTime: number;
  errorRate: number;
  passed: boolean;
}

interface Bottleneck {
  type: 'cpu' | 'memory' | 'network' | 'database';
  location: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  suggestion: string;
}

interface MemoryLeak {
  location: string;
  size: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

@Injectable()
export class PerformanceTesterEngine {
  async runTests(projectPath: string): Promise<PerformanceResult> {
    return {
      stressTest: await this.runStressTest(projectPath),
      loadTest: await this.runLoadTest(projectPath),
      bottlenecks: this.detectBottlenecks(projectPath),
      memoryLeaks: this.detectMemoryLeaks(projectPath),
    };
  }

  async runStressTest(projectPath: string, config?: any): Promise<StressTestResult> {
    // Simulate stress test
    const maxUsers = config?.maxUsers || 1000;
    const breakingPoint = Math.floor(maxUsers * 0.85);
    
    return {
      maxUsers,
      breakingPoint,
      avgResponseTime: 245,
      errors: 12,
      passed: breakingPoint > maxUsers * 0.8,
    };
  }

  async runLoadTest(projectPath: string): Promise<LoadTestResult> {
    // Simulate load test
    const users = 500;
    
    return {
      users,
      avgResponseTime: 120,
      p95ResponseTime: 350,
      errorRate: 0.5,
      passed: true,
    };
  }

  detectBottlenecks(projectPath: string): Bottleneck[] {
    const bottlenecks: Bottleneck[] = [];
    
    // Check for large files
    const checkLargeFiles = (dirPath: string) => {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
          if (entry.name !== 'node_modules' && entry.name !== '.git') {
            checkLargeFiles(fullPath);
          }
        } else {
          const stats = fs.statSync(fullPath);
          const sizeKB = stats.size / 1024;
          
          if (sizeKB > 500) {
            bottlenecks.push({
              type: 'network',
              location: fullPath,
              severity: sizeKB > 1000 ? 'critical' : 'high',
              suggestion: `Consider optimizing or splitting this ${Math.round(sizeKB)}KB file`,
            });
          }
        }
      }
    };
    
    checkLargeFiles(projectPath);
    
    // Check for database queries in loops
    const checkDatabaseQueries = (dirPath: string) => {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
          if (entry.name !== 'node_modules' && entry.name !== '.git') {
            checkDatabaseQueries(fullPath);
          }
        } else if (['.ts', '.js'].includes(path.extname(entry.name))) {
          const content = fs.readFileSync(fullPath, 'utf8');
          
          // Check for queries in loops
          if (/for\s*\([^)]*\)\s*\{[^}]*(?:query|find|select)/i.test(content)) {
            bottlenecks.push({
              type: 'database',
              location: fullPath,
              severity: 'high',
              suggestion: 'Database query inside loop detected. Consider using batch operations.',
            });
          }
        }
      }
    };
    
    checkDatabaseQueries(projectPath);
    
    return bottlenecks;
  }

  detectMemoryLeaks(projectPath: string): MemoryLeak[] {
    const leaks: MemoryLeak[] = [];
    
    const scanFile = (filePath: string) => {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Check for event listeners without removal
      const addListenerMatches = content.match(/addEventListener\s*\(/g) || [];
      const removeListenerMatches = content.match(/removeEventListener\s*\(/g) || [];
      
      if (addListenerMatches.length > removeListenerMatches.length) {
        leaks.push({
          location: filePath,
          size: (addListenerMatches.length - removeListenerMatches.length) * 1024,
          severity: addListenerMatches.length > 5 ? 'high' : 'medium',
        });
      }
      
      // Check for setInterval without clearInterval
      const setIntervalMatches = content.match(/setInterval\s*\(/g) || [];
      const clearIntervalMatches = content.match(/clearInterval\s*\(/g) || [];
      
      if (setIntervalMatches.length > clearIntervalMatches.length) {
        leaks.push({
          location: filePath,
          size: (setIntervalMatches.length - clearIntervalMatches.length) * 2048,
          severity: 'critical',
        });
      }
    };
    
    const traverse = (dirPath: string) => {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
          if (entry.name !== 'node_modules' && entry.name !== '.git') {
            traverse(fullPath);
          }
        } else if (['.ts', '.tsx', '.js', '.jsx'].includes(path.extname(entry.name))) {
          scanFile(fullPath);
        }
      }
    };
    
    traverse(projectPath);
    
    return leaks;
  }
}
