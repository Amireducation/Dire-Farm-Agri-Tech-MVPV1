import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal, QuarantineLog } from '../../types';
import { X, ShieldAlert, CheckCircle, AlertTriangle, Building2, FileText, UserCheck } from 'lucide-react';

interface QuarantineModalProps {
  animal: Animal;
  isOpen: boolean;
  onClose: () => void;
}

export const QuarantineModal: React.FC<QuarantineModalProps> = ({
  animal,
  isOpen,
  onClose,
}) => {
  const { toggleAnimalQuarantine, quarantineLogs, currentUser, language, t } = useApp();

  const isCurrentlyQuarantined = animal.healthStatus === 'quarantine';
  const activeLog = quarantineLogs.find((q) => q.animalId === animal.id && q.status === 'active');

  const [reason, setReason] = useState<QuarantineLog['reason']>(activeLog?.reason || 'disease_symptom');
  const [reasonDescription, setReasonDescription] = useState<string>(
    activeLog?.reasonDescription || 'Exhibiting acute clinical symptoms, requiring isolation and veterinary observation.'
  );
  const [isolationPen, setIsolationPen] = useState<string>(activeLog?.isolationPen || 'Quarantine Shed #1 (Observation Bay)');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toggleAnimalQuarantine(animal.id, reason, reasonDescription, isolationPen);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-stone-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 my-8 text-stone-900 dark:text-stone-100">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isCurrentlyQuarantined
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
            }`}>
              {isCurrentlyQuarantined ? <CheckCircle className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                {isCurrentlyQuarantined
                  ? language === 'am' ? 'ከኳራንቲን ነፃ አውጣ' : 'Clear Quarantine & Restore Health Pass'
                  : language === 'am' ? 'ወደ ኳራንቲን ለይቶ ማቆያ አስገባ' : 'Enforce Quarantine & Biosecurity Isolation'}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {animal.animalTag} • {animal.breed} ({t(animal.species)})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-xs sm:text-sm">
          
          {isCurrentlyQuarantined ? (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                <span>{language === 'am' ? 'የጤና ማረጋገጫ ዝግጁ ነው' : 'Confirm Animal Recovery & Biosecurity Release'}</span>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                Releasing <strong>{animal.animalTag}</strong> will mark the animal as <strong>Healthy & Certified</strong>, update the national MoA audit trail, and enable marketplace listing.
              </p>
              {activeLog && (
                <div className="text-xs text-stone-500 dark:text-stone-400 pt-2 border-t border-emerald-100 dark:border-emerald-900/40">
                  <span>Current Pen: <strong>{activeLog.isolationPen}</strong></span> • <span>Since: <strong>{activeLog.entryDate}</strong></span>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Alert Warning */}
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-300 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Biosecurity Protocol:</span> Placing this animal in quarantine will automatically pause active marketplace listings and log this event in the compliance ledger.
                </div>
              </div>

              {/* Reason selection */}
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                  {language === 'am' ? 'የለይቶ ማቆያ ምክንያት' : 'Quarantine Reason'}
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as QuarantineLog['reason'])}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none"
                >
                  <option value="disease_symptom">
                    {language === 'am' ? 'የበሽታ ምልክት ታይቷል (Disease Symptom / Fever / Lesions)' : 'Suspected Disease Symptoms / Fever / Lesions'}
                  </option>
                  <option value="new_intake">
                    {language === 'am' ? 'አዲስ የመጣ እንስሳ (New Farm Intake - 14-Day Observation)' : 'New Intake Arrival (14-Day Mandatory Isolation)'}
                  </option>
                  <option value="export_holding">
                    {language === 'am' ? 'ለውጭ ገበያ ዝግጅት (Pre-Export Holding Buffer)' : 'Pre-Export MoA Holding & Screen'}
                  </option>
                  <option value="treatment_recovery">
                    {language === 'am' ? 'ከህክምና በማገገም ላይ (Post-Surgery / Antibiotic Washout)' : 'Post-Treatment / Antibiotic Washout'}
                  </option>
                </select>
              </div>

              {/* Isolation Pen */}
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                  {language === 'am' ? 'የተለየበት ሼድ / ማቆያ ቦታ' : 'Designated Isolation Pen / Shed'}
                </label>
                <input
                  type="text"
                  required
                  value={isolationPen}
                  onChange={(e) => setIsolationPen(e.target.value)}
                  placeholder="e.g. Isolation Pen #3 (North Quarantine Shed)"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                  {language === 'am' ? 'የክሊኒካል ዝርዝር እና መመሪያ' : 'Clinical Assessment & Care Instructions'}
                </label>
                <textarea
                  rows={3}
                  required
                  value={reasonDescription}
                  onChange={(e) => setReasonDescription(e.target.value)}
                  placeholder="Note symptoms, medication dosage, temperature checks..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>
            </>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 font-bold hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className={`px-5 py-2 rounded-xl font-bold shadow-md transition-colors flex items-center gap-2 text-white ${
                isCurrentlyQuarantined
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {isCurrentlyQuarantined ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>{language === 'am' ? 'ከለይቶ ማቆያ መልቀቅ' : 'Clear Quarantine'}</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span>{language === 'am' ? 'ለይቶ ማቆያ አስገባ' : 'Enforce Quarantine'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
