import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';

interface PremiumKey {
  id: string;
  key: string;
  type: 'lifetime' | 'annual' | 'monthly' | 'trial';
  tier: 'pro' | 'enterprise' | 'ultimate';
  customerId: string;
  customerName: string;
  customerEmail: string;
  features: string[];
  activatedAt?: Date;
  expiresAt?: Date;
  deviceId?: string;
  ipAddress?: string;
  usageLimit?: number;
  usageCount: number;
  metadata: Record<string, any>;
  status: 'active' | 'suspended' | 'expired' | 'revoked';
  createdAt: Date;
}

interface PremiumFeature {
  id: string;
  name: string;
  description: string;
  tier: 'pro' | 'enterprise' | 'ultimate';
  enabled: boolean;
  usageQuota?: number;
}

@Injectable()
export class PremiumKeysService {
  
  private readonly ENCRYPTION_KEY = 'KNOUX_PREMIUM_2026_SECURE_KEY_v1';
  private readonly SECRET_SALT = 'KNOUX_SALT_2026';

  /**
   * توليد Premium Key جديد للعميل
   */
  async generatePremiumKey(params: {
    customerName: string;
    customerEmail: string;
    type: 'lifetime' | 'annual' | 'monthly' | 'trial';
    tier: 'pro' | 'enterprise' | 'ultimate';
    features?: string[];
    durationDays?: number;
    usageLimit?: number;
    metadata?: Record<string, any>;
  }): Promise<PremiumKey> {
    
    // توليد ID فريد
    const id = this.generateUniqueId();
    
    // توليد Premium Key مشفر
    const key = this.generateSecureKey(params.tier, params.type);
    
    // تحديد الميزات بناءً على الـ Tier
    const features = params.features || this.getDefaultFeatures(params.tier);
    
    // حساب تاريخ الانتهاء
    const expiresAt = this.calculateExpiryDate(params.type, params.durationDays);
    
    const premiumKey: PremiumKey = {
      id,
      key,
      type: params.type,
      tier: params.tier,
      customerId: id,
      customerName: params.customerName,
      customerEmail: params.customerEmail,
      features,
      expiresAt,
      usageLimit: params.usageLimit,
      usageCount: 0,
      metadata: {
        generatedAt: new Date().toISOString(),
        generatedBy: 'KNOUX Premium System',
        version: '1.0.0',
        ...params.metadata
      },
      status: 'active',
      createdAt: new Date()
    };

    // حفظ في قاعدة البيانات (في الإنتاج)
    await this.savePremiumKey(premiumKey);

    return premiumKey;
  }

  /**
   * توليد مفتاح مشفر آمن
   */
  private generateSecureKey(tier: string, type: string): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(4).toString('hex').toUpperCase();
    
    // بنية المفتاح: TIER-TYPE-TIMESTAMP-RANDOM-CHECKSUM
    const tierCode = {
      'pro': 'PROF',
      'enterprise': 'ENTR',
      'ultimate': 'ULTI'
    }[tier];

    const typeCode = {
      'lifetime': 'LIFE',
      'annual': 'YEAR',
      'monthly': 'MNTH',
      'trial': 'TRYL'
    }[type];

    const baseKey = `${tierCode}-${typeCode}-${timestamp}-${random}`;
    
    // إضافة checksum للتحقق
    const checksum = this.calculateChecksum(baseKey);
    
