// ==================== PROJECT TYPES ====================

export interface Project {
  id: string;
  name: string;
  description?: string;
  type: 'Frontend' | 'Backend' | 'Fullstack' | 'Mobile';
  size: number; // MB
  filesCount: number;
  linesCount: number;
  foldersCount: number;
  mainLanguage: string;
  analyzedAt: string;
  duration: number; // seconds
  status: 'healthy' | 'warning' | 'critical' | 'analyzing';
  score: number;
  dna: ProjectDNA;
  metrics: ProjectMetrics;
}

export type ProjectDNA = 'Prototype' | 'MVP' | 'Production' | 'Legacy' | 'Experimental';

export interface ProjectMetrics {
  codeQuality: number;
  completion: number;
  productionReadiness: number;
  security: number;
}

// ==================== FILE ANALYSIS TYPES ====================

export interface FileAnalysis {
  path: string;
  name: string;
  lines: number;
  density: number;
  functions: number;
  todos: number;
  fixmes: number;
  complexity: number;
  heat: number;
  status: FileStatus;
  extension: string;
}

export type FileStatus = 'ready' | 'partial' | 'stub' | 'dead';

export interface FolderNode {
  name: string;
  path: string;
  type: 'folder' | 'file';
  children?: FolderNode[];
  filesCount?: number;
  heat?: number;
  size?: number;
}

// ==================== LANGUAGE TYPES ====================

export interface LanguageStat {
  name: string;
  count: number;
  percentage: number;
  color: string;
  icon?: string;
}

// ==================== ISSUE TYPES ====================

export interface Issue {
  id: string;
  type: IssueType;
  severity: IssueSeverity;
  filePath: string;
  lineNumber?: number;
  columnNumber?: number;
  message: string;
  code?: string;
  suggestion?: string;
}

export type IssueType = 
  | 'TODO' 
  | 'FIXME' 
  | 'EMPTY_FILE' 
  | 'BROKEN_IMPORT' 
  | 'UNUSED_EXPORT'
  | 'DEEP_NESTING'
  | 'DUPLICATE_CODE'
  | 'LONG_FUNCTION'
  | 'SYNTAX_ERROR'
  | 'RUNTIME_ERROR'
  | 'LOGIC_BUG'
  | 'SECURITY_VULN';

export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low';

export interface IssuesSummary {
  total: number;
  byType: Record<IssueType, number>;
  bySeverity: Record<IssueSeverity, number>;
  byFile: Record<string, number>;
}

// ==================== HEATMAP TYPES ====================

export interface HeatMapData {
  folders: FolderHeat[];
  files: FileHeat[];
}

export interface FolderHeat {
  path: string;
  name: string;
  heat: number;
  filesCount: number;
  size: number;
}

export interface FileHeat {
  path: string;
  name: string;
  heat: number;
  lines: number;
  status: FileStatus;
}

// ==================== TECHNICAL DEBT TYPES ====================

export interface TechnicalDebt {
  todoDensity: number;
  complexityIndex: number;
  deadFiles: number;
  stubFiles: number;
  codeSmells: CodeSmell[];
}

export interface CodeSmell {
  type: 'DEEP_NESTING' | 'DUPLICATE_CODE' | 'LONG_FUNCTION';
  count: number;
  files: string[];
}

// ==================== DEPENDENCY TYPES ====================

export interface Dependency {
  name: string;
  currentVersion: string;
  latestVersion?: string;
  status: 'up-to-date' | 'outdated' | 'risky' | 'unused';
  isUsed: boolean;
  hasVulnerability?: boolean;
  vulnerabilityInfo?: string;
}

// ==================== ROADMAP TYPES ====================

export interface RoadmapTask {
  id: string;
  title: string;
  description: string;
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  impact: 'high' | 'medium' | 'low';
  effort: 'high' | 'medium' | 'low';
  category: 'security' | 'quality' | 'dependencies' | 'documentation' | 'testing';
  completed: boolean;
}

// ==================== SONNAR TYPES ====================

export interface SonnarError {
  id: string;
  type: 'syntax' | 'runtime' | 'logic' | 'race_condition' | 'security';
  severity: IssueSeverity;
  filePath: string;
  lineNumber: number;
  columnNumber?: number;
  message: string;
  stackTrace?: string;
  suggestion?: string;
  fixed: boolean;
  createdAt: string;
}

export interface PerformanceResult {
  stressTest: StressTestResult;
  loadTest: LoadTestResult;
  bottlenecks: Bottleneck[];
  memoryLeaks: MemoryLeak[];
}

export interface StressTestResult {
  maxUsers: number;
  breakingPoint: number;
  avgResponseTime: number;
  errors: number;
  passed: boolean;
}

export interface LoadTestResult {
  users: number;
  avgResponseTime: number;
  p95ResponseTime: number;
  errorRate: number;
  passed: boolean;
}

export interface Bottleneck {
  type: 'cpu' | 'memory' | 'network' | 'database';
  location: string;
  severity: IssueSeverity;
  suggestion: string;
}

export interface MemoryLeak {
  location: string;
  size: number;
  severity: IssueSeverity;
}

// ==================== LICENSE TYPES ====================

export interface License {
  id: string;
  featureCode: string;
  featureName: string;
  licenseKey: string;
  userId?: string;
  deviceId?: string;
  used: boolean;
  activatedAt?: string;
  expiresAt?: string;
  status: 'active' | 'expired' | 'revoked';
}

export interface Feature {
  code: string;
  name: string;
  description: string;
  isPremium: boolean;
  requiresLicense: boolean;
}

// ==================== USER TYPES ====================

export interface User {
  id: string;
  email: string;
  fullName?: string;
  company?: string;
  role: 'admin' | 'user';
  createdAt: string;
}

// ==================== API RESPONSE TYPES ====================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AnalysisResult {
  project: Project;
  structure: FolderNode;
  files: FileAnalysis[];
  languages: LanguageStat[];
  issues: IssuesSummary;
  heatmap: HeatMapData;
  technicalDebt: TechnicalDebt;
  dependencies: Dependency[];
  roadmap: RoadmapTask[];
}

// ==================== REPORT TYPES ====================

export interface ReportData {
  project: Project;
  analysis: AnalysisResult;
  generatedAt: string;
  format: 'json' | 'txt' | 'pdf';
}

// ==================== INTEGRATION TYPES ====================

export interface GitIntegration {
  platform: 'github' | 'gitlab' | 'bitbucket';
  accessToken: string;
  repositories: GitRepository[];
}

export interface GitRepository {
  id: string;
  name: string;
  fullName: string;
  url: string;
  defaultBranch: string;
  private: boolean;
}
