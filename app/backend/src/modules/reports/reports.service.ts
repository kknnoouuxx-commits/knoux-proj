import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../projects/entities/project.entity';
import { AnalysisService } from '../analysis/analysis.service';
import { JsonGenerator } from './generators/json-generator';
import { TxtGenerator } from './generators/txt-generator';
import { PdfGenerator } from './generators/pdf-generator';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    private analysisService: AnalysisService,
    private jsonGenerator: JsonGenerator,
    private txtGenerator: TxtGenerator,
    private pdfGenerator: PdfGenerator,
  ) {}

  async generateJson(projectId: string): Promise<string> {
    const analysis = await this.analysisService.getAnalysis(projectId);
    return this.jsonGenerator.generate(analysis);
  }

  async generateTxt(projectId: string): Promise<string> {
    const analysis = await this.analysisService.getAnalysis(projectId);
    return this.txtGenerator.generate(analysis);
  }

  async generatePdf(projectId: string): Promise<Buffer> {
    const analysis = await this.analysisService.getAnalysis(projectId);
    return this.pdfGenerator.generate(analysis);
  }

  async sendByEmail(
    projectId: string,
    email: string,
    format: 'json' | 'txt' | 'pdf',
  ): Promise<void> {
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    let content: string | Buffer;
    let contentType: string;
    let filename: string;

    switch (format) {
      case 'json':
        content = await this.generateJson(projectId);
        contentType = 'application/json';
        filename = `knoux-report-${projectId}.json`;
        break;
      case 'txt':
        content = await this.generateTxt(projectId);
        contentType = 'text/plain';
        filename = `knoux-report-${projectId}.txt`;
        break;
      case 'pdf':
        content = await this.generatePdf(projectId);
        contentType = 'application/pdf';
        filename = `knoux-report-${projectId}.pdf`;
        break;
    }

    // In a real implementation, this would send an email
    console.log(`Sending ${format} report to ${email}`);
    console.log(`Project: ${project.name}`);
    console.log(`Filename: ${filename}`);
  }

  async generateProductionCertificate(projectId: string): Promise<any> {
    const analysis = await this.analysisService.getAnalysis(projectId);
    const { project } = analysis;

    const isProductionReady = project.score >= 76 && 
      analysis.issues.bySeverity.critical === 0 &&
      analysis.issues.bySeverity.high <= 5;

    return {
      projectName: project.name,
      projectId: project.id,
      score: project.score,
      isProductionReady,
      issuedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 90 days
      signature: this.generateSignature(projectId),
      checks: {
        codeQuality: project.metrics.codeQuality >= 70,
        security: project.metrics.security >= 80,
        tests: project.metrics.completion >= 60,
        noCriticalIssues: analysis.issues.bySeverity.critical === 0,
      },
    };
  }

  private generateSignature(projectId: string): string {
    // In a real implementation, this would be a cryptographic signature
    return `KNX-${Buffer.from(projectId).toString('base64').slice(0, 16)}-${Date.now().toString(36).toUpperCase()}`;
  }
}
