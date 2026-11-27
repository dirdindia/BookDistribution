import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Lock, 
  Mail, 
  ArrowRight, 
  Sparkles, 
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { currentUser, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const queryUsername = searchParams.get('username') || searchParams.get('email') || '';
  const queryPassword = searchParams.get('password') || '';

  // Form State
  const [username, setUsername] = useState(queryUsername || '');
  const [password, setPassword] = useState(queryPassword || '');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper to resolve route based on backend user role/level
  const resolveDashboardRoute = (user) => {
    if (!user) return '/';
    const role = (user.role || '').toUpperCase();
    const level = Number(user.level);

    if (level === 1 || role === 'TEMPLE_ADMIN') {
      return '/temple';
    }
    if (level === 2 || role === 'CATEGORY_ADMIN') {
      return '/category';
    }
    if (level === 3 || role === 'CENTER_INCHARGE') {
      return '/center';
    }
    if (level === 4 || role === 'DEVOTEE') {
      return '/devotee';
    }
    return '/'; // Level 0 or SUPER_ADMIN
  };

  // If already logged in, redirect directly to user's authorized dashboard
  useEffect(() => {
    if (currentUser) {
      const target = resolveDashboardRoute(currentUser);
      navigate(target, { replace: true });
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    if (queryUsername) {
      setUsername(queryUsername);
      if (queryPassword) {
        setPassword(queryPassword);
      }
    }
  }, [queryUsername, queryPassword]);

  // Handle Form Submit: Authenticate with backend API and redirect by role
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const result = await login({
        usernameOrEmail: username.trim(),
        password: password
      });

      if (result && result.success) {
        // Find role from backend response and open the matching dashboard directly
        const target = resolveDashboardRoute(result.user);
        navigate(target, { replace: true });
      } else {
        setErrorMessage(result?.message || 'Login failed. Please check your email/username and password.');
      }
    } catch (err) {
      setErrorMessage(err.extractedMessage || err.message || 'An error occurred during authentication.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] bg-vedic-mesh flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      
      {/* Background Soft Glows */}
      <div className="absolute top-0 right-1/4 w-[650px] h-[650px] bg-amber-200/40 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-saffron-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10 space-y-6">
        
        {/* Top Header Branding */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-saffron-50 border border-saffron-300 text-saffron-900 text-xs font-bold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-saffron-600" />
            <span>ISKCON Central Book Distribution Management System</span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-1">
            <div className="w-14 h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-xl shadow-saffron-600/20 ring-2 ring-amber-300 overflow-hidden">
              <img 
                src="/images/iskcon_logo (1).jpg" 
                alt="ISKCON Logo" 
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <div className="text-left">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel tracking-tight leading-none">
                Sankirtan Portal
              </h1>
              <span className="text-xs text-amber-900/80 font-medium">Srila Prabhupada Book Distribution Ministry</span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto font-sans leading-relaxed">
            Enter your official credentials to access your authorized hierarchy dashboard.
          </p>
        </div>

        {/* Main Login Card */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-amber-300/80 shadow-2xl space-y-5">
          
          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">

            {/* Dynamic Error Alert */}
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-start gap-2.5 shadow-xs">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <strong className="block font-bold">Authentication Notice</strong>
                  <span>{errorMessage}</span>
                </div>
              </div>
            )}
            
            {/* Username/Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Email or Username *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs sm:text-sm text-slate-900 transition-all font-mono"
                  placeholder="e.g. admin@gmail.com"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 block">
                  Password *
                </label>
                <span className="text-[11px] text-saffron-700 font-semibold hover:underline cursor-pointer">
                  Forgot Password?
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs sm:text-sm text-slate-900 transition-all font-mono"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Remember session */}
            <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-saffron-600 focus:ring-saffron-500"
                />
                <span>Remember session</span>
              </label>
              <span className="text-[11px] text-slate-400">Secure JWT Auth</span>
            </div>

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3.5 rounded-xl bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-sm shadow-xl shadow-saffron-600/30 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2 border border-saffron-400 group cursor-pointer ${
                isSubmitting ? 'opacity-80 cursor-wait' : ''
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

          </form>

          {/* Spiritual Quote */}
          <div className="p-3 rounded-xl bg-amber-50/70 text-slate-700 text-xs italic font-serif flex items-center gap-2">
            <span className="text-lg">📜</span>
            <span>"Our printing of books is our life. Go on printing and distributing." — Srila Prabhupada</span>
          </div>

        </div>

      </div>

    </div>
  );
}
