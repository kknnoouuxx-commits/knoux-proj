import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from '@babel/parser';
import traverse from '@babel/traverse';

interface CodeMetrics {
  totalFiles: number;
  totalLines: number;
  codeLines: number;
  commentLines: number;
  blankLines: number;
  totalFunctions: number;
  totalClasses: number;
  totalVariables: number;
  averageFileSize: number;
  largestFile: { path: string; lines: number };
  smallestFile: { path: string; lines: number };
  filesByExtension: Record<string, number>;
  complexityScore: number;
  maintainabilityIndex: number;
  technicalDebtHours: number;
  codeToCommentRatio: number;
  filesMetrics: Array<{
    path: string;
    lines: number;
    codeLines: number;
    commentLines: number;
    functions: number;
    classes: number;
    complexity: number;
  }>;
}

@Injectable()
export class CodeMetricsService {
  
  /**
   * تحليل مقاييس الكود للمشروع بالكامل
   */
  async analyzeProject(projectPath: string): Promise<CodeMetrics> {
    const files = this.getAllSourceFiles(projectPath);
    
    let totalLines = 0;
    let codeLines = 0;
    let commentLines = 0;
    let blankLines = 0;
    let totalFunctions = 0;
    let totalClasses = 0;
    let totalVariables = 0;
    let largestFile = { path: '', lines: 0 };
    let smallestFile = { path: '', lines: Infinity };
    const filesByExtension: Record<string, number> = {};
    const filesMetrics: any[] = [];

    // تحليل كل ملف
    for (const file of files) {
      const metrics = await this.analyzeFile(file);
      
      totalLines += metrics.lines;
      codeLines += metrics.codeLines;
      commentLines += metrics.commentLines;
      blankLines += metrics.blankLines;
      totalFunctions += metrics.functions;
      totalClasses += metrics.classes;
      totalVariables += metrics.variables;

      // تتبع أكبر وأصغر ملف
      if (metrics.lines > largestFile.lines) {
        largestFile = { path: path.relative(projectPath, file), lines: metrics.lines };
      }
      if (metrics.lines < smallestFile.lines && metrics.lines > 0) {
        smallestFile = { path: path.relative(projectPath, file), lines: metrics.lines };
      }

      // عد الملفات حسب الامتداد
      const ext = path.extname(file);
      filesByExtension[ext] = (filesByExtension[ext] || 0) + 1;

      filesMetrics.push({
        path: path.relative(projectPath, file),
        lines: metrics.lines,
        codeLines: metrics.codeLines,
        commentLines: metrics.commentLines,
        functions: metrics.functions,
        classes: metrics.classes,
        complexity: metrics.complexity
      });
    }

    // حساب المقاييس المشتقة
    const averageFileSize = files.length > 0 ? Math.round(totalLines / files.length) : 0;
    const complexityScore = this.calculateComplexityScore(filesMetrics);
    const maintainabilityIndex = this.calculateMaintainabilityIndex(
      totalLines,
      codeLines,
      commentLines,
      complexityScore
    );
    const technicalDebtHours = this.estimateTechnicalDebt(filesMetrics);
    const codeToCommentRatio = commentLines > 0 ? codeLines / commentLines : codeLines;

    return {
      totalFiles: files.length,
      totalLines,
      codeLines,
      commentLines,
      blankLines,
      totalFunctions,
      totalClasses,
      totalVariables,
      averageFileSize,
      largestFile,
      smallestFile: smallestFile.lines === Infinity 
        ? { path: '', lines: 0 } 
        : smallestFile,
      filesByExtension,
      complexityScore: Math.round(complexityScore * 10) / 10,
      maintainabilityIndex: Math.round(maintainabilityIndex * 10) / 10,
      technicalDebtHours: Math.round(technicalDebtHours * 10) / 10,
      codeToCommentRatio: Math.round(codeToCommentRatio * 10) / 10,
      filesMetrics: filesMetrics.sort((a, b) => b.lines - a.lines)
    };
  }

