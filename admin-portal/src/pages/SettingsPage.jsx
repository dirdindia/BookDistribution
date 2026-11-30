import React, { useState } from 'react';
import { 
  KeyRound, 
  ShieldCheck, 
  Lock, 
  User, 
  Mail, 
  Phone, 
  Building2, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  Loader2, 
  Save, 
  LogOut, 
  HeartHandshake,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useDialog } from '../context/DialogContext.jsx';
import api from '../api.js';

export default function SettingsPage() {
  const { currentUser, login, logout } = useAuth();
  const { showAlert, showConfirm } = useDialog();

  const [activeTab, setActiveTab] = useState('password'); // 'password' | 'profile'

  // Change Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Profile Edit State
  const [profileForm, setProfileForm] = useState({
    spiritualName: currentUser?.spiritualName || '',
    materialName: currentUser?.materialName || currentUser?.name || '',
    phone: currentUser?.phone || '',
    spiritualGuide: currentUser?.guideName || currentUser?.spiritualGuide || 'Srila Prabhupada'
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Handle Change Password Submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordForm.currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation password do not match.');
      return;
    }

    setIsUpdatingPassword(true);

    try {
      const res = await api.put(
        '/auth/password',
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        },
        {
          loadingMessage: 'Updating encrypted credentials in central database...'
        }
      );

      if (res.data?.success) {
        setPasswordSuccess(res.data.message || 'Password changed successfully!');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });

        showAlert({
          title: 'Password Updated Successfully',
          message: 'Your portal access password has been updated. Please use the new password on your next login.',
          type: 'success'
        });
      }
    } catch (err) {
      setPasswordError(err.extractedMessage || err.response?.data?.message || err.message || 'Failed to update password.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // Handle Profile Update Submit
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setIsUpdatingProfile(true);

    try {
      const res = await api.put(
        '/auth/profile',
        profileForm,
        {
          loadingMessage: 'Saving profile details to Central Registry...'
        }
      );

      if (res.data?.success) {
        setProfileSuccess(res.data.message || 'Profile details updated successfully!');
        
        // Update local session
        const updated = {
          ...currentUser,
          ...profileForm
        };
        localStorage.setItem('iskcon_portal_user', JSON.stringify(updated));

        showAlert({
          title: 'Profile Updated',
          message: 'Your profile and spiritual credentials have been saved.',
          type: 'success'
        });
      }
    } catch (err) {
      setProfileError(err.extractedMessage || err.response?.data?.message || err.message || 'Failed to update profile.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // Handle Sign Out from Settings
  const handleSignOut = async () => {
    const confirmed = await showConfirm({
      title: 'Sign Out Session?',
      message: 'Are you sure you want to sign out from the portal on this device?',
      confirmText: 'Yes, Sign Out',
      cancelText: 'Stay Logged In',
      type: 'warning'
    });

    if (confirmed) {
      logout();
      window.location.href = '/login';
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto text-left">
      
      {/* ================= PAGE HEADER ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-amber-500/10 via-saffron-500/10 to-amber-600/10 border border-amber-300/80 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-saffron-800 text-xs font-bold uppercase tracking-wider font-mono">
            <Sparkles className="w-4 h-4 text-saffron-600" />
            <span>Portal Hierarchy Configuration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel tracking-tight">
            Account & Security Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl font-sans">
            Manage your official access password, profile credentials, and security preferences.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-white border border-amber-200/90 shadow-2xs text-xs font-mono">
            <span className="text-slate-400">Level:</span>{' '}
            <strong className="text-saffron-800 font-bold">L{currentUser?.level ?? 0} {currentUser?.roleTitle?.split('(')[0] || 'Admin'}</strong>
          </div>
        </div>
      </div>

      {/* ================= USER OVERVIEW IDENTITY CARD ================= */}
      <div className="p-6 rounded-3xl bg-white border border-amber-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-saffron-600 text-white font-cinzel font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-saffron-600/20 shrink-0 ring-4 ring-amber-100">
            {currentUser?.spiritualName?.[0] || currentUser?.name?.[0] || 'P'}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-slate-900 font-cinzel truncate">
                {currentUser?.spiritualName || currentUser?.materialName || currentUser?.name || 'Authorized Devotee'}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-900 border border-saffron-300 text-[10px] font-bold font-mono uppercase">
                Level {currentUser?.level ?? 0}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
              {currentUser?.roleTitle || 'Portal Administrator'} • {currentUser?.level === 0 ? 'Super Admin' : (currentUser?.temple || currentUser?.location || 'ISKCON')}
            </p>
            <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono mt-1">
              <span>{currentUser?.email || 'admin@iskcon.org'}</span>
              <span>•</span>
              <span>{currentUser?.phone || '+91 98100 10800'}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 bg-rose-50/60 hover:bg-rose-100 hover:border-rose-300 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out Session</span>
        </button>
      </div>

      {/* ================= SETTINGS TABS ================= */}
      <div className="flex items-center gap-2 border-b border-amber-200 pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('password')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'password'
              ? 'bg-gradient-to-r from-saffron-600 to-amber-600 text-white shadow-md shadow-saffron-600/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-amber-50'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Change Password</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-gradient-to-r from-saffron-600 to-amber-600 text-white shadow-md shadow-saffron-600/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-amber-50'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile & Spiritual Details</span>
        </button>
      </div>

      {/* ================= TAB 1: CHANGE PASSWORD ================= */}
      {activeTab === 'password' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Password Change Form */}
          <div className="lg:col-span-2 bg-white p-6 sm:p-7 rounded-3xl border border-amber-200 shadow-sm space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 font-cinzel flex items-center gap-2">
                <Lock className="w-4 h-4 text-saffron-600" />
                <span>Update Account Password</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ensure your account uses a secure password with at least 6 characters.
              </p>
            </div>

            {/* Error Banner */}
            {passwordError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold">Failed to Update Password</strong>
                  <span>{passwordError}</span>
                </div>
              </div>
            )}

            {/* Success Banner */}
            {passwordSuccess && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold text-emerald-800">Password Updated</strong>
                  <span>{passwordSuccess}</span>
                </div>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              
              {/* Current Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Current Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showCurrent ? 'text' : 'password'}
                    required
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    placeholder="Enter existing password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  New Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    required
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    required
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="Re-enter new password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-xs shadow-md shadow-saffron-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-70"
                >
                  {isUpdatingPassword ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Updating Password in Central Database...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save New Password</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

          {/* Security Information Panel */}
          <div className="bg-amber-50/60 p-6 rounded-3xl border border-amber-200/90 space-y-4">
            <div className="flex items-center gap-2 text-saffron-800 font-bold font-cinzel text-sm">
              <ShieldCheck className="w-5 h-5 text-saffron-600" />
              <span>Security Protocols</span>
            </div>

            <ul className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Passwords are encrypted using one-way <strong>Bcrypt hashing with Salt rounds</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>JWT Sessions expire after <strong>7 days</strong> of activity for maximum security.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Level {currentUser?.level ?? 0} privilege commands are logged to the national ledger.</span>
              </li>
            </ul>

            <div className="p-3.5 rounded-2xl bg-white border border-amber-200 text-xs space-y-1 font-mono">
              <span className="text-slate-400 block text-[10px]">Session Key ID:</span>
              <span className="text-slate-800 font-bold truncate block">
                {currentUser?.id || 'USR-SANKIRTAN-2026'}
              </span>
            </div>
          </div>

        </div>
      )}

      {/* ================= TAB 2: PROFILE & SPIRITUAL DETAILS ================= */}
      {activeTab === 'profile' && (
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-amber-200 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 font-cinzel flex items-center gap-2">
              <User className="w-4 h-4 text-saffron-600" />
              <span>Personal & Spiritual Credentials</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Keep your Vaishnava initiated name, legal name, and communication contact up to date.
            </p>
          </div>

          {/* Error Banner */}
          {profileError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Failed to Update Profile</strong>
                <span>{profileError}</span>
              </div>
            </div>
          )}

          {/* Success Banner */}
          {profileSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold text-emerald-800">Profile Saved</strong>
                <span>{profileSuccess}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Spiritual Initiated Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Spiritual Initiated Name (Dīkṣā / Śikṣā)
                </label>
                <div className="relative">
                  <Sparkles className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={profileForm.spiritualName}
                    onChange={(e) => setProfileForm({ ...profileForm, spiritualName: e.target.value })}
                    placeholder="e.g. Radhavallabh Das"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* Material Legal Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Legal / Material Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={profileForm.materialName}
                    onChange={(e) => setProfileForm({ ...profileForm, materialName: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Contact Phone / WhatsApp *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    placeholder="+91 98100 10800"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 font-mono"
                  />
                </div>
              </div>

              {/* Spiritual Guide */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Spiritual Guide / Guru Maharaja
                </label>
                <div className="relative">
                  <HeartHandshake className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={profileForm.spiritualGuide}
                    onChange={(e) => setProfileForm({ ...profileForm, spiritualGuide: e.target.value })}
                    placeholder="e.g. Srila Prabhupada / HH Gopal Krishna Goswami"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900"
                  />
                </div>
              </div>

            </div>

            {/* Readonly Hierarchy Context */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Associated Temple:</span>
                <strong className="text-slate-800">{currentUser?.level === 0 ? 'Super Admin' : (currentUser?.temple || 'ISKCON')}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Official Username:</span>
                <strong className="text-slate-800 font-mono">{currentUser?.username || 'admin'}</strong>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-xs shadow-md shadow-saffron-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-70"
              >
                {isUpdatingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Profile...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Profile Details</span>
                  </>
                )}
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
