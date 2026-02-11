import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Project, AnalysisResult, FileAnalysis, FolderNode } from '@/types';

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  analysisResult: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  setCurrentProject: (project: Project | null) => void;
  setAnalysisResult: (result: AnalysisResult | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  removeProject: (id: string) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  
  // Async Actions
  fetchProjects: () => Promise<void>;
  fetchProject: (id: string) => Promise<void>;
  uploadProject: (file: File) => Promise<Project>;
  loadDemoProject: () => Promise<Project>;
  analyzeProject: (id: string) => Promise<AnalysisResult>;
  deleteProject: (id: string) => Promise<void>;
}

// Demo Project Data
const demoProject: Project = {
  id: 'demo-001',
  name: 'Demo Project',
  description: 'Sample project for demonstration',
  type: 'Fullstack',
  size: 45.2,
  filesCount: 156,
  linesCount: 12450,
  foldersCount: 23,
  mainLanguage: 'TypeScript',
  analyzedAt: new Date().toISOString(),
  duration: 2.3,
  status: 'healthy',
  score: 78,
  dna: 'Production',
  metrics: {
    codeQuality: 82,
    completion: 75,
    productionReadiness: 80,
    security: 85
  }
};

// Demo Analysis Result
const demoAnalysisResult: AnalysisResult = {
  project: demoProject,
  structure: {
    name: 'Demo Project',
    path: '/',
    type: 'folder',
    filesCount: 156,
    heat: 45,
    children: [
      {
        name: 'src',
        path: '/src',
        type: 'folder',
        filesCount: 89,
        heat: 75,
        children: [
          {
            name: 'components',
            path: '/src/components',
            type: 'folder',
            filesCount: 45,
            heat: 68,
            children: []
          },
          {
            name: 'pages',
            path: '/src/pages',
            type: 'folder',
            filesCount: 23,
            heat: 52,
            children: []
          },
          {
            name: 'utils',
            path: '/src/utils',
            type: 'folder',
            filesCount: 12,
            heat: 35,
            children: []
          }
        ]
      },
      {
        name: 'server',
        path: '/server',
        type: 'folder',
        filesCount: 42,
        heat: 45,
        children: []
      },
      {
        name: 'public',
        path: '/public',
        type: 'folder',
        filesCount: 15,
        heat: 15,
        children: []
      },
      {
        name: 'tests',
        path: '/tests',
        type: 'folder',
        filesCount: 10,
        heat: 25,
        children: []
      }
    ]
  },
  files: [
    { path: '/src/App.tsx', name: 'App.tsx', lines: 456, density: 0.85, functions: 12, todos: 3, fixmes: 1, complexity: 7, heat: 92, status: 'partial', extension: 'tsx' },
    { path: '/src/api/auth.ts', name: 'auth.ts', lines: 234, density: 0.78, functions: 8, todos: 1, fixmes: 2, complexity: 9, heat: 88, status: 'partial', extension: 'ts' },
    { path: '/src/utils/helpers.ts', name: 'helpers.ts', lines: 189, density: 0.92, functions: 15, todos: 0, fixmes: 0, complexity: 4, heat: 45, status: 'ready', extension: 'ts' },
    { path: '/src/components/Button.tsx', name: 'Button.tsx', lines: 67, density: 0.88, functions: 3, todos: 0, fixmes: 0, complexity: 2, heat: 25, status: 'ready', extension: 'tsx' },
    { path: '/src/hooks/useAuth.ts', name: 'useAuth.ts', lines: 123, density: 0.82, functions: 5, todos: 2, fixmes: 0, complexity: 5, heat: 58, status: 'partial', extension: 'ts' },
    { path: '/server/index.ts', name: 'index.ts', lines: 89, density: 0.75, functions: 4, todos: 1, fixmes: 0, complexity: 3, heat: 38, status: 'ready', extension: 'ts' },
    { path: '/src/types/index.ts', name: 'index.ts', lines: 45, density: 0.95, functions: 0, todos: 0, fixmes: 0, complexity: 1, heat: 15, status: 'ready', extension: 'ts' },
    { path: '/src/legacy/oldComponent.tsx', name: 'oldComponent.tsx', lines: 12, density: 0.25, functions: 1, todos: 0, fixmes: 0, complexity: 1, heat: 15, status: 'dead', extension: 'tsx' },
    { path: '/src/stubs/placeholder.ts', name: 'placeholder.ts', lines: 8, density: 0.12, functions: 0, todos: 1, fixmes: 0, complexity: 1, heat: 25, status: 'stub', extension: 'ts' },
    { path: '/src/services/api.ts', name: 'api.ts', lines: 312, density: 0.79, functions: 10, todos: 4, fixmes: 1, complexity: 8, heat: 85, status: 'partial', extension: 'ts' }
  ],
  languages: [
    { name: 'TypeScript', count: 89, percentage: 45, color: '#3178C6', icon: 'typescript' },
    { name: 'JavaScript', count: 42, percentage: 21, color: '#F7DF1E', icon: 'javascript' },
    { name: 'JSON', count: 15, percentage: 8, color: '#292929', icon: 'json' },
    { name: 'CSS', count: 10, percentage: 5, color: '#1572B6', icon: 'css' },
    { name: 'HTML', count: 8, percentage: 4, color: '#E34F26', icon: 'html' },
    { name: 'Other', count: 32, percentage: 17, color: '#888888', icon: 'file' }
  ],
  issues: {
    total: 77,
    byType: {
      TODO: 34,
      FIXME: 12,
      EMPTY_FILE: 8,
      BROKEN_IMPORT: 5,
      UNUSED_EXPORT: 6,
      DEEP_NESTING: 5,
      DUPLICATE_CODE: 4,
      LONG_FUNCTION: 3,
      SYNTAX_ERROR: 0,
      RUNTIME_ERROR: 0,
      LOGIC_BUG: 0,
      SECURITY_VULN: 0
    },
    bySeverity: {
      critical: 12,
      high: 23,
      medium: 34,
      low: 8
    },
    byFile: {
      '/src/App.tsx': 8,
      '/src/api/auth.ts': 6,
      '/src/services/api.ts': 7,
      '/src/hooks/useAuth.ts': 4,
      '/src/utils/helpers.ts': 2
    }
  },
  heatmap: {
    folders: [
      { path: '/src', name: 'src', heat: 75, filesCount: 89, size: 2.5 },
      { path: '/server', name: 'server', heat: 45, filesCount: 42, size: 1.2 },
      { path: '/public', name: 'public', heat: 15, filesCount: 15, size: 0.5 },
      { path: '/tests', name: 'tests', heat: 25, filesCount: 10, size: 0.3 }
    ],
    files: [
      { path: '/src/App.tsx', name: 'App.tsx', heat: 92, lines: 456, status: 'partial' },
      { path: '/src/api/auth.ts', name: 'auth.ts', heat: 88, lines: 234, status: 'partial' },
      { path: '/src/services/api.ts', name: 'api.ts', heat: 85, lines: 312, status: 'partial' },
      { path: '/src/hooks/useAuth.ts', name: 'useAuth.ts', heat: 58, lines: 123, status: 'partial' },
      { path: '/src/utils/helpers.ts', name: 'helpers.ts', heat: 45, lines: 189, status: 'ready' },
      { path: '/server/index.ts', name: 'index.ts', heat: 38, lines: 89, status: 'ready' },
      { path: '/src/components/Button.tsx', name: 'Button.tsx', heat: 25, lines: 67, status: 'ready' },
      { path: '/src/types/index.ts', name: 'index.ts', heat: 15, lines: 45, status: 'ready' },
      { path: '/src/legacy/oldComponent.tsx', name: 'oldComponent.tsx', heat: 15, lines: 12, status: 'dead' },
      { path: '/src/stubs/placeholder.ts', name: 'placeholder.ts', heat: 25, lines: 8, status: 'stub' }
    ]
  },
  technicalDebt: {
    todoDensity: 2.7,
    complexityIndex: 6.8,
    deadFiles: 10,
    stubFiles: 15,
    codeSmells: [
      { type: 'DEEP_NESTING', count: 5, files: ['/src/App.tsx', '/src/api/auth.ts'] },
      { type: 'DUPLICATE_CODE', count: 12, files: ['/src/utils/helpers.ts', '/src/services/api.ts'] },
      { type: 'LONG_FUNCTION', count: 8, files: ['/src/App.tsx', '/src/hooks/useAuth.ts'] }
    ]
  },
  dependencies: [
    { name: 'react', currentVersion: '18.2.0', latestVersion: '18.3.1', status: 'outdated', isUsed: true },
    { name: 'typescript', currentVersion: '5.0.0', latestVersion: '5.3.3', status: 'outdated', isUsed: true },
    { name: 'axios', currentVersion: '1.4.0', latestVersion: '1.6.2', status: 'outdated', isUsed: true },
    { name: 'lodash', currentVersion: '4.17.21', latestVersion: '4.17.21', status: 'up-to-date', isUsed: false },
    { name: 'moment', currentVersion: '2.29.4', latestVersion: '2.30.1', status: 'risky', isUsed: true, hasVulnerability: true, vulnerabilityInfo: 'Prototype Pollution' }
  ],
  roadmap: [
    { id: '1', title: 'Delete Dead Files', description: 'Remove 10 unused files', priority: 'P1', impact: 'high', effort: 'low', category: 'quality', completed: false },
    { id: '2', title: 'Fix Broken Imports', description: 'Fix 5 broken import statements', priority: 'P1', impact: 'high', effort: 'low', category: 'quality', completed: false },
    { id: '3', title: 'Update Dependencies', description: 'Update outdated packages', priority: 'P2', impact: 'high', effort: 'medium', category: 'dependencies', completed: false },
    { id: '4', title: 'Fix FIXME Comments', description: 'Resolve 12 FIXME comments', priority: 'P2', impact: 'high', effort: 'medium', category: 'quality', completed: false },
    { id: '5', title: 'Add Documentation', description: 'Document complex functions', priority: 'P3', impact: 'medium', effort: 'medium', category: 'documentation', completed: false }
  ]
};

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: [],
      currentProject: null,
      analysisResult: null,
      isLoading: false,
      error: null,

      setProjects: (projects) => set({ projects }),
      
      addProject: (project) => set((state) => ({ 
        projects: [...state.projects, project] 
      })),
      
      setCurrentProject: (project) => set({ currentProject: project }),
      
      setAnalysisResult: (result) => set({ analysisResult: result }),
      
      setLoading: (loading) => set({ isLoading: loading }),
      
      setError: (error) => set({ error }),
      
      removeProject: (id) => set((state) => ({
        projects: state.projects.filter(p => p.id !== id),
        currentProject: state.currentProject?.id === id ? null : state.currentProject
      })),
      
      updateProject: (id, updates) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === id ? { ...p, ...updates } : p
        ),
        currentProject: state.currentProject?.id === id 
          ? { ...state.currentProject, ...updates } 
          : state.currentProject
      })),

      fetchProjects: async () => {
        set({ isLoading: true, error: null });
        try {
          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 500));
          set({ projects: [demoProject], isLoading: false });
        } catch (err) {
          set({ error: 'Failed to fetch projects', isLoading: false });
        }
      },

      fetchProject: async (id) => {
        set({ isLoading: true, error: null });
        try {
          await new Promise(resolve => setTimeout(resolve, 500));
          if (id === 'demo-001') {
            set({ currentProject: demoProject, isLoading: false });
          } else {
            set({ error: 'Project not found', isLoading: false });
          }
        } catch (err) {
          set({ error: 'Failed to fetch project', isLoading: false });
        }
      },

      uploadProject: async (file) => {
        set({ isLoading: true, error: null });
        try {
          await new Promise(resolve => setTimeout(resolve, 2000));
          const newProject: Project = {
            ...demoProject,
            id: `proj-${Date.now()}`,
            name: file.name.replace('.zip', ''),
            size: file.size / (1024 * 1024),
            analyzedAt: new Date().toISOString()
          };
          set((state) => ({ 
            projects: [...state.projects, newProject],
            currentProject: newProject,
            isLoading: false 
          }));
          return newProject;
        } catch (err) {
          set({ error: 'Failed to upload project', isLoading: false });
          throw err;
        }
      },

      loadDemoProject: async () => {
        set({ isLoading: true, error: null });
        try {
          await new Promise(resolve => setTimeout(resolve, 800));
          set({ 
            currentProject: demoProject,
            analysisResult: demoAnalysisResult,
            isLoading: false 
          });
          return demoProject;
        } catch (err) {
          set({ error: 'Failed to load demo', isLoading: false });
          throw err;
        }
      },

      analyzeProject: async (id) => {
        set({ isLoading: true, error: null });
        try {
          await new Promise(resolve => setTimeout(resolve, 3000));
          set({ analysisResult: demoAnalysisResult, isLoading: false });
          return demoAnalysisResult;
        } catch (err) {
          set({ error: 'Failed to analyze project', isLoading: false });
          throw err;
        }
      },

      deleteProject: async (id) => {
        set({ isLoading: true, error: null });
        try {
          await new Promise(resolve => setTimeout(resolve, 500));
          set((state) => ({
            projects: state.projects.filter(p => p.id !== id),
            currentProject: state.currentProject?.id === id ? null : state.currentProject,
            isLoading: false
          }));
        } catch (err) {
          set({ error: 'Failed to delete project', isLoading: false });
          throw err;
        }
      }
    }),
    {
      name: 'knoux-projects',
      partialize: (state) => ({ projects: state.projects })
    }
  )
);
