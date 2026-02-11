import { Injectable } from '@nestjs/common';

@Injectable()
export class JsonGenerator {
  generate(analysis: any): string {
    const report = {
      generatedAt: new Date().toISOString(),
      version: '1.0.0',
      project: analysis.project,
      analysis: {
        structure: analysis.structure,
        files: analysis.files,
        languages: analysis.languages,
        issues: analysis.issues,
        heatmap: analysis.heatmap,
        technicalDebt: analysis.technicalDebt,
        dependencies: analysis.dependencies,
        roadmap: analysis.roadmap,
      },
      summary: {
        totalFiles: analysis.files.length,
        totalIssues: analysis.issues.total,
        codeQuality: analysis.project.metrics.codeQuality,
        productionReadiness: analysis.project.metrics.productionReadiness,
      },
    };

    return JSON.stringify(report, null, 2);
  }
}
