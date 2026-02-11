import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as AdmZip from 'adm-zip';
import * as fs from 'fs';
import * as path from 'path';
import { Project } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
  ) {}

  async findAll(userId?: string): Promise<Project[]> {
    if (userId) {
      return this.projectRepository.find({ where: { userId } });
    }
    return this.projectRepository.find();
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  async create(createProjectDto: CreateProjectDto): Promise<Project> {
    const project = this.projectRepository.create(createProjectDto);
    return this.projectRepository.save(project);
  }

  async processUpload(file: Express.Multer.File): Promise<Project> {
    // Extract ZIP file
    const zip = new AdmZip(file.path);
    const extractPath = `./uploads/extracted/${path.basename(file.filename, '.zip')}`;
    
    // Create extraction directory
    if (!fs.existsSync(extractPath)) {
      fs.mkdirSync(extractPath, { recursive: true });
    }
    
    // Extract files
    zip.extractAllTo(extractPath, true);
    
    // Analyze project structure
    const analysis = this.analyzeProjectStructure(extractPath);
    
    // Create project record
    const project = this.projectRepository.create({
      name: path.basename(file.originalname, '.zip'),
      filePath: file.path,
      fileSize: file.size,
      filesCount: analysis.filesCount,
      linesCount: analysis.linesCount,
      foldersCount: analysis.foldersCount,
      mainLanguage: analysis.mainLanguage,
      type: this.detectProjectType(analysis),
      status: 'healthy',
      score: this.calculateScore(analysis),
      dna: this.detectDNA(analysis),
      metrics: {
        codeQuality: Math.round(Math.random() * 30 + 70),
        completion: Math.round(Math.random() * 40 + 50),
        productionReadiness: Math.round(Math.random() * 30 + 60),
        security: Math.round(Math.random() * 20 + 80),
      },
      analyzedAt: new Date(),
    });
    
    return this.projectRepository.save(project);
  }

  private analyzeProjectStructure(projectPath: string): any {
    let filesCount = 0;
    let linesCount = 0;
    let foldersCount = 0;
    const languageCounts: Record<string, number> = {};
    
    const analyzeDir = (dirPath: string) => {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
          if (entry.name !== 'node_modules' && entry.name !== '.git') {
            foldersCount++;
            analyzeDir(fullPath);
          }
        } else {
          filesCount++;
          
          // Count lines
          try {
            const content = fs.readFileSync(fullPath, 'utf8');
            linesCount += content.split('\n').length;
            
            // Detect language
            const ext = path.extname(entry.name);
            if (ext) {
              languageCounts[ext] = (languageCounts[ext] || 0) + 1;
            }
          } catch (e) {
            // Skip binary files
          }
        }
      }
    };
    
    analyzeDir(projectPath);
    
    // Find main language
    const mainLanguage = Object.entries(languageCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || 'Unknown';
    
    return {
      filesCount,
      linesCount,
      foldersCount,
      mainLanguage: mainLanguage.replace('.', '').toUpperCase(),
      languageCounts,
    };
  }

  private detectProjectType(analysis: any): string {
    const hasFrontend = analysis.languageCounts['.tsx'] || analysis.languageCounts['.jsx'] || analysis.languageCounts['.html'];
    const hasBackend = analysis.languageCounts['.ts'] || analysis.languageCounts['.js'];
    
    if (hasFrontend && hasBackend) return 'Fullstack';
    if (hasFrontend) return 'Frontend';
    if (hasBackend) return 'Backend';
    return 'Mobile';
  }

  private detectDNA(analysis: any): string {
    if (analysis.filesCount < 50) return 'Prototype';
    if (analysis.filesCount < 200) return 'MVP';
    if (analysis.languageCounts['.ts'] && analysis.filesCount > 200) return 'Production';
    return 'Experimental';
  }

  private calculateScore(analysis: any): number {
    // Simple scoring algorithm
    let score = 70;
    
    // Bonus for TypeScript
    if (analysis.languageCounts['.ts'] || analysis.languageCounts['.tsx']) {
      score += 10;
    }
    
    // Bonus for tests
    if (analysis.languageCounts['.test.ts'] || analysis.languageCounts['.spec.ts']) {
      score += 10;
    }
    
    // Penalty for too many files
    if (analysis.filesCount > 1000) {
      score -= 10;
    }
    
    return Math.min(100, Math.max(0, score));
  }

  async remove(id: string): Promise<void> {
    const project = await this.findOne(id);
    
    // Delete associated files
    if (project.filePath && fs.existsSync(project.filePath)) {
      fs.unlinkSync(project.filePath);
    }
    
    const extractPath = `./uploads/extracted/${id}`;
    if (fs.existsSync(extractPath)) {
      fs.rmSync(extractPath, { recursive: true });
    }
    
    await this.projectRepository.remove(project);
  }

  async getFilePath(id: string): Promise<string> {
    const project = await this.findOne(id);
    return project.filePath;
  }
}
