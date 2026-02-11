import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../auth/entities/user.entity';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ['Frontend', 'Backend', 'Fullstack', 'Mobile'] })
  type: string;

  @Column({ nullable: true })
  filePath: string;

  @Column({ type: 'bigint', nullable: true })
  fileSize: number;

  @Column({ type: 'int', default: 0 })
  filesCount: number;

  @Column({ type: 'int', default: 0 })
  linesCount: number;

  @Column({ type: 'int', default: 0 })
  foldersCount: number;

  @Column({ nullable: true })
  mainLanguage: string;

  @Column({ type: 'enum', enum: ['analyzing', 'healthy', 'warning', 'critical'], default: 'analyzing' })
  status: string;

  @Column({ type: 'int', default: 0 })
  score: number;

  @Column({ type: 'enum', enum: ['Prototype', 'MVP', 'Production', 'Legacy', 'Experimental'], nullable: true })
  dna: string;

  @Column({ type: 'jsonb', nullable: true })
  metrics: {
    codeQuality: number;
    completion: number;
    productionReadiness: number;
    security: number;
  };

  @Column({ type: 'timestamp', nullable: true })
  analyzedAt: Date;

  @ManyToOne(() => User, user => user.projects, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
