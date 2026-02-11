import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, CheckCircle, Circle, AlertTriangle, Clock, Zap } from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';

const RoadmapPage: React.FC = () => {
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

  const { roadmap } = analysisResult;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'P1':
        return 'text-red-400 bg-red-500/20';
      case 'P2':
        return 'text-orange-400 bg-orange-500/20';
      case 'P3':
        return 'text-yellow-400 bg-yellow-500/20';
      case 'P4':
        return 'text-blue-400 bg-blue-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'high':
        return <Zap className="text-red-400" size={16} />;
      case 'medium':
        return <AlertTriangle className="text-yellow-400" size={16} />;
      case 'low':
        return <Clock className="text-blue-400" size={16} />;
      default:
        return null;
    }
  };

  const getEffortLabel = (effort: string) => {
    switch (effort) {
      case 'low':
        return 'سهل';
      case 'medium':
        return 'متوسط';
      case 'high':
        return 'صعب';
      default:
        return effort;
    }
  };

  const quickWins = roadmap.filter(t => t.impact === 'high' && t.effort === 'low');
  const completed = roadmap.filter(t => t.completed).length;
  const progress = (completed / roadmap.length) * 100;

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
              <h1 className="text-xl font-bold text-white">خريطة الطريق</h1>
              <p className="text-gray-400 text-sm">خطة التحسين الذكية</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Progress */}
        <motion.div
          className="glass-card p-6 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">تقدم الخطة</h3>
            <span className="text-green-400 font-bold">{completed}/{roadmap.length} مكتمل</span>
          </div>
          <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1 }}
            />
          </div>
        </motion.div>

        {/* Quick Wins */}
        {quickWins.length > 0 && (
          <motion.div
            className="glass-card p-6 mb-6 border-green-500/30"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="text-green-400" size={20} />
              مكاسب سريعة (Quick Wins)
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              مهام ذات تأثير عالي وجهد منخفض - أنجزها أولاً!
            </p>
            <div className="space-y-3">
              {quickWins.map((task, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-green-500/10 rounded-lg border border-green-500/30"
                >
                  <CheckCircle className="text-green-400" size={18} />
                  <span className="text-white flex-1">{task.title}</span>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">
                    High Impact + Low Effort
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* All Tasks */}
        <motion.div
          className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-lg font-bold text-white mb-4">جميع المهام</h3>
          
          <div className="space-y-3">
            {roadmap.map((task, index) => (
              <motion.div
                key={index}
                className={`flex items-center gap-4 p-4 bg-black/30 rounded-lg border ${
                  task.completed ? 'border-green-500/50' : 'border-gray-800'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  task.completed ? 'bg-green-500' : 'border-2 border-gray-600'
                }`}>
                  {task.completed && <CheckCircle size={14} className="text-black" />}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded text-xs ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                    {getImpactIcon(task.impact)}
                    <span className="text-white font-medium">{task.title}</span>
                  </div>
                  <p className="text-gray-400 text-sm">{task.description}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs ${
                    task.effort === 'low' ? 'bg-green-500/20 text-green-400' :
                    task.effort === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {getEffortLabel(task.effort)}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default RoadmapPage;
