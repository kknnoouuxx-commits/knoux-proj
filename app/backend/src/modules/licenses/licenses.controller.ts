import { Controller, Post, Get, Delete, Param, Body, ParseUUIDPipe } from '@nestjs/common';
import { LicensesService } from './licenses.service';

@Controller('licenses')
export class LicensesController {
  constructor(private readonly licensesService: LicensesService) {}

  @Post('validate')
  async validate(@Body('licenseKey') licenseKey: string, @Body('featureCode') featureCode: string) {
    const result = await this.licensesService.validate(licenseKey, featureCode);
    return { success: true, data: result };
  }

  @Post('activate')
  async activate(
    @Body('licenseKey') licenseKey: string,
    @Body('userId') userId: string,
    @Body('deviceId') deviceId: string,
  ) {
    const result = await this.licensesService.activate(licenseKey, userId, deviceId);
    return { success: true, data: result };
  }

  @Post('generate')
  async generate(
    @Body('featureCode') featureCode: string,
    @Body('featureName') featureName: string,
    @Body('count') count: number,
  ) {
    const licenses = await this.licensesService.generateBatch(featureCode, featureName, count);
    return { success: true, data: licenses };
  }

  @Get('my-licenses')
  async getMyLicenses(@Body('userId') userId: string) {
    const licenses = await this.licensesService.getUserLicenses(userId);
    return { success: true, data: licenses };
  }

  @Delete(':id')
  async revoke(@Param('id', ParseUUIDPipe) id: string) {
    await this.licensesService.revoke(id);
    return { success: true, message: 'License revoked' };
  }
}
