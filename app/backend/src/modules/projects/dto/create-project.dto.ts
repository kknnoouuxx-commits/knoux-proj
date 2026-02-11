import { IsString, IsOptional, IsEnum, IsNumber, IsJSON } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(['Frontend', 'Backend', 'Fullstack', 'Mobile'])
  @IsOptional()
  type?: string;

  @IsString()
  @IsOptional()
  userId?: string;

  @IsNumber()
  @IsOptional()
  score?: number;

  @IsEnum(['Prototype', 'MVP', 'Production', 'Legacy', 'Experimental'])
  @IsOptional()
  dna?: string;
}
