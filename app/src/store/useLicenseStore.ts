import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { License, Feature } from '@/types';

interface LicenseState {
  licenses: License[];
  activatedFeatures: string[];
  isActivationModalOpen: boolean;
  currentFeature: { name: string; code: string } | null;
  
  // Actions
  activateLicense: (licenseKey: string, featureCode: string) => Promise<boolean>;
  isFeatureActive: (featureCode: string) => boolean;
  openActivationModal: (featureName: string, featureCode: string) => void;
  closeActivationModal: () => void;
  getLicenseForFeature: (featureCode: string) => License | undefined;
  
  // Features Registry
  features: Feature[];
}

// Default Features
const defaultFeatures: Feature[] = [
  { code: 'DASHBOARD', name: 'Dashboard', description: 'Main project dashboard', isPremium: false, requiresLicense: false },
  { code: 'STRUCTURE', name: 'Structure Analysis', description: 'Analyze project structure', isPremium: false, requiresLicense: false },
  { code: 'HEATMAP', name: 'HeatMap', description: 'Visual heatmap of project', isPremium: true, requiresLicense: true },
  { code: 'CONTENT_SCANNER', name: 'Content Scanner', description: 'Scan for TODOs and FIXMEs', isPremium: true, requiresLicense: true },
  { code: 'TECHNICAL_DEBT', name: 'Technical Debt', description: 'Analyze technical debt', isPremium: true, requiresLicense: true },
  { code: 'DEPENDENCIES', name: 'Dependencies', description: 'Analyze dependencies', isPremium: true, requiresLicense: true },
  { code: 'ROADMAP', name: 'Smart Roadmap', description: 'AI-powered improvement roadmap', isPremium: true, requiresLicense: true },
  { code: 'SONNAR', name: 'SONNAR AI', description: 'AI error detection and analysis', isPremium: true, requiresLicense: true },
  { code: 'REPORTS', name: 'Export Reports', description: 'Export analysis reports', isPremium: true, requiresLicense: true },
  { code: 'GIT_INTEGRATION', name: 'Git Integration', description: 'Connect with GitHub/GitLab', isPremium: true, requiresLicense: true }
];

export const useLicenseStore = create<LicenseState>()(
  persist(
    (set, get) => ({
      licenses: [],
      activatedFeatures: ['DASHBOARD', 'STRUCTURE'],
      isActivationModalOpen: false,
      currentFeature: null,
      features: defaultFeatures,

      activateLicense: async (licenseKey: string, featureCode: string) => {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Validate license format (XXXX-XXXX-XXXX-XXXX)
        const licensePattern = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
        if (!licensePattern.test(licenseKey)) {
          return false;
        }
        
        const newLicense: License = {
          id: `lic-${Date.now()}`,
          featureCode,
          featureName: get().features.find(f => f.code === featureCode)?.name || featureCode,
          licenseKey,
          used: true,
          activatedAt: new Date().toISOString(),
          status: 'active'
        };
        
        set((state) => ({
          licenses: [...state.licenses, newLicense],
          activatedFeatures: [...state.activatedFeatures, featureCode]
        }));
        
        return true;
      },

      isFeatureActive: (featureCode: string) => {
        const feature = get().features.find(f => f.code === featureCode);
        if (!feature) return false;
        if (!feature.requiresLicense) return true;
        return get().activatedFeatures.includes(featureCode);
      },

      openActivationModal: (featureName: string, featureCode: string) => {
        set({ 
          isActivationModalOpen: true, 
          currentFeature: { name: featureName, code: featureCode } 
        });
      },

      closeActivationModal: () => {
        set({ 
          isActivationModalOpen: false, 
          currentFeature: null 
        });
      },

      getLicenseForFeature: (featureCode: string) => {
        return get().licenses.find(l => l.featureCode === featureCode);
      }
    }),
    {
      name: 'knoux-licenses',
      partialize: (state) => ({ 
        licenses: state.licenses, 
        activatedFeatures: state.activatedFeatures 
      })
    }
  )
);
