import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';

@Injectable()
export class LicenseGenerator {
  private readonly chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  generate(): string {
    const parts: string[] = [];
    
    for (let i = 0; i < 4; i++) {
      parts.push(this.generatePart(4));
    }
    
    return parts.join('-');
  }

  private generatePart(length: number): string {
    let result = '';
    
    for (let i = 0; i < length; i++) {
      result += this.chars.charAt(Math.floor(Math.random() * this.chars.length));
    }
    
    return result;
  }

  generateWithChecksum(data: string): string {
    const hash = createHash('sha256')
      .update(data + process.env.LICENSE_SECRET)
      .digest('hex')
      .toUpperCase()
      .slice(0, 16);
    
    const formattedHash = hash.match(/.{4}/g)?.join('-') || hash;
    
    return formattedHash;
  }

  validateFormat(licenseKey: string): boolean {
    const pattern = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
    return pattern.test(licenseKey);
  }
}
