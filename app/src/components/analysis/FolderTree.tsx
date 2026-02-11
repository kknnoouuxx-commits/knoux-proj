import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Folder, FolderOpen, File, ChevronRight, ChevronDown } from 'lucide-react';
import type { FolderNode } from '@/types';

interface FolderTreeProps {
  node: FolderNode;
  level?: number;
}

const getHeatColor = (heat: number): string => {
  if (heat >= 75) return 'text-red-400';
  if (heat >= 45) return 'text-orange-400';
  if (heat >= 15) return 'text-yellow-400';
  return 'text-green-400';
};

const getHeatBgColor = (heat: number): string => {
  if (heat >= 75) return 'bg-red-500/20';
  if (heat >= 45) return 'bg-orange-500/20';
  if (heat >= 15) return 'bg-yellow-500/20';
  return 'bg-green-500/20';
};

const FolderTreeNode: React.FC<FolderTreeProps> = ({ node, level = 0 }) => {
  const [isExpanded, setIsExpanded] = useState(level < 2);
  const hasChildren = node.children && node.children.length > 0;
  const isFolder = node.type === 'folder';

  const toggleExpand = () => {
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div>
      <motion.div
        className={`flex items-center gap-2 py-2 px-3 rounded-lg cursor-pointer hover:bg-white/5 transition-colors ${
          level > 0 ? 'ml-4' : ''
        }`}
        style={{ paddingLeft: `${level * 16 + 12}px` }}
        onClick={toggleExpand}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: level * 0.05 }}
      >
        {hasChildren && (
          <span className="text-gray-500">
            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </span>
        )}
        
        {!hasChildren && <span className="w-4" />}
        
        {isFolder ? (
          isExpanded ? (
            <FolderOpen size={18} className="text-yellow-400" />
          ) : (
            <Folder size={18} className="text-yellow-400" />
          )
        ) : (
          <File size={18} className="text-gray-400" />
        )}
        
        <span className="text-white text-sm flex-1">{node.name}</span>
        
        {isFolder && node.filesCount !== undefined && (
          <span className="text-gray-500 text-xs">{node.filesCount} ملف</span>
        )}
        
        {node.heat !== undefined && (
          <span className={`text-xs px-2 py-1 rounded ${getHeatBgColor(node.heat)} ${getHeatColor(node.heat)}`}>
            {node.heat}°
          </span>
        )}
      </motion.div>

      <AnimatePresence>
        {isExpanded && hasChildren && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            {node.children!.map((child, index) => (
              <FolderTreeNode key={index} node={child} level={level + 1} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface FolderTreeViewProps {
  structure: FolderNode;
}

const FolderTreeView: React.FC<FolderTreeViewProps> = ({ structure }) => {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">هيكل المشروع</h3>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            ساخن جداً (75°+)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-orange-500" />
            ساخن (45-74°)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-yellow-500" />
            معتدل (15-44°)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            بارد (0-14°)
          </span>
        </div>
      </div>
      
      <div className="border border-gray-800 rounded-lg overflow-hidden">
        <FolderTreeNode node={structure} />
      </div>
    </div>
  );
};

export default FolderTreeView;
