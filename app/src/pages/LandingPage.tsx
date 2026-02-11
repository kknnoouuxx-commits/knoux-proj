import React from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, Zap, Shield, BarChart3, GitBranch, 
  Cpu, FileCode, AlertTriangle, CheckCircle, 
  MessageCircle, Phone, ChevronDown, Sparkles,
  Code2, Layers, Terminal, Lock, Rocket
} from 'lucide-react';
import { whatsappService } from '@/services/whatsappService';

interface LandingPageProps {
  onUploadClick: () => void;
  onDemoClick: () => void;
}

const features = [
  {
    icon: Upload,
    title: 'رفع المشروع',
    description: 'ارفع مشروعك كملف ZIP أو اربطه مباشرة مع GitHub/GitLab'
  },
  {
    icon: Zap,
    title: 'تحليل فوري',
    description: 'تحليل ذكي للكود خلال ثوانٍ مع نتائج دقيقة'
  },
  {
    icon: BarChart3,
    title: 'لوحة تحكم تفاعلية',
    description: 'رؤية شاملة لمؤشرات المشروع والصحة العامة'
  },
  {
    icon: FileCode,
    title: 'ذكاء الملفات',
    description: 'تحليل كل ملف على حدة مع كشف المشاكل والتعقيد'
  },
  {
    icon: AlertTriangle,
    title: 'كشف الأخطاء',
    description: 'اكتشاف TODO و FIXME والاستيرادات المكسورة'
  },
  {
    icon: Cpu,
    title: 'SONNAR AI',
    description: 'ذكاء اصطناعي متقدم للكشف التنبؤي عن الأخطاء'
  },
  {
    icon: GitBranch,
    title: 'تكامل Git',
    description: 'ربط مباشر مع مستودعات GitHub و GitLab و Bitbucket'
  },
  {
    icon: Shield,
    title: 'فحص الأمان',
    description: 'كشف الثغرات الأمنية والاعتماديات الخطرة'
  }
];

const stats = [
  { value: '198+', label: 'ميزة متكاملة' },
  { value: '50+', label: 'خدمة تحليل' },
  { value: '99%', label: 'دقة الكشف' },
  { value: '<3s', label: 'وقت التحليل' }
];

