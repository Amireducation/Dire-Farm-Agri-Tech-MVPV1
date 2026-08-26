import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import {
  X,
  UserPlus,
  LogIn,
  Shield,
  MapPin,
  Phone,
  Mail,
  Building,
  User,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowRight,
  RefreshCw,
  FileText,
  BadgeCheck,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register' | 'forgot_password';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialMode = 'login' }) => {
  const {
    users,
    currentUser,
    registerUser,
    loginUser,
    loginWithGoogle,
    switchUser,
    requestPasswordReset,
    verifyPasswordReset,
    authModalMode,
    setAuthModalMode,
    language,
    t,
  } = useApp();

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    try {
      setIsSubmitting(true);
      await loginWithGoogle();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Google Sign-in failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const [mode, setMode] = useState<'login' | 'register' | 'forgot_password'>(
    authModalMode || initialMode
  );

  // Synchronize modal mode with context if changed externally
  useEffect(() => {
    if (authModalMode) {
      setMode(authModalMode);
    }
  }, [authModalMode]);

  // Login form state (AUTH-002)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('Password123!');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Registration form state (AUTH-001)
  const [fullName, setFullName] = useState('');
  const [fullNameAm, setFullNameAm] = useState('');
  const [phone, setPhone] = useState('+2519');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<Role>('farmer');
  const [location, setLocation] = useState('Bishoftu / Debre Zeit, Oromia');
  const [farmName, setFarmName] = useState('');
  const [farmNameAm, setFarmNameAm] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessNameAm, setBusinessNameAm] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [tinNumber, setTinNumber] = useState('');

  // Password Reset state (AUTH-005)
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'verify'>('request');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetTargetInfo, setResetTargetInfo] = useState<{ channel: 'sms' | 'email'; target: string } | null>(null);

  // Common UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleModeChange = (newMode: 'login' | 'register' | 'forgot_password') => {
    setMode(newMode);
    setAuthModalMode(newMode);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  // AUTH-002: User Login Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!loginIdentifier.trim()) {
      setErrorMessage('Please enter your phone number or email address');
      return;
    }

    try {
      setIsSubmitting(true);
      await loginUser(loginIdentifier.trim(), loginPassword, rememberMe);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // AUTH-001: User Registration Handler
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || !phone.trim()) {
      setErrorMessage('Full Name and TeleBirr Phone Number are required.');
      return;
    }

    if (password && password.length < 6) {
      setErrorMessage('Password must be at least 6 characters in length.');
      return;
    }

    if (password && password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-type your password.');
      return;
    }

    try {
      setIsSubmitting(true);
      await registerUser({
        fullName: fullName.trim(),
        fullNameAm: fullNameAm.trim() || fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || `${phone.replace(/\D/g, '')}@direfarms.et`,
        password: password || 'Password123!',
        role,
        location,
        locationAm: location,
        nationalId: nationalId.trim() || `ET-ID-${Math.floor(1000000 + Math.random() * 9000000)}`,
        tinNumber: tinNumber.trim() || `00${Math.floor(10000000 + Math.random() * 90000000)}`,
        farmName: role === 'farmer' ? (farmName || `${fullName}'s Livestock Ranch`) : undefined,
        farmNameAm: role === 'farmer' ? (farmNameAm || `የ${fullNameAm || fullName} እርሻ`) : undefined,
        businessName: role === 'seller' ? (businessName || `${fullName} Livestock Trading`) : undefined,
        businessNameAm: role === 'seller' ? (businessNameAm || `የ${fullNameAm || fullName} የከብት ንግድ`) : undefined,
      });
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // AUTH-005: Request Password Reset Handler
  const handleRequestPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!resetIdentifier.trim()) {
      setErrorMessage('Please enter your registered phone number or email.');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await requestPasswordReset(resetIdentifier.trim());
      setResetTargetInfo({ channel: res.channel, target: res.target });
      setResetCode(res.resetCode); // Pre-fill for demonstration ease
      setResetStep('verify');
      setSuccessMessage(
        `Verification code dispatched via ${res.channel.toUpperCase()} to ${res.target}. Code: ${res.resetCode}`
      );
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not find account. Please verify input.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // AUTH-005: Verify Password Reset Handler
  const handleVerifyPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!resetCode.trim()) {
      setErrorMessage('Please enter the 6-digit verification code.');
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    try {
      setIsSubmitting(true);
      const success = await verifyPasswordReset(resetIdentifier.trim(), resetCode.trim(), newPassword);
      if (success) {
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Password reset failed. Please retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="auth-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-xs"
    >
      <div
        id="auth-modal-container"
        className="bg-stone-900 border border-stone-800 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden text-stone-100 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header Tabs */}
        <div className="px-6 pt-5 pb-3 border-b border-stone-800 flex items-center justify-between bg-stone-900/90">
          <div className="flex items-center gap-2">
            <button
              id="auth-tab-login"
              onClick={() => handleModeChange('login')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-emerald-500 text-stone-950 shadow-md shadow-emerald-950/30'
                  : 'bg-stone-800/60 text-stone-400 hover:text-stone-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <LogIn className="w-3.5 h-3.5" />
                <span>{language === 'am' ? 'ግባ' : 'Sign In'}</span>
              </span>
            </button>

            <button
              id="auth-tab-register"
              onClick={() => handleModeChange('register')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-emerald-500 text-stone-950 shadow-md shadow-emerald-950/30'
                  : 'bg-stone-800/60 text-stone-400 hover:text-stone-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5" />
                <span>{language === 'am' ? 'አዲስ መለያ' : 'Register'}</span>
              </span>
            </button>

            <button
              id="auth-tab-forgot"
              onClick={() => handleModeChange('forgot_password')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === 'forgot_password'
                  ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-950/30'
                  : 'bg-stone-800/60 text-stone-400 hover:text-stone-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>{language === 'am' ? 'የይለፍ ቃል መልስ' : 'Reset Password'}</span>
              </span>
            </button>
          </div>

          <button
            id="auth-modal-close-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Security Banner & JWT Token Info */}
        <div className="px-6 py-2 bg-stone-950/60 border-b border-stone-800/60 flex items-center justify-between text-[11px] text-stone-400">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>JWT 256-bit Token Authentication & RBAC</span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-400 font-mono text-[10px]">
            <Clock className="w-3 h-3" />
            <span>24h Inactivity Session Security</span>
          </div>
        </div>

        {/* Feedback Alerts */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-red-950/50 border border-red-800/80 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-emerald-950/50 border border-emerald-800/80 text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* MODE 1: LOGIN (AUTH-002) */}
        {mode === 'login' && (
          <div className="p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-stone-100 flex items-center gap-2">
                <span>{language === 'am' ? 'ወደ ድሬ ፋርምስ ይግቡ' : 'Sign In to Dire Farms'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-normal">
                  AUTH-002
                </span>
              </h2>
              <p className="text-xs text-stone-400 mt-1">
                Authenticate with Google Firebase Auth or your registered Dire Farms mobile phone / email.
              </p>
            </div>

            {/* Google Firebase Sign In Button */}
            <button
              id="google-signin-btn"
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-xl bg-stone-800 hover:bg-stone-750 border border-stone-700 text-stone-100 font-semibold text-xs transition-all flex items-center justify-center gap-3 cursor-pointer shadow-sm hover:border-emerald-500/50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{language === 'am' ? 'በGoogle መለያ ግባ (Firebase Auth)' : 'Continue with Google (Firebase Auth)'}</span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-stone-800 w-full" />
              <span className="bg-stone-900 px-3 text-[10px] uppercase font-mono text-stone-500 shrink-0">
                {language === 'am' ? 'ወይም በመለያ መረጃ' : 'or with Dire Farms credentials'}
              </span>
              <div className="border-t border-stone-800 w-full" />
            </div>

            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  {language === 'am' ? 'ስልክ ቁጥር ወይም ኢሜይል' : 'Phone Number or Email Address'}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-500 absolute left-3.5 top-3" />
                  <input
                    id="login-identifier-input"
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="+251 9... or user@direfarms.et"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-stone-300">
                    {language === 'am' ? 'የይለፍ ቃል' : 'Password'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetIdentifier(loginIdentifier);
                      handleModeChange('forgot_password');
                    }}
                    className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                  >
                    {language === 'am' ? 'የይለፍ ቃል ረሱ?' : 'Forgot Password?'}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-500 absolute left-3.5 top-3" />
                  <input
                    id="login-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter account password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-stone-500 hover:text-stone-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-stone-400 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-stone-950 border-stone-800 text-emerald-500 focus:ring-0"
                  />
                  <span>Remember session on this browser</span>
                </label>
                <span className="text-[10px] text-stone-500">Auto-expires in 24h idle</span>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold text-sm shadow-lg shadow-emerald-950/40 transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Issuing JWT Authentication...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>{language === 'am' ? 'ግባ እና JWT ተቀበል' : 'Sign In & Authenticate'}</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick One-Click Switcher for Demo Profiles */}
            <div className="pt-4 border-t border-stone-800">
              <div className="flex items-center justify-between mb-2.5">
                <label className="block text-[11px] uppercase tracking-wider text-stone-400 font-mono font-semibold">
                  {language === 'am' ? 'የሙከራ መለያዎች (አንድ ጠቅታ)' : 'Fast Demo Accounts (Instant Role Switch)'}
                </label>
                <span className="text-[10px] text-emerald-400 font-mono">Password: Password123!</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {users.slice(0, 6).map((u) => (
                  <button
                    key={u.id}
                    id={`quick-login-${u.id}`}
                    onClick={() => {
                      switchUser(u.id);
                      onClose();
                    }}
                    className="p-2.5 rounded-xl bg-stone-950/80 hover:bg-stone-800 border border-stone-800 text-left flex items-center justify-between transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${
                          u.role === 'admin'
                            ? 'bg-purple-500/20 text-purple-300 group-hover:bg-purple-500 group-hover:text-stone-950'
                            : u.role === 'seller'
                            ? 'bg-amber-500/20 text-amber-300 group-hover:bg-amber-500 group-hover:text-stone-950'
                            : u.role === 'farmer'
                            ? 'bg-emerald-500/20 text-emerald-300 group-hover:bg-emerald-500 group-hover:text-stone-950'
                            : 'bg-blue-500/20 text-blue-300 group-hover:bg-blue-500 group-hover:text-stone-950'
                        }`}
                      >
                        {u.fullName.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs font-semibold text-stone-200 truncate">{u.fullName}</div>
                        <div className="text-[10px] text-stone-400 font-mono">
                          {u.role.toUpperCase()} • {u.location.split(',')[0]}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: REGISTER (AUTH-001) */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            <div>
              <h2 className="text-xl font-bold text-stone-100 flex items-center gap-2">
                <span>{language === 'am' ? 'አዲስ መለያ ይመዝግቡ' : 'Register New Account'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-normal">
                  AUTH-001
                </span>
              </h2>
              <p className="text-xs text-stone-400 mt-1">
                Register with your credentials and National ID / TIN for verified marketplace trading.
              </p>
            </div>

            {/* Quick Google Sign In */}
            <button
              id="google-register-btn"
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-xl bg-stone-800 hover:bg-stone-750 border border-stone-700 text-stone-100 font-semibold text-xs transition-all flex items-center justify-center gap-3 cursor-pointer shadow-sm hover:border-emerald-500/50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{language === 'am' ? 'በGoogle ፈጣን ምዝገባ' : 'Instant Sign Up with Google'}</span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-stone-800 w-full" />
              <span className="bg-stone-900 px-3 text-[10px] uppercase font-mono text-stone-500 shrink-0">
                {language === 'am' ? 'ወይም በእጅ ምዝገባ' : 'or manual registration form'}
              </span>
              <div className="border-t border-stone-800 w-full" />
            </div>

            {/* Role Selection (AUTH-003) */}
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                {language === 'am' ? 'የመለያ ሚና ይምረጡ' : 'Select Account Role (RBAC Scope)'}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  id="reg-role-farmer"
                  onClick={() => setRole('farmer')}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                    role === 'farmer'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <div className="text-xs font-bold">{t('farmerRole')}</div>
                  <div className="text-[10px] opacity-75">Livestock Herd Manager</div>
                </button>

                <button
                  type="button"
                  id="reg-role-seller"
                  onClick={() => setRole('seller')}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                    role === 'seller'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <div className="text-xs font-bold">{t('sellerRole') || 'Seller'}</div>
                  <div className="text-[10px] opacity-75">Marketplace Trader</div>
                </button>

                <button
                  type="button"
                  id="reg-role-buyer"
                  onClick={() => setRole('buyer')}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                    role === 'buyer'
                      ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                      : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <div className="text-xs font-bold">{t('buyerRole')}</div>
                  <div className="text-[10px] opacity-75">Commercial Abattoir / Hotel</div>
                </button>

                <button
                  type="button"
                  id="reg-role-admin"
                  onClick={() => setRole('admin')}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                    role === 'admin'
                      ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                      : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <div className="text-xs font-bold">{t('adminRole')}</div>
                  <div className="text-[10px] opacity-75">MoA Regulator / System Admin</div>
                </button>
              </div>
            </div>

            {/* Full Names */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  {language === 'am' ? 'ሙሉ ስም (እንግሊዝኛ)' : 'Full Name (English) *'}
                </label>
                <input
                  id="reg-fullname-input"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Dawit Kebede"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  {language === 'am' ? 'ሙሉ ስም (አማርኛ)' : 'Full Name (Amharic)'}
                </label>
                <input
                  id="reg-fullname-am-input"
                  type="text"
                  value={fullNameAm}
                  onChange={(e) => setFullNameAm(e.target.value)}
                  placeholder="ለምሳሌ፡ ዳዊት ከበደ"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Phone & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  {language === 'am' ? 'ስልክ ቁጥር (ቴሌብር)' : 'TeleBirr Phone Number *'}
                </label>
                <input
                  id="reg-phone-input"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+251 9..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  {language === 'am' ? 'ኢሜይል አድራሻ' : 'Email Address (Optional)'}
                </label>
                <input
                  id="reg-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@direfarms.et"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Password Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  {language === 'am' ? 'የይለፍ ቃል' : 'Password *'}
                </label>
                <input
                  id="reg-password-input"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  {language === 'am' ? 'የይለፍ ቃል አረጋግጥ' : 'Confirm Password *'}
                </label>
                <input
                  id="reg-confirm-password-input"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            {/* National ID & TIN Number for KYC */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  {language === 'am' ? 'ብሔራዊ መታወቂያ / ፋይዳ' : 'National ID (Fayda / Kebele)'}
                </label>
                <input
                  id="reg-nationalid-input"
                  type="text"
                  value={nationalId}
                  onChange={(e) => setNationalId(e.target.value)}
                  placeholder="e.g. ET-ID-8821901"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  {language === 'am' ? 'የግብር ከፋይ መለያ ቁጥር (TIN)' : 'TIN Tax Number'}
                </label>
                <input
                  id="reg-tin-input"
                  type="text"
                  value={tinNumber}
                  onChange={(e) => setTinNumber(e.target.value)}
                  placeholder="e.g. 0049281920"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            {/* Farmer Farm Name */}
            {role === 'farmer' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    {language === 'am' ? 'የእርሻ ስም (እንግሊዝኛ)' : 'Farm / Cooperative Name'}
                  </label>
                  <input
                    id="reg-farmname-input"
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    placeholder="e.g. Awash Valley Cattle Ranch"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    {language === 'am' ? 'የእርሻ ስም (አማርኛ)' : 'Farm Name (Amharic)'}
                  </label>
                  <input
                    id="reg-farmname-am-input"
                    type="text"
                    value={farmNameAm}
                    onChange={(e) => setFarmNameAm(e.target.value)}
                    placeholder="ለምሳሌ፡ የአዋሽ ሸለቆ እርባታ"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            )}

            {/* Independent Seller Trading Name */}
            {role === 'seller' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    {language === 'am' ? 'የንግድ ስም (እንግሊዝኛ)' : 'Trading Entity / Business Name'}
                  </label>
                  <input
                    id="reg-businessname-input"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Eastern Horn Livestock Trading"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    {language === 'am' ? 'የንግድ ስም (አማርኛ)' : 'Business Name (Amharic)'}
                  </label>
                  <input
                    id="reg-businessname-am-input"
                    type="text"
                    value={businessNameAm}
                    onChange={(e) => setBusinessNameAm(e.target.value)}
                    placeholder="ለምሳሌ፡ ምስራቅ ቀንድ የከብት ንግድ"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            )}

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">
                {language === 'am' ? 'አካባቢ / ክልል' : 'Location / Regional Hub'}
              </label>
              <select
                id="reg-location-select"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
              >
                <option value="Bishoftu / Debre Zeit, Oromia">Bishoftu / Debre Zeit, Oromia (ቢሾፍቱ)</option>
                <option value="Addis Ababa, Bole Sub-City">Addis Ababa (አዲስ አበባ)</option>
                <option value="Dire Dawa, Harar Zone">Dire Dawa Livestock Hub (ድሬዳዋ)</option>
                <option value="Hawassa, Sidama Region">Hawassa (ሀዋሳ)</option>
                <option value="Adama / Nazret, Oromia">Adama (አዳማ)</option>
                <option value="Bahir Dar, Amhara Region">Bahir Dar (ባህር ዳር)</option>
                <option value="Mekelle, Tigray">Mekelle (መቀሌ)</option>
                <option value="Jigjiga, Somali Region">Jigjiga (ጅግጅጋ)</option>
              </select>
            </div>

            <div className="pt-3 border-t border-stone-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold cursor-pointer"
              >
                {t('cancel')}
              </button>
              <button
                id="register-submit-btn"
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold text-xs shadow-lg shadow-emerald-950/40 cursor-pointer flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Registering...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{language === 'am' ? 'መለያ ፍጠር' : 'Complete Registration'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* MODE 3: FORGOT / RESET PASSWORD (AUTH-005) */}
        {mode === 'forgot_password' && (
          <div className="p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-stone-100 flex items-center gap-2">
                <span>{language === 'am' ? 'የይለፍ ቃል መልሶ ማግኛ' : 'Reset Account Password'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-normal">
                  AUTH-005
                </span>
              </h2>
              <p className="text-xs text-stone-400 mt-1">
                {resetStep === 'request'
                  ? 'Enter your registered phone or email to receive a 6-digit SMS / Email verification OTP.'
                  : 'Enter the 6-digit OTP code sent to your phone/email and define a new secure password.'}
              </p>
            </div>

            {resetStep === 'request' ? (
              <form onSubmit={handleRequestPasswordReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                    {language === 'am' ? 'የተመዘገበ ስልክ ቁጥር ወይም ኢሜይል' : 'Registered TeleBirr Phone or Email'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-500 absolute left-3.5 top-3" />
                    <input
                      id="reset-identifier-input"
                      type="text"
                      required
                      value={resetIdentifier}
                      onChange={(e) => setResetIdentifier(e.target.value)}
                      placeholder="+251 9... or user@direfarms.et"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 text-xs text-stone-400 space-y-1">
                  <div className="font-semibold text-stone-300">How password reset works:</div>
                  <div>• A 6-digit OTP code is sent via SMS to your TeleBirr registered SIM card or email.</div>
                  <div>• Verification immediately authorizes you and updates your account credentials.</div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => handleModeChange('login')}
                    className="text-xs text-stone-400 hover:text-stone-200 cursor-pointer"
                  >
                    Back to Sign In
                  </button>

                  <button
                    id="send-reset-code-btn"
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow-lg shadow-amber-950/40 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Send 6-Digit OTP</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyPasswordReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                    {language === 'am' ? 'የ 6-አሃዝ ማረጋገጫ ኮድ (OTP)' : '6-Digit Verification Code (OTP)'}
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-amber-500 absolute left-3.5 top-3" />
                    <input
                      id="reset-otp-input"
                      type="text"
                      maxLength={6}
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="e.g. 492810"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-950 border border-amber-500 text-amber-300 text-base tracking-widest font-mono text-center font-bold focus:outline-none"
                    />
                  </div>
                  {resetTargetInfo && (
                    <p className="text-[11px] text-stone-500 mt-1">
                      Sent to: <span className="font-mono text-stone-300">{resetTargetInfo.target}</span>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">
                      {language === 'am' ? 'አዲስ የይለፍ ቃል' : 'New Password'}
                    </label>
                    <input
                      id="reset-new-password-input"
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 chars"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">
                      {language === 'am' ? 'አዲሱን የይለፍ ቃል አረጋግጥ' : 'Confirm New Password'}
                    </label>
                    <input
                      id="reset-confirm-new-password-input"
                      type="password"
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setResetStep('request')}
                    className="text-xs text-stone-400 hover:text-stone-200 cursor-pointer"
                  >
                    Change phone/email
                  </button>

                  <button
                    id="reset-confirm-submit-btn"
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs shadow-lg shadow-emerald-950/40 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Reset Password & Sign In</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
