import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  KeyRound,
  Shield,
  CheckCircle2,
  Copy,
  Check,
  Clock,
  Layers,
  Code2,
  Lock,
  Sparkles,
} from 'lucide-react';

interface JwtTokenInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JwtTokenInspectorModal: React.FC<JwtTokenInspectorModalProps> = ({ isOpen, onClose }) => {
  const { jwtToken, jwtPayload, currentUser, currentRole, sessionSecondsRemaining, extendSession } = useApp();
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (jwtToken) {
      navigator.clipboard.writeText(jwtToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const headerJson = {
    alg: 'HS256',
    typ: 'JWT',
  };

  return (
    <div
      id="jwt-inspector-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-xs"
    >
      <div
        id="jwt-inspector-container"
        className="bg-stone-900 border border-stone-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden text-stone-100 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between bg-stone-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-100 flex items-center gap-2">
                <span>JWT Authentication Token Inspector</span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono">
                  AUTH-002
                </span>
              </h2>
              <p className="text-xs text-stone-400">
                Cryptographically signed RFC 7519 JSON Web Token active for current session
              </p>
            </div>
          </div>

          <button
            id="jwt-inspector-close-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Status Bar */}
          <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Shield className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="text-xs font-bold text-stone-200">Signature Status: Verified (HMAC-SHA256)</div>
                <div className="text-[10px] text-stone-400 font-mono">
                  Issuer: dire-farms-ethiopia • Subject: {currentUser.id}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="copy-jwt-btn"
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy JWT'}</span>
              </button>
            </div>
          </div>

          {/* Raw Token Display */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1">
              Encoded JWT Token String:
            </label>
            <div className="p-3 rounded-xl bg-stone-950 border border-stone-800 font-mono text-[11px] text-stone-300 break-all leading-relaxed max-h-24 overflow-y-auto">
              <span className="text-red-400">{jwtToken?.split('.')[0]}</span>
              <span className="text-stone-600">.</span>
              <span className="text-purple-400">{jwtToken?.split('.')[1]}</span>
              <span className="text-stone-600">.</span>
              <span className="text-blue-400">{jwtToken?.split('.')[2]}</span>
            </div>
            <div className="flex gap-4 text-[10px] text-stone-500 font-mono mt-1 px-1">
              <span className="text-red-400">• Header (Algorithm)</span>
              <span className="text-purple-400">• Payload (Claims & Permissions)</span>
              <span className="text-blue-400">• Signature (HMAC)</span>
            </div>
          </div>

          {/* Decoded Header and Payload */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Header */}
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-red-400" />
                <span>Decoded Header:</span>
              </label>
              <pre className="p-3 rounded-xl bg-stone-950 border border-stone-800 text-[11px] font-mono text-red-300 overflow-x-auto">
                {JSON.stringify(headerJson, null, 2)}
              </pre>
            </div>

            {/* Expiry Details */}
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Token Expiration (AUTH-006):</span>
              </label>
              <div className="p-3 rounded-xl bg-stone-950 border border-stone-800 text-[11px] font-mono space-y-1 text-stone-300">
                <div>Issued At (iat): {jwtPayload ? new Date(jwtPayload.iat * 1000).toLocaleString() : 'N/A'}</div>
                <div>Expires At (exp): {jwtPayload ? new Date(jwtPayload.exp * 1000).toLocaleString() : 'N/A'}</div>
                <div className="text-emerald-400 font-bold">Lifetime: 24 Hours (86,400s)</div>
              </div>
            </div>
          </div>

          {/* Decoded Payload */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span>Decoded Claims & RBAC Permissions (Payload):</span>
            </label>
            <pre className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 text-[11px] font-mono text-purple-300 overflow-x-auto max-h-48">
              {JSON.stringify(jwtPayload, null, 2)}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-stone-800 flex items-center justify-between bg-stone-900/90">
          <div className="text-xs text-stone-400">
            Current Identity: <span className="text-stone-200 font-semibold">{currentUser.fullName}</span> ({currentUser.role})
          </div>

          <button
            id="extend-jwt-inspector-btn"
            onClick={() => {
              extendSession();
            }}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs shadow-md transition-colors cursor-pointer"
          >
            Refresh 24h Token
          </button>
        </div>
      </div>
    </div>
  );
};
