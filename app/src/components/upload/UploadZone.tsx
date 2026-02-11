import React, { useCallback, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileArchive, X, Check, AlertCircle, Rocket } from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';

interface UploadZoneProps {
  onUploadComplete: () => void;
  onDemoClick: () => void;
}

const UploadZone: React.FC<UploadZoneProps> = ({ onUploadComplete, onDemoClick }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const uploadProject = useProjectStore(state => state.uploadProject);
  const setLoading = useProjectStore(state => state.setLoading);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateFile = (file: File): boolean => {
    if (!file.name.endsWith('.zip')) {
      setError('يجب أن يكون الملف بصيغة ZIP');
      return false;
    }
    if (file.size > 100 * 1024 * 1024) {
      setError('حجم الملف يجب أن يكون أقل من 100 ميجابايت');
      return false;
    }
    return true;
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setUploadProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      await uploadProject(selectedFile);
      setUploadProgress(100);
      setTimeout(() => {
        onUploadComplete();
        setSelectedFile(null);
        setUploadProgress(0);
      }, 500);
    } catch (err) {
      setError('فشل رفع الملف. حاول مرة أخرى.');
      setUploadProgress(0);
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setError(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Upload Zone */}
      {!selectedFile ? (
        <motion.div
          className={`upload-zone ${isDragging ? 'dragover' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".zip"
            onChange={handleFileSelect}
            className="hidden"
            id="file-input"
          />
          
          <motion.div
            className="mb-6"
            animate={{ y: isDragging ? -10 : 0 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-yellow-400/10 flex items-center justify-center">
              <Upload size={40} className="text-yellow-400" />
            </div>
          </motion.div>
          
          <h3 className="text-xl font-bold text-white mb-2">
            اسحب ملف ZIP هنا أو انقر للاختيار
          </h3>
          <p className="text-gray-400 mb-4">
            يدعم الملفات حتى 100 ميجابايت
          </p>
          
          <label
            htmlFor="file-input"
            className="inline-block px-6 py-3 bg-yellow-400/10 border border-yellow-400/50 rounded-lg text-yellow-400 cursor-pointer hover:bg-yellow-400/20 transition-colors"
          >
            اختيار ملف
          </label>

          {/* Demo Button */}
          <div className="mt-8 pt-6 border-t border-gray-800">
            <button
              onClick={onDemoClick}
              className="flex items-center gap-2 mx-auto text-gray-400 hover:text-yellow-400 transition-colors"
            >
              <Rocket size={18} />
              <span>جرب النموذج التجريبي</span>
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          className="glass-card p-6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          {/* File Info */}
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 rounded-lg bg-yellow-400/10 flex items-center justify-center flex-shrink-0">
              <FileArchive size={24} className="text-yellow-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-white font-medium truncate">{selectedFile.name}</h4>
              <p className="text-gray-400 text-sm">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
            <button
              onClick={clearSelection}
              className="text-gray-400 hover:text-red-400 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Progress */}
          {uploadProgress > 0 && (
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">جاري الرفع...</span>
                <span className="text-yellow-400">{uploadProgress}%</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-yellow-400 to-green-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-2 text-red-400">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleUpload}
              disabled={uploadProgress > 0}
              className="flex-1 neon-button disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploadProgress > 0 ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span
                    className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                  جاري الرفع...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Check size={18} />
                  تحليل المشروع
                </span>
              )}
            </button>
            <button
              onClick={clearSelection}
              disabled={uploadProgress > 0}
              className="px-4 py-3 border border-gray-700 rounded-lg text-gray-400 hover:text-white hover:border-gray-500 transition-colors disabled:opacity-50"
            >
              إلغاء
            </button>
          </div>
        </motion.div>
      )}

      {/* Supported Formats */}
      <div className="mt-6 text-center">
        <p className="text-gray-500 text-sm">
          الصيغ المدعومة: <span className="text-gray-400">.zip</span>
        </p>
      </div>
    </div>
  );
};

export default UploadZone;
