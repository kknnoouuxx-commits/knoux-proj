import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, CheckCircle, AlertTriangle, XCircle, Package } from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';

const DependenciesPage: React.FC = () => {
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

  const { dependencies } = analysisResult;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'up-to-date':
        return <CheckCircle className="text-green-400" size={18} />;
      case 'outdated':
        return <AlertTriangle className="text-yellow-400" size={18} />;
      case 'risky':
        return <XCircle className="text-red-400" size={18} />;
      case 'unused':
        return <Package className="text-gray-400" size={18} />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'up-to-date':
        return 'محدث';
      case 'outdated':
        return 'قديم';
      case 'risky':
        return 'خطر';
      case 'unused':
        return 'غير مستخدم';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'up-to-date':
        return 'bg-green-500/20 text-green-400';
      case 'outdated':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'risky':
        return 'bg-red-500/20 text-red-400';
      case 'unused':
        return 'bg-gray-500/20 text-gray-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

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
              <h1 className="text-xl font-bold text-white">الاعتماديات</h1>
              <p className="text-gray-400 text-sm">تحليل الحزم والمكتبات</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <motion.div
            className="glass-card p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-gray-400 text-sm mb-1">إجمالي الحزم</p>
            <p className="text-2xl font-bold text-white">{dependencies.length}</p>
          </motion.div>
          
          <motion.div
            className="glass-card p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            <p className="text-gray-400 text-sm mb-1">محدثة</p>
            <p className="text-2xl font-bold text-green-400">
              {dependencies.filter(d => d.status === 'up-to-date').length}
            </p>
          </motion.div>
          
          <motion.div
            className="glass-card p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <p className="text-gray-400 text-sm mb-1">تحتاج تحديث</p>
            <p className="text-2xl font-bold text-yellow-400">
              {dependencies.filter(d => d.status === 'outdated').length}
            </p>
          </motion.div>
          
          <motion.div
            className="glass-card p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <p className="text-gray-400 text-sm mb-1">خطر</p>
            <p className="text-2xl font-bold text-red-400">
              {dependencies.filter(d => d.status === 'risky').length}
            </p>
          </motion.div>
        </div>

        {/* Dependencies Table */}
        <motion.div
          className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-lg font-bold text-white mb-4">قائمة الاعتماديات</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-gray-400 text-sm border-b border-gray-800">
                  <th className="text-right py-3 px-4">الحزمة</th>
                  <th className="text-right py-3 px-4">الإصدار الحالي</th>
                  <th className="text-right py-3 px-4">آخر إصدار</th>
                  <th className="text-right py-3 px-4">الحالة</th>
                  <th className="text-right py-3 px-4">التوصية</th>
                </tr>
              </thead>
              <tbody>
                {dependencies.map((dep, index) => (
                  <motion.tr
                    key={index}
                    className="border-b border-gray-800/50 hover:bg-white/5"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(dep.status)}
                        <span className="text-white font-medium">{dep.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-300">{dep.currentVersion}</td>
                    <td className="py-4 px-4 text-gray-300">{dep.latestVersion || '-'}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded text-xs ${getStatusColor(dep.status)}`}>
                        {getStatusLabel(dep.status)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {dep.status === 'outdated' && (
                        <span className="text-yellow-400 text-sm">تحديث إلى {dep.latestVersion}</span>
                      )}
                      {dep.status === 'risky' && (
                        <span className="text-red-400 text-sm">{dep.vulnerabilityInfo}</span>
                      )}
                      {dep.status === 'unused' && (
                        <span className="text-gray-400 text-sm">يمكن إزالتها</span>
                      )}
                      {dep.status === 'up-to-date' && (
                        <span className="text-green-400 text-sm">✓ محدث</span>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default DependenciesPage;
