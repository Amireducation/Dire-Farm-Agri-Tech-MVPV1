import React from 'react';
import { useApp } from '../../context/AppContext';
import { AlertTriangle, Clock, RefreshCw, LogOut, Shield } from 'lucide-react';

export const SessionWarningModal: React.FC = () => {
  const {
    isSessionExpiringModalOpen,
    setIsSessionExpiringModalOpen,
    sessionSecondsRemaining,
    extendSession,
    logoutUser,
    language,
  } = useApp();

  if (!isSessionExpiringModalOpen) return null;

  const minutes = Math.floor(sessionSecondsRemaining / 60);
  const seconds = sessionSecondsRemaining % 60;

  return (
    <div
      id="session-warning-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="session-warning-modal-container"
        className="bg-stone-900 border border-amber-500/40 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden text-stone-100 p-6 space-y-5"
      >
        <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="text-center space-y-1.5">
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-amber-400 font-bold uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" />
            <span>AUTH-006: Inactivity Timeout Warning</span>
          </div>
          <h3 className="text-lg font-bold text-stone-100">
            {language === 'am' ? 'የስራ ክፍለ-ጊዜ ሊያልቅ ነው' : 'Your Session is About to Expire'}
          </h3>
          <p className="text-xs text-stone-400">
            Due to inactivity, your secure session will automatically expire in:
          </p>
        </div>

        {/* Big Countdown Timer */}
        <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 text-center">
          <div className="text-3xl font-black text-amber-400 font-mono tracking-widest">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
          <div className="text-[10px] text-stone-500 mt-1 uppercase tracking-wider font-mono">
            Time Remaining Before Sign Out
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            id="extend-session-modal-btn"
            onClick={extendSession}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold text-sm shadow-lg shadow-emerald-950/40 transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{language === 'am' ? 'ክፍለ-ጊዜውን ለ24 ሰዓት አራዝም' : 'Stay Signed In (Extend for 24 Hours)'}</span>
          </button>

          <button
            id="logout-session-modal-btn"
            onClick={() => {
              setIsSessionExpiringModalOpen(false);
              logoutUser('User signed out from inactivity prompt');
            }}
            className="w-full py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{language === 'am' ? 'አሁን ውጣ' : 'Sign Out Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