const LandingPage: React.FC<LandingPageProps> = ({ onUploadClick, onDemoClick }) => {
  return (
    <div className="min-h-screen bg-black overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-black/80 backdrop-blur-md border-b border-yellow-400/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 flex items-center justify-center border border-yellow-400 rounded">
                <span className="text-yellow-400 font-bold">K</span>
              </div>
              <span className="text-xl font-bold">
                <span className="neon-text">KNOUX</span>
              </span>
            </div>
            
            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-gray-400 hover:text-white transition-colors">المميزات</a>
              <a href="#how-it-works" className="text-gray-400 hover:text-white transition-colors">كيف يعمل</a>
              <a href="#pricing" className="text-gray-400 hover:text-white transition-colors">الأسعار</a>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => whatsappService.openChat('مرحباً، أرغب في معرفة المزيد عن KNOUX')}
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm text-yellow-400 border border-yellow-400/50 rounded-lg hover:bg-yellow-400/10 transition-colors"
              >
                <MessageCircle size={16} />
                تواصل معنا
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        {/* Background Effects */}
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute inset-0 flex items-center justify-center">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full border border-yellow-400/10"
              style={{
                width: `${400 + i * 200}px`,
                height: `${400 + i * 200}px`,
              }}
              animate={{ rotate: 360 }}
              transition={{ duration: 30 + i * 10, repeat: Infinity, ease: 'linear' }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full bg-yellow-400/10 border border-yellow-400/30"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Sparkles size={16} className="text-yellow-400" />
            <span className="text-sm text-yellow-400">منصة تحليل المشاريع بالذكاء الاصطناعي</span>
          </motion.div>

          {/* Title */}
          <motion.h1
            className="text-5xl md:text-7xl font-bold mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <span className="text-white">حلل مشروعك</span>
            <br />
            <span className="neon-text">بذكاء اصطناعي متقدم</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            KNOUX Project Intelligence - منصة متكاملة لتحليل المشاريع البرمجية،
            كشف الأخطاء، وتحسين جودة الكود باستخدام أحدث تقنيات الذكاء الاصطناعي
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <button
              onClick={onUploadClick}
              className="neon-button flex items-center gap-2 text-lg"
            >
              <Upload size={20} />
              ارفع مشروعك
            </button>
            <button
              onClick={onDemoClick}
              className="neon-button-outline flex items-center gap-2 text-lg"
            >
              <Rocket size={20} />
              جرب النموذج
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            {stats.map((stat, index) => (
              <div
                key={index}
                className="glass-card p-4"
              >
                <div className="text-3xl font-bold neon-text mb-1">{stat.value}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown size={24} className="text-yellow-400" />
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        <div className="absolute inset-0 grid-bg opacity-20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              <span className="neon-text">مميزات KNOUX</span>
            </h2>
            <p className="text-gray-400 text-lg">
              198+ ميزة وخدمة لتحليل مشروعك بشكل شامل
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="glass-card p-6 hover:border-yellow-400/50 transition-colors group"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="w-12 h-12 mb-4 rounded-lg bg-yellow-400/10 flex items-center justify-center group-hover:bg-yellow-400/20 transition-colors">
                  <feature.icon size={24} className="text-yellow-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 relative">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              <span className="neon-text">كيف يعمل؟</span>
            </h2>
            <p className="text-gray-400 text-lg">
              ثلاث خطوات بسيطة لتحليل مشروعك
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Upload,
                title: 'ارفع المشروع',
                description: 'ارفع ملف ZIP أو اربط مستودع Git'
              },
              {
                step: '02',
                icon: Code2,
                title: 'تحليل ذكي',
                description: 'يقوم SONNAR AI بتحليل كل جزء من الكود'
              },
              {
                step: '03',
                icon: CheckCircle,
                title: 'احصل على النتائج',
                description: 'لوحة تحكم تفاعلية مع توصيات التحسين'
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                className="relative text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
              >
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-yellow-400/10 border border-yellow-400/30 flex items-center justify-center">
                  <item.icon size={32} className="text-yellow-400" />
                </div>
                <div className="text-5xl font-bold text-yellow-400/20 mb-4">{item.step}</div>
                <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-gray-400">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 relative">
        <div className="absolute inset-0 grid-bg opacity-20" />
        
        <div className="relative z-10 max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              <span className="neon-text">خطط الأسعار</span>
            </h2>
            <p className="text-gray-400 text-lg">
              اختر الخطة المناسبة لمشروعك
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Free',
                price: '$0',
                description: 'للاستخدام الشخصي',
                features: [
                  'Demo Mode',
                  '1 مشروع خاص',
                  'تقارير أساسية',
                  'دعم المجتمع'
                ],
                cta: 'ابدأ مجاناً',
                highlighted: false
              },
              {
                name: 'Pro',
                price: '$29',
                period: '/شهر',
                description: 'للمطورين المحترفين',
                features: [
                  '5 مشاريع',
                  'رفع ZIP',
                  'جميع الميزات الأساسية',
                  'SONNAR Basic',
                  'دعم بالبريد'
                ],
                cta: 'اشترك الآن',
                highlighted: true
              },
              {
                name: 'Business',
                price: '$99',
                period: '/شهر',
                description: 'للفرق والشركات',
                features: [
                  'مشاريع غير محدودة',
                  'SONNAR Full',
                  'تكامل Git',
                  'Jira/Slack',
                  'دعم أولوي'
                ],
                cta: 'تواصل معنا',
                highlighted: false
              }
            ].map((plan, index) => (
              <motion.div
                key={index}
                className={`glass-card p-8 ${plan.highlighted ? 'border-yellow-400 scale-105' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-bold neon-text">{plan.price}</span>
                  {plan.period && <span className="text-gray-400">{plan.period}</span>}
                </div>
                <p className="text-gray-400 text-sm mb-6">{plan.description}</p>
                
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-center gap-2 text-gray-300">
                      <CheckCircle size={16} className="text-green-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <button
                  className={`w-full py-3 rounded-lg font-bold transition-all ${
                    plan.highlighted
                      ? 'neon-button'
                      : 'border border-yellow-400/50 text-yellow-400 hover:bg-yellow-400/10'
                  }`}
                  onClick={() => {
                    if (plan.name === 'Business') {
                      whatsappService.openChat('مرحباً، أرغب في الاشتراك في خطة Business');
                    } else {
                      onUploadClick();
                    }
                  }}
                >
                  {plan.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 relative">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">
            <span className="neon-text">جاهز لتحليل مشروعك؟</span>
          </h2>
          <p className="text-gray-400 text-lg mb-8">
            ابدأ الآن واحصل على تحليل شامل لمشروعك في ثوانٍ
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onUploadClick}
              className="neon-button flex items-center gap-2 text-lg"
            >
              <Upload size={20} />
              ارفع مشروعك الآن
            </button>
            <button
              onClick={onDemoClick}
              className="neon-button-outline flex items-center gap-2 text-lg"
            >
              <Rocket size={20} />
              جرب النموذج التجريبي
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-yellow-400/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 flex items-center justify-center border border-yellow-400 rounded">
                  <span className="text-yellow-400 font-bold">K</span>
                </div>
                <span className="text-xl font-bold neon-text">KNOUX</span>
              </div>
              <p className="text-gray-400 text-sm">
                منصة ذكاء اصطناعي لتحليل المشاريع البرمجية وتحسين جودة الكود
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">روابط سريعة</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#features" className="hover:text-yellow-400 transition-colors">المميزات</a></li>
                <li><a href="#how-it-works" className="hover:text-yellow-400 transition-colors">كيف يعمل</a></li>
                <li><a href="#pricing" className="hover:text-yellow-400 transition-colors">الأسعار</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">الدعم</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-yellow-400 transition-colors">التوثيق</a></li>
                <li><a href="#" className="hover:text-yellow-400 transition-colors">الأسئلة الشائعة</a></li>
                <li><a href="#" className="hover:text-yellow-400 transition-colors">اتصل بنا</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">تواصل معنا</h4>
              <div className="space-y-3">
                <button
                  onClick={() => whatsappService.openChat('مرحباً')}
                  className="flex items-center gap-2 text-gray-400 hover:text-green-400 transition-colors"
                >
                  <MessageCircle size={18} />
                  <span>+971 50 328 1920</span>
                </button>
                <a
                  href="tel:+971503281920"
                  className="flex items-center gap-2 text-gray-400 hover:text-blue-400 transition-colors"
                >
                  <Phone size={18} />
                  <span>+971 50 328 1920</span>
                </a>
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
            <p>© 2024 KNOUX Project Intelligence. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
