import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import ContentScanner from '@/components/scanner/ContentScanner';
import { useProjectStore } from '@/store/useProjectStore';

const ScannerPage: React.FC = () => {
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
              <h1 className="text-xl font-bold text-white">ماسح المحتوى</h1>
              <p className="text-gray-400 text-sm">كشف المشاكل البرمجية</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <ContentScanner issues={analysisResult.issues} />
        </motion.div>

        {/* Issues List */}
        <motion.div
          className="mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">قائمة المشاكل</h3>
            
            <div className="space-y-3">
              {[
                { type: 'TODO', file: '/src/App.tsx', line: 45, message: 'Refactor authentication logic', severity: 'medium' },
                { type: 'FIXME', file: '/src/api/auth.ts', line: 23, message: 'Handle edge case for null token', severity: 'high' },
                { type: 'TODO', file: '/src/services/api.ts', line: 78, message: 'Add error handling', severity: 'low' },
                { type: 'BROKEN_IMPORT', file: '/src/components/Button.tsx', line: 5, message: 'Module not found: ./styles', severity: 'critical' },
                { type: 'FIXME', file: '/src/hooks/useAuth.ts', line: 34, message: 'Fix memory leak', severity: 'high' }
              ].map((issue, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-4 bg-black/30 rounded-lg border border-gray-800 hover:border-yellow-400/30 transition-colors"
                >
                  {issue.severity === 'critical' && <AlertTriangle className="text-red-400 mt-0.5" size={18} />}
                  {issue.severity === 'high' && <AlertTriangle className="text-orange-400 mt-0.5" size={18} />}
                  {issue.severity === 'medium' && <Info className="text-yellow-400 mt-0.5" size={18} />}
                  {issue.severity === 'low' && <CheckCircle className="text-blue-400 mt-0.5" size={18} />}
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        issue.type === 'TODO' ? 'bg-yellow-500/20 text-yellow-400' :
                        issue.type === 'FIXME' ? 'bg-red-500/20 text-red-400' :
                        'bg-orange-500/20 text-orange-400'
                      }`}>
                        {issue.type}
                      </span>
                      <span className="text-gray-500 text-xs">{issue.file}:{issue.line}</span>
                    </div>
                    <p className="text-white text-sm">{issue.message}</p>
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

export default ScannerPage;
