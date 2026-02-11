import React from 'react';
import { motion } from 'framer-motion';
import { Folder, FileText, Layers, Calendar, Clock, Code } from 'lucide-react';
import type { Project } from '@/types';

interface ProjectSummaryProps {
  project: Project;
}

const ProjectSummary: React.FC<ProjectSummaryProps> = ({ project }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const stats = [
    { icon: Folder, label: 'المجلدات', value: project.foldersCount },
    { icon: FileText, label: 'الملفات', value: project.filesCount },
    { icon: Layers, label: 'الأسطر', value: project.linesCount.toLocaleString() },
    { icon: Code, label: 'اللغة الرئيسية', value: project.mainLanguage },
    { icon: Calendar, label: 'تاريخ التحليل', value: formatDate(project.analyzedAt) },
    { icon: Clock, label: 'مدة التحليل', value: `${project.duration}s` },
  ];

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">{project.name}</h2>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 text-xs rounded ${
              project.type === 'Frontend' ? 'bg-blue-500/20 text-blue-400' :
              project.type === 'Backend' ? 'bg-green-500/20 text-green-400' :
              project.type === 'Fullstack' ? 'bg-purple-500/20 text-purple-400' :
              'bg-orange-500/20 text-orange-400'
            }`}>
              {project.type}
            </span>
            <span className="text-gray-400 text-sm">{project.size.toFixed(1)} MB</span>
          </div>
        </div>
        <div className={`w-3 h-3 rounded-full ${
          project.status === 'healthy' ? 'bg-green-400 animate-pulse' :
          project.status === 'warning' ? 'bg-yellow-400' :
          project.status === 'critical' ? 'bg-red-400' :
          'bg-gray-400'
        }`} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            className="p-3 bg-black/30 rounded-lg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className="flex items-center gap-2 mb-1">
              <stat.icon size={14} className="text-yellow-400" />
              <span className="text-gray-400 text-xs">{stat.label}</span>
            </div>
            <div className="text-white font-medium">{stat.value}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ProjectSummary;
