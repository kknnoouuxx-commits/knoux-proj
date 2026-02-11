import React from 'react';
import { motion } from 'framer-motion';
import { FlaskConical, Rocket, CheckCircle, Package, Microscope } from 'lucide-react';
import type { ProjectDNA as ProjectDNAType } from '@/types';

interface ProjectDNAProps {
  dna: ProjectDNAType;
}

const dnaConfig = {
  Prototype: {
    icon: FlaskConical,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-500/50',
    description: 'مشروع تجريبي أولي',
    details: 'مشروع في مرحلة مبكرة، يحتاج تطوير كبير'
  },
  MVP: {
    icon: Rocket,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/50',
    description: 'منتج أولي قابل للحياة',
    details: 'الميزات الأساسية موجودة، جاهز للاختبار'
  },
  Production: {
    icon: CheckCircle,
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/50',
    description: 'جاهز للإنتاج',
    details: 'مشروع مستقر وآمن وجاهز للنشر'
  },
  Legacy: {
    icon: Package,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
    borderColor: 'border-yellow-500/50',
    description: 'مشروع قديم',
    details: 'كود قديم يحتاج تحديث وإعادة هيكلة'
  },
  Experimental: {
    icon: Microscope,
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/20',
    borderColor: 'border-pink-500/50',
    description: 'تجريبي متقدم',
    details: 'يستخدم تقنيات حديثة وتجريبية'
  }
};

const ProjectDNA: React.FC<ProjectDNAProps> = ({ dna }) => {
  const config = dnaConfig[dna];
  const Icon = config.icon;

  return (
    <motion.div
      className={`glass-card p-6 border ${config.borderColor}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-4 mb-4">
        <div className={`w-14 h-14 rounded-xl ${config.bgColor} flex items-center justify-center`}>
          <Icon size={28} className={config.color} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">بصمة المشروع</h3>
          <p className={`text-2xl font-bold ${config.color}`}>{dna}</p>
        </div>
      </div>

      <div className={`p-4 rounded-lg ${config.bgColor} border ${config.borderColor}`}>
        <p className={`font-medium ${config.color} mb-1`}>{config.description}</p>
        <p className="text-gray-400 text-sm">{config.details}</p>
      </div>

      {/* DNA Indicators */}
      <div className="mt-4 flex gap-2">
        {(Object.keys(dnaConfig) as ProjectDNAType[]).map((type) => (
          <div
            key={type}
            className={`flex-1 h-1 rounded-full transition-all ${
              type === dna ? config.bgColor.replace('/20', '') : 'bg-gray-800'
            }`}
            title={type}
          />
        ))}
      </div>
    </motion.div>
  );
};

export default ProjectDNA;
