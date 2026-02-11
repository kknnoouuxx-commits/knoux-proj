import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

interface Dependency {
  name: string;
  currentVersion: string;
  latestVersion?: string;
  status: 'up-to-date' | 'outdated' | 'risky' | 'unused';
  isUsed: boolean;
  hasVulnerability?: boolean;
  vulnerabilityInfo?: string;
}

@Injectable()
export class DependencyCheckerEngine {
  async checkDependencies(projectPath: string): Promise<Dependency[]> {
    const packageJsonPath = path.join(projectPath, 'package.json');
    
    if (!fs.existsSync(packageJsonPath)) {
      return [];
    }

    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    const dependencies: Dependency[] = [];

    // Check dependencies
    for (const [name, version] of Object.entries(packageJson.dependencies || {})) {
      const isUsed = await this.isDependencyUsed(projectPath, name);
      
      dependencies.push({
        name,
        currentVersion: version as string,
        latestVersion: null,
        status: isUsed ? 'up-to-date' : 'unused',
        isUsed,
      });
    }

    // Check devDependencies
    for (const [name, version] of Object.entries(packageJson.devDependencies || {})) {
      const isUsed = await this.isDependencyUsed(projectPath, name);
      
      dependencies.push({
        name,
        currentVersion: version as string,
        latestVersion: null,
        status: isUsed ? 'up-to-date' : 'unused',
        isUsed,
      });
    }

    return dependencies;
  }

  private async isDependencyUsed(projectPath: string, dependencyName: string): Promise<boolean> {
    // Simple check: look for imports in source files
    const srcPath = path.join(projectPath, 'src');
    
    if (!fs.existsSync(srcPath)) {
      return true; // Assume used if no src folder
    }

    const searchInFiles = (dirPath: string): boolean => {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
          if (searchInFiles(fullPath)) {
            return true;
          }
        } else if (entry.isFile() && ['.ts', '.tsx', '.js', '.jsx'].includes(path.extname(entry.name))) {
          const content = fs.readFileSync(fullPath, 'utf8');
          
          // Check for import statements
          const importRegex = new RegExp(`(import|require)\\s*\\(?['"]${dependencyName}`, 'i');
          if (importRegex.test(content)) {
            return true;
          }
        }
      }
      
      return false;
    };

    return searchInFiles(srcPath);
  }

  checkForVulnerabilities(dependency: Dependency): Dependency {
    // Known vulnerable packages (simplified)
    const vulnerablePackages: Record<string, { info: string }> = {
      'lodash': { info: 'Prototype Pollution' },
      'moment': { info: 'Regular Expression Denial of Service' },
      'jquery': { info: 'Cross-Site Scripting' },
    };

    if (vulnerablePackages[dependency.name]) {
      return {
        ...dependency,
        status: 'risky',
        hasVulnerability: true,
        vulnerabilityInfo: vulnerablePackages[dependency.name].info,
      };
    }

    return dependency;
  }
}
