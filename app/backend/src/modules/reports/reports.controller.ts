import { Controller, Get, Param, ParseUUIDPipe, Res, Post, Body } from '@nestjs/common';
import { Response } from 'express';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get(':projectId/json')
  async generateJson(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Res() res: Response,
  ) {
    const report = await this.reportsService.generateJson(projectId);
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="knoux-report-${projectId}.json"`);
    res.send(report);
  }

  @Get(':projectId/txt')
  async generateTxt(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Res() res: Response,
  ) {
    const report = await this.reportsService.generateTxt(projectId);
    
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="knoux-report-${projectId}.txt"`);
    res.send(report);
  }

  @Get(':projectId/pdf')
  async generatePdf(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Res() res: Response,
  ) {
    const report = await this.reportsService.generatePdf(projectId);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="knoux-report-${projectId}.pdf"`);
    res.send(report);
  }

  @Post(':projectId/email')
  async sendByEmail(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body('email') email: string,
    @Body('format') format: 'json' | 'txt' | 'pdf',
  ) {
    await this.reportsService.sendByEmail(projectId, email, format);
    return { success: true, message: 'Report sent successfully' };
  }
}
