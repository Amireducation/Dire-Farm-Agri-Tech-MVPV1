import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  Building,
  Shield,
  CheckCircle2,
  Save,
  KeyRound,
  Lock,
  Smartphone,
  Laptop,
  Globe,
  Clock,
  LogOut,
  AlertTriangle,
  FileText,
  BadgeCheck,
  RefreshCw,
  Sparkles,
  Sliders,
} from 'lucide-react';
import { ROLE_PERMISSIONS } from '../../utils/jwtUtils';
import { Permission } from '../../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose }) => {
  const {
    currentUser,
    currentRole,
    updateProfile,
    updatePassword,
    userSessions,
    terminateOtherSessions,
    sessionSecondsRemaining,
    extendSession,
    setDemoSessionTimeout,
    platformConfig,
    language,
    t,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'sessions' | 'rbac'>('profile');

  // Profile Form state (AUTH-004)
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [fullNameAm, setFullNameAm] = useState(currentUser.fullNameAm || '');
  const [phone, setPhone] = useState(currentUser.phone);
  const [email, setEmail] = useState(currentUser.email);
  const [location, setLocation] = useState(currentUser.location);
  const [farmName, setFarmName] = useState(currentUser.farmName || '');
  const [farmNameAm, setFarmNameAm] = useState(currentUser.farmNameAm || '');
  const [businessName, setBusinessName] = useState(currentUser.businessName || '');
  const [businessNameAm, setBusinessNameAm] = useState(currentUser.businessNameAm || '');
  const [nationalId, setNationalId] = useState(currentUser.nationalId || '');
  const [tinNumber, setTinNumber] = useState(currentUser.tinNumber || '');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(currentUser.twoFactorEnabled ?? false);

  // Security Form state (AUTH-004)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(currentUser.id, {
      fullName,
      fullNameAm: fullNameAm || fullName,
      phone,
      email,
      location,
      locationAm: location,
      nationalId,
      tinNumber,
      twoFactorEnabled,
      farmName: currentUser.role === 'farmer' ? farmName : undefined,
      farmNameAm: currentUser.role === 'farmer' ? farmNameAm : undefined,
      businessName: currentUser.role === 'seller' ? businessName : undefined,
      businessNameAm: currentUser.role === 'seller' ? businessNameAm : undefined,
    });
    onClose();
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (!currentPassword) {
      setPasswordFeedback({ type: 'error', text: 'Please enter your current password.' });
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setPasswordFeedback({ type: 'error', text: 'New password must be at least 6 characters in length.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    try {
      setIsChangingPassword(true);
      const success = await updatePassword(currentUser.id, currentPassword, newPassword);
      if (success) {
        setPasswordFeedback({ type: 'success', text: 'Password successfully updated!' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPasswordFeedback({ type: 'error', text: 'Incorrect current password provided.' });
      }
    } catch {
      setPasswordFeedback({ type: 'error', text: 'Failed to update password.' });
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Helper for formatting time remaining
  const formatTime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const seconds = secs % 60;
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    return `${minutes}m ${seconds}s`;
  };

  const rolePermissions = ROLE_PERMISSIONS[currentUser.role] || [];

  return (
    <div
      id="profile-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-xs"
    >
      <div
        id="profile-modal-container"
        className="bg-stone-900 border border-stone-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden text-stone-100 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between bg-stone-900/90">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center border font-bold text-sm ${
                currentUser.role === 'admin'
                  ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                  : currentUser.role === 'seller'
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                  : currentUser.role === 'farmer'
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
              }`}
            >
              {currentUser.fullName.charAt(0)}
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-100 flex items-center gap-2">
                <span>{currentUser.fullName}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-stone-800 text-stone-300 font-mono">
                  {currentUser.role.toUpperCase()}
                </span>
              </h2>
              <p className="text-xs text-stone-400">
                User ID: <span className="font-mono text-stone-300">{currentUser.id}</span> • Member since{' '}
                {currentUser.createdAt?.slice(0, 10) || '2026-01-15'}
              </p>
            </div>
          </div>

          <button
            id="profile-modal-close-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 border-b border-stone-800 bg-stone-950/50 flex gap-2 overflow-x-auto py-2">
          <button
            id="profile-tab-info"
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-emerald-500 text-stone-950 shadow-md font-bold'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile Information</span>
          </button>

          <button
            id="profile-tab-security"
            onClick={() => setActiveTab('security')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'security'
                ? 'bg-emerald-500 text-stone-950 shadow-md font-bold'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Security & Password</span>
          </button>

          <button
            id="profile-tab-sessions"
            onClick={() => setActiveTab('sessions')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'sessions'
                ? 'bg-emerald-500 text-stone-950 shadow-md font-bold'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Active Sessions ({userSessions.length})</span>
          </button>

          <button
            id="profile-tab-rbac"
            onClick={() => setActiveTab('rbac')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'rbac'
                ? 'bg-emerald-500 text-stone-950 shadow-md font-bold'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>RBAC Permissions ({rolePermissions.length})</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* TAB 1: Profile Information (AUTH-004) */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Full Name (English)
                  </label>
                  <input
                    id="profile-fullname-input"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Full Name (Amharic)
                  </label>
                  <input
                    id="profile-fullname-am-input"
                    type="text"
                    value={fullNameAm}
                    onChange={(e) => setFullNameAm(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    TeleBirr Phone Number
                  </label>
                  <input
                    id="profile-phone-input"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Email Address
                  </label>
                  <input
                    id="profile-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* National ID & TIN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    National ID (Fayda / Kebele)
                  </label>
                  <input
                    id="profile-nationalid-input"
                    type="text"
                    value={nationalId}
                    onChange={(e) => setNationalId(e.target.value)}
                    placeholder="e.g. ET-ID-8821901"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    TIN Tax Number
                  </label>
                  <input
                    id="profile-tin-input"
                    type="text"
                    value={tinNumber}
                    onChange={(e) => setTinNumber(e.target.value)}
                    placeholder="e.g. 0049281920"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              {/* Farmer Farm Name */}
              {currentUser.role === 'farmer' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">
                      Farm Name (English)
                    </label>
                    <input
                      id="profile-farmname-input"
                      type="text"
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">
                      Farm Name (Amharic)
                    </label>
                    <input
                      id="profile-farmname-am-input"
                      type="text"
                      value={farmNameAm}
                      onChange={(e) => setFarmNameAm(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}

              {/* Seller Trading Name */}
              {currentUser.role === 'seller' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">
                      Trading Name (English)
                    </label>
                    <input
                      id="profile-bizname-input"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">
                      Trading Name (Amharic)
                    </label>
                    <input
                      id="profile-bizname-am-input"
                      type="text"
                      value={businessNameAm}
                      onChange={(e) => setBusinessNameAm(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}

              {/* Location */}
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Location / Regional Hub
                </label>
                <input
                  id="profile-location-input"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-stone-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  id="save-profile-btn"
                  type="submit"
                  className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold text-xs shadow-lg shadow-emerald-950/40 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Update Profile Info</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: Security & Password (AUTH-004 / AUTH-005) */}
          {activeTab === 'security' && (
            <div className="space-y-5">
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-stone-800">
                  <div>
                    <h3 className="text-sm font-bold text-stone-100">Change Account Password</h3>
                    <p className="text-xs text-stone-400">
                      Update your login password to secure your account across all platforms.
                    </p>
                  </div>
                </div>

                {passwordFeedback && (
                  <div
                    className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                      passwordFeedback.type === 'success'
                        ? 'bg-emerald-950/60 border border-emerald-800 text-emerald-200'
                        : 'bg-red-950/60 border border-red-800 text-red-200'
                    }`}
                  >
                    {passwordFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                    )}
                    <span>{passwordFeedback.text}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Current Password
                  </label>
                  <input
                    id="profile-curr-password-input"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password (default: Password123!)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">
                      New Password
                    </label>
                    <input
                      id="profile-new-password-input"
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">
                      Confirm New Password
                    </label>
                    <input
                      id="profile-confirm-password-input"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-type new password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    id="change-password-submit-btn"
                    type="submit"
                    disabled={isChangingPassword}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs shadow-lg shadow-emerald-950/40 cursor-pointer flex items-center gap-1.5"
                  >
                    {isChangingPassword ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
                    <span>Update Password</span>
                  </button>
                </div>
              </form>

              {/* 2FA Toggle */}
              <div className="pt-4 border-t border-stone-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-stone-200">Two-Factor Authentication (2FA)</div>
                  <div className="text-[11px] text-stone-400">
                    Require TeleBirr SMS OTP verification on every new sign-in
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    twoFactorEnabled ? 'bg-emerald-500' : 'bg-stone-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Active Sessions & Inactivity (AUTH-006) */}
          {activeTab === 'sessions' && (
            <div className="space-y-5">
              {/* Inactivity Security Status */}
              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-stone-200">24-Hour Session Security Policy</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                    AUTH-006
                  </span>
                </div>

                <p className="text-xs text-stone-400">
                  Per security regulations, inactive sessions expire automatically after 24 hours of inactivity.
                  Your session is refreshed continuously while you browse.
                </p>

                <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-stone-500 uppercase tracking-wider font-mono">
                      Current Inactivity Timer
                    </div>
                    <div className="text-sm font-bold text-emerald-400 font-mono">
                      {formatTime(sessionSecondsRemaining)} remaining
                    </div>
                  </div>

                  <button
                    id="extend-session-profile-btn"
                    onClick={extendSession}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Extend 24h</span>
                  </button>
                </div>

                {/* Fast Inactivity Demo Fast-Forward */}
                <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between text-xs text-stone-400">
                  <span>Fast Demo Testing:</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setDemoSessionTimeout(30)}
                      className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-[11px] text-amber-300 font-mono cursor-pointer"
                    >
                      Test 30s Timeout
                    </button>
                    <button
                      onClick={() => setDemoSessionTimeout(undefined)}
                      className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-[11px] text-stone-300 font-mono cursor-pointer"
                    >
                      Reset 24h
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Sessions List */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-stone-300">Authorized Devices & Sessions</h4>
                  {userSessions.length > 1 && (
                    <button
                      id="terminate-other-sessions-btn"
                      onClick={terminateOtherSessions}
                      className="text-xs text-red-400 hover:text-red-300 font-semibold cursor-pointer"
                    >
                      Terminate Other Sessions
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {userSessions.map((session) => (
                    <div
                      key={session.sessionId}
                      className="p-3 rounded-xl bg-stone-950 border border-stone-800 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-stone-800 flex items-center justify-center text-stone-300">
                          {session.deviceInfo.toLowerCase().includes('mobile') ||
                          session.deviceInfo.toLowerCase().includes('android') ||
                          session.deviceInfo.toLowerCase().includes('iphone') ? (
                            <Smartphone className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Laptop className="w-4 h-4 text-blue-400" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-stone-200 flex items-center gap-2">
                            <span>{session.deviceInfo}</span>
                            {session.isCurrentSession && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-normal">
                                Current Session
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-stone-400 font-mono">
                            {session.ipAddress} • {session.location} • Last active {session.lastActiveAt.slice(11, 16)}
                          </div>
                        </div>
                      </div>

                      <span className="text-[10px] text-stone-500 font-mono">
                        Expires in {session.expiresInHours}h
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: RBAC Permissions (AUTH-003) */}
          {activeTab === 'rbac' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800">
                <div className="flex items-center justify-between mb-1">
                  <div className="text-xs font-bold text-stone-200 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    <span>Role-Based Access Control (RBAC) Specification</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-mono font-bold">
                    AUTH-003
                  </span>
                </div>
                <p className="text-xs text-stone-400 mt-1">
                  The system enforces strict multi-role permission boundaries for{' '}
                  <span className="text-emerald-300 font-bold uppercase">{currentUser.role}</span>.
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-stone-300 mb-2.5">
                  Granted System Capabilities ({rolePermissions.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {rolePermissions.map((perm) => (
                    <div
                      key={perm}
                      className="p-2.5 rounded-xl bg-stone-950 border border-stone-800/80 flex items-start gap-2 text-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-mono text-stone-200 text-[11px] font-semibold">{perm}</div>
                        <div className="text-[10px] text-stone-400 capitalize">
                          {perm.replace(/:/g, ' → ').replace(/_/g, ' ')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
