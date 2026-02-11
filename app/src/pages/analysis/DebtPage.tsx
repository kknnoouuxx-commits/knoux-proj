import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Trash2, AlertTriangle, Code } from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';

const DebtPage: React.FC = () => {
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

  const { technicalDebt } = analysisResult;
  const refactorReadiness = 70;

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
              <h1 className="text-xl font-bold text-white">الديون التقنية</h1>
              <p className="text-gray-400 text-sm">تحليل وإدارة الديون التقنية</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Debt Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <motion.div
            className="glass-card p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="text-yellow-400" size={24} />
              <span className="text-gray-400">TODO Density</span>
            </div>
            <p className="text-3xl font-bold text-white">{technicalDebt.todoDensity}%</p>
          </motion.div>

          <motion.div
            className="glass-card p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <Code className="text-orange-400" size={24} />
              <span className="text-gray-400">Complexity Index</span>
            </div>
            <p className="text-3xl font-bold text-white">{technicalDebt.complexityIndex}/10</p>
          </motion.div>

          <motion.div
            className="glass-card p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <Trash2 className="text-red-400" size={24} />
              <span className="text-gray-400">Dead Files</span>
            </div>
            <p className="text-3xl font-bold text-white">{technicalDebt.deadFiles}</p>
          </motion.div>

          <motion.div
            className="glass-card p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <Code className="text-blue-400" size={24} />
              <span className="text-gray-400">Stub Files</span>
            </div>
            <p className="text-3xl font-bold text-white">{technicalDebt.stubFiles}</p>
          </motion.div>
        </div>

        {/* Refactor Readiness */}
        <motion.div
          className="glass-card p-6 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-lg font-bold text-white mb-4">جاهزية إعادة الهيكلة</h3>
          <div className="flex items-center gap-8">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="#1a1a1a"
                  strokeWidth="12"
                />
                <motion.circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="#00FF00"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 56}`}
                  initial={{ strokeDashoffset: `${2 * Math.PI * 56}` }}
                  animate={{ strokeDashoffset: `${2 * Math.PI * 56 * (1 - refactorReadiness / 100)}` }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold text-green-400">{refactorReadiness}%</span>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-white font-medium mb-2">توصية: ركز على الملفات الحرجة أولاً</p>
              <p className="text-gray-400 text-sm mb-4">
                المشروع جاهز بنسبة {refactorReadiness}% لإعادة الهيكلة. يُنصح بمعالجة الملفات الميتة والـ Stubs أولاً.
              </p>
              <div className="flex gap-3">
                <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm">
                  P1: حذف Dead Files ({technicalDebt.deadFiles})
                </span>
                <span className="px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full text-sm">
                  P2: تبسيط الدوال ({technicalDebt.codeSmells.find(s => s.type === 'LONG_FUNCTION')?.count || 0})
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Code Smells */}
        <motion.div
          className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-lg font-bold text-white mb-4">Code Smells</h3>
          <div className="space-y-4">
            {technicalDebt.codeSmells.map((smell, index) => (
              <div key={index} className="p-4 bg-black/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">
                    {smell.type === 'DEEP_NESTING' && 'تداخل عميق'}
                    {smell.type === 'DUPLICATE_CODE' && 'كود مكرر'}
                    {smell.type === 'LONG_FUNCTION' && 'دوال طويلة'}
                  </span>
                  <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-sm">
                    {smell.count} حالة
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {smell.files.map((file, fIndex) => (
                    <span key={fIndex} className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded">
                      {file}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default DebtPage;
