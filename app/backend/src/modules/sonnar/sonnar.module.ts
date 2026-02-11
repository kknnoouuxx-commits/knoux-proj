import { Module } from '@nestjs/common';
import { SonnarController } from './sonnar.controller';
import { SonnarService } from './sonnar.service';
import { ErrorDetectorEngine } from './engines/error-detector.engine';
import { PerformanceTesterEngine } from './engines/performance-tester.engine';
import { AIPredictorEngine } from './engines/ai-predictor.engine';
import { BehavioralAnalyzerEngine } from './engines/behavioral-analyzer.engine';

@Module({
  controllers: [SonnarController],
  providers: [
    SonnarService,
    ErrorDetectorEngine,
    PerformanceTesterEngine,
    AIPredictorEngine,
    BehavioralAnalyzerEngine,
  ],
  exports: [SonnarService],
})
export class SonnarModule {}
