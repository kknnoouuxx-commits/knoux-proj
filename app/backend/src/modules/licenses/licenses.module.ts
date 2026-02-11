import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LicensesController } from './licenses.controller';
import { LicensesService } from './licenses.service';
import { License } from './entities/license.entity';
import { LicenseGenerator } from './generators/license-generator';

@Module({
  imports: [TypeOrmModule.forFeature([License])],
  controllers: [LicensesController],
  providers: [LicensesService, LicenseGenerator],
  exports: [LicensesService],
})
export class LicensesModule {}
