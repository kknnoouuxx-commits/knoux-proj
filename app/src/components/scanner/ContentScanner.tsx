import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Info, XCircle, FileWarning } from 'lucide-react';
import type { IssuesSummary, IssueType, IssueSeverity } from '@/types';

interface ContentScannerProps {
  issues: IssuesSummary;
}

const issueTypeLabels: Record<IssueType, string> = {
  TODO: 'مهام معلقة',
  FIXME: 'تحتاج إصلاح',
  EMPTY_FILE: 'ملفات فارغة',
  BROKEN_IMPORT: 'استيرادات مكسورة',
  UNUSED_EXPORT: 'صادرات غير مستخدمة',
  DEEP_NESTING: 'تداخل عميق',
  DUPLICATE_CODE: 'كود مكرر',
  LONG_FUNCTION: 'دوال طويلة',
  SYNTAX_ERROR: 'أخطاء بناء',
  RUNTIME_ERROR: 'أخطاء تشغيل',
  LOGIC_BUG: 'أخطاء منطقية',
  SECURITY_VULN: 'ثغرات أمنية'
};

const severityConfig: Record<IssueSeverity, { color: string; icon: React.ElementType; label: string }> = {
  critical: { color: 'text-red-400', icon: XCircle, label: 'حرج' },
  high: { color: 'text-orange-400', icon: AlertTriangle, label: 'عالي' },
  medium: { color: 'text-yellow-400', icon: Info, label: 'متوسط' },
  low: { color: 'text-blue-400', icon: CheckCircle, label: 'منخفض' }
};

const ContentScanner: React.FC<ContentScannerProps> = ({ issues }) => {
  const issueTypes = Object.entries(issues.byType).filter(([_, count]) => count > 0);
  const severities = Object.entries(issues.bySeverity).filter(([_, count]) => count > 0);

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white">ماسح المحتوى</h3>
        <div className="flex items-center gap-2">
          <FileWarning className="text-yellow-400" size={20} />
          <span className="text-2xl font-bold text-yellow-400">{issues.total}</span>
          <span className="text-gray-400">مشكلة</span>
        </div>
      </div>

      {/* Severity Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {(['critical', 'high', 'medium', 'low'] as IssueSeverity[]).map((severity) => {
          const count = issues.bySeverity[severity] || 0;
          const config = severityConfig[severity];
          const Icon = config.icon;
          
          return (
            <motion.div
              key={severity}
              className="p-4 bg-black/30 rounded-lg border border-gray-800"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon size={18} className={config.color} />
                <span className="text-gray-400 text-sm">{config.label}</span>
              </div>
              <p className={`text-2xl font-bold ${config.color}`}>{count}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Issue Types */}
      <h4 className="text-white font-medium mb-4">حسب النوع</h4>
      <div className="space-y-3">
        {issueTypes.map(([type, count], index) => {
          const maxCount = Math.max(...Object.values(issues.byType));
          const percentage = (count / maxCount) * 100;
          
          return (
            <motion.div
              key={type}
              className="flex items-center gap-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <span className="text-gray-400 text-sm w-32">{issueTypeLabels[type as IssueType]}</span>
              <div className="flex-1 h-8 bg-gray-800 rounded-lg overflow-hidden relative">
                <motion.div
                  className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-lg"
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ delay: 0.3 + index * 0.05, duration: 0.5 }}
                />
                <span className="absolute inset-0 flex items-center px-3 text-white font-medium">
                  {count}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Code Readiness Score */}
      <div className="mt-6 p-4 bg-black/30 rounded-lg border border-gray-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-400">درجة جاهزية الكود</span>
          <span className="text-green-400 font-bold">80%</span>
        </div>
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: '80%' }}
            transition={{ delay: 0.5, duration: 0.5 }}
          />
        </div>
        <p className="text-gray-500 text-sm mt-2">
          الكود جاهز تقريباً، لكن يوجد بعض المشاكل التي تحتاج معالجة
        </p>
      </div>
    </div>
  );
};

export default ContentScanner;
