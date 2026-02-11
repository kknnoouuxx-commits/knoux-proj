import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import FolderHeatMap from '@/components/heatmap/FolderHeatMap';
import FileHeatMap from '@/components/heatmap/FileHeatMap';
import { useProjectStore } from '@/store/useProjectStore';

const HeatMapPage: React.FC = () => {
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
              <h1 className="text-xl font-bold text-white">الخريطة الحرارية</h1>
              <p className="text-gray-400 text-sm">تحليل حرارة الملفات والمجلدات</p>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <FolderHeatMap folders={analysisResult.heatmap.folders} />
        </motion.div>

        <motion.div
          className="mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <FileHeatMap files={analysisResult.heatmap.files} />
        </motion.div>

        {/* Critical Files */}
        <motion.div
          className="mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">أخطر 10 ملفات</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-gray-400 text-sm border-b border-gray-800">
                    <th className="text-right py-3 px-4">الملف</th>
                    <th className="text-right py-3 px-4">الأسطر</th>
                    <th className="text-right py-3 px-4">التعقيد</th>
                    <th className="text-right py-3 px-4">الحرارة</th>
                    <th className="text-right py-3 px-4">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {analysisResult.files
                    .sort((a, b) => b.heat - a.heat)
                    .slice(0, 10)
                    .map((file, index) => (
                      <tr key={index} className="border-b border-gray-800/50 hover:bg-white/5">
                        <td className="py-3 px-4">
                          <p className="text-white font-medium">{file.name}</p>
                          <p className="text-gray-500 text-xs">{file.path}</p>
                        </td>
                        <td className="py-3 px-4 text-gray-300">{file.lines}</td>
                        <td className="py-3 px-4">
                          <span className={`text-sm ${file.complexity > 7 ? 'text-red-400' : 'text-green-400'}`}>
                            {file.complexity}/10
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            file.heat >= 80 ? 'bg-red-500/20 text-red-400' :
                            file.heat >= 60 ? 'bg-orange-500/20 text-orange-400' :
                            file.heat >= 40 ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-green-500/20 text-green-400'
                          }`}>
                            {file.heat}°
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {file.status === 'ready' && <span className="badge-ready">جاهز</span>}
                          {file.status === 'partial' && <span className="badge-partial">جزئي</span>}
                          {file.status === 'stub' && <span className="badge-stub">Stub</span>}
                          {file.status === 'dead' && <span className="badge-dead">ميت</span>}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default HeatMapPage;
