import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { License } from './entities/license.entity';
import { LicenseGenerator } from './generators/license-generator';

@Injectable()
export class LicensesService {
  constructor(
    @InjectRepository(License)
    private licenseRepository: Repository<License>,
    private licenseGenerator: LicenseGenerator,
  ) {}

  async validate(licenseKey: string, featureCode: string): Promise<any> {
    const license = await this.licenseRepository.findOne({
      where: { licenseKey, featureCode },
    });

    if (!license) {
      return { valid: false, message: 'Invalid license key' };
    }

    if (license.status === 'revoked') {
      return { valid: false, message: 'License has been revoked' };
    }

    if (license.expiresAt && new Date() > license.expiresAt) {
      return { valid: false, message: 'License has expired' };
    }

    if (license.used && license.featureCode !== featureCode) {
      return { valid: false, message: 'License is already in use' };
    }

    return {
      valid: true,
      license: {
        id: license.id,
        featureCode: license.featureCode,
        featureName: license.featureName,
        status: license.status,
        expiresAt: license.expiresAt,
      },
    };
  }

  async activate(licenseKey: string, userId: string, deviceId: string): Promise<License> {
    const license = await this.licenseRepository.findOne({
      where: { licenseKey },
    });

    if (!license) {
      throw new NotFoundException('License not found');
    }

    if (license.status === 'revoked') {
      throw new BadRequestException('License has been revoked');
    }

    if (license.expiresAt && new Date() > license.expiresAt) {
      throw new BadRequestException('License has expired');
    }

    if (license.used && license.userId !== userId) {
      throw new BadRequestException('License is already in use by another user');
    }

    license.used = true;
    license.userId = userId;
    license.deviceId = deviceId;
    license.activatedAt = new Date();

    return this.licenseRepository.save(license);
  }

  async generateBatch(featureCode: string, featureName: string, count: number): Promise<License[]> {
    const licenses: License[] = [];

    for (let i = 0; i < count; i++) {
      const licenseKey = this.licenseGenerator.generate();
      
      const license = this.licenseRepository.create({
        featureCode,
        featureName,
        licenseKey,
        status: 'active',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      });

      licenses.push(await this.licenseRepository.save(license));
    }

    return licenses;
  }

  async getUserLicenses(userId: string): Promise<License[]> {
    return this.licenseRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async revoke(id: string): Promise<void> {
    const license = await this.licenseRepository.findOne({ where: { id } });
    
    if (!license) {
      throw new NotFoundException('License not found');
    }

    license.status = 'revoked';
    await this.licenseRepository.save(license);
  }

  async checkFeatureAccess(userId: string, featureCode: string): Promise<boolean> {
    const license = await this.licenseRepository.findOne({
      where: {
        userId,
        featureCode,
        status: 'active',
        used: true,
      },
    });

    if (!license) {
      return false;
    }

    if (license.expiresAt && new Date() > license.expiresAt) {
      return false;
    }

    return true;
  }
}
