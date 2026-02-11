import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

interface AIPrediction {
  id: string;
  type: 'error' | 'performance' | 'security';
  confidence: number;
  location: string;
  description: string;
  recommendation: string;
  predictedAt: string;
}

@Injectable()
export class AIPredictorEngine {
  predictIssues(projectPath: string): AIPrediction[] {
    const predictions: AIPrediction[] = [];
    
    const scanFile = (filePath: string) => {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n');
      
      lines.forEach((line, index) => {
        // Predict null reference errors
        if (this.isPotentialNullError(line)) {
          predictions.push({
            id: `pred-${Date.now()}-${Math.random()}`,
            type: 'error',
            confidence: 0.85,
            location: `${filePath}:${index + 1}`,
            description: 'Potential null/undefined reference detected',
            recommendation: 'Add null check: if (variable) { ... }',
            predictedAt: new Date().toISOString(),
          });
        }
        
        // Predict performance issues
        if (this.isPotentialPerformanceIssue(line)) {
          predictions.push({
            id: `pred-${Date.now()}-${Math.random()}`,
            type: 'performance',
            confidence: 0.75,
            location: `${filePath}:${index + 1}`,
            description: 'Potential performance bottleneck',
            recommendation: 'Consider using memoization or lazy loading',
            predictedAt: new Date().toISOString(),
          });
        }
        
        // Predict security issues
        if (this.isPotentialSecurityIssue(line)) {
          predictions.push({
            id: `pred-${Date.now()}-${Math.random()}`,
            type: 'security',
            confidence: 0.90,
            location: `${filePath}:${index + 1}`,
            description: 'Potential security vulnerability',
            recommendation: 'Use parameterized queries or input validation',
            predictedAt: new Date().toISOString(),
          });
        }
        
        // Predict race conditions
        if (this.isPotentialRaceCondition(line)) {
          predictions.push({
            id: `pred-${Date.now()}-${Math.random()}`,
            type: 'error',
            confidence: 0.70,
            location: `${filePath}:${index + 1}`,
            description: 'Potential race condition in async code',
            recommendation: 'Use proper synchronization or atomic operations',
            predictedAt: new Date().toISOString(),
          });
        }
      });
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
    
    // Sort by confidence and limit to top 20
    return predictions
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 20);
  }
  
  private isPotentialNullError(line: string): boolean {
    const patterns = [
      /\.\w+\s*\[\s*\w+\s*\](?!\s*\?)/, // array access without optional chaining
      /\.length\s*\|\|\s*0/, // length check with OR
      /\?\?\s*null(?!\?)/, // nullish coalescing
    ];
    return patterns.some(p => p.test(line)) && !/\?\./.test(line);
  }
  
  private isPotentialPerformanceIssue(line: string): boolean {
    const patterns = [
      /for\s*\([^)]*\)\s*\{[^}]*for\s*\(/, // nested loops
      /\.map\s*\([^)]*\)\s*\.filter\s*\(/, // chained array operations
      /new\s+Array\s*\(\s*\d{4,}\s*\)/, // large array allocation
    ];
    return patterns.some(p => p.test(line));
  }
  
  private isPotentialSecurityIssue(line: string): boolean {
    const patterns = [
      /eval\s*\(/,
      /innerHTML\s*=\s*[^'"]/,
      /document\.write\s*\(/,
      /exec\s*\(\s*[`"'].*\$/,
    ];
    return patterns.some(p => p.test(line));
  }
  
  private isPotentialRaceCondition(line: string): boolean {
    const patterns = [
      /await\s+Promise\.all\s*\(/,
      /setTimeout\s*\(\s*async/,
      /sharedState\s*[=\+]/,
    ];
    return patterns.some(p => p.test(line));
  }
}
