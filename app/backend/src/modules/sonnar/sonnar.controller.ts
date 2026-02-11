import { Controller, Get, Post, Param, ParseUUIDPipe, Body } from '@nestjs/common';
import { SonnarService } from './sonnar.service';

@Controller('sonnar')
export class SonnarController {
  constructor(private readonly sonnarService: SonnarService) {}

  @Post('scan')
  async scan(@Body('projectId') projectId: string) {
    const result = await this.sonnarService.scanProject(projectId);
    return {
      success: true,
      data: result,
    };
  }

  @Get(':projectId/errors')
  async getErrors(@Param('projectId', ParseUUIDPipe) projectId: string) {
    const errors = await this.sonnarService.getErrors(projectId);
    return {
      success: true,
      data: errors,
    };
  }

  @Get(':projectId/performance')
  async getPerformance(@Param('projectId', ParseUUIDPipe) projectId: string) {
    const result = await this.sonnarService.getPerformance(projectId);
    return {
      success: true,
      data: result,
    };
  }

  @Get(':projectId/predictions')
  async getPredictions(@Param('projectId', ParseUUIDPipe) projectId: string) {
    const predictions = await this.sonnarService.getPredictions(projectId);
    return {
      success: true,
      data: predictions,
    };
  }

  @Post(':projectId/test-performance')
  async testPerformance(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() config: any,
  ) {
    const result = await this.sonnarService.runPerformanceTest(projectId, config);
    return {
      success: true,
      data: result,
    };
  }
}
