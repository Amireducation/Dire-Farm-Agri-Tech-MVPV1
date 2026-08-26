import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import { AuthModal } from '../auth/AuthModal';
import { UserProfileModal } from '../auth/UserProfileModal';
import { SessionWarningModal } from '../auth/SessionWarningModal';
import { JwtTokenInspectorModal } from '../auth/JwtTokenInspectorModal';
import { DireFarmsLogo } from '../common/DireFarmsLogo';
import { BrandGuidelinesModal } from '../common/BrandGuidelinesModal';
import { AiAdvisorModal } from '../common/AiAdvisorModal';
import {
  Globe,
  UserCheck,
  ShieldCheck,
  Smartphone,
  ChevronDown,
  Sparkles,
  UserPlus,
  Settings,
  LogIn,
  Palette,
  Bot,
  Stethoscope,
  Sun,
  Moon,
  KeyRound,
  Shield,
  Clock,
  LogOut,
  CheckCircle2,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    currentRole,
    language,
    setLanguage,
    theme,
    toggleTheme,
    switchUser,
    users,
    jwtToken,
    sessionSecondsRemaining,
    logoutUser,
    isAuthModalOpen,
    setIsAuthModalOpen,
    isProfileModalOpen,
    setIsProfileModalOpen,
    isJwtModalOpen,
    setIsJwtModalOpen,
    setAuthModalMode,
    t,
  } = useApp();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const getRoleBadge = (role: Role) => {
    switch (role) {
      case 'farmer':
        return { label: t('farmerRole'), bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
      case 'seller':
        return { label: t('sellerRole') || 'Independent Seller', bg: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
      case 'buyer':
        return { label: t('buyerRole'), bg: 'bg-blue-500/20 text-blue-300 border-blue-500/30' };
      case 'admin':
        return { label: t('adminRole'), bg: 'bg-purple-500/20 text-purple-300 border-purple-500/30' };
      default:
        return { label: role, bg: 'bg-stone-500/20 text-stone-300 border-stone-500/30' };
    }
  };

  const currentBadge = getRoleBadge(currentRole);

  const formatShortTime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-stone-900 text-white border-b border-stone-800 shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div
              id="brand-logo-trigger"
              className="cursor-pointer"
              onClick={() => setIsBrandModalOpen(true)}
              title="View Dire Farms Brand Guidelines"
            >
              <DireFarmsLogo variant="master" size="sm" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white font-display">
                  DIRE FARMS
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-md">
                  PLC
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-stone-300 font-subheading font-medium tracking-wide">
                HERITAGE • TECHNOLOGY • GROWTH
              </p>
            </div>
          </div>

          {/* Center / TeleBirr & MoA Status Indicator */}
          <div className="hidden lg:flex items-center gap-2.5 text-xs">
            {/* JWT Status Pill */}
            <button
              id="jwt-status-pill-btn"
              onClick={() => setIsJwtModalOpen(true)}
              title="Inspect Active JWT Token & Claims"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/50 hover:bg-emerald-900/50 border border-emerald-500/30 text-emerald-300 transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                JWT: <strong className="text-emerald-400 font-mono">AUTH-002 Active</strong>
              </span>
            </button>

            {/* Inactivity Session Pill */}
            <button
              id="session-status-pill-btn"
              onClick={() => setIsProfileModalOpen(true)}
              title="Session Expiry: 24h Inactivity Policy"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-800/80 hover:bg-stone-750 border border-stone-700/60 text-stone-300 transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>
                Session: <strong className="text-stone-100 font-mono">{formatShortTime(sessionSecondsRemaining)}</strong>
              </span>
            </button>

            <button
              id="brand-guidelines-header-btn"
              onClick={() => setIsBrandModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 transition-colors cursor-pointer"
            >
              <Palette className="w-3.5 h-3.5 text-amber-400" />
              <span>Brand Guidelines</span>
            </button>
          </div>

          {/* Right Action Controls: AI Advisor, Theme Toggle, Language Switcher, User Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* AI Livestock & Agri Advisor Button */}
            <button
              id="ai-advisor-header-btn"
              onClick={() => setIsAiModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-extrabold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer group"
            >
              <Sparkles className="w-3.5 h-3.5 text-stone-950 group-hover:rotate-12 transition-transform" />
              <span className="hidden sm:inline">AI Advisor</span>
            </button>

            {/* Day / Dark Mode Toggle */}
            <button
              id="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Dark Mode'}
              title={theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Dark Mode'}
              className="flex items-center justify-center p-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-amber-400 transition-all cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
              ) : (
                <Moon className="w-4 h-4 text-stone-300 hover:text-amber-300 transition-colors" />
              )}
            </button>

            {/* Language Switcher */}
            <div className="flex items-center bg-stone-800 border border-stone-700 rounded-lg p-0.5 text-xs font-semibold">
              <button
                id="lang-en-btn"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-xs'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                EN
              </button>
              <button
                id="lang-am-btn"
                onClick={() => setLanguage('am')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  language === 'am'
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-xs'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
                title="አማርኛ"
              >
                አማ
              </button>
            </div>

            {/* Register / Sign In Trigger */}
            <button
              id="header-join-btn"
              onClick={() => {
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-xs font-bold text-amber-400 transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'ይመዝገቡ' : 'Join / Register'}</span>
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                id="user-profile-menu-trigger"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-750 border border-stone-700 text-left transition-colors cursor-pointer"
              >
                <div
                  className={`w-7 h-7 rounded-lg border flex items-center justify-center font-bold text-xs ${
                    currentUser.role === 'admin'
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                      : currentUser.role === 'seller'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : currentUser.role === 'farmer'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                  }`}
                >
                  {currentUser.fullName.charAt(0)}
                </div>
                <div className="hidden md:block">
                  <p className="text-xs font-bold text-stone-200 truncate max-w-[130px]">
                    {language === 'am' && currentUser.fullNameAm ? currentUser.fullNameAm : currentUser.fullName}
                  </p>
                  <p className="text-[10px] text-stone-400 capitalize font-mono">{currentRole}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
              </button>

              {/* User switcher dropdown menu */}
              {isUserMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsUserMenuOpen(false)}
                  />
                  <div
                    id="user-profile-dropdown"
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  >
                    <div className="px-4 py-2.5 border-b border-stone-100 dark:border-stone-800 flex items-start justify-between">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 font-subheading">
                          {t('activeUser')}
                        </p>
                        <p className="text-sm font-extrabold text-stone-900 dark:text-white font-display">
                          {language === 'am' && currentUser.fullNameAm ? currentUser.fullNameAm : currentUser.fullName}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${currentBadge.bg}`}>
                            {currentBadge.label}
                          </span>
                          <span className="text-[10px] text-stone-500 font-mono">
                            ID: {currentUser.id}
                          </span>
                        </div>
                      </div>
                      <button
                        id="user-profile-settings-btn"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setIsProfileModalOpen(true);
                        }}
                        className="p-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                        title="Edit Profile & Security"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quick JWT & Inactivity Status in Menu */}
                    <div className="px-4 py-2 bg-stone-50 dark:bg-stone-950/70 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setIsJwtModalOpen(true);
                        }}
                        className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Inspect JWT Token</span>
                      </button>
                      <span className="text-[10px] text-stone-500 font-mono">
                        Expires in {formatShortTime(sessionSecondsRemaining)}
                      </span>
                    </div>

                    {/* Sign in / Register buttons */}
                    <div className="px-3 py-2 border-b border-stone-100 dark:border-stone-800 flex gap-2">
                      <button
                        id="menu-sign-in-btn"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setAuthModalMode('login');
                          setIsAuthModalOpen(true);
                        }}
                        className="flex-1 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Sign In</span>
                      </button>
                      <button
                        id="menu-register-btn"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setAuthModalMode('register');
                          setIsAuthModalOpen(true);
                        }}
                        className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Register</span>
                      </button>
                    </div>

                    {/* Fast Switch Role & User Profiles */}
                    <div className="py-2 max-h-56 overflow-y-auto">
                      <p className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 font-subheading flex items-center justify-between">
                        <span>{t('switchRole')} / Demo Users</span>
                        <span className="text-[9px] text-emerald-500 font-mono">AUTH-003</span>
                      </p>
                      {users.map((user) => (
                        <button
                          key={user.id}
                          id={`switch-user-${user.id}`}
                          onClick={() => {
                            switchUser(user.id);
                            setIsUserMenuOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors cursor-pointer ${
                            user.id === currentUser.id
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-300 font-bold'
                              : 'text-stone-700 dark:text-stone-300'
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-stone-900 dark:text-white">
                              {language === 'am' && user.fullNameAm ? user.fullNameAm : user.fullName}
                            </p>
                            <p className="text-[10px] text-stone-500 dark:text-stone-400 font-mono">
                              {user.phone} • {user.location.split(',')[0]}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded font-mono ${
                              user.role === 'admin'
                                ? 'bg-purple-500/20 text-purple-400'
                                : user.role === 'seller'
                                ? 'bg-amber-500/20 text-amber-400'
                                : user.role === 'farmer'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-blue-500/20 text-blue-400'
                            }`}
                          >
                            {user.role}
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* Sign out item */}
                    <div className="pt-2 border-t border-stone-100 dark:border-stone-800 px-3 flex flex-col gap-1.5">
                      <button
                        id="menu-profile-btn"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setIsProfileModalOpen(true);
                        }}
                        className="w-full py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Manage Profile & Active Sessions</span>
                      </button>

                      <button
                        id="menu-logout-btn"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          logoutUser();
                        }}
                        className="w-full py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out (Terminate JWT)</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Global Module 1 Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      <SessionWarningModal />

      <JwtTokenInspectorModal
        isOpen={isJwtModalOpen}
        onClose={() => setIsJwtModalOpen(false)}
      />

      <BrandGuidelinesModal
        isOpen={isBrandModalOpen}
        onClose={() => setIsBrandModalOpen(false)}
      />

      <AiAdvisorModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
      />
    </header>
  );
};
