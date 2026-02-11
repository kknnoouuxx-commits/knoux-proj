import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Github,
  Chrome,
  Apple,
  Facebook,
  Twitter,
  Linkedin,
  Phone,
  Key,
  Shield,
  Fingerprint,
  Smartphone,
  QrCode,
  AlertCircle,
  CheckCircle,
  Loader2
} from 'lucide-react';

interface AuthProvider {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  enabled: boolean;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [authMethod, setAuthMethod] = useState<'email' | 'phone' | 'sso' | '2fa' | 'biometric'>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // OAuth Providers
  const oauthProviders: AuthProvider[] = [
    {
      id: 'google',
      name: 'Google',
      icon: <Chrome size={20} />,
      color: 'from-red-500 to-yellow-500',
      enabled: true
    },
    {
      id: 'github',
      name: 'GitHub',
      icon: <Github size={20} />,
      color: 'from-gray-700 to-gray-900',
      enabled: true
    },
    {
      id: 'microsoft',
      name: 'Microsoft',
      icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z"/></svg>,
      color: 'from-blue-500 to-cyan-500',
      enabled: true
    },
    {
      id: 'apple',
      name: 'Apple',
      icon: <Apple size={20} />,
      color: 'from-gray-800 to-black',
      enabled: true
    },
    {
      id: 'facebook',
      name: 'Facebook',
      icon: <Facebook size={20} />,
      color: 'from-blue-600 to-blue-700',
      enabled: true
    },
    {
      id: 'twitter',
      name: 'Twitter',
      icon: <Twitter size={20} />,
      color: 'from-sky-400 to-blue-500',
      enabled: true
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      icon: <Linkedin size={20} />,
      color: 'from-blue-600 to-blue-800',
      enabled: true
    },
    {
      id: 'gitlab',
      name: 'GitLab',
      icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M23.6 9.6l-.1-.3L20.4.9c-.2-.4-.5-.6-.9-.6-.4 0-.7.2-.9.6l-2.1 6.5H7.5L5.4.9C5.2.5 4.9.3 4.5.3c-.4 0-.7.2-.9.6L.5 9.3l-.1.3c-.3.8 0 1.7.7 2.2l11 8 11-8c.7-.5 1-1.4.7-2.2z"/></svg>,
      color: 'from-orange-500 to-red-600',
      enabled: true
    },
    {
      id: 'bitbucket',
      name: 'Bitbucket',
      icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M.778 1.213a.768.768 0 00-.768.892l3.263 19.81c.084.5.515.868 1.022.873H19.95a.772.772 0 00.77-.646l3.27-20.03a.768.768 0 00-.768-.891zM14.52 15.53H9.522L8.17 8.466h7.561z"/></svg>,
      color: 'from-blue-500 to-blue-700',
      enabled: true
    },
    {
      id: 'slack',
      name: 'Slack',
      icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M5.042 15.165a2.528 2.528 0 01-2.52 2.523A2.528 2.528 0 010 15.165a2.527 2.527 0 012.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 012.521-2.52 2.527 2.527 0 012.521 2.52v6.313A2.528 2.528 0 018.834 24a2.528 2.528 0 01-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 01-2.521-2.52A2.528 2.528 0 018.834 0a2.528 2.528 0 012.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 012.521 2.521 2.528 2.528 0 01-2.521 2.521H2.522A2.528 2.528 0 010 8.834a2.528 2.528 0 012.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 012.522-2.521A2.528 2.528 0 0124 8.834a2.528 2.528 0 01-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 01-2.523 2.521 2.527 2.527 0 01-2.52-2.521V2.522A2.527 2.527 0 0115.165 0a2.528 2.528 0 012.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 012.523 2.522A2.528 2.528 0 0115.165 24a2.527 2.527 0 01-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 01-2.52-2.523 2.526 2.526 0 012.52-2.52h6.313A2.527 2.527 0 0124 15.165a2.528 2.528 0 01-2.522 2.523h-6.313z"/></svg>,
      color: 'from-purple-500 to-pink-500',
      enabled: true
    }
  ];

