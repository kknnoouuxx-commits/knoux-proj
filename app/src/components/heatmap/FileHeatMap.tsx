import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { FileHeat } from '@/types';

interface FileHeatMapProps {
  files: FileHeat[];
}

const getHeatColor = (heat: number): string => {
  if (heat >= 80) return '#FF0000';
  if (heat >= 60) return '#FFA500';
  if (heat >= 40) return '#EFFF00';
  if (heat >= 20) return '#90EE90';
  return '#87CEEB';
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'ready':
      return <span className="badge-ready">جاهز</span>;
    case 'partial':
      return <span className="badge-partial">جزئي</span>;
    case 'stub':
      return <span className="badge-stub">Stub</span>;
    case 'dead':
      return <span className="badge-dead">ميت</span>;
    default:
      return null;
  }
};

const FileHeatMap: React.FC<FileHeatMapProps> = ({ files }) => {
  const [hoveredFile, setHoveredFile] = useState<FileHeat | null>(null);
  const [selectedFile, setSelectedFile] = useState<FileHeat | null>(null);

  // Sort files by heat (descending)
  const sortedFiles = [...files].sort((a, b) => b.heat - a.heat);

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">خريطة حرارة الملفات</h3>
        <p className="text-gray-400 text-sm">{files.length} ملف</p>
      </div>

      {/* Heat Map Grid */}
      <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-1">
        {sortedFiles.map((file, index) => (
          <motion.div
            key={index}
            className="aspect-square rounded cursor-pointer relative"
            style={{ backgroundColor: getHeatColor(file.heat) }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.01 }}
            onMouseEnter={() => setHoveredFile(file)}
            onMouseLeave={() => setHoveredFile(null)}
            onClick={() => setSelectedFile(file)}
            whileHover={{ scale: 1.2, zIndex: 10 }}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-4 text-xs">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded" style={{ backgroundColor: '#FF0000' }} />
          80°+ حرج
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded" style={{ backgroundColor: '#FFA500' }} />
          60-79° ساخن
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded" style={{ backgroundColor: '#EFFF00' }} />
          40-59° دافئ
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded" style={{ backgroundColor: '#90EE90' }} />
          20-39° معتدل
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded" style={{ backgroundColor: '#87CEEB' }} />
          &lt;20° بارد
        </span>
      </div>

      {/* Hover Tooltip */}
      {hoveredFile && (
        <motion.div
          className="fixed z-50 bg-black/90 border border-yellow-400/30 rounded-lg p-3 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            left: '50%',
            bottom: '100px',
            transform: 'translateX(-50%)'
          }}
        >
          <p className="text-white font-medium">{hoveredFile.name}</p>
          <p className="text-gray-400 text-sm">{hoveredFile.lines} سطر</p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className="text-xs font-bold px-2 py-1 rounded"
              style={{
                backgroundColor: getHeatColor(hoveredFile.heat),
                color: hoveredFile.heat > 40 ? 'black' : 'white'
              }}
            >
              {hoveredFile.heat}°
            </span>
            {getStatusBadge(hoveredFile.status)}
          </div>
        </motion.div>
      )}

      {/* Selected File Details */}
      {selectedFile && (
        <motion.div
          className="mt-4 p-4 bg-black/50 rounded-lg border border-yellow-400/30"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">{selectedFile.name}</p>
              <p className="text-gray-400 text-sm">{selectedFile.path}</p>
            </div>
            <button
              onClick={() => setSelectedFile(null)}
              className="text-gray-400 hover:text-white"
            >
              ×
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-3">
            <div>
              <p className="text-gray-500 text-xs">الحرارة</p>
              <p className="text-lg font-bold" style={{ color: getHeatColor(selectedFile.heat) }}>
                {selectedFile.heat}°
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-xs">الأسطر</p>
              <p className="text-lg font-bold text-white">{selectedFile.lines}</p>
            </div>
            <div>
              <p className="text-gray-500 text-xs">الحالة</p>
              <div className="mt-1">{getStatusBadge(selectedFile.status)}</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default FileHeatMap;
