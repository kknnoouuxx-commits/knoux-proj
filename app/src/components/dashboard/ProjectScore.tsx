import React from 'react';
import { motion } from 'framer-motion';

interface ProjectScoreProps {
  score: number;
}

const getScoreColor = (score: number): string => {
  if (score >= 76) return '#00FF00';
  if (score >= 61) return '#EFFF00';
  if (score >= 41) return '#FFA500';
  return '#FF0000';
};

const getScoreLabel = (score: number): string => {
  if (score >= 76) return 'ممتاز';
  if (score >= 61) return 'جيد';
  if (score >= 41) return 'يحتاج تحسين';
  return 'حرج';
};

const getScoreDescription = (score: number): string => {
  if (score >= 76) return 'المشروع في حالة ممتازة وجاهز للإنتاج';
  if (score >= 61) return 'المشروع جيد لكن يمكن تحسين بعض الجوانب';
  if (score >= 41) return 'المشروع يحتاج إلى عمل كبير لتحسين الجودة';
  return 'المشروع في حالة حرجة ويحتاج إعادة هيكلة';
};

const ProjectScore: React.FC<ProjectScoreProps> = ({ score }) => {
  const color = getScoreColor(score);
  const label = getScoreLabel(score);
  const description = getScoreDescription(score);
  
  const radius = 70;
  const strokeWidth = 10;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      className="glass-card p-6"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <h3 className="text-lg font-bold text-white mb-4">درجة المشروع</h3>
      
      <div className="flex items-center justify-center">
        <div className="relative">
          {/* Background Circle */}
          <svg width={radius * 2} height={radius * 2} className="transform -rotate-90">
            <circle
              stroke="#1a1a1a"
              fill="transparent"
              strokeWidth={strokeWidth}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            {/* Progress Circle */}
            <motion.circle
              stroke={color}
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
              style={{
                strokeDasharray: `${circumference} ${circumference}`,
                strokeDashoffset: circumference,
                filter: `drop-shadow(0 0 10px ${color}50)`
              }}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            />
          </svg>
          
          {/* Score Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              className="text-4xl font-bold"
              style={{ color }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              {score}
            </motion.span>
            <span className="text-gray-400 text-sm">/100</span>
          </div>
        </div>
      </div>

      {/* Score Label */}
      <div className="mt-4 text-center">
        <span
          className="inline-block px-3 py-1 rounded-full text-sm font-bold"
          style={{ 
            backgroundColor: `${color}20`,
            color,
            border: `1px solid ${color}50`
          }}
        >
          {label}
        </span>
      </div>

      {/* Description */}
      <p className="mt-4 text-gray-400 text-sm text-center">
        {description}
      </p>

      {/* Score Breakdown */}
      <div className="mt-6 space-y-2">
        {[
          { label: 'جودة الكود', weight: '30%', value: Math.round(score * 0.9) },
          { label: 'البنية والتنظيم', weight: '20%', value: Math.round(score * 0.85) },
          { label: 'التوثيق', weight: '15%', value: Math.round(score * 0.7) },
          { label: 'الاختبارات', weight: '15%', value: Math.round(score * 0.75) },
          { label: 'الأمان', weight: '10%', value: Math.round(score * 0.9) },
          { label: 'الأداء', weight: '10%', value: Math.round(score * 0.8) },
        ].map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="text-gray-400 text-xs w-24">{item.label}</span>
            <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: color }}
                initial={{ width: 0 }}
                animate={{ width: `${item.value}%` }}
                transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
              />
            </div>
            <span className="text-gray-500 text-xs w-8">{item.weight}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default ProjectScore;
