import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import FolderTreeView from '@/components/analysis/FolderTree';
import LanguageChart from '@/components/analysis/LanguageChart';
import { useProjectStore } from '@/store/useProjectStore';

const StructurePage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { analysisResult, fetchProject, isLoading } = useProjectStore();

  useEffect(() => {
    if (projectId) {
      fetchProject(projectId);
    }
  }, [projectId, fetchProject]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 size={48} className="text-yellow-400 animate-spin" />
      </div>
    );
  }

  if (!analysisResult) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-red-400">لا توجد بيانات تحليل</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-black/90 backdrop-blur-md border-b border-yellow-400/10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(`/project/${projectId}`)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-white">هيكل المشروع</h1>
              <p className="text-gray-400 text-sm">تحليل البنية واللغات</p>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <FolderTreeView structure={analysisResult.structure} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <LanguageChart languages={analysisResult.languages} />
          </motion.div>
        </div>

        {/* Entry Points */}
        <motion.div
          className="mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">نقاط الدخول</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: 'App.tsx', path: '/src/App.tsx', type: 'frontend' },
                { name: 'index.tsx', path: '/src/index.tsx', type: 'frontend' },
                { name: 'server.ts', path: '/server/index.ts', type: 'backend' }
              ].map((entry, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-4 bg-black/30 rounded-lg border border-gray-800 hover:border-yellow-400/50 transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded bg-yellow-400/20 flex items-center justify-center">
                    <span className="text-yellow-400 text-lg">▶</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">{entry.name}</p>
                    <p className="text-gray-500 text-sm">{entry.path}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default StructurePage;
