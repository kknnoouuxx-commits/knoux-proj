import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import { License } from './entities/license.entity';

interface LicenseFeatures {
  // Core Features
  maxProjects: number; // -1 = unlimited
  maxAnalysesPerMonth: number;
  
  // Analysis Features
  basicAnalysis: boolean;
  advancedAnalysis: boolean;
  codeCloneDetection: boolean;
  securityScanning: boolean;
  performanceAnalysis: boolean;
  
  // SONNAR AI Features
  sonnarAI: boolean;
  errorDetection: boolean;
  aiPredictions: boolean;
  behavioralAnalysis: boolean;
  performanceTesting: boolean;
  
  // Visualization Features
  heatMap: boolean;
  interactiveDashboard: boolean;
  projectDNA: boolean;
  dependencyGraph: boolean;
  
  // Integration Features
  gitIntegration: boolean;
  githubIntegration: boolean;
  gitlabIntegration: boolean;
  bitbucketIntegration: boolean;
  
  // Report Features
  basicReports: boolean;
  advancedReports: boolean;
  pdfExport: boolean;
  excelExport: boolean;
  customReports: boolean;
  
  // Collaboration Features
  teamCollaboration: boolean;
  maxTeamMembers: number;
  sharedProjects: boolean;
  
  // Support Features
  emailSupport: boolean;
  prioritySupport: boolean;
  phoneSupport: boolean;
  dedicatedManager: boolean;
  
  // API Features
  apiAccess: boolean;
  apiRateLimit: number; // requests per hour
  webhooks: boolean;
  
  // Advanced Features
  customDomains: boolean;
  whiteLabeling: boolean;
  onPremiseDeployment: boolean;
  sso: boolean;
  auditLogs: boolean;
  
  // Data & Storage
  dataRetentionDays: number;
  storageGB: number;
}

export enum LicenseTier {
  FREE = 'free',
  PRO = 'pro',
  ENTERPRISE = 'enterprise'
}

@Injectable()
export class LicenseService {
  constructor(
    @InjectRepository(License)
    private licenseRepository: Repository<License>,
  ) {}

  /**
   * توليد ترخيص جديد
   */
  async generateLicense(
    userId: string,
    tier: LicenseTier,
    durationDays: number = 365
  ): Promise<License> {
    const licenseKey = this.generateLicenseKey(tier);
    const features = this.getFeaturesForTier(tier);
    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + durationDays);

    const license = this.licenseRepository.create({
      userId,
      licenseKey,
      tier,
      features,
      isActive: true,
      activatedAt: new Date(),
      expiresAt,
      usageStats: {
        projectsAnalyzed: 0,
        reportsGenerated: 0,
        apiCallsThisMonth: 0,
        lastUsedAt: null
      }
    });

