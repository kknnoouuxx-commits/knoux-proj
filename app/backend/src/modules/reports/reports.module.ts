import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { JsonGenerator } from './generators/json-generator';
import { TxtGenerator } from './generators/txt-generator';
import { PdfGenerator } from './generators/pdf-generator';

@Module({
  controllers: [ReportsController],
  providers: [ReportsService, JsonGenerator, TxtGenerator, PdfGenerator],
  exports: [ReportsService],
})
export class ReportsModule {}
