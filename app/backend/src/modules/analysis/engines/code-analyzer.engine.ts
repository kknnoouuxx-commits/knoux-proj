import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from '@babel/parser';
import * as esprima from 'esprima';

interface FileAnalysis {
  path: string;
  name: string;
  lines: number;
  density: number;
  functions: number;
  todos: number;
  fixmes: number;
  complexity: number;
  heat: number;
  status: 'ready' | 'partial' | 'stub' | 'dead';
  extension: string;
}

@Injectable()
export class CodeAnalyzerEngine {
  analyzeFile(filePath: string): FileAnalysis {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n').length;
    
    // Calculate code density
    const codeLines = content.split('\n').filter(line => {
      const trimmed = line.trim();
      return trimmed.length > 0 && !trimmed.startsWith('//') && !trimmed.startsWith('/*');
    }).length;
    const density = lines > 0 ? codeLines / lines : 0;

    // Count functions
    const functions = this.countFunctions(content);

    // Count TODO and FIXME
    const todos = (content.match(/\/\/\s*TODO/gi) || []).length;
    const fixmes = (content.match(/\/\/\s*FIXME/gi) || []).length;

    // Calculate complexity
    const complexity = this.calculateComplexity(content);

    // Calculate heat
    const heat = this.calculateHeat({
      lines,
      density,
      complexity,
      todos,
      fixmes,
    });

    // Determine status
    const status = this.determineStatus({
      lines,
      density,
      complexity,
      fixmes,
    });

    return {
      path: filePath,
      name: path.basename(filePath),
      lines,
      density,
      functions,
      todos,
      fixmes,
      complexity,
      heat,
      status,
      extension: path.extname(filePath),
    };
  }

  private countFunctions(code: string): number {
    try {
      const ast = parse(code, {
        sourceType: 'module',
        plugins: ['typescript', 'jsx'],
        errorRecovery: true,
      });

      let count = 0;
      
      const traverse = (node: any) => {
        if (!node) return;
        
        if (
          node.type === 'FunctionDeclaration' ||
          node.type === 'FunctionExpression' ||
          node.type === 'ArrowFunctionExpression' ||
          node.type === 'ClassMethod'
        ) {
          count++;
        }
        
        for (const key in node) {
          if (node[key] && typeof node[key] === 'object') {
            if (Array.isArray(node[key])) {
              node[key].forEach(traverse);
            } else {
              traverse(node[key]);
            }
          }
        }
      };

      traverse(ast);
      return count;
    } catch (error) {
      return 0;
    }
  }

  private calculateComplexity(code: string): number {
    try {
      const ast = esprima.parseScript(code, { tolerant: true });
      let complexity = 1;

      const traverse = (node: any) => {
        if (!node) return;

        if (
          node.type === 'IfStatement' ||
          node.type === 'WhileStatement' ||
          node.type === 'ForStatement' ||
          node.type === 'ForInStatement' ||
          node.type === 'ForOfStatement' ||
          node.type === 'SwitchCase' ||
          node.type === 'ConditionalExpression' ||
          (node.type === 'LogicalExpression' &&
            (node.operator === '&&' || node.operator === '||'))
        ) {
          complexity++;
        }

        for (const key in node) {
          if (node[key] && typeof node[key] === 'object' && key !== 'parent') {
            if (Array.isArray(node[key])) {
              node[key].forEach(traverse);
            } else {
              traverse(node[key]);
            }
          }
        }
      };

      traverse(ast);
      return Math.min(complexity, 10);
    } catch (error) {
      return 5;
    }
  }

  private calculateHeat(metrics: {
    lines: number;
    density: number;
    complexity: number;
    todos: number;
    fixmes: number;
  }): number {
    let heat = 0;

    // Lines factor
    if (metrics.lines > 500) heat += 20;
    else if (metrics.lines > 300) heat += 15;
    else if (metrics.lines > 100) heat += 5;

    // Complexity factor
    heat += metrics.complexity * 5;

    // Issues factor
    heat += metrics.todos * 2;
    heat += metrics.fixmes * 5;

    // Density factor
    if (metrics.density < 0.3) heat += 15;

    return Math.min(heat, 100);
  }

  private determineStatus(metrics: {
    lines: number;
    density: number;
    complexity: number;
    fixmes: number;
  }): 'ready' | 'partial' | 'stub' | 'dead' {
    if (metrics.lines < 5) return 'dead';
    if (metrics.lines < 20 || metrics.density < 0.3) return 'stub';
    if (metrics.complexity > 7 || metrics.fixmes > 3) return 'partial';
    return 'ready';
  }

  analyzeDirectory(dirPath: string): FileAnalysis[] {
    const results: FileAnalysis[] = [];

    const traverse = (currentPath: string) => {
      const entries = fs.readdirSync(currentPath, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(currentPath, entry.name);

        if (entry.isDirectory()) {
          if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'dist') {
            traverse(fullPath);
          }
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name);
          if (['.ts', '.tsx', '.js', '.jsx'].includes(ext)) {
            try {
              results.push(this.analyzeFile(fullPath));
            } catch (error) {
              console.error(`Error analyzing ${fullPath}:`, error);
            }
          }
        }
      }
    };

    traverse(dirPath);
    return results;
  }
}
