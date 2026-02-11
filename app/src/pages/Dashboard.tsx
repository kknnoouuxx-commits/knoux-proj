import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Settings, Loader2 } from 'lucide-react';
import ProjectSummary from '@/components/dashboard/ProjectSummary';
import ProjectDNA from '@/components/dashboard/ProjectDNA';
import ProjectScore from '@/components/dashboard/ProjectScore';
import ProgressRings from '@/components/dashboard/ProgressRings';
import QuickActions from '@/components/dashboard/QuickActions';
import ActivationModal from '@/components/activation/ActivationModal';
import { useProjectStore } from '@/store/useProjectStore';
import { useLicenseStore } from '@/store/useLicenseStore';

const Dashboard: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  
  const { 
    currentProject, 
    analysisResult, 
    fetchProject, 
    isLoading, 
    error 
  } = useProjectStore();
  
  const { 
    isActivationModalOpen, 
    currentFeature, 
    closeActivationModal 
  } = useLicenseStore();

  const [showActivation, setShowActivation] = useState(false);
  const [lockedFeature, setLockedFeature] = useState<{ name: string; code: string } | null>(null);

  useEffect(() => {
    if (projectId) {
      fetchProject(projectId);
    }
  }, [projectId, fetchProject]);

  const handleFeatureClick = (featureName: string, featureCode: string) => {
    setLockedFeature({ name: featureName, code: featureCode });
    setShowActivation(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="text-yellow-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">جاري تحميل المشروع...</p>
        </div>
      </div>
    );
  }

  if (error || !currentProject) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error || 'المشروع غير موجود'}</p>
          <button
            onClick={() => navigate('/')}
            className="neon-button flex items-center gap-2"
          >
            <ArrowLeft size={18} />
            العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/90 backdrop-blur-md border-b border-yellow-400/10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <ArrowLeft size={24} />
              </button>
              <div>
                <h1 className="text-xl font-bold text-white">{currentProject.name}</h1>
                <p className="text-gray-400 text-sm">لوحة التحكم</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="p-2 text-gray-400 hover:text-white transition-colors">
                <Download size={20} />
              </button>
              <button className="p-2 text-gray-400 hover:text-white transition-colors">
                <Settings size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Row 1: Summary & DNA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <ProjectSummary project={currentProject} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ProjectDNA dna={currentProject.dna} />
          </motion.div>

          {/* Row 2: Score & Rings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <ProjectScore score={currentProject.score} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <ProgressRings metrics={currentProject.metrics} />
          </motion.div>

          {/* Row 3: Quick Actions */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <QuickActions
              projectId={projectId!}
              onFeatureClick={handleFeatureClick}
            />
          </motion.div>
        </div>

        {/* Analysis Results */}
        {analysisResult && (
          <motion.div
            className="mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4">نتائج التحليل</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-black/30 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">إجمالي الملفات</p>
                  <p className="text-2xl font-bold text-white">{analysisResult.files.length}</p>
                </div>
                <div className="p-4 bg-black/30 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">المشاكل المكتشفة</p>
                  <p className="text-2xl font-bold text-yellow-400">{analysisResult.issues.total}</p>
                </div>
                <div className="p-4 bg-black/30 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">اللغات</p>
                  <p className="text-2xl font-bold text-green-400">{analysisResult.languages.length}</p>
                </div>
                <div className="p-4 bg-black/30 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">الديون التقنية</p>
                  <p className="text-2xl font-bold text-red-400">{analysisResult.technicalDebt.codeSmells.length}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      {/* Activation Modal */}
      {showActivation && lockedFeature && (
        <ActivationModal
          isOpen={showActivation}
          onClose={() => setShowActivation(false)}
          feature={lockedFeature.name}
          featureCode={lockedFeature.code}
        />
      )}
    </div>
  );
};

export default Dashboard;