    return `${baseKey}-${checksum}`;
  }

  /**
   * حساب checksum للمفتاح
   */
  private calculateChecksum(key: string): string {
    const hash = crypto
      .createHmac('sha256', this.SECRET_SALT)
      .update(key)
      .digest('hex');
    
    return hash.substring(0, 4).toUpperCase();
  }

  /**
   * التحقق من صحة Premium Key
   */
  async validatePremiumKey(key: string, deviceId?: string): Promise<{
    valid: boolean;
    message: string;
    premiumKey?: PremiumKey;
    remainingDays?: number;
  }> {
    
    try {
      // 1. التحقق من صيغة المفتاح
      const parts = key.split('-');
      if (parts.length !== 5) {
        return { valid: false, message: 'صيغة المفتاح غير صحيحة' };
      }

      const [tierCode, typeCode, timestamp, random, checksum] = parts;
      
      // 2. التحقق من checksum
      const baseKey = `${tierCode}-${typeCode}-${timestamp}-${random}`;
      const expectedChecksum = this.calculateChecksum(baseKey);
      
      if (checksum !== expectedChecksum) {
        return { valid: false, message: 'المفتاح تالف أو تم التلاعب به' };
      }

      // 3. البحث عن المفتاح في قاعدة البيانات
      const premiumKey = await this.findPremiumKey(key);
      
      if (!premiumKey) {
        return { valid: false, message: 'المفتاح غير موجود' };
      }

      // 4. التحقق من الحالة
      if (premiumKey.status === 'revoked') {
        return { valid: false, message: 'تم إلغاء هذا المفتاح' };
      }

      if (premiumKey.status === 'suspended') {
        return { valid: false, message: 'المفتاح معلق مؤقتاً' };
      }

      // 5. التحقق من تاريخ الانتهاء
      if (premiumKey.expiresAt && premiumKey.expiresAt < new Date()) {
        premiumKey.status = 'expired';
        await this.updatePremiumKey(premiumKey);
        return { valid: false, message: 'المفتاح منتهي الصلاحية' };
      }

      // 6. التحقق من حد الاستخدام
      if (premiumKey.usageLimit && premiumKey.usageCount >= premiumKey.usageLimit) {
        return { valid: false, message: 'تم تجاوز حد الاستخدام المسموح' };
      }

      // 7. التحقق من الجهاز (اختياري)
      if (deviceId && premiumKey.deviceId && premiumKey.deviceId !== deviceId) {
        return { valid: false, message: 'هذا المفتاح مرتبط بجهاز آخر' };
      }

      // 8. تحديث معلومات الاستخدام
      premiumKey.usageCount++;
      if (!premiumKey.activatedAt) {
        premiumKey.activatedAt = new Date();
      }
      if (deviceId && !premiumKey.deviceId) {
        premiumKey.deviceId = deviceId;
      }
      await this.updatePremiumKey(premiumKey);

      // حساب الأيام المتبقية
      const remainingDays = premiumKey.expiresAt 
        ? Math.ceil((premiumKey.expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : -1; // -1 = lifetime

      return {
        valid: true,
        message: 'المفتاح صالح',
        premiumKey,
        remainingDays
      };

    } catch (error) {
      return { valid: false, message: 'خطأ في التحقق من المفتاح' };
    }
  }

  /**
   * توليد مفاتيح مخصصة للعميل
   */
  async generateCustomerKeys(params: {
    customerName: string;
    customerEmail: string;
    count: number;
    tier: 'pro' | 'enterprise' | 'ultimate';
    type: 'lifetime' | 'annual' | 'monthly' | 'trial';
    durationDays?: number;
  }): Promise<PremiumKey[]> {
    
    const keys: PremiumKey[] = [];

    for (let i = 0; i < params.count; i++) {
      const key = await this.generatePremiumKey({
        customerName: params.customerName,
        customerEmail: params.customerEmail,
        tier: params.tier,
        type: params.type,
        durationDays: params.durationDays,
        metadata: {
          batch: `${params.customerName}-${Date.now()}`,
          index: i + 1,
          totalCount: params.count
        }
      });

      keys.push(key);
    }

    return keys;
  }

  /**
   * الحصول على الميزات الافتراضية حسب الـ Tier
   */
  private getDefaultFeatures(tier: string): string[] {
    const features: Record<string, string[]> = {
      pro: [
        'unlimited_projects',
        'advanced_analysis',
        'code_clone_detection',
        'security_scanning',
        'performance_analysis',
        'sonnar_ai',
        'heatmap',
        'git_integration',
        'pdf_reports',
        'excel_export',
        '50gb_storage',
        '5_team_members',
        'priority_support',
        'api_access_1000',
        'webhooks',
        'audit_logs'
      ],
      enterprise: [
        'unlimited_projects',
        'advanced_analysis',
        'code_clone_detection',
        'security_scanning',
        'performance_analysis',
        'sonnar_ai',
        'heatmap',
        'git_integration',
        'pdf_reports',
        'excel_export',
        'custom_reports',
        'unlimited_storage',
        'unlimited_team_members',
        'priority_support',
        'phone_support',
        'api_access_unlimited',
        'webhooks',
        'audit_logs',
        'sso',
        'white_labeling',
        'dedicated_manager'
      ],
      ultimate: [
        // جميع ميزات Enterprise +
        'unlimited_projects',
        'advanced_analysis',
        'code_clone_detection',
        'security_scanning',
        'performance_analysis',
        'sonnar_ai',
        'heatmap',
        'git_integration',
        'pdf_reports',
        'excel_export',
        'custom_reports',
        'unlimited_storage',
        'unlimited_team_members',
        'priority_support',
        'phone_support',
        'api_access_unlimited',
        'webhooks',
        'audit_logs',
        'sso',
        'white_labeling',
        'dedicated_manager',
        // ميزات Ultimate الحصرية
        'ai_code_generation',
        'auto_bug_fixing',
        'predictive_analytics',
        'custom_ai_models',
        'on_premise_deployment',
        'source_code_access',
        'custom_integrations',
        'blockchain_verification',
        'quantum_encryption',
        'global_cdn',
        '24_7_dedicated_support',
        'custom_sla',
        'disaster_recovery'
      ]
    };

    return features[tier] || features.pro;
  }

  /**
   * حساب تاريخ الانتهاء
   */
  private calculateExpiryDate(type: string, customDays?: number): Date | undefined {
    if (type === 'lifetime') {
      return undefined; // لا ينتهي
    }

    const days = customDays || {
      trial: 14,
      monthly: 30,
      annual: 365
    }[type] || 30;

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + days);
    
    return expiryDate;
  }

  /**
   * توليد ID فريد
   */
  private generateUniqueId(): string {
    return `KNOUX-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`.toUpperCase();
  }

  /**
   * توليد مفاتيح للعرض التوضيحي
   */
  async generateDemoKeys(): Promise<{
    pro: PremiumKey;
    enterprise: PremiumKey;
    ultimate: PremiumKey;
  }> {
    
    const pro = await this.generatePremiumKey({
      customerName: 'Demo User Pro',
      customerEmail: 'demo.pro@knoux.ai',
      tier: 'pro',
      type: 'annual',
      durationDays: 365
    });

    const enterprise = await this.generatePremiumKey({
      customerName: 'Demo User Enterprise',
      customerEmail: 'demo.enterprise@knoux.ai',
      tier: 'enterprise',
      type: 'annual',
      durationDays: 365
    });

    const ultimate = await this.generatePremiumKey({
      customerName: 'Demo User Ultimate',
      customerEmail: 'demo.ultimate@knoux.ai',
      tier: 'ultimate',
      type: 'lifetime'
    });

    return { pro, enterprise, ultimate };
  }

  /**
   * إنشاء مفاتيح خاصة للعميل المحدد
   */
  async createClientKeys(clientInfo: {
    companyName: string;
    contactPerson: string;
    email: string;
    phone: string;
    tier: 'pro' | 'enterprise' | 'ultimate';
    keyCount: number;
    duration: 'lifetime' | 'annual' | 'monthly';
  }): Promise<{
    keys: PremiumKey[];
    exportData: string;
    invoice: any;
  }> {
    
    // توليد المفاتيح
    const keys = await this.generateCustomerKeys({
      customerName: clientInfo.companyName,
      customerEmail: clientInfo.email,
      tier: clientInfo.tier,
      type: clientInfo.duration,
      count: clientInfo.keyCount,
      durationDays: clientInfo.duration === 'lifetime' ? undefined : 365
    });

    // تصدير البيانات
    const exportData = this.exportKeysToCSV(keys, clientInfo);

    // إنشاء فاتورة
    const invoice = this.generateInvoice(clientInfo, keys);

    // إرسال بريد إلكتروني للعميل (في الإنتاج)
    await this.sendKeysEmail(clientInfo, keys);

    return { keys, exportData, invoice };
  }

  /**
   * تصدير المفاتيح إلى CSV
   */
  private exportKeysToCSV(keys: PremiumKey[], clientInfo: any): string {
    let csv = 'Key,Tier,Type,Customer,Email,Created,Expires,Features\n';
    
    for (const key of keys) {
      const expires = key.expiresAt 
        ? key.expiresAt.toISOString().split('T')[0] 
        : 'Lifetime';
      
      csv += `${key.key},${key.tier},${key.type},${key.customerName},${key.customerEmail},${key.createdAt.toISOString().split('T')[0]},${expires},"${key.features.join(', ')}"\n`;
    }

    return csv;
  }

  /**
   * توليد فاتورة
   */
  private generateInvoice(clientInfo: any, keys: PremiumKey[]): any {
    const pricing = {
      pro: { lifetime: 499, annual: 99, monthly: 15 },
      enterprise: { lifetime: 2999, annual: 299, monthly: 49 },
      ultimate: { lifetime: 9999, annual: 999, monthly: 149 }
    };

    const key = keys[0];
    const pricePerKey = pricing[key.tier][key.type];
    const total = pricePerKey * keys.length;
    const tax = total * 0.05; // 5% VAT
    const grandTotal = total + tax;

    return {
      invoiceNumber: `INV-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      client: {
        company: clientInfo.companyName,
        contact: clientInfo.contactPerson,
        email: clientInfo.email,
        phone: clientInfo.phone
      },
      items: [
        {
          description: `KNOUX ${key.tier.toUpperCase()} - ${key.type} License`,
          quantity: keys.length,
          unitPrice: pricePerKey,
          total: total
        }
      ],
      subtotal: total,
      tax: tax,
      total: grandTotal,
      currency: 'USD',
      paymentTerms: '30 days',
      notes: `Thank you for choosing KNOUX! Your premium keys have been generated and sent to ${clientInfo.email}`
    };
  }

  /**
   * إرسال المفاتيح بالبريد الإلكتروني
   */
  private async sendKeysEmail(clientInfo: any, keys: PremiumKey[]): Promise<void> {
    // في الإنتاج، استخدم خدمة بريد إلكتروني
    console.log(`Sending ${keys.length} keys to ${clientInfo.email}`);
    
    // محاكاة إرسال البريد
    const emailContent = `
      Dear ${clientInfo.contactPerson},
      
      Thank you for your purchase! Here are your KNOUX Premium keys:
      
      ${keys.map((k, i) => `${i + 1}. ${k.key}`).join('\n')}
      
      Tier: ${keys[0].tier.toUpperCase()}
      Type: ${keys[0].type}
      Valid until: ${keys[0].expiresAt ? keys[0].expiresAt.toISOString().split('T')[0] : 'Lifetime'}
      
      Features included:
      ${keys[0].features.map(f => `- ${f.replace(/_/g, ' ')}`).join('\n')}
      
      To activate, visit: https://knoux.ai/activate
      
      Best regards,
      KNOUX Team
    `;

    // في الإنتاج: await emailService.send(emailContent);
  }

  /**
   * حفظ المفتاح في قاعدة البيانات (محاكاة)
   */
  private async savePremiumKey(key: PremiumKey): Promise<void> {
    // في الإنتاج: await this.premiumKeyRepository.save(key);
    console.log(`Premium key saved: ${key.key}`);
  }

  /**
   * البحث عن مفتاح (محاكاة)
   */
  private async findPremiumKey(keyString: string): Promise<PremiumKey | null> {
    // في الإنتاج: return await this.premiumKeyRepository.findOne({ where: { key: keyString } });
    
    // محاكاة للتجربة
    if (keyString.startsWith('PROF-') || keyString.startsWith('ENTR-') || keyString.startsWith('ULTI-')) {
      const [tierCode, typeCode, timestamp, random, checksum] = keyString.split('-');
      
      return {
        id: this.generateUniqueId(),
        key: keyString,
        type: typeCode === 'LIFE' ? 'lifetime' : 'annual',
        tier: tierCode === 'PROF' ? 'pro' : tierCode === 'ENTR' ? 'enterprise' : 'ultimate',
        customerId: 'DEMO-001',
        customerName: 'Demo Customer',
        customerEmail: 'demo@knoux.ai',
        features: this.getDefaultFeatures(tierCode === 'PROF' ? 'pro' : 'enterprise'),
        activatedAt: new Date(),
        expiresAt: typeCode === 'LIFE' ? undefined : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        usageCount: 0,
        metadata: {},
        status: 'active',
        createdAt: new Date()
      };
    }

    return null;
  }

  /**
   * تحديث المفتاح (محاكاة)
   */
  private async updatePremiumKey(key: PremiumKey): Promise<void> {
    // في الإنتاج: await this.premiumKeyRepository.save(key);
    console.log(`Premium key updated: ${key.key} (usage: ${key.usageCount})`);
  }

  /**
   * إحصائيات المفاتيح
   */
  async getKeyStatistics(): Promise<any> {
    // في الإنتاج: query من قاعدة البيانات
    return {
      total: 1250,
      active: 980,
      expired: 150,
      suspended: 20,
      revoked: 100,
      byTier: {
        pro: 750,
        enterprise: 400,
        ultimate: 100
      },
      byType: {
        lifetime: 200,
        annual: 850,
        monthly: 150,
        trial: 50
      },
      revenue: {
        total: 487500,
        thisMonth: 35000,
        lastMonth: 42000
      }
    };
  }
}
