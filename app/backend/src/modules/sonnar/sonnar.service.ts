import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../projects/entities/project.entity';
import { ErrorDetectorEngine } from './engines/error-detector.engine';
import { PerformanceTesterEngine } from './engines/performance-tester.engine';
import { AIPredictorEngine } from './engines/ai-predictor.engine';

@Injectable()
export class SonnarService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    private errorDetector: ErrorDetectorEngine,
    private performanceTester: PerformanceTesterEngine,
    private aiPredictor: AIPredictorEngine,
  ) {}

  async scanProject(projectId: string): Promise<any> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const extractPath = `./uploads/extracted/${projectId}`;

    // Detect errors
    const errors = this.errorDetector.detectErrors(extractPath);

    // Run performance tests
    const performance = await this.performanceTester.runTests(extractPath);

    // Generate AI predictions
    const predictions = this.aiPredictor.predictIssues(extractPath);

    // Calculate production readiness score
    const readinessScore = this.calculateReadinessScore(errors, performance);

    return {
      projectId,
      errors,
      performance,
      predictions,
      readinessScore,
      scannedAt: new Date(),
    };
  }

  async getErrors(projectId: string): Promise<any[]> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const extractPath = `./uploads/extracted/${projectId}`;
    return this.errorDetector.detectErrors(extractPath);
  }

  async getPerformance(projectId: string): Promise<any> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const extractPath = `./uploads/extracted/${projectId}`;
    return this.performanceTester.runTests(extractPath);
  }

  async getPredictions(projectId: string): Promise<any[]> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const extractPath = `./uploads/extracted/${projectId}`;
    return this.aiPredictor.predictIssues(extractPath);
  }

  async runPerformanceTest(projectId: string, config: any): Promise<any> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const extractPath = `./uploads/extracted/${projectId}`;
    return this.performanceTester.runStressTest(extractPath, config);
  }

  private calculateReadinessScore(errors: any[], performance: any): number {
    const criticalErrors = errors.filter(e => e.severity === 'critical').length;
    const highErrors = errors.filter(e => e.severity === 'high').length;

    let score = 100;
    score -= criticalErrors * 10;
    score -= highErrors * 5;

    if (performance && !performance.loadTest?.passed) {
      score -= 15;
    }

    return Math.max(0, Math.min(100, score));
  }
}
