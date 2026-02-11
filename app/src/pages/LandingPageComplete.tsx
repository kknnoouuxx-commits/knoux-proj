import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Upload, 
  FileCode, 
  BarChart3, 
  Shield, 
  Zap, 
  GitBranch,
  FileText,
  Lock,
  Flame,
  CheckCircle,
  ArrowRight,
  Github
} from 'lucide-react';
import ActivationModal from '@/components/activation/ActivationModal';
import { useLicenseStore } from '@/store/useLicenseStore';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showActivationModal, setShowActivationModal] = useState(false);
  const { hasFeatureAccess } = useLicenseStore();

  const features = [
    {
      icon: <FileText className="w-8 h-8 text-yellow-400" />,
      title: 'تقارير احترافية',
      description: 'تقارير HTML، PDF و متقدمة للتصدير والمشاركة',
      locked: !hasFeatureAccess('reports')
    },
    {
      icon: <Flame className="w-8 h-8 text-yellow-400" />,
      title: 'HeatMap مرئي',
      description: 'خريطة حرارية للملفات والمجلدات حسب تعقيدها',
      locked: !hasFeatureAccess('heatmap')
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-yellow-400" />,
      title: 'Dashboard تفاعلي',
      description: 'لوحة تحكم شاملة مع مؤشرات الأداء والتحليل',
      locked: !hasFeatureAccess('dashboard')
    },
    {
      icon: <Zap className="w-8 h-8 text-yellow-400" />,
      title: 'SONNAR AI',
      description: 'كشف ذكي عن الأخطاء بالذكاء الاصطناعي قبل حدوثها',
      locked: !hasFeatureAccess('sonnar')
    },
    {
      icon: <GitBranch className="w-8 h-8 text-yellow-400" />,
      title: 'Git Integration',
      description: 'ربط مباشر مع GitHub، GitLab و Bitbucket',
      locked: !hasFeatureAccess('git')
    },
    {
      icon: <FileCode className="w-8 h-8 text-yellow-400" />,
      title: 'Project DNA',
      description: 'تحليل شامل لبنية المشروع وتصنيفاته',
      locked: !hasFeatureAccess('dna')
    },
    {
      icon: <Shield className="w-8 h-8 text-yellow-400" />,
      title: 'تحليل الأداء',
      description: 'قياس سرعة الأكواد وسلوكيات المواقد',
      locked: !hasFeatureAccess('performance')
    },
    {
      icon: <Lock className="w-8 h-8 text-yellow-400" />,
      title: 'تحليل الأمان',
      description: 'كشف الثغرات الأمنية والمخاطر المحتملة',
      locked: !hasFeatureAccess('security')
    }
  ];

  const pricingPlans = [
    {
      name: 'مجاني',
      price: '$0',
      period: 'للأبد',
      popular: false,
      features: [
        'تحليل 5 مشاريع شهرياً',
        'تقارير أساسية',
        'كشف الأخطاء البسيط',
        'دعم 10 لغات برمجة'
      ],
      buttonText: 'ابدأ الآن',
      buttonAction: () => setShowUploadModal(true)
    },
    {
      name: 'احترافي',
      price: '$99',
      period: 'شهر/',
      popular: true,
      features: [
        'مشاريع غير محدودة',
        'تقارير متقدمة',
        'SONNAR AI كامل',
        'HeatMap مرئي',
        'Git تكامل',
        'دعم +50 لغة'
      ],
      buttonText: 'اختر الخطة',
      buttonAction: () => setShowActivationModal(true)
    },
    {
      name: 'مؤسساتي',
      price: '$299',
      period: 'شهر/',
      popular: false,
      features: [
        'كل ميزات الاحترافي',
        'مستخدمين غير محدود',
        'API كامل',
        'دعم أولوية 24/7',
        'تخصيص كامل',
        'استضافة خاصة'
      ],
      buttonText: 'اختر الخطة',
      buttonAction: () => setShowActivationModal(true)
    }
  ];

  const handleTryDemo = () => {
    // إنشاء مشروع تجريبي
    navigate('/demo/project-demo');
  };

  const handleUploadProject = () => {
    setShowUploadModal(true);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-yellow-400/10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-400 rounded-lg flex items-center justify-center">
                <span className="text-black font-bold text-xl">K</span>
              </div>
              <span className="text-2xl font-bold text-white">KNOUX</span>
            </div>

            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-400 hover:text-white transition-colors">
                الرئيسية
              </a>
              <a href="#pricing" className="text-gray-400 hover:text-white transition-colors">
                الأسعار
              </a>
              <a href="#about" className="text-gray-400 hover:text-white transition-colors">
                لوحة التحكم
              </a>
              <a href="#contact" className="text-gray-400 hover:text-white transition-colors">
                الممرات
              </a>
            </nav>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowActivationModal(true)}
                className="px-4 py-2 bg-yellow-400/10 text-yellow-400 rounded-lg hover:bg-yellow-400/20 transition-colors"
              >
                تفعيل الترخيص
              </button>
              <button
                onClick={handleUploadProject}
                className="px-6 py-2 bg-yellow-400 text-black rounded-lg font-semibold hover:bg-yellow-500 transition-colors flex items-center gap-2"
              >
                <Upload size={18} />
                ابدأ التحليل
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-transparent" />
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-400/10 border border-yellow-400/20 rounded-full text-yellow-400 text-sm mb-6">
              <CheckCircle size={16} />
              <span>المتوفر الآن ✨ 198+ ميزة متكاملة</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              منصة <span className="text-yellow-400">KNOUX</span> الذكية
              <br />
              <span className="text-white">لتحليل المشاريع البرمجية</span>
            </h1>

            <p className="text-xl text-gray-400 mb-8 max-w-3xl mx-auto">
              198+ ميزة متكاملة لتحليل الكود، كشف الأخطاء، وتحسين الأداء
              <br />
              مع تقارير احترافية وتوصيات مدعومة بالذكاء الاصطناعي
            </p>

            <div className="flex items-center justify-center gap-4">
              <button
                onClick={handleUploadProject}
                className="px-8 py-4 bg-yellow-400 text-black rounded-lg font-bold text-lg hover:bg-yellow-500 transition-all transform hover:scale-105 flex items-center gap-2"
              >
                <Upload size={24} />
                حلّل مشروعك الآن
              </button>
              
              <button
                onClick={handleTryDemo}
                className="px-8 py-4 bg-white/5 border border-white/10 text-white rounded-lg font-semibold text-lg hover:bg-white/10 transition-colors"
              >
                جرّب النسخة التجريبية
              </button>
            </div>
          </motion.div>
        </div>

        {/* Animated Background Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-yellow-400/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              جميع <span className="text-yellow-400">المميزات</span>
            </h2>
            <p className="text-xl text-gray-400">
              اكتشف كل ما تقدمه KNOUX لتحسين مشاريعك
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className={`relative p-6 bg-gradient-to-br from-gray-900 to-black border rounded-2xl hover:border-yellow-400/50 transition-all group ${
                  feature.locked ? 'border-gray-800' : 'border-yellow-400/20'
                }`}
              >
                {feature.locked && (
                  <div className="absolute top-3 right-3">
                    <Lock className="w-5 h-5 text-yellow-400" />
                  </div>
                )}

                <div className="mb-4 transform group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>

                <h3 className="text-xl font-bold mb-2 text-white">
                  {feature.title}
                </h3>
                
                <p className="text-gray-400 text-sm">
                  {feature.description}
                </p>

                {feature.locked && (
                  <button
                    onClick={() => setShowActivationModal(true)}
                    className="mt-4 text-yellow-400 text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all"
                  >
                    فعّل الآن
                    <ArrowRight size={16} />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              اختر <span className="text-yellow-400">الخطة</span> المناسبة
            </h2>
            <p className="text-xl text-gray-400">
              ابدأ مجاناً، أو احصل على ميزات متقدمة
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className={`relative p-8 rounded-2xl border-2 ${
                  plan.popular
                    ? 'border-yellow-400 bg-gradient-to-br from-yellow-400/10 to-transparent'
                    : 'border-gray-800 bg-gray-900/50'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-yellow-400 text-black text-sm font-bold rounded-full">
                    الأكثر شيوعاً
                  </div>
                )}

                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-5xl font-bold text-yellow-400">
                      {plan.price}
                    </span>
                    <span className="text-gray-400">{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={plan.buttonAction}
                  className={`w-full py-3 rounded-lg font-bold transition-all ${
                    plan.popular
                      ? 'bg-yellow-400 text-black hover:bg-yellow-500'
                      : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'
                  }`}
                >
                  {plan.buttonText}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-gray-900 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold mb-4 text-yellow-400">
                KNOUX Project Intelligence
              </h3>
              <p className="text-gray-400 text-sm">
                منصة ذكاء اصطناعي متكاملة لتحليل المشاريع البرمجية وكشف الأخطاء وتحسين الأداء.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">روابط سريعة</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-yellow-400">الرئيسية</a></li>
                <li><a href="#" className="hover:text-yellow-400">لوحة التحكم</a></li>
                <li><a href="#" className="hover:text-yellow-400">الممرات</a></li>
                <li><a href="#" className="hover:text-yellow-400">الأسعار</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">الدعم</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-yellow-400">مركز المساعدة</a></li>
                <li><a href="#" className="hover:text-yellow-400">التوثيق</a></li>
                <li><a href="#" className="hover:text-yellow-400">API</a></li>
                <li><a href="#" className="hover:text-yellow-400">الدروس والتحكم</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">تواصل معنا</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li className="flex items-center gap-2">
                  📱 WhatsApp: +971 50 328 1920
                </li>
                <li className="flex items-center gap-2">
                  ✉️ Email: support@knoux.ai
                </li>
                <li className="flex items-center gap-2">
                  🌐 Website: www.knoux.ai
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
            <p>© 2024 KNOUX Project Intelligence. جميع الحقوق محفوظة</p>
          </div>
        </div>
      </footer>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-900 rounded-2xl p-8 max-w-md w-full border border-yellow-400/20"
          >
            <button
              onClick={() => setShowUploadModal(false)}
              className="float-right text-gray-400 hover:text-white"
            >
              ✕
            </button>

            <h3 className="text-2xl font-bold mb-4 text-center">رفع المشروع</h3>

            <div className="border-2 border-dashed border-yellow-400/30 rounded-xl p-8 text-center mb-4 hover:border-yellow-400/50 transition-colors cursor-pointer">
              <Upload className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
              <p className="text-white font-semibold mb-1">اسحب مشروعك هنا</p>
              <p className="text-gray-400 text-sm">أو اختر ملف لتحميله</p>
              <input type="file" className="hidden" accept=".zip" />
            </div>

            <div className="space-y-2 mb-6">
              <button className="w-full py-3 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center gap-2 transition-colors">
                <Github size={20} />
                GitHub
              </button>
              <button className="w-full py-3 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center gap-2 transition-colors">
                <GitBranch size={20} />
                GitLab
              </button>
              <button className="w-full py-3 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center gap-2 transition-colors">
                <Upload size={20} />
                ZIP
              </button>
            </div>

            <button
              onClick={handleTryDemo}
              className="w-full py-3 bg-yellow-400/10 border border-yellow-400/20 text-yellow-400 rounded-lg hover:bg-yellow-400/20 transition-colors"
            >
              جرب النسخة التجريبية
            </button>
          </motion.div>
        </div>
      )}

      {/* Activation Modal */}
      {showActivationModal && (
        <ActivationModal onClose={() => setShowActivationModal(false)} />
      )}
    </div>
  );
};

export default LandingPage;
