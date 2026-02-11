import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('licenses')
export class License {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'feature_code' })
  featureCode: string;

  @Column({ name: 'feature_name' })
  featureName: string;

  @Column({ name: 'license_key', unique: true })
  licenseKey: string;

  @Column({ name: 'user_id', nullable: true })
  userId: string;

  @Column({ name: 'device_id', nullable: true })
  deviceId: string;

  @Column({ default: false })
  used: boolean;

  @Column({ name: 'activated_at', nullable: true })
  activatedAt: Date;

  @Column({ name: 'expires_at', nullable: true })
  expiresAt: Date;

  @Column({ type: 'enum', enum: ['active', 'expired', 'revoked'], default: 'active' })
  status: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
