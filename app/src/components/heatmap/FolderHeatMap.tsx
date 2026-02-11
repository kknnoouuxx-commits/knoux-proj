import React from 'react';
import { motion } from 'framer-motion';
import { Folder } from 'lucide-react';
import type { FolderHeat } from '@/types';

interface FolderHeatMapProps {
  folders: FolderHeat[];
}

const getHeatColor = (heat: number): string => {
  if (heat >= 80) return '#FF0000';
  if (heat >= 60) return '#FFA500';
  if (heat >= 40) return '#EFFF00';
  if (heat >= 20) return '#90EE90';
  return '#87CEEB';
};

const getHeatLabel = (heat: number): string => {
  if (heat >= 80) return 'ساخن جداً';
  if (heat >= 60) return 'ساخن';
  if (heat >= 40) return 'دافئ';
  if (heat >= 20) return 'معتدل';
  return 'بارد';
};

const FolderHeatMap: React.FC<FolderHeatMapProps> = ({ folders }) => {
  const maxSize = Math.max(...folders.map(f => f.size));

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">خريطة حرارة المجلدات</h3>
        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: '#FF0000' }} />
            80°+
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: '#FFA500' }} />
            60-79°
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: '#EFFF00' }} />
            40-59°
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: '#90EE90' }} />
            20-39°
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: '#87CEEB' }} />
            &lt;20°
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {folders.map((folder, index) => {
          const color = getHeatColor(folder.heat);
          const size = Math.max(80, (folder.size / maxSize) * 150);
          
          return (
            <motion.div
              key={index}
              className="relative flex flex-col items-center justify-center p-4 rounded-lg border transition-all hover:scale-105 cursor-pointer"
              style={{
                backgroundColor: `${color}15`,
                borderColor: `${color}50`,
                minHeight: size
              }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ boxShadow: `0 0 20px ${color}40` }}
            >
              <Folder size={32} style={{ color }} />
              <span className="text-white font-medium mt-2 text-center">{folder.name}</span>
              <span className="text-gray-400 text-xs">{folder.filesCount} ملف</span>
              <span
                className="absolute top-2 right-2 text-xs font-bold px-2 py-1 rounded"
                style={{
                  backgroundColor: color,
                  color: heat > 40 ? 'black' : 'white'
                }}
              >
                {folder.heat}°
              </span>
              
              {/* Tooltip */}
              <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity bg-black/80 rounded-lg flex flex-col items-center justify-center">
                <span className="text-white font-bold">{folder.name}</span>
                <span className="text-gray-400 text-sm">{getHeatLabel(folder.heat)}</span>
                <span className="text-yellow-400 text-sm mt-1">{folder.heat}°</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default FolderHeatMap;