  // SSO Providers
  const ssoProviders: AuthProvider[] = [
    {
      id: 'okta',
      name: 'Okta',
      icon: <Shield size={20} />,
      color: 'from-blue-600 to-blue-800',
      enabled: true
    },
    {
      id: 'auth0',
      name: 'Auth0',
      icon: <Key size={20} />,
      color: 'from-orange-500 to-red-600',
      enabled: true
    },
    {
      id: 'azure',
      name: 'Azure AD',
      icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M13.05 16.95L9.1 18.95l7.85-14.5 3.95 9.5-7.85 3zm-6.1.05l-3.95-9.5L10.85 3l3.95 14.5-7.85 3.5z"/></svg>,
      color: 'from-blue-500 to-cyan-500',
      enabled: true
    },
    {
      id: 'saml',
      name: 'SAML SSO',
      icon: <Shield size={20} />,
      color: 'from-green-500 to-emerald-600',
      enabled: true
    }
  ];

  // Biometric Methods
  const biometricMethods = [
    {
      id: 'fingerprint',
      name: 'Fingerprint',
      icon: <Fingerprint size={32} />,
      description: 'استخدم بصمة الإصبع'
    },
    {
      id: 'face',
      name: 'Face ID',
      icon: <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>,
      description: 'استخدم التعرف على الوجه'
    },
    {
      id: 'device',
      name: 'Device Auth',
      icon: <Smartphone size={32} />,
      description: 'مصادقة عبر الجهاز'
    }
  ];

  // Handle Email Login
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validation
      if (!email || !password) {
        throw new Error('الرجاء إدخال البريد الإلكتروني وكلمة المرور');
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('البريد الإلكتروني غير صحيح');
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Check credentials (demo)
      if (email === 'admin@knoux.ai' && password === 'knoux2026') {
        setSuccess('تم تسجيل الدخول بنجاح!');
        
        // Save to localStorage
        if (rememberMe) {
          localStorage.setItem('knoux_email', email);
          localStorage.setItem('knoux_remember', 'true');
        }
        
        localStorage.setItem('knoux_token', 'demo_token_' + Date.now());
        localStorage.setItem('knoux_user', JSON.stringify({
          email,
          name: 'KNOUX Admin',
          role: 'admin'
        }));

        // Redirect to dashboard
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } else {
        throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      }

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Phone Login
  const handlePhoneLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!phone) {
        throw new Error('الرجاء إدخال رقم الهاتف');
      }

