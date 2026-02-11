import { Controller, Get, Post, Param, ParseUUIDPipe, Body } from '@nestjs/common';
import { AnalysisService } from './analysis.service';

@Controller('analysis')
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  @Post('analyze')
  async analyze(@Body('projectId') projectId: string) {
    const result = await this.analysisService.analyzeProject(projectId);
    return {
      success: true,
      data: result,
    };
  }

  @Get(':projectId')
  async getAnalysis(@Param('projectId', ParseUUIDPipe) projectId: string) {
    const result = await this.analysisService.getAnalysis(projectId);
    return {
      success: true,
      data: result,
    };
  }

  @Get(':projectId/structure')
  async getStructure(@Param('projectId', ParseUUIDPipe) projectId: string) {
    const result = await this.analysisService.getStructure(projectId);
    return {
      success: true,
      data: result,
    };
  }

  @Get(':projectId/heatmap')
  async getHeatMap(@Param('projectId', ParseUUIDPipe) projectId: string) {
    const result = await this.analysisService.getHeatMap(projectId);
    return {
      success: true,
      data: result,
    };
  }

  @Get(':projectId/dependencies')
  async getDependencies(@Param('projectId', ParseUUIDPipe) projectId: string) {
    const result = await this.analysisService.getDependencies(projectId);
    return {
      success: true,
      data: result,
    };
  }

  @Get(':projectId/debt')
  async getTechnicalDebt(@Param('projectId', ParseUUIDPipe) projectId: string) {
    const result = await this.analysisService.getTechnicalDebt(projectId);
    return {
      success: true,
      data: result,
    };
  }
}
