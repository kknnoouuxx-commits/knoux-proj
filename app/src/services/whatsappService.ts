class WhatsAppService {
  private readonly PHONE_NUMBER = '+971503281920';
  
  openChat(message: string): void {
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${this.PHONE_NUMBER}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  }
  
  requestActivationCode(featureName: string, featureCode: string): void {
    const message = `مرحباً،\n\nأرغب في الحصول على رمز تفعيل لـ:\n📦 الميزة: ${featureName}\n🔑 الرمز: ${featureCode}\n\nشكراً!`;
    this.openChat(message);
  }
  
  requestSupport(issueDescription: string): void {
    const message = `مرحباً،\n\nأحتاج مساعدة في KNOUX:\n\n${issueDescription}\n\nشكراً!`;
    this.openChat(message);
  }
  
  requestDemo(): void {
    const message = `مرحباً،\n\nأرغب في حجز عرض توضيحي لتطبيق KNOUX Project Intelligence.\n\nشكراً!`;
    this.openChat(message);
  }
  
  sendFeedback(feedback: string): void {
    const message = `مرحباً،\n\nلدي ملاحظات على تطبيق KNOUX:\n\n${feedback}\n\nشكراً!`;
    this.openChat(message);
  }
}

export const whatsappService = new WhatsAppService();
