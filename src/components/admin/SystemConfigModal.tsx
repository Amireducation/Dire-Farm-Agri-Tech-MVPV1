import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Settings, ShieldCheck, Save, Smartphone } from 'lucide-react';

interface SystemConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SystemConfigModal: React.FC<SystemConfigModalProps> = ({ isOpen, onClose }) => {
  const { platformConfig, updatePlatformConfig, t } = useApp();

  const [commission, setCommission] = useState(platformConfig.platformCommissionPercent);
  const [shortCode, setShortCode] = useState(platformConfig.telebirrMerchantShortCode);
  const [appId, setAppId] = useState(platformConfig.telebirrAppId);
  const [autoExpire, setAutoExpire] = useState(platformConfig.autoExpireListingDays);
  const [moaSync, setMoaSync] = useState(platformConfig.moaReportingSyncEnabled);
  const [maintenance, setMaintenance] = useState(platformConfig.maintenanceMode);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlatformConfig({
      platformCommissionPercent: Number(commission),
      telebirrMerchantShortCode: shortCode.trim(),
      telebirrAppId: appId.trim(),
      autoExpireListingDays: Number(autoExpire),
      moaReportingSyncEnabled: moaSync,
      maintenanceMode: maintenance,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-stone-900">{t('systemConfig')}</h2>
              <p className="text-xs text-stone-500">Dire Farms Infrastructure & Settlement Tuning</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="mt-5 space-y-4 text-xs sm:text-sm">
          
          {/* Commission & TeleBirr Short Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                Platform Fee (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="15"
                required
                value={commission}
                onChange={(e) => setCommission(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-bold text-stone-900 focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                TeleBirr Merchant Code
              </label>
              <input
                type="text"
                required
                value={shortCode}
                onChange={(e) => setShortCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-mono font-bold text-stone-900 focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* App ID & Listing Expiry */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                TeleBirr App ID
              </label>
              <input
                type="text"
                required
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-mono text-xs text-stone-900 focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                Listing Expiry (Days)
              </label>
              <input
                type="number"
                min="7"
                max="90"
                required
                value={autoExpire}
                onChange={(e) => setAutoExpire(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-bold text-stone-900 focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* MoA & Sync Switches */}
          <div className="space-y-2 pt-2 border-t border-stone-100">
            <label className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
              <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Ministry of Agriculture (MoA) Live Sync
              </span>
              <input
                type="checkbox"
                checked={moaSync}
                onChange={(e) => setMoaSync(e.target.checked)}
                className="w-4 h-4 accent-emerald-800"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
              <span className="text-xs font-bold text-stone-800">
                Maintenance Mode (Read-only)
              </span>
              <input
                type="checkbox"
                checked={maintenance}
                onChange={(e) => setMaintenance(e.target.checked)}
                className="w-4 h-4 accent-amber-600"
              />
            </label>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 font-bold hover:bg-stone-50"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-extrabold shadow-md transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{t('save')}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