      // Validate phone (UAE format)
      const phoneRegex = /^(\+971|00971|0)?[0-9]{9}$/;
      if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
        throw new Error('رقم الهاتف غير صحيح');
      }

      // Simulate sending OTP
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setSuccess('تم إرسال رمز التحقق إلى هاتفك');
      setAuthMethod('2fa');

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP Verification
  const handleOTPVerify = async () => {
    setLoading(true);
    setError('');

    try {
      const otpValue = otp.join('');
      
      if (otpValue.length !== 6) {
        throw new Error('الرجاء إدخال رمز التحقق كاملاً');
      }

      // Simulate OTP verification
      await new Promise(resolve => setTimeout(resolve, 1500));

      if (otpValue === '123456') {
        setSuccess('تم التحقق بنجاح!');
        
        localStorage.setItem('knoux_token', 'demo_token_' + Date.now());
        localStorage.setItem('knoux_user', JSON.stringify({
          phone,
          name: 'KNOUX User',
          role: 'user'
        }));

        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } else {
        throw new Error('رمز التحقق غير صحيح');
      }

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle OAuth Login
  const handleOAuthLogin = async (provider: string) => {
    setLoading(true);
    setError('');

    try {
      // Simulate OAuth redirect
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In production, redirect to OAuth provider
      const redirectUrl = `https://oauth.${provider}.com/authorize?client_id=knoux&redirect_uri=${window.location.origin}/auth/callback`;
      
      setSuccess(`جاري التوجيه إلى ${provider}...`);
      
      // Demo: Auto login after 2 seconds
      setTimeout(() => {
        localStorage.setItem('knoux_token', 'demo_token_' + Date.now());
        localStorage.setItem('knoux_user', JSON.stringify({
          name: `${provider} User`,
          provider,
          role: 'user'
        }));
        navigate('/dashboard');
      }, 2000);

    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Handle Biometric Auth
  const handleBiometricAuth = async (method: string) => {
    setLoading(true);
    setError('');

    try {
      // Check if browser supports WebAuthn
      if (!window.PublicKeyCredential) {
        throw new Error('المتصفح لا يدعم المصادقة البيومترية');
      }

      setSuccess(`جاري التحقق باستخدام ${method}...`);

      // Simulate biometric auth
      await new Promise(resolve => setTimeout(resolve, 2000));

      localStorage.setItem('knoux_token', 'demo_token_' + Date.now());
      localStorage.setItem('knoux_user', JSON.stringify({
        name: 'Biometric User',
        authMethod: method,
        role: 'user'
      }));

      navigate('/dashboard');

    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Handle OTP Input
  const handleOTPChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOTP = [...otp];
      newOTP[index] = value;
      setOtp(newOTP);

      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`otp-${index + 1}`);
        nextInput?.focus();
      }
    }
  };

  // Handle OTP Backspace
  const handleOTPKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center p-4">
      {/* Background Animation */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Login Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-6xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Side - Branding */}
          <div className="hidden lg:flex flex-col justify-center p-12 bg-gradient-to-br from-yellow-400/10 to-transparent rounded-3xl border border-yellow-400/20">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-16 h-16 bg-yellow-400 rounded-2xl flex items-center justify-center">
                  <span className="text-black font-bold text-3xl">K</span>
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white">KNOUX</h1>
                  <p className="text-yellow-400">Project Intelligence</p>
                </div>
              </div>

              <h2 className="text-3xl font-bold text-white mb-4">
                منصة التحليل الذكية للمشاريع البرمجية
              </h2>

              <p className="text-gray-400 mb-8">
                198+ ميزة متكاملة • تحليل بالذكاء الاصطناعي • تقارير احترافية
              </p>

              <div className="space-y-4">
                {[
                  { icon: <Shield size={20} />, text: 'مصادقة متعددة الطبقات' },
                  { icon: <CheckCircle size={20} />, text: 'تشفير من الطراز العسكري' },
                  { icon: <Key size={20} />, text: 'دعم SSO و OAuth 2.0' },
                  { icon: <Fingerprint size={20} />, text: 'مصادقة بيومترية' }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-gray-300">
                    <div className="text-yellow-400">{item.icon}</div>
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-auto pt-8 border-t border-gray-800">
              <p className="text-sm text-gray-500">
                مستخدم من قبل أكثر من 10,000 شركة حول العالم 🌍
              </p>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="bg-gray-900/50 backdrop-blur-xl rounded-3xl border border-gray-800 p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">
                مرحباً بك في KNOUX
              </h2>
              <p className="text-gray-400">
                سجّل الدخول للوصول إلى لوحة التحكم
              </p>
            </div>

            {/* Auth Method Tabs */}
            <div className="flex gap-2 mb-6 p-1 bg-black/30 rounded-xl">
              {[
                { id: 'email', label: 'بريد', icon: <Mail size={16} /> },
                { id: 'phone', label: 'هاتف', icon: <Phone size={16} /> },
                { id: 'sso', label: 'SSO', icon: <Shield size={16} /> },
                { id: 'biometric', label: 'بيومتري', icon: <Fingerprint size={16} /> }
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setAuthMethod(method.id as any)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                    authMethod === method.id
                      ? 'bg-yellow-400 text-black'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {method.icon}
                  <span className="hidden sm:inline">{method.label}</span>
                </button>
              ))}
            </div>

            {/* Error/Success Messages */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg flex items-center gap-2 text-red-400"
                >
                  <AlertCircle size={18} />
                  <span className="text-sm">{error}</span>
                </motion.div>
              )}

              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-4 p-3 bg-green-500/10 border border-green-500/50 rounded-lg flex items-center gap-2 text-green-400"
                >
                  <CheckCircle size={18} />
                  <span className="text-sm">{success}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email Login Form */}
            {authMethod === 'email' && (
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    البريد الإلكتروني
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@knoux.ai"
                      className="w-full bg-black/30 border border-gray-700 rounded-lg py-3 px-10 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    كلمة المرور
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-black/30 border border-gray-700 rounded-lg py-3 px-10 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-700 bg-black/30 text-yellow-400 focus:ring-yellow-400"
                    />
                    تذكرني
                  </label>

                  <a href="#" className="text-sm text-yellow-400 hover:text-yellow-300">
                    نسيت كلمة المرور؟
                  </a>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      جاري تسجيل الدخول...
                    </>
                  ) : (
                    'تسجيل الدخول'
                  )}
                </button>

                <p className="text-sm text-gray-500 text-center">
                  Demo: admin@knoux.ai / knoux2026
                </p>
              </form>
            )}

            {/* Phone Login Form */}
            {authMethod === 'phone' && (
              <form onSubmit={handlePhoneLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    رقم الهاتف
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+971 50 328 1920"
                      className="w-full bg-black/30 border border-gray-700 rounded-lg py-3 px-10 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400 transition-colors"
                      dir="ltr"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      جاري الإرسال...
                    </>
                  ) : (
                    'إرسال رمز التحقق'
                  )}
                </button>
              </form>
            )}

            {/* 2FA / OTP Verification */}
            {authMethod === '2fa' && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-yellow-400/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Smartphone className="text-yellow-400" size={32} />
                  </div>
                  <p className="text-gray-400">
                    أدخل رمز التحقق المكون من 6 أرقام
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    تم الإرسال إلى {phone}
                  </p>
                </div>

                <div className="flex gap-2 justify-center" dir="ltr">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOTPChange(index, e.target.value)}
                      onKeyDown={(e) => handleOTPKeyDown(index, e)}
                      className="w-12 h-12 bg-black/30 border border-gray-700 rounded-lg text-center text-white text-xl focus:outline-none focus:border-yellow-400 transition-colors"
                    />
                  ))}
                </div>

                <button
                  onClick={handleOTPVerify}
                  disabled={loading || otp.join('').length < 6}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      جاري التحقق...
                    </>
                  ) : (
                    'تحقق'
                  )}
                </button>

                <button
                  onClick={() => setAuthMethod('phone')}
                  className="w-full text-yellow-400 hover:text-yellow-300 text-sm"
                >
                  إعادة إرسال الرمز
                </button>

                <p className="text-sm text-gray-500 text-center">
                  Demo OTP: 123456
                </p>
              </div>
            )}

            {/* SSO Login */}
            {authMethod === 'sso' && (
              <div className="space-y-4">
                <p className="text-center text-gray-400 mb-4">
                  اختر مزود SSO للمصادقة
                </p>

                <div className="grid grid-cols-2 gap-3">
                  {ssoProviders.map((provider) => (
                    <button
                      key={provider.id}
                      onClick={() => handleOAuthLogin(provider.id)}
                      disabled={loading || !provider.enabled}
                      className={`p-4 bg-gradient-to-r ${provider.color} rounded-lg text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
                    >
                      {provider.icon}
                      <span>{provider.name}</span>
                    </button>
                  ))}
                </div>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-gray-900 text-gray-400">أو استخدم OAuth</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {oauthProviders.slice(0, 6).map((provider) => (
                    <button
                      key={provider.id}
                      onClick={() => handleOAuthLogin(provider.id)}
                      disabled={loading || !provider.enabled}
                      className="p-3 bg-black/30 border border-gray-700 rounded-lg text-gray-300 hover:border-yellow-400 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                    >
                      {provider.icon}
                      <span>{provider.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Biometric Login */}
            {authMethod === 'biometric' && (
              <div className="space-y-4">
                <p className="text-center text-gray-400 mb-6">
                  اختر طريقة المصادقة البيومترية
                </p>

                <div className="space-y-3">
                  {biometricMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => handleBiometricAuth(method.id)}
                      disabled={loading}
                      className="w-full p-6 bg-black/30 border border-gray-700 rounded-xl hover:border-yellow-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-yellow-400 group-hover:scale-110 transition-transform">
                          {method.icon}
                        </div>
                        <div className="text-left">
                          <h3 className="text-white font-semibold">{method.name}</h3>
                          <p className="text-sm text-gray-400">{method.description}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-500/50 rounded-lg">
                  <p className="text-sm text-blue-400 text-center">
                    💡 تأكد من تفعيل المصادقة البيومترية في إعدادات الجهاز
                  </p>
                </div>
              </div>
            )}

            {/* Divider for OAuth */}
            {authMethod === 'email' && (
              <>
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-gray-900/50 text-gray-400">أو سجّل الدخول باستخدام</span>
                  </div>
                </div>

                {/* Quick OAuth Buttons */}
                <div className="grid grid-cols-3 gap-2">
                  {oauthProviders.slice(0, 6).map((provider) => (
                    <button
                      key={provider.id}
                      onClick={() => handleOAuthLogin(provider.id)}
                      disabled={loading || !provider.enabled}
                      className="p-3 bg-black/30 border border-gray-700 rounded-lg hover:border-yellow-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                      title={provider.name}
                    >
                      <div className="text-gray-400 hover:text-white transition-colors">
                        {provider.icon}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-gray-800 text-center">
              <p className="text-sm text-gray-400">
                ليس لديك حساب؟{' '}
                <a href="#" className="text-yellow-400 hover:text-yellow-300 font-medium">
                  سجّل الآن مجاناً
                </a>
              </p>

              <p className="text-xs text-gray-600 mt-4">
                بالمتابعة، أنت توافق على{' '}
                <a href="#" className="text-yellow-400 hover:underline">شروط الخدمة</a>
                {' '}و{' '}
                <a href="#" className="text-yellow-400 hover:underline">سياسة الخصوصية</a>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
