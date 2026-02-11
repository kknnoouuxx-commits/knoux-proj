import React from 'react';
import { motion } from 'framer-motion';
import { Code, CheckCircle, Shield, Zap } from 'lucide-react';
import type { ProjectMetrics } from '@/types';

interface ProgressRingsProps {
  metrics: ProjectMetrics;
}

interface RingProps {
  value: number;
  color: string;
  icon: React.ElementType;
  label: string;
  size?: number;
}

const Ring: React.FC<RingProps> = ({ value, color, icon: Icon, label, size = 80 }) => {
  const radius = size / 2 - 6;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            stroke="#1a1a1a"
            fill="transparent"
            strokeWidth={4}
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          <motion.circle
            stroke={color}
            fill="transparent"
            strokeWidth={4}
            strokeLinecap="round"
            r={radius}
            cx={size / 2}
            cy={size / 2}
            style={{
              strokeDasharray: `${circumference} ${circumference}`,
              strokeDashoffset: circumference,
              filter: `drop-shadow(0 0 6px ${color}50)`
            }}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon size={20} style={{ color }} />
        </div>
      </div>
      <span className="text-white font-bold mt-2">{value}%</span>
      <span className="text-gray-400 text-xs">{label}</span>
    </div>
  );
};

const ProgressRings: React.FC<ProgressRingsProps> = ({ metrics }) => {
  const rings = [
    { value: metrics.codeQuality, color: '#00FF00', icon: Code, label: 'جودة الكود' },
    { value: metrics.completion, color: '#EFFF00', icon: CheckCircle, label: 'الاكتمال' },
    { value: metrics.productionReadiness, color: '#00BFFF', icon: Zap, label: 'جاهزية الإنتاج' },
    { value: metrics.security, color: '#FF6B6B', icon: Shield, label: 'الأمان' },
  ];

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-bold text-white mb-6">مؤشرات التقدم</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {rings.map((ring, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Ring {...ring} />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ProgressRings;
