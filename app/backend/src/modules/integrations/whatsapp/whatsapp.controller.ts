import { Controller, Post, Body } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';

@Controller('integrations/whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Post('send')
  async sendMessage(
    @Body('phone') phone: string,
    @Body('message') message: string,
  ) {
    const result = await this.whatsappService.sendMessage(phone, message);
    return { success: true, data: result };
  }

  @Post('notify-license')
  async notifyLicenseRequest(
    @Body('featureName') featureName: string,
    @Body('featureCode') featureCode: string,
    @Body('userEmail') userEmail: string,
  ) {
    const result = await this.whatsappService.notifyLicenseRequest(
      featureName,
      featureCode,
      userEmail,
    );
    return { success: true, data: result };
  }

  @Post('notify-error')
  async notifyError(
    @Body('projectId') projectId: string,
    @Body('error') error: any,
  ) {
    const result = await this.whatsappService.notifyError(projectId, error);
    return { success: true, data: result };
  }
}
