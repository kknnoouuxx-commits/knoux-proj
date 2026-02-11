import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

interface FolderNode {
  name: string;
  path: string;
  type: 'folder' | 'file';
  children?: FolderNode[];
  filesCount?: number;
  heat?: number;
  size?: number;
}

@Injectable()
export class FileProcessorEngine {
  processDirectory(dirPath: string): FolderNode {
    const rootName = path.basename(dirPath);
    
    const processNode = (currentPath: string, name: string): FolderNode => {
      const stat = fs.statSync(currentPath);
      
      if (stat.isFile()) {
        return {
          name,
          path: currentPath,
          type: 'file',
          size: stat.size,
        };
      }
      
      const entries = fs.readdirSync(currentPath, { withFileTypes: true });
      const children: FolderNode[] = [];
      let filesCount = 0;
      
      for (const entry of entries) {
        if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') {
          continue;
        }
        
        const childPath = path.join(currentPath, entry.name);
        const child = processNode(childPath, entry.name);
        children.push(child);
        
        if (child.type === 'file') {
          filesCount++;
        } else if (child.filesCount) {
          filesCount += child.filesCount;
        }
      }
      
      return {
        name,
        path: currentPath,
        type: 'folder',
        children,
        filesCount,
      };
    };
    
    return processNode(dirPath, rootName);
  }

  extractZip(zipPath: string, extractPath: string): void {
    const AdmZip = require('adm-zip');
    const zip = new AdmZip(zipPath);
    
    if (!fs.existsSync(extractPath)) {
      fs.mkdirSync(extractPath, { recursive: true });
    }
    
    zip.extractAllTo(extractPath, true);
  }

  getFileStats(filePath: string): { lines: number; size: number } {
    const content = fs.readFileSync(filePath, 'utf8');
    return {
      lines: content.split('\n').length,
      size: fs.statSync(filePath).size,
    };
  }

  isBinaryFile(filePath: string): boolean {
    const extensions = ['.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.woff', '.woff2', '.ttf', '.eot'];
    return extensions.includes(path.extname(filePath).toLowerCase());
  }
}