  /**
   * تحليل ملف واحد
   */
  private async analyzeFile(filePath: string): Promise<any> {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    let codeLines = 0;
    let commentLines = 0;
    let blankLines = 0;
    let inBlockComment = false;

    // تحليل الأسطر
    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed === '') {
        blankLines++;
      } else if (trimmed.startsWith('//')) {
        commentLines++;
      } else if (trimmed.startsWith('/*')) {
        commentLines++;
        inBlockComment = true;
      } else if (trimmed.includes('*/')) {
        commentLines++;
        inBlockComment = false;
      } else if (inBlockComment) {
        commentLines++;
      } else {
        codeLines++;
      }
    }

    // تحليل AST للحصول على Functions, Classes, Variables
    let functions = 0;
    let classes = 0;
    let variables = 0;
    let complexity = 1;

    try {
      const ast = parse(content, {
        sourceType: 'module',
        plugins: ['typescript', 'jsx'],
        errorRecovery: true,
      });

      traverse(ast, {
        FunctionDeclaration: () => functions++,
        FunctionExpression: () => functions++,
        ArrowFunctionExpression: () => functions++,
        ClassDeclaration: () => classes++,
        ClassExpression: () => classes++,
        VariableDeclarator: () => variables++,
        
        // حساب التعقيد
        IfStatement: () => complexity++,
        WhileStatement: () => complexity++,
        ForStatement: () => complexity++,
        SwitchCase: () => complexity++,
        ConditionalExpression: () => complexity++,
        LogicalExpression: (path) => {
          if (path.node.operator === '&&' || path.node.operator === '||') {
            complexity++;
          }
        }
      });
    } catch (error) {
      // في حالة فشل التحليل، نستخدم قيم افتراضية
    }

    return {
      lines: lines.length,
      codeLines,
      commentLines,
      blankLines,
      functions,
      classes,
      variables,
      complexity
    };
  }

  /**
   * حساب نقاط التعقيد الإجمالية
   */
  private calculateComplexityScore(filesMetrics: any[]): number {
    if (filesMetrics.length === 0) return 0;
    
    const totalComplexity = filesMetrics.reduce((sum, file) => sum + file.complexity, 0);
    return totalComplexity / filesMetrics.length;
  }

  /**
   * حساب مؤشر قابلية الصيانة (Maintainability Index)
   * القيمة من 0 إلى 100 (كلما أعلى كان أفضل)
   */
  private calculateMaintainabilityIndex(
    totalLines: number,
    codeLines: number,
    commentLines: number,
    complexity: number
  ): number {
    // استخدام صيغة Microsoft Maintainability Index
    const volume = totalLines * Math.log2(totalLines || 1);
    const commentRatio = totalLines > 0 ? (commentLines / totalLines) * 100 : 0;
    
    let MI = 171 - 5.2 * Math.log(volume) - 0.23 * complexity - 16.2 * Math.log(codeLines || 1);
    MI = MI + (50 * Math.sin(Math.sqrt(2.4 * commentRatio)));
    
    // تطبيع إلى 0-100
    MI = Math.max(0, Math.min(100, MI));
    
    return MI;
  }

  /**
   * تقدير الديون التقنية بالساعات
   */
  private estimateTechnicalDebt(filesMetrics: any[]): number {
    let debtHours = 0;

    for (const file of filesMetrics) {
      // ملفات كبيرة جداً (>500 سطر)
      if (file.lines > 500) {
        debtHours += (file.lines - 500) / 100; // ساعة لكل 100 سطر إضافي
      }

      // تعقيد عالي (>15)
      if (file.complexity > 15) {
        debtHours += (file.complexity - 15) * 0.5;
      }

      // عدم وجود تعليقات
      if (file.commentLines === 0 && file.codeLines > 50) {
        debtHours += 2;
      }

      // دوال كثيرة في ملف واحد (>20)
      if (file.functions > 20) {
        debtHours += (file.functions - 20) * 0.25;
      }
    }

    return debtHours;
  }

  /**
   * الحصول على جميع ملفات الكود المصدري
   */
  private getAllSourceFiles(projectPath: string): string[] {
    const files: string[] = [];
    const extensions = ['.ts', '.tsx', '.js', '.jsx', '.vue', '.py', '.java', '.go', '.rs'];

    const traverse = (currentPath: string) => {
      try {
        const entries = fs.readdirSync(currentPath, { withFileTypes: true });

        for (const entry of entries) {
          const fullPath = path.join(currentPath, entry.name);

          if (entry.isDirectory()) {
            // تخطي المجلدات المستبعدة
            if (!['node_modules', '.git', 'dist', 'build', 'coverage', '.next'].includes(entry.name)) {
              traverse(fullPath);
            }
          } else if (entry.isFile()) {
            const ext = path.extname(entry.name);
            if (extensions.includes(ext)) {
              files.push(fullPath);
            }
          }
        }
      } catch (error) {
        // تجاهل الأخطاء في قراءة المجلدات
      }
    };

    traverse(projectPath);
    return files;
  }

  /**
   * الحصول على ملخص سريع
   */
  async getQuickSummary(projectPath: string): Promise<any> {
    const files = this.getAllSourceFiles(projectPath);
    let totalLines = 0;

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      totalLines += content.split('\n').length;
    }

    return {
      totalFiles: files.length,
      totalLines,
      estimatedHours: Math.round((totalLines / 100) * 10) / 10, // تقدير: 100 سطر = ساعة
      languages: this.detectLanguages(files)
    };
  }

  /**
   * كشف اللغات المستخدمة
   */
  private detectLanguages(files: string[]): Array<{ name: string; count: number; percentage: number }> {
    const langMap: Record<string, string> = {
      '.ts': 'TypeScript',
      '.tsx': 'TypeScript',
      '.js': 'JavaScript',
      '.jsx': 'JavaScript',
      '.py': 'Python',
      '.java': 'Java',
      '.go': 'Go',
      '.rs': 'Rust',
      '.vue': 'Vue',
      '.php': 'PHP',
      '.rb': 'Ruby',
      '.swift': 'Swift',
      '.kt': 'Kotlin'
    };

    const counts: Record<string, number> = {};
    
    for (const file of files) {
      const ext = path.extname(file);
      const lang = langMap[ext] || 'Other';
      counts[lang] = (counts[lang] || 0) + 1;
    }

    const total = files.length;
    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / total) * 100)
      }))
      .sort((a, b) => b.count - a.count);
  }

  /**
   * مقارنة المقاييس بين نسختين
   */
  async compareVersions(
    oldProjectPath: string,
    newProjectPath: string
  ): Promise<any> {
    const oldMetrics = await this.analyzeProject(oldProjectPath);
    const newMetrics = await this.analyzeProject(newProjectPath);

    return {
      files: {
        old: oldMetrics.totalFiles,
        new: newMetrics.totalFiles,
        change: newMetrics.totalFiles - oldMetrics.totalFiles,
        percentChange: this.calculatePercentChange(oldMetrics.totalFiles, newMetrics.totalFiles)
      },
      lines: {
        old: oldMetrics.totalLines,
        new: newMetrics.totalLines,
        change: newMetrics.totalLines - oldMetrics.totalLines,
        percentChange: this.calculatePercentChange(oldMetrics.totalLines, newMetrics.totalLines)
      },
      complexity: {
        old: oldMetrics.complexityScore,
        new: newMetrics.complexityScore,
        change: newMetrics.complexityScore - oldMetrics.complexityScore,
        percentChange: this.calculatePercentChange(oldMetrics.complexityScore, newMetrics.complexityScore)
      },
      maintainability: {
        old: oldMetrics.maintainabilityIndex,
        new: newMetrics.maintainabilityIndex,
        change: newMetrics.maintainabilityIndex - oldMetrics.maintainabilityIndex,
        percentChange: this.calculatePercentChange(oldMetrics.maintainabilityIndex, newMetrics.maintainabilityIndex)
      },
      technicalDebt: {
        old: oldMetrics.technicalDebtHours,
        new: newMetrics.technicalDebtHours,
        change: newMetrics.technicalDebtHours - oldMetrics.technicalDebtHours,
        percentChange: this.calculatePercentChange(oldMetrics.technicalDebtHours, newMetrics.technicalDebtHours)
      }
    };
  }

  /**
   * حساب نسبة التغيير
   */
  private calculatePercentChange(oldValue: number, newValue: number): number {
    if (oldValue === 0) return newValue > 0 ? 100 : 0;
    return Math.round(((newValue - oldValue) / oldValue) * 100);
  }

  /**
   * توليد تقرير مفصل
   */
  async generateReport(projectPath: string): Promise<string> {
    const metrics = await this.analyzeProject(projectPath);

    let report = '# Code Metrics Report\n\n';
    report += `**Generated:** ${new Date().toISOString()}\n`;
    report += `**Project:** ${path.basename(projectPath)}\n\n`;
    
    report += '## Overview\n\n';
    report += `- Total Files: ${metrics.totalFiles}\n`;
    report += `- Total Lines: ${metrics.totalLines.toLocaleString()}\n`;
    report += `- Code Lines: ${metrics.codeLines.toLocaleString()}\n`;
    report += `- Comment Lines: ${metrics.commentLines.toLocaleString()}\n`;
    report += `- Blank Lines: ${metrics.blankLines.toLocaleString()}\n`;
    report += `- Total Functions: ${metrics.totalFunctions}\n`;
    report += `- Total Classes: ${metrics.totalClasses}\n`;
    report += `- Total Variables: ${metrics.totalVariables}\n\n`;

    report += '## Quality Metrics\n\n';
    report += `- Complexity Score: ${metrics.complexityScore}\n`;
    report += `- Maintainability Index: ${metrics.maintainabilityIndex}/100\n`;
    report += `- Technical Debt: ${metrics.technicalDebtHours} hours\n`;
    report += `- Code/Comment Ratio: ${metrics.codeToCommentRatio}\n`;
    report += `- Average File Size: ${metrics.averageFileSize} lines\n\n`;

    report += '## File Statistics\n\n';
    report += `- Largest File: ${metrics.largestFile.path} (${metrics.largestFile.lines} lines)\n`;
    report += `- Smallest File: ${metrics.smallestFile.path} (${metrics.smallestFile.lines} lines)\n\n`;

    report += '## Files by Extension\n\n';
    for (const [ext, count] of Object.entries(metrics.filesByExtension)) {
      report += `- ${ext}: ${count} files\n`;
    }

    report += '\n## Top 10 Largest Files\n\n';
    for (const file of metrics.filesMetrics.slice(0, 10)) {
      report += `- ${file.path} (${file.lines} lines, complexity: ${file.complexity})\n`;
    }

    return report;
  }
}
