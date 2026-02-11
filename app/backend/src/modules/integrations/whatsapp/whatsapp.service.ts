import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WhatsappService {
  private readonly apiUrl: string;
  private readonly apiKey: string;
  private readonly businessPhone: string;

  constructor(private configService: ConfigService) {
    this.apiUrl = this.configService.get('WHATSAPP_API_URL') || 'https://api.whatsapp.com/v1';
    this.apiKey = this.configService.get('WHATSAPP_API_KEY') || '';
    this.businessPhone = this.configService.get('WHATSAPP_BUSINESS_PHONE') || '+971503281920';
  }

  async sendMessage(phone: string, message: string): Promise<any> {
    // In a real implementation, this would use WhatsApp Business API
    // For now, we'll simulate the response
    
    console.log(`Sending WhatsApp message to ${phone}: ${message}`);
    
    return {
      success: true,
      messageId: `msg-${Date.now()}`,
      status: 'sent',
      timestamp: new Date().toISOString(),
    };
  }

  async notifyLicenseRequest(
    featureName: string,
    featureCode: string,
    userEmail: string,
  ): Promise<any> {
    const message = `
*طلب رمز تفعيل جديد*

📦 الميزة: ${featureName}
🔑 الرمز: ${featureCode}
📧 البريد: ${userEmail}
⏰ الوقت: ${new Date().toLocaleString('ar-SA')}

يرجى إنشاء رمز تفعيل وإرساله للعميل.
    `.trim();

    return this.sendMessage(this.businessPhone, message);
  }

  async notifyError(projectId: string, error: any): Promise<any> {
    const message = `
*خطأ جديد في KNOUX*

🆔 المشروع: ${projectId}
⚠️ الخطأ: ${error.message || 'Unknown error'}
📁 الملف: ${error.filePath || 'N/A'}
🔢 السطر: ${error.lineNumber || 'N/A'}
⏰ الوقت: ${new Date().toLocaleString('ar-SA')}

يرجى مراجعة لوحة التحكم للمزيد من التفاصيل.
    `.trim();

    return this.sendMessage(this.businessPhone, message);
  }

  async sendLicenseKey(
    phone: string,
    featureName: string,
    licenseKey: string,
  ): Promise<any> {
    const message = `
*رمز التفعيل الخاص بك*

📦 الميزة: ${featureName}
🔑 الرمز: *${licenseKey}*

للتفعيل:
1. افتح تطبيق KNOUX
2. اذهب إلى الإعدادات
3. أدخل رمز التفعيل

شكراً لاستخدامك KNOUX! 🚀
    `.trim();

    return this.sendMessage(phone, message);
  }

  async sendWelcomeMessage(phone: string, userName: string): Promise<any> {
    const message = `
*مرحباً ${userName}! 👋*

أهلاً بك في *KNOUX Project Intelligence*!

🚀 تحليل ذكي لمشاريعك البرمجية
🤖 كشف الأخطاء بالذكاء الاصطناعي
📊 تقارير احترافية

للبدء:
1. ارفع مشروعك
2. احصل على التحليل
3. حسّن كودك

هل تحتاج مساعدة؟ راسلنا في أي وقت!
    `.trim();

    return this.sendMessage(phone, message);
  }
}
