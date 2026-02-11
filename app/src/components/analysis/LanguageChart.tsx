import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import type { LanguageStat } from '@/types';

interface LanguageChartProps {
  languages: LanguageStat[];
}

const LanguageChart: React.FC<LanguageChartProps> = ({ languages }) => {
  const data = languages.map(lang => ({
    name: lang.name,
    value: lang.count,
    percentage: lang.percentage,
    color: lang.color
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-black/90 border border-yellow-400/30 rounded-lg p-3">
          <p className="text-white font-medium">{data.name}</p>
          <p className="text-gray-400 text-sm">{data.value} ملف</p>
          <p className="text-yellow-400 text-sm">{data.percentage}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-bold text-white mb-4">لغات و تقنيات المشروع</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Language List */}
        <div className="space-y-3">
          {languages.map((lang, index) => (
            <motion.div
              key={index}
              className="flex items-center gap-3 p-3 bg-black/30 rounded-lg"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: lang.color }}
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-white font-medium">{lang.name}</span>
                  <span className="text-gray-400 text-sm">{lang.count} ملف</span>
                </div>
                <div className="mt-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: lang.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${lang.percentage}%` }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                  />
                </div>
                <div className="text-right text-xs text-gray-500 mt-1">
                  {lang.percentage}%
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LanguageChart;
