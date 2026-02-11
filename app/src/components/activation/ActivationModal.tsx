import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Key, MessageCircle, Phone, Check, AlertCircle } from 'lucide-react';
import { useLicenseStore } from '@/store/useLicenseStore';
import { whatsappService } from '@/services/whatsappService';

interface ActivationModalProps {
  isOpen: boolean;
  onClose: () => void;
  feature: string;
  featureCode: string;
}

const ActivationModal: React.FC<ActivationModalProps> = ({ 
  isOpen, 
  onClose, 
  feature, 
  featureCode 
}) => {
  const [licenseKey, setLicenseKey] = useState('');
  const [isActivating, setIsActivating] = useState(false);
  const [activationResult, setActivationResult] = useState<'success' | 'error' | null>(null);
  const activateLicense = useLicenseStore(state => state.activateLicense);

  const handleActivate = async () => {
    if (!licenseKey.trim()) return;
    
    setIsActivating(true);
    const success = await activateLicense(licenseKey, featureCode);
    setActivationResult(success ? 'success' : 'error');
    setIsActivating(false);
    
    if (success) {
      setTimeout(() => {
        onClose();
        setLicenseKey('');
        setActivationResult(null);
      }, 1500);
    }
  };

  const handleRequestCode = () => {
    whatsappService.requestActivationCode(feature, featureCode);
  };

  const formatLicenseKey = (value: string) => {
    const cleaned = value.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    const groups = cleaned.match(/.{1,4}/g) || [];
    return groups.join('-').slice(0, 19);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLicenseKey(formatLicenseKey(e.target.value));
    setActivationResult(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-md glass-card p-6"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-yellow-400/10 flex items-center justify-center">
                <Key className="w-8 h-8 text-yellow-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                تفعيل الميزة
              </h2>
              <p className="text-gray-400">
                {feature}
              </p>
            </div>

            {/* License Input */}
            <div className="mb-6">
              <label className="block text-sm text-gray-400 mb-2">
                رمز التفعيل
              </label>
              <input
                type="text"
                value={licenseKey}
                onChange={handleInputChange}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                className="w-full px-4 py-3 bg-black/50 border border-yellow-400/30 rounded-lg text-white text-center tracking-widest font-mono focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all"
                maxLength={19}
              />
              <p className="text-xs text-gray-500 mt-2 text-center">
                أدخل رمز التفعيل المكون من 16 حرف
              </p>
            </div>

            {/* Activation Result */}
            {activationResult && (
              <motion.div
                className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${
                  activationResult === 'success' 
                    ? 'bg-green-500/20 border border-green-500/50 text-green-400' 
                    : 'bg-red-500/20 border border-red-500/50 text-red-400'
                }`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {activationResult === 'success' ? (
                  <>
                    <Check size={18} />
                    <span>تم التفعيل بنجاح!</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={18} />
                    <span>رمز التفعيل غير صالح</span>
                  </>
                )}
              </motion.div>
            )}

            {/* Activate Button */}
            <button
              onClick={handleActivate}
              disabled={isActivating || licenseKey.length !== 19}
              className="w-full neon-button mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isActivating ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span
                    className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                  جاري التفعيل...
                </span>
              ) : (
                'تفعيل'
              )}
            </button>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 bg-black text-gray-500 text-sm">
                  أو
                </span>
              </div>
            </div>

            {/* Request Code */}
            <div className="space-y-3">
              <p className="text-sm text-gray-400 text-center mb-3">
                لا تمتلك رمز تفعيل؟
              </p>
              
              <button
                onClick={handleRequestCode}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 hover:bg-green-500/30 transition-colors"
              >
                <MessageCircle size={18} />
                <span>طلب رمز عبر WhatsApp</span>
              </button>
              
              <a
                href="tel:+971503281920"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-500/20 border border-blue-500/50 rounded-lg text-blue-400 hover:bg-blue-500/30 transition-colors"
              >
                <Phone size={18} />
                <span>اتصال مباشر</span>
              </a>
            </div>

            {/* Contact Info */}
            <div className="mt-6 pt-4 border-t border-gray-800 text-center">
              <p className="text-xs text-gray-500">
                للمساعدة، تواصل معنا:
              </p>
              <p className="text-sm text-yellow-400 mt-1">
                +971 50 328 1920
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ActivationModal;
