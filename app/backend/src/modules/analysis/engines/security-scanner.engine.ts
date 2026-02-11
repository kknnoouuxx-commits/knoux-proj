import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

interface SecurityIssue {
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  filePath: string;
  lineNumber: number;
  message: string;
  code: string;
}

@Injectable()
export class SecurityScannerEngine {
  scan(projectPath: string): SecurityIssue[] {
    const issues: SecurityIssue[] = [];

    const scanFile = (filePath: string) => {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        // Check for hardcoded secrets
        if (this.isHardcodedSecret(line)) {
          issues.push({
            type: 'HARDCODED_SECRET',
            severity: 'critical',
            filePath,
            lineNumber: index + 1,
            message: 'Potential hardcoded secret detected',
            code: line.trim(),
          });
        }

        // Check for SQL injection
        if (this.isSQLInjectionRisk(line)) {
          issues.push({
            type: 'SQL_INJECTION',
            severity: 'high',
            filePath,
            lineNumber: index + 1,
            message: 'Potential SQL injection vulnerability',
            code: line.trim(),
          });
        }

        // Check for XSS
        if (this.isXSSRisk(line)) {
          issues.push({
            type: 'XSS',
            severity: 'high',
            filePath,
            lineNumber: index + 1,
            message: 'Potential XSS vulnerability',
            code: line.trim(),
          });
        }

        // Check for insecure HTTP
        if (this.isInsecureHTTP(line)) {
          issues.push({
            type: 'INSECURE_HTTP',
            severity: 'medium',
            filePath,
            lineNumber: index + 1,
            message: 'Insecure HTTP URL detected',
            code: line.trim(),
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
    return issues;
  }

  private isHardcodedSecret(line: string): boolean {
    const patterns = [
      /password\s*[:=]\s*['"][^'"]+['"]/i,
      /api[_-]?key\s*[:=]\s*['"][^'"]+['"]/i,
      /secret\s*[:=]\s*['"][^'"]+['"]/i,
      /token\s*[:=]\s*['"][^'"]+['"]/i,
      /private[_-]?key\s*[:=]\s*['"][^'"]+['"]/i,
    ];

    return patterns.some(pattern => pattern.test(line));
  }

  private isSQLInjectionRisk(line: string): boolean {
    const patterns = [
      /query\s*\(\s*[`"'].*\$\{/,
      /exec\s*\(\s*[`"'].*\$\{/,
      /execute\s*\(\s*[`"'].*\$/,
    ];

    return patterns.some(pattern => pattern.test(line));
  }

  private isXSSRisk(line: string): boolean {
    const patterns = [
      /innerHTML\s*=\s*.*\$/,
      /dangerouslySetInnerHTML/,
      /document\.write\s*\(/,
    ];

    return patterns.some(pattern => pattern.test(line));
  }

  private isInsecureHTTP(line: string): boolean {
    return /http:\/\//.test(line) && !/localhost/.test(line);
  }
}
