import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { Project } from '../projects/entities/project.entity';
import { CodeAnalyzerEngine } from './engines/code-analyzer.engine';
import { FileProcessorEngine } from './engines/file-processor.engine';

@Injectable()
export class AnalysisService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    private codeAnalyzer: CodeAnalyzerEngine,
    private fileProcessor: FileProcessorEngine,
  ) {}

  async analyzeProject(projectId: string): Promise<any> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const extractPath = `./uploads/extracted/${projectId}`;
    if (!fs.existsSync(extractPath)) {
      throw new NotFoundException('Project files not found');
    }

    // Analyze structure
    const structure = this.fileProcessor.processDirectory(extractPath);
    
    // Analyze files
    const files = this.codeAnalyzer.analyzeDirectory(extractPath);
    
    // Detect languages
    const languages = this.detectLanguages(files);
    
    // Scan for issues
    const issues = this.scanIssues(files);
    
    // Generate heatmap
    const heatmap = this.generateHeatMap(files, structure);
    
    // Calculate technical debt
    const technicalDebt = this.calculateTechnicalDebt(files);
    
    // Generate roadmap
    const roadmap = this.generateRoadmap(issues, technicalDebt);

    return {
      project,
      structure,
      files,
      languages,
      issues,
      heatmap,
      technicalDebt,
      roadmap,
    };
  }

  async getAnalysis(projectId: string): Promise<any> {
    return this.analyzeProject(projectId);
  }

  async getStructure(projectId: string): Promise<any> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const extractPath = `./uploads/extracted/${projectId}`;
    return this.fileProcessor.processDirectory(extractPath);
  }

  async getHeatMap(projectId: string): Promise<any> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const extractPath = `./uploads/extracted/${projectId}`;
    const files = this.codeAnalyzer.analyzeDirectory(extractPath);
    const structure = this.fileProcessor.processDirectory(extractPath);
    
    return this.generateHeatMap(files, structure);
  }

  async getDependencies(projectId: string): Promise<any> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const extractPath = `./uploads/extracted/${projectId}`;
    const packageJsonPath = path.join(extractPath, 'package.json');
    
    if (!fs.existsSync(packageJsonPath)) {
      return [];
    }

    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    const dependencies = [];

    for (const [name, version] of Object.entries(packageJson.dependencies || {})) {
      dependencies.push({
        name,
        currentVersion: version as string,
        latestVersion: null,
        status: 'up-to-date',
        isUsed: true,
      });
    }

    return dependencies;
  }

  async getTechnicalDebt(projectId: string): Promise<any> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const extractPath = `./uploads/extracted/${projectId}`;
    const files = this.codeAnalyzer.analyzeDirectory(extractPath);
    
    return this.calculateTechnicalDebt(files);
  }

  private detectLanguages(files: any[]): any[] {
    const extensions: Record<string, { name: string; color: string }> = {
      '.ts': { name: 'TypeScript', color: '#3178C6' },
      '.tsx': { name: 'TypeScript', color: '#3178C6' },
      '.js': { name: 'JavaScript', color: '#F7DF1E' },
      '.jsx': { name: 'JavaScript', color: '#F7DF1E' },
      '.json': { name: 'JSON', color: '#292929' },
      '.css': { name: 'CSS', color: '#1572B6' },
      '.html': { name: 'HTML', color: '#E34F26' },
    };

    const counts: Record<string, number> = {};
    
    for (const file of files) {
      const ext = path.extname(file.path);
      counts[ext] = (counts[ext] || 0) + 1;
    }

    const total = files.length;
    
    return Object.entries(counts)
      .map(([ext, count]) => ({
        name: extensions[ext]?.name || 'Other',
        count,
        percentage: Math.round((count / total) * 100),
        color: extensions[ext]?.color || '#888888',
      }))
      .sort((a, b) => b.count - a.count);
  }

  private scanIssues(files: any[]): any {
    const issues = {
      total: 0,
      byType: {
        TODO: 0,
        FIXME: 0,
        EMPTY_FILE: 0,
        BROKEN_IMPORT: 0,
        UNUSED_EXPORT: 0,
        DEEP_NESTING: 0,
        DUPLICATE_CODE: 0,
        LONG_FUNCTION: 0,
      },
      bySeverity: {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
      },
      byFile: {},
    };

    for (const file of files) {
      issues.byType.TODO += file.todos || 0;
      issues.byType.FIXME += file.fixmes || 0;
      issues.byType.EMPTY_FILE += file.status === 'dead' ? 1 : 0;
      issues.byType.LONG_FUNCTION += file.lines > 100 ? 1 : 0;
      
      const fileIssues = (file.todos || 0) + (file.fixmes || 0);
      if (fileIssues > 0) {
        issues.byFile[file.path] = fileIssues;
      }
    }

    issues.total = Object.values(issues.byType).reduce((a, b) => a + b, 0);
    
    // Calculate severity distribution
    issues.bySeverity.critical = issues.byType.FIXME;
    issues.bySeverity.high = issues.byType.BROKEN_IMPORT + issues.byType.EMPTY_FILE;
    issues.bySeverity.medium = issues.byType.TODO;
    issues.bySeverity.low = issues.byType.UNUSED_EXPORT;

    return issues;
  }

  private generateHeatMap(files: any[], structure: any): any {
    const fileHeat = files.map(file => ({
      path: file.path,
      name: path.basename(file.path),
      heat: file.heat,
      lines: file.lines,
      status: file.status,
    }));

    // Calculate folder heat
    const folderHeat = [];
    const calculateFolderHeat = (node: any) => {
      if (node.type === 'folder') {
        const folderFiles = files.filter(f => f.path.startsWith(node.path));
        const avgHeat = folderFiles.length > 0
          ? folderFiles.reduce((sum, f) => sum + f.heat, 0) / folderFiles.length
          : 0;
        
        folderHeat.push({
          path: node.path,
          name: node.name,
          heat: Math.round(avgHeat),
          filesCount: folderFiles.length,
          size: folderFiles.reduce((sum, f) => sum + f.lines, 0) / 1000,
        });

        if (node.children) {
          for (const child of node.children) {
            calculateFolderHeat(child);
          }
        }
      }
    };

    calculateFolderHeat(structure);

    return {
      folders: folderHeat,
      files: fileHeat,
    };
  }

  private calculateTechnicalDebt(files: any[]): any {
    const totalLines = files.reduce((sum, f) => sum + f.lines, 0);
    const totalTodos = files.reduce((sum, f) => sum + (f.todos || 0), 0);
    const deadFiles = files.filter(f => f.status === 'dead').length;
    const stubFiles = files.filter(f => f.status === 'stub').length;
    const avgComplexity = files.reduce((sum, f) => sum + f.complexity, 0) / files.length;

    return {
      todoDensity: totalLines > 0 ? (totalTodos / totalLines) * 100 : 0,
      complexityIndex: Math.round(avgComplexity * 10) / 10,
      deadFiles,
      stubFiles,
      codeSmells: [
        {
          type: 'DEEP_NESTING',
          count: files.filter(f => f.complexity > 7).length,
          files: files.filter(f => f.complexity > 7).map(f => f.path).slice(0, 5),
        },
        {
          type: 'LONG_FUNCTION',
          count: files.filter(f => f.lines > 100).length,
          files: files.filter(f => f.lines > 100).map(f => f.path).slice(0, 5),
        },
      ],
    };
  }

  private generateRoadmap(issues: any, debt: any): any[] {
    const roadmap = [];

    if (debt.deadFiles > 0) {
      roadmap.push({
        id: '1',
        title: 'Delete Dead Files',
        description: `Remove ${debt.deadFiles} unused files`,
        priority: 'P1',
        impact: 'high',
        effort: 'low',
        category: 'quality',
        completed: false,
      });
    }

    if (issues.byType.BROKEN_IMPORT > 0) {
      roadmap.push({
        id: '2',
        title: 'Fix Broken Imports',
        description: `Fix ${issues.byType.BROKEN_IMPORT} broken import statements`,
        priority: 'P1',
        impact: 'high',
        effort: 'low',
        category: 'quality',
        completed: false,
      });
    }

    if (issues.byType.FIXME > 0) {
      roadmap.push({
        id: '3',
        title: 'Fix FIXME Comments',
        description: `Resolve ${issues.byType.FIXME} FIXME comments`,
        priority: 'P2',
        impact: 'high',
        effort: 'medium',
        category: 'quality',
        completed: false,
      });
    }

    if (debt.stubFiles > 0) {
      roadmap.push({
        id: '4',
        title: 'Complete Stub Files',
        description: `Complete ${debt.stubFiles} stub files`,
        priority: 'P3',
        impact: 'medium',
        effort: 'medium',
        category: 'quality',
        completed: false,
      });
    }

    return roadmap;
  }
}
