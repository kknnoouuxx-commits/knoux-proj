import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

interface SonnarError {
  id: string;
  type: 'syntax' | 'runtime' | 'logic' | 'race_condition' | 'security';
  severity: 'critical' | 'high' | 'medium' | 'low';
  filePath: string;
  lineNumber: number;
  columnNumber?: number;
  message: string;
  stackTrace?: string;
  suggestion?: string;
  fixed: boolean;
  createdAt: string;
}

@Injectable()
export class ErrorDetectorEngine {
  detectErrors(projectPath: string): SonnarError[] {
    const errors: SonnarError[] = [];

    const scanFile = (filePath: string) => {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        // Detect potential null reference errors
        if (this.isPotentialNullError(line)) {
          errors.push({
            id: `err-${Date.now()}-${Math.random()}`,
            type: 'runtime',
            severity: 'high',
            filePath,
            lineNumber: index + 1,
            message: 'Potential null/undefined reference',
            suggestion: 'Add null check before accessing property',
            fixed: false,
            createdAt: new Date().toISOString(),
          });
        }

        // Detect unhandled promises
        if (this.isUnhandledPromise(line)) {
          errors.push({
            id: `err-${Date.now()}-${Math.random()}`,
            type: 'runtime',
            severity: 'medium',
            filePath,
            lineNumber: index + 1,
            message: 'Unhandled promise detected',
            suggestion: 'Add .catch() or try/catch block',
            fixed: false,
            createdAt: new Date().toISOString(),
          });
        }

        // Detect potential race conditions
        if (this.isPotentialRaceCondition(line)) {
          errors.push({
            id: `err-${Date.now()}-${Math.random()}`,
            type: 'race_condition',
            severity: 'high',
            filePath,
            lineNumber: index + 1,
            message: 'Potential race condition',
            suggestion: 'Use proper synchronization mechanisms',
            fixed: false,
            createdAt: new Date().toISOString(),
          });
        }

        // Detect memory leaks
        if (this.isPotentialMemoryLeak(line)) {
          errors.push({
            id: `err-${Date.now()}-${Math.random()}`,
            type: 'runtime',
            severity: 'medium',
            filePath,
            lineNumber: index + 1,
            message: 'Potential memory leak',
            suggestion: 'Ensure proper cleanup of event listeners',
            fixed: false,
            createdAt: new Date().toISOString(),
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
        } else if (entry.isFile() && ['.ts', '.tsx', '.js', '.jsx'].includes(path.extname(entry.name))) {
          scanFile(fullPath);
        }
      }
    };

    traverse(projectPath);
    return errors;
  }

  private isPotentialNullError(line: string): boolean {
    const patterns = [
      /\.\w+\s*\[\s*\w+\s*\]/, // array access without check
      /\.length\s*\|\|/, // length check with OR
      /\?\?\s*null/, // nullish coalescing with null
    ];
    return patterns.some(p => p.test(line));
  }

  private isUnhandledPromise(line: string): boolean {
    return /await\s+\w+\([^)]*\)(?!\s*\.catch)/.test(line) && !/try\s*\{/.test(line);
  }

  private isPotentialRaceCondition(line: string): boolean {
    const patterns = [
      /setTimeout\s*\(\s*async/,
      /setInterval\s*\(\s*async/,
      /Promise\.all\s*\(/,
    ];
    return patterns.some(p => p.test(line));
  }

  private isPotentialMemoryLeak(line: string): boolean {
    const patterns = [
      /addEventListener\s*\(/,
      /setInterval\s*\(/,
      /new\s+ResizeObserver/,
    ];
    return patterns.some(p => p.test(line)) && !/removeEventListener/.test(line);
  }
}
