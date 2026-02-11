import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

interface UsagePattern {
  feature: string;
  frequency: 'high' | 'medium' | 'low';
  files: string[];
}

interface DataFlow {
  source: string;
  transformations: string[];
  destination: string;
}

interface UnsupportedCase {
  scenario: string;
  location: string;
  suggestion: string;
}

@Injectable()
export class BehavioralAnalyzerEngine {
  analyzeUsagePatterns(projectPath: string): UsagePattern[] {
    const patterns: Map<string, { count: number; files: Set<string> }> = new Map();
    
    const scanFile = (filePath: string) => {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Detect API calls
      const apiMatches = content.match(/fetch\s*\(|axios\.[a-z]+|api\./g) || [];
      apiMatches.forEach(() => {
        const key = 'API Calls';
        if (!patterns.has(key)) patterns.set(key, { count: 0, files: new Set() });
        patterns.get(key)!.count++;
        patterns.get(key)!.files.add(filePath);
      });
      
      // Detect state management
      const stateMatches = content.match(/useState|useReducer|setState|dispatch/g) || [];
      stateMatches.forEach(() => {
        const key = 'State Management';
        if (!patterns.has(key)) patterns.set(key, { count: 0, files: new Set() });
        patterns.get(key)!.count++;
        patterns.get(key)!.files.add(filePath);
      });
      
      // Detect event handling
      const eventMatches = content.match(/onClick|onChange|onSubmit|addEventListener/g) || [];
      eventMatches.forEach(() => {
        const key = 'Event Handling';
        if (!patterns.has(key)) patterns.set(key, { count: 0, files: new Set() });
        patterns.get(key)!.count++;
        patterns.get(key)!.files.add(filePath);
      });
      
      // Detect form handling
      const formMatches = content.match(/<form|handleSubmit|validate/g) || [];
      formMatches.forEach(() => {
        const key = 'Form Handling';
        if (!patterns.has(key)) patterns.set(key, { count: 0, files: new Set() });
        patterns.get(key)!.count++;
        patterns.get(key)!.files.add(filePath);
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
    
    return Array.from(patterns.entries()).map(([feature, data]) => ({
      feature,
      frequency: data.count > 20 ? 'high' : data.count > 5 ? 'medium' : 'low',
      files: Array.from(data.files).slice(0, 5),
    }));
  }
  
  trackDataFlow(projectPath: string): DataFlow[] {
    const flows: DataFlow[] = [];
    
    // Simple data flow detection
    const scanFile = (filePath: string) => {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Detect API -> State -> UI flow
      if (content.includes('fetch') && content.includes('useState') && content.includes('return')) {
        flows.push({
          source: 'API Endpoint',
          transformations: ['fetch', 'parse JSON', 'setState'],
          destination: 'UI Component',
        });
      }
      
      // Detect Form -> Validation -> Submit flow
      if (content.includes('handleSubmit') && content.includes('validate')) {
        flows.push({
          source: 'User Input',
          transformations: ['onChange', 'validate', 'handleSubmit'],
          destination: 'API/Database',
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
    
    return flows;
  }
  
  detectUnsupportedCases(projectPath: string): UnsupportedCase[] {
    const cases: UnsupportedCase[] = [];
    
    // Check for missing error boundaries
    const hasErrorBoundary = this.checkForErrorBoundary(projectPath);
    if (!hasErrorBoundary) {
      cases.push({
        scenario: 'Missing Error Boundaries',
        location: 'React Components',
        suggestion: 'Add Error Boundary components to catch and handle runtime errors gracefully',
      });
    }
    
    // Check for missing loading states
    const hasLoadingStates = this.checkForLoadingStates(projectPath);
    if (!hasLoadingStates) {
      cases.push({
        scenario: 'Missing Loading States',
        location: 'Async Operations',
        suggestion: 'Add loading indicators for all async operations',
      });
    }
    
    // Check for missing empty states
    const hasEmptyStates = this.checkForEmptyStates(projectPath);
    if (!hasEmptyStates) {
      cases.push({
        scenario: 'Missing Empty States',
        location: 'List/Table Components',
        suggestion: 'Add empty state UI for when data is not available',
      });
    }
    
    return cases;
  }
  
  private checkForErrorBoundary(projectPath: string): boolean {
    return this.searchInFiles(projectPath, /class.*extends.*ErrorBoundary|componentDidCatch/);
  }
  
  private checkForLoadingStates(projectPath: string): boolean {
    return this.searchInFiles(projectPath, /loading|isLoading|Loader|Spinner/);
  }
  
  private checkForEmptyStates(projectPath: string): boolean {
    return this.searchInFiles(projectPath, /empty|no.*data|no.*results/);
  }
  
  private searchInFiles(projectPath: string, pattern: RegExp): boolean {
    const traverse = (dirPath: string): boolean => {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
          if (entry.name !== 'node_modules' && entry.name !== '.git') {
            if (traverse(fullPath)) return true;
          }
        } else if (['.ts', '.tsx', '.js', '.jsx'].includes(path.extname(entry.name))) {
          const content = fs.readFileSync(fullPath, 'utf8');
          if (pattern.test(content)) return true;
        }
      }
      
      return false;
    };
    
    return traverse(projectPath);
  }
}
