import { Injectable } from '@nestjs/common';

@Injectable()
export class TxtGenerator {
  generate(analysis: any): string {
    const { project, files, languages, issues, technicalDebt, roadmap } = analysis;

    const lines = [
      '╔══════════════════════════════════════════════════════════════════════╗',
      '║                    KNOUX PROJECT INTELLIGENCE                        ║',
      '║                        Analysis Report                               ║',
      '╚══════════════════════════════════════════════════════════════════════╝',
      '',
      `Generated: ${new Date().toLocaleString('en-US')}`,
      `Report ID: RPT-${Date.now().toString(36).toUpperCase()}`,
      '',
      '═══════════════════════════════════════════════════════════════════════',
      '                         PROJECT INFORMATION                           ',
      '═══════════════════════════════════════════════════════════════════════',
      '',
      `Project Name:     ${project.name}`,
      `Type:             ${project.type}`,
      `Size:             ${project.size.toFixed(2)} MB`,
      `Files:            ${project.filesCount}`,
      `Lines of Code:    ${project.linesCount.toLocaleString()}`,
      `Main Language:    ${project.mainLanguage}`,
      `DNA:              ${project.dna}`,
      '',
      '═══════════════════════════════════════════════════════════════════════',
      '                           PROJECT SCORE                               ',
      '═══════════════════════════════════════════════════════════════════════',
      '',
      `Overall Score:    ${project.score}/100`,
      `Code Quality:     ${project.metrics.codeQuality}%`,
      `Completion:       ${project.metrics.completion}%`,
      `Production Ready: ${project.metrics.productionReadiness}%`,
      `Security:         ${project.metrics.security}%`,
      '',
      '═══════════════════════════════════════════════════════════════════════',
      '                          LANGUAGES USED                               ',
      '═══════════════════════════════════════════════════════════════════════',
      '',
      ...languages.map((lang: any) => 
        `  ${lang.name.padEnd(15)} ${lang.count.toString().padStart(4)} files (${lang.percentage}%)`
      ),
      '',
      '═══════════════════════════════════════════════════════════════════════',
      '                            ISSUES FOUND                               ',
      '═══════════════════════════════════════════════════════════════════════',
      '',
      `Total Issues:     ${issues.total}`,
      '',
      'By Severity:',
      `  Critical:       ${issues.bySeverity.critical}`,
      `  High:           ${issues.bySeverity.high}`,
      `  Medium:         ${issues.bySeverity.medium}`,
      `  Low:            ${issues.bySeverity.low}`,
      '',
      'By Type:',
      `  TODO:           ${issues.byType.TODO}`,
      `  FIXME:          ${issues.byType.FIXME}`,
      `  Empty Files:    ${issues.byType.EMPTY_FILE}`,
      `  Broken Imports: ${issues.byType.BROKEN_IMPORT}`,
      '',
      '═══════════════════════════════════════════════════════════════════════',
      '                         TECHNICAL DEBT                                ',
      '═══════════════════════════════════════════════════════════════════════',
      '',
      `TODO Density:     ${technicalDebt.todoDensity.toFixed(2)}%`,
      `Complexity Index: ${technicalDebt.complexityIndex}/10`,
      `Dead Files:       ${technicalDebt.deadFiles}`,
      `Stub Files:       ${technicalDebt.stubFiles}`,
      '',
      'Code Smells:',
      ...technicalDebt.codeSmells.map((smell: any) => 
        `  ${smell.type}: ${smell.count} instances`
      ),
      '',
      '═══════════════════════════════════════════════════════════════════════',
      '                         IMPROVEMENT ROADMAP                           ',
      '═══════════════════════════════════════════════════════════════════════',
      '',
      ...roadmap.map((task: any) => [
        `[${task.completed ? '✓' : ' '}] ${task.priority} - ${task.title}`,
        `    ${task.description}`,
        `    Impact: ${task.impact} | Effort: ${task.effort}`,
        ''
      ]).flat(),
      '',
      '═══════════════════════════════════════════════════════════════════════',
      '                          TOP CRITICAL FILES                           ',
      '═══════════════════════════════════════════════════════════════════════',
      '',
      ...files
        .sort((a: any, b: any) => b.heat - a.heat)
        .slice(0, 10)
        .map((file: any, index: number) => [
          `${index + 1}. ${file.name}`,
          `   Path: ${file.path}`,
          `   Lines: ${file.lines} | Heat: ${file.heat}° | Status: ${file.status}`,
          ''
        ]).flat(),
      '',
      '═══════════════════════════════════════════════════════════════════════',
      '                              END OF REPORT                            ',
      '═══════════════════════════════════════════════════════════════════════',
      '',
      'Generated by KNOUX Project Intelligence',
      'https://knoux.ai',
      '',
    ];

    return lines.join('\n');
  }
}
