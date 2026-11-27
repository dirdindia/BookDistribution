import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Building2, 
  FolderGit2, 
  MapPin, 
  UserCheck, 
  Lock, 
  Phone, 
  KeyRound, 
  ChevronRight, 
  AlertCircle,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import PageHero from '../components/PageHero.jsx';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const roleFromUrl = searchParams.get('role');
  const [selectedRole, setSelectedRole] = useState(roleFromUrl || 'devotee');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loginSuccessMessage, setLoginSuccessMessage] = useState('');

  useEffect(() => {
    if (roleFromUrl) {
      setSelectedRole(roleFromUrl);
    }
  }, [roleFromUrl]);

  const roles = [
    {
      id: 'super_admin',
      label: 'Super Master Admin',
      level: 'Level 0 (National HQ)',
      icon: Shield,
      color: 'from-amber-500 to-saffron-600',
      demoPhone: '9811001008',
      demoName: 'Apex Directorate (National Admin)',
      desc: 'Adds locations, creates temples, and manages global campaigns.',
    },
    {
      id: 'temple_admin',
      label: 'Temple Super Master',
      level: 'Level 1 (Actual Temple)',
      icon: Building2,
      color: 'from-saffron-500 to-red-600',
      demoPhone: '9811001001',
      demoName: 'HG Mohan Rupa Das (Temple President - Delhi)',
      desc: 'Manages categories (BACE/IYF/Congregation) and temple quota.',
    },
    {
      id: 'category_admin',
      label: 'Category Master Admin',
      level: 'Level 2 (Wing Coordinator)',
      icon: FolderGit2,
      color: 'from-orange-500 to-amber-600',
      demoPhone: '9811001002',
      demoName: 'HG Sundar Gopal Das (BACE Coordinator)',
      desc: 'Manages 16 BACE centers & assigns center targets.',
    },
    {
      id: 'center_incharge',
      label: 'Center Incharge',
      level: 'Level 3 (Local Center)',
      icon: MapPin,
      color: 'from-yellow-500 to-saffron-600',
      demoPhone: '9811001003',
      demoName: 'Govinda Das (BACE Center #1 Incharge)',
      desc: 'Registers devotees and tracks target vs achievement.',
    },
    {
      id: 'devotee',
      label: 'Frontline Devotee',
      level: 'Level 4 (Distributor)',
      icon: UserCheck,
      color: 'from-emerald-500 to-teal-600',
      demoPhone: '9811001004',
      demoName: 'Radhavallabh Das (Sankirtan Warrior)',
      desc: 'Daily book distribution logging & personal scorecard.',
    },
  ];

  const currentRoleObj = roles.find(r => r.id === selectedRole) || roles[4];

  const handleQuickFill = (role) => {
    setSelectedRole(role.id);
    setPhoneNumber(role.demoPhone);
    setPassword('krishna108');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginSuccessMessage(`Authentication successful as ${currentRoleObj.label} (${currentRoleObj.demoName})! Next panel development phase will link here.`);
  };

  return (
    <div className="bg-[#FAF8F5]">
      
      {/* Dedicated Page Hero with Sri Krishna Darshan & Zoom Animation (No Blur) */}
      <PageHero
        badge="Secure Sankirtan Gateway"
        title="Unified 5-Tier Login Portal"
        subtitle="Access your designated preaching and distribution level. Select your role below for instant 1-click test credentials to preview dashboards."
        image="/images/krishna-darshan.jpg"
        imageAlt="Sri Sri Radha Krishna Sringar Darshan"
        tagline="Sri Krishna Balaram Darshan"
      >
        <div className="pt-1 flex items-center gap-3">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-saffron-100 text-saffron-900 border border-saffron-300">
            5 Distinct Hierarchy Levels
          </span>
          <span className="text-xs text-slate-500 font-medium">Auto-routing by User Role</span>
        </div>
      </PageHero>

      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-10">
        
        {/* Back button */}
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-saffron-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home Portal</span>
          </Link>
        </div>

        {/* Role Selector Tabs (5 buttons) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {roles.map((r) => {
            const Icon = r.icon;
            const isSelected = selectedRole === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleQuickFill(r)}
                className={`p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-50/90 border-saffron-500 shadow-md shadow-saffron-500/20 ring-1 ring-saffron-400'
                    : 'bg-white border-amber-200/80 hover:border-amber-300 hover:bg-amber-50/50 shadow-xs'
                }`}
              >
                <div>
                  <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${r.color} flex items-center justify-center text-white mb-2 shadow-xs`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-saffron-800 block">{r.level.split(' ')[0]}</span>
                  <span className="text-xs font-bold text-slate-900 block line-clamp-1">{r.label}</span>
                </div>
                <span className="text-[10px] text-amber-800 mt-2 block font-mono font-semibold">1-Click Test</span>
              </button>
            );
          })}
        </div>

        {/* Login Card */}
        <motion.div
          key={selectedRole}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="max-w-xl mx-auto p-8 rounded-3xl bg-white border border-amber-200/90 shadow-xl relative overflow-hidden"
        >
          {/* Role Header */}
          <div className="flex items-center gap-3.5 pb-6 border-b border-slate-200">
            {React.createElement(currentRoleObj.icon, { className: 'w-8 h-8 text-saffron-600' })}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-saffron-100 text-saffron-800 border border-saffron-300">
                  {currentRoleObj.level}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 font-cinzel mt-0.5">
                {currentRoleObj.label} Login
              </h2>
              <p className="text-xs text-slate-600">{currentRoleObj.desc}</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="pt-6 space-y-4">
            
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Registered Mobile Number / WhatsApp
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. 9811001004"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FDFBF7] border border-amber-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-saffron-500 font-mono transition-colors shadow-xs"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password / Access Key
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FDFBF7] border border-amber-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-saffron-500 font-mono transition-colors shadow-xs"
                  required
                />
              </div>
            </div>

            {/* Preset Demo Profile Preview */}
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-slate-600 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-medium">Configured Demo User:</span>
                <span className="text-slate-900 font-semibold">{currentRoleObj.demoName}</span>
              </div>
              <button
                type="button"
                onClick={() => handleQuickFill(currentRoleObj)}
                className="text-saffron-700 hover:underline font-bold"
              >
                Fill Credentials
              </button>
            </div>

            {/* Submit CTA */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-sm shadow-md shadow-saffron-600/30 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 border border-saffron-500"
            >
              <span>Proceed to Dashboard</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Success Banner */}
            {loginSuccessMessage && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs leading-relaxed flex items-start gap-2.5 shadow-xs font-medium">
                <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <p>{loginSuccessMessage}</p>
              </div>
            )}

            <div className="text-center pt-2">
              <p className="text-[11px] text-slate-500 font-medium">
                Need assistance or registration? Contact your respective Center Incharge or Temple President.
              </p>
            </div>

          </form>
        </motion.div>

      </div>
    </div>
  );
}
