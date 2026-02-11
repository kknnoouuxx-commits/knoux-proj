import { Module } from '@nestjs/common';
import { AnalysisController } from './analysis.controller';
import { AnalysisService } from './analysis.service';
import { CodeAnalyzerEngine } from './engines/code-analyzer.engine';
import { FileProcessorEngine } from './engines/file-processor.engine';
import { DependencyCheckerEngine } from './engines/dependency-checker.engine';
import { SecurityScannerEngine } from './engines/security-scanner.engine';

@Module({
  controllers: [AnalysisController],
  providers: [
    AnalysisService,
    CodeAnalyzerEngine,
    FileProcessorEngine,
    DependencyCheckerEngine,
    SecurityScannerEngine,
  ],
  exports: [AnalysisService],
})
export class AnalysisModule {}
