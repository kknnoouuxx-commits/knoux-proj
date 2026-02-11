import React from 'react';
import { motion } from 'framer-motion';
import { 
  FolderTree, Flame, Scan, AlertTriangle, 
  Package, GitBranch, Map, FileDown, Lock
} from 'lucide-react';
import { useLicenseStore } from '@/store/useLicenseStore';

interface QuickActionsProps {
  projectId: string;
  onFeatureClick: (featureName: string, featureCode: string) => void;
}

const QuickActions: React.FC<QuickActionsProps> = ({ projectId, onFeatureClick }) => {
  const isFeatureActive = useLicenseStore(state => state.isFeatureActive);

  const actions = [
    {
      icon: FolderTree,
      name: 'هيكل المشروع',
      code: 'STRUCTURE',
      description: 'عرض شجرة المجلدات والملفات',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20'
    },
    {
      icon: Flame,
      name: 'الخريطة الحرارية',
      code: 'HEATMAP',
      description: 'تحليل حرارة الملفات والمجلدات',
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/20',
      premium: true
    },
    {
      icon: Scan,
      name: 'ماسح المحتوى',
      code: 'CONTENT_SCANNER',
      description: 'كشف TODO و FIXME',
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
      premium: true
    },
    {
      icon: AlertTriangle,
      name: 'الديون التقنية',
      code: 'TECHNICAL_DEBT',
      description: 'تحليل الديون التقنية',
      color: 'text-red-400',
      bgColor: 'bg-red-500/20',
      premium: true
    },
    {
      icon: Package,
      name: 'الاعتماديات',
      code: 'DEPENDENCIES',
      description: 'تحليل الحزم والمكتبات',
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/20',
      premium: true
    },
    {
      icon: Map,
      name: 'خريطة الطريق',
      code: 'ROADMAP',
      description: 'خطة التحسين الذكية',
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/20',
      premium: true
    },
    {
      icon: GitBranch,
      name: 'تكامل Git',
      code: 'GIT_INTEGRATION',
      description: 'ربط مع GitHub/GitLab',
      color: 'text-pink-400',
      bgColor: 'bg-pink-500/20',
      premium: true
    },
    {
      icon: FileDown,
      name: 'تصدير التقرير',
      code: 'REPORTS',
      description: 'تصدير JSON/TXT/PDF',
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/20',
      premium: true
    }
  ];

  const handleActionClick = (action: typeof actions[0]) => {
    if (action.premium && !isFeatureActive(action.code)) {
      onFeatureClick(action.name, action.code);
    } else {
      // Navigate to feature page
      window.location.href = `/project/${projectId}/${action.code.toLowerCase()}`;
    }
  };

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-bold text-white mb-4">إجراءات سريعة</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {actions.map((action, index) => {
          const isLocked = action.premium && !isFeatureActive(action.code);
          
          return (
            <motion.button
              key={index}
              className={`relative p-4 rounded-lg border transition-all text-left ${
                isLocked 
                  ? 'border-gray-700 bg-black/30 opacity-70' 
                  : 'border-gray-700 bg-black/30 hover:border-yellow-400/50 hover:bg-yellow-400/5'
              }`}
              onClick={() => handleActionClick(action)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={!isLocked ? { scale: 1.02 } : {}}
              whileTap={!isLocked ? { scale: 0.98 } : {}}
            >
              <div className={`w-10 h-10 rounded-lg ${action.bgColor} flex items-center justify-center mb-3`}>
                <action.icon size={20} className={action.color} />
              </div>
              
              <h4 className="text-white font-medium text-sm mb-1">{action.name}</h4>
              <p className="text-gray-500 text-xs">{action.description}</p>
              
              {isLocked && (
                <div className="absolute top-2 right-2">
                  <Lock size={12} className="text-gray-500" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;