    return await this.licenseRepository.save(license);
  }

  /**
   * التحقق من الترخيص وتفعيله
   */
  async activateLicense(
    userId: string,
    licenseKey: string
  ): Promise<{ success: boolean; message: string; license?: License }> {
    // تنسيق مفتاح الترخيص
    const formattedKey = licenseKey.replace(/\s/g, '').toUpperCase();

    // البحث عن الترخيص
    const license = await this.licenseRepository.findOne({
      where: { licenseKey: formattedKey }
    });

    if (!license) {
      return {
        success: false,
        message: 'مفتاح الترخيص غير صحيح'
      };
    }

    if (license.userId && license.userId !== userId) {
      return {
        success: false,
        message: 'هذا الترخيص مفعّل بالفعل لمستخدم آخر'
      };
    }

    if (!license.isActive) {
      return {
        success: false,
        message: 'هذا الترخيص معطّل'
      };
    }

    if (license.expiresAt && license.expiresAt < new Date()) {
      return {
        success: false,
        message: 'هذا الترخيص منتهي الصلاحية'
      };
    }

    // تفعيل الترخيص
    license.userId = userId;
    license.activatedAt = new Date();
    await this.licenseRepository.save(license);

    return {
      success: true,
      message: 'تم تفعيل الترخيص بنجاح',
      license
    };
  }

  /**
   * الحصول على ترخيص المستخدم النشط
   */
  async getUserLicense(userId: string): Promise<License | null> {
    return await this.licenseRepository.findOne({
      where: { 
        userId,
        isActive: true
      },
      order: { activatedAt: 'DESC' }
    });
  }

  /**
   * التحقق من وصول الميزة
   */
  async checkFeatureAccess(
    userId: string,
    feature: keyof LicenseFeatures
  ): Promise<boolean> {
    const license = await this.getUserLicense(userId);
    
    if (!license) {
      // المستخدم المجاني
      const freeFeatures = this.getFeaturesForTier(LicenseTier.FREE);
      return freeFeatures[feature] === true || freeFeatures[feature] > 0;
    }

    // التحقق من انتهاء الصلاحية
    if (license.expiresAt && license.expiresAt < new Date()) {
      return false;
    }

    return license.features[feature] === true || license.features[feature] > 0;
  }

  /**
   * تحديث إحصائيات الاستخدام
   */
  async updateUsageStats(
    userId: string,
    stat: 'projectsAnalyzed' | 'reportsGenerated' | 'apiCallsThisMonth'
  ): Promise<void> {
    const license = await this.getUserLicense(userId);
    
    if (license) {
      license.usageStats[stat]++;
      license.usageStats.lastUsedAt = new Date();
      await this.licenseRepository.save(license);
    }
  }

  /**
   * الحصول على ميزات الطبقة
   */
  private getFeaturesForTier(tier: LicenseTier): LicenseFeatures {
    const features: Record<LicenseTier, LicenseFeatures> = {
      [LicenseTier.FREE]: {
        // Core
        maxProjects: 5,
        maxAnalysesPerMonth: 10,
        
        // Analysis
        basicAnalysis: true,
        advancedAnalysis: false,
        codeCloneDetection: false,
        securityScanning: false,
        performanceAnalysis: false,
        
        // SONNAR AI
        sonnarAI: false,
        errorDetection: true,
        aiPredictions: false,
        behavioralAnalysis: false,
        performanceTesting: false,
        
        // Visualization
        heatMap: false,
        interactiveDashboard: true,
        projectDNA: true,
        dependencyGraph: false,
        
        // Integration
        gitIntegration: false,
        githubIntegration: false,
        gitlabIntegration: false,
        bitbucketIntegration: false,
        
        // Reports
        basicReports: true,
        advancedReports: false,
        pdfExport: false,
        excelExport: false,
        customReports: false,
        
        // Collaboration
        teamCollaboration: false,
        maxTeamMembers: 1,
        sharedProjects: false,
        
        // Support
        emailSupport: true,
        prioritySupport: false,
        phoneSupport: false,
        dedicatedManager: false,
        
        // API
        apiAccess: false,
        apiRateLimit: 0,
        webhooks: false,
        
        // Advanced
        customDomains: false,
        whiteLabeling: false,
        onPremiseDeployment: false,
        sso: false,
        auditLogs: false,
        
        // Data
        dataRetentionDays: 30,
        storageGB: 1
      },
      
      [LicenseTier.PRO]: {
        // Core
        maxProjects: -1, // unlimited
        maxAnalysesPerMonth: -1,
        
        // Analysis
        basicAnalysis: true,
        advancedAnalysis: true,
        codeCloneDetection: true,
        securityScanning: true,
        performanceAnalysis: true,
        
        // SONNAR AI
        sonnarAI: true,
        errorDetection: true,
        aiPredictions: true,
        behavioralAnalysis: true,
        performanceTesting: true,
        
        // Visualization
        heatMap: true,
        interactiveDashboard: true,
        projectDNA: true,
        dependencyGraph: true,
        
        // Integration
        gitIntegration: true,
        githubIntegration: true,
        gitlabIntegration: true,
        bitbucketIntegration: true,
        
        // Reports
        basicReports: true,
        advancedReports: true,
        pdfExport: true,
        excelExport: true,
        customReports: false,
        
        // Collaboration
        teamCollaboration: true,
        maxTeamMembers: 5,
        sharedProjects: true,
        
        // Support
        emailSupport: true,
        prioritySupport: true,
        phoneSupport: false,
        dedicatedManager: false,
        
        // API
        apiAccess: true,
        apiRateLimit: 1000, // per hour
        webhooks: true,
        
        // Advanced
        customDomains: false,
        whiteLabeling: false,
        onPremiseDeployment: false,
        sso: false,
        auditLogs: true,
        
        // Data
        dataRetentionDays: 365,
        storageGB: 50
      },
      
      [LicenseTier.ENTERPRISE]: {
        // Core
        maxProjects: -1,
        maxAnalysesPerMonth: -1,
        
        // Analysis
        basicAnalysis: true,
        advancedAnalysis: true,
        codeCloneDetection: true,
        securityScanning: true,
        performanceAnalysis: true,
        
        // SONNAR AI
        sonnarAI: true,
        errorDetection: true,
        aiPredictions: true,
        behavioralAnalysis: true,
        performanceTesting: true,
        
        // Visualization
        heatMap: true,
        interactiveDashboard: true,
        projectDNA: true,
        dependencyGraph: true,
        
        // Integration
        gitIntegration: true,
        githubIntegration: true,
        gitlabIntegration: true,
        bitbucketIntegration: true,
        
        // Reports
        basicReports: true,
        advancedReports: true,
        pdfExport: true,
        excelExport: true,
        customReports: true,
        
        // Collaboration
        teamCollaboration: true,
        maxTeamMembers: -1, // unlimited
        sharedProjects: true,
        
        // Support
        emailSupport: true,
        prioritySupport: true,
        phoneSupport: true,
        dedicatedManager: true,
        
        // API
        apiAccess: true,
        apiRateLimit: -1, // unlimited
        webhooks: true,
        
        // Advanced
        customDomains: true,
        whiteLabeling: true,
        onPremiseDeployment: true,
        sso: true,
        auditLogs: true,
        
        // Data
        dataRetentionDays: -1, // forever
        storageGB: -1 // unlimited
      }
    };

    return features[tier];
  }

  /**
   * توليد مفتاح ترخيص
   */
  private generateLicenseKey(tier: LicenseTier): string {
    const prefix = {
      [LicenseTier.FREE]: 'FREE',
      [LicenseTier.PRO]: 'PROF',
      [LicenseTier.ENTERPRISE]: 'ENTR'
    }[tier];

    // توليد 4 مجموعات من 4 أحرف/أرقام عشوائية
    const groups: string[] = [];
    for (let i = 0; i < 4; i++) {
      const randomBytes = crypto.randomBytes(2);
      const group = randomBytes.toString('hex').toUpperCase().substring(0, 4);
      groups.push(group);
    }

    return `${prefix}-${groups.join('-')}`;
  }

  /**
   * إنشاء تراخيص للعرض التوضيحي
   */
  async createDemoLicenses(): Promise<{ pro: string; enterprise: string }> {
    const proLicense = this.generateLicenseKey(LicenseTier.PRO);
    const enterpriseLicense = this.generateLicenseKey(LicenseTier.ENTERPRISE);

    // حفظ التراخيص
    await this.licenseRepository.save([
      {
        licenseKey: proLicense,
        tier: LicenseTier.PRO,
        features: this.getFeaturesForTier(LicenseTier.PRO),
        isActive: true,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // سنة
        usageStats: {
          projectsAnalyzed: 0,
          reportsGenerated: 0,
          apiCallsThisMonth: 0,
          lastUsedAt: null
        }
      },
      {
        licenseKey: enterpriseLicense,
        tier: LicenseTier.ENTERPRISE,
        features: this.getFeaturesForTier(LicenseTier.ENTERPRISE),
        isActive: true,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        usageStats: {
          projectsAnalyzed: 0,
          reportsGenerated: 0,
          apiCallsThisMonth: 0,
          lastUsedAt: null
        }
      }
    ]);

    return {
      pro: proLicense,
      enterprise: enterpriseLicense
    };
  }

  /**
   * الحصول على جميع الميزات المتاحة للمستخدم
   */
  async getUserFeatures(userId: string): Promise<LicenseFeatures> {
    const license = await this.getUserLicense(userId);
    
    if (!license) {
      return this.getFeaturesForTier(LicenseTier.FREE);
    }

    return license.features;
  }

  /**
   * التحقق من الحد الأقصى للاستخدام
   */
  async checkUsageLimit(
    userId: string,
    limitType: 'maxProjects' | 'maxAnalysesPerMonth'
  ): Promise<{ allowed: boolean; current: number; max: number }> {
    const license = await this.getUserLicense(userId);
    const features = license ? license.features : this.getFeaturesForTier(LicenseTier.FREE);
    
    const max = features[limitType];
    const current = license?.usageStats?.[
      limitType === 'maxProjects' ? 'projectsAnalyzed' : 'reportsGenerated'
    ] || 0;

    return {
      allowed: max === -1 || current < max,
      current,
      max
    };
  }

  /**
   * تجديد الترخيص
   */
  async renewLicense(
    licenseId: string,
    additionalDays: number
  ): Promise<License> {
    const license = await this.licenseRepository.findOne({ where: { id: licenseId } });
    
    if (!license) {
      throw new Error('License not found');
    }

    const currentExpiry = license.expiresAt || new Date();
    const newExpiry = new Date(currentExpiry.getTime() + additionalDays * 24 * 60 * 60 * 1000);
    
    license.expiresAt = newExpiry;
    return await this.licenseRepository.save(license);
  }

  /**
   * ترقية الترخيص
   */
  async upgradeLicense(
    userId: string,
    newTier: LicenseTier
  ): Promise<License> {
    const currentLicense = await this.getUserLicense(userId);
    
    if (currentLicense) {
      currentLicense.tier = newTier;
      currentLicense.features = this.getFeaturesForTier(newTier);
      return await this.licenseRepository.save(currentLicense);
    } else {
      return await this.generateLicense(userId, newTier);
    }
  }

  /**
   * إلغاء تفعيل الترخيص
   */
  async deactivateLicense(licenseId: string): Promise<void> {
    await this.licenseRepository.update(licenseId, { isActive: false });
  }

  /**
   * الحصول على إحصائيات الترخيص
   */
  async getLicenseStats(userId: string) {
    const license = await this.getUserLicense(userId);
    
    if (!license) {
      return null;
    }

    const daysUntilExpiry = license.expiresAt 
      ? Math.ceil((license.expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : -1;

    return {
      tier: license.tier,
      isActive: license.isActive,
      activatedAt: license.activatedAt,
      expiresAt: license.expiresAt,
      daysUntilExpiry,
      usageStats: license.usageStats,
      features: license.features
    };
  }
}
