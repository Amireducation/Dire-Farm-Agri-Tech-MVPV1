import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal } from '../../types';
import { X, Activity, Syringe, Calendar, UserCheck } from 'lucide-react';

interface HealthRecordModalProps {
  animal: Animal;
  isOpen: boolean;
  onClose: () => void;
}

const COMMON_VACCINES = [
  'Foot and Mouth Disease (FMD) Quadrivalent Vaccine',
  'Anthrax & Blackleg Dual Vaccine',
  'PPR (Peste des Petits Ruminants) Small Ruminant Vaccine',
  'Contagious Bovine Pleuropneumonia (CBPP) Vaccine',
  'Albendazole 2500mg Broad-Spectrum Dewormer',
  'Ivermectin 1% Injectable Parasiticide',
  'Oxytetracycline 20% L.A. Antibiotic',
  'Multivitamin & Amino Acid Booster',
];

export const HealthRecordModal: React.FC<HealthRecordModalProps> = ({ animal, isOpen, onClose }) => {
  const { addHealthRecord, t } = useApp();

  const [treatmentType, setTreatmentType] = useState<'vaccination' | 'deworming' | 'routine_check' | 'treatment' | 'antibiotic'>('vaccination');
  const [vaccineOrMedicine, setVaccineOrMedicine] = useState(COMMON_VACCINES[0]);
  const [administeredBy, setAdministeredBy] = useState('Dr. Getachew Bekele (DVM - MoA Certified)');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [nextDueDate, setNextDueDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vaccineOrMedicine.trim()) return;

    addHealthRecord({
      animalId: animal.id,
      date,
      treatmentType,
      vaccineOrMedicine,
      administeredBy,
      notes: notes.trim(),
      nextDueDate: nextDueDate || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center font-bold">
              <Syringe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-stone-900">{t('addHealthRecord')}</h2>
              <p className="text-xs text-stone-500">
                Animal: <strong className="text-stone-800">{animal.animalTag}</strong> ({animal.breed})
              </p>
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
        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs sm:text-sm">
          
          {/* Treatment Type */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              {t('treatmentType')} *
            </label>
            <select
              value={treatmentType}
              onChange={(e) => setTreatmentType(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 font-semibold text-stone-900 bg-white focus:ring-2 focus:ring-emerald-600"
            >
              <option value="vaccination">Vaccination (ክትባት)</option>
              <option value="deworming">Deworming (የሆድ ጥገኛ ትል ህክምና)</option>
              <option value="antibiotic">Antibiotic Treatment (የኢንፌክሽን ህክምና)</option>
              <option value="routine_check">Routine Veterinary Inspection</option>
              <option value="treatment">General Clinical Care</option>
            </select>
          </div>

          {/* Vaccine/Medicine */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              {t('vaccineOrMedicine')} *
            </label>
            <input
              type="text"
              list="vaccine-presets"
              required
              value={vaccineOrMedicine}
              onChange={(e) => setVaccineOrMedicine(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 font-medium focus:ring-2 focus:ring-emerald-600"
              placeholder="Enter or select vaccine/medication"
            />
            <datalist id="vaccine-presets">
              {COMMON_VACCINES.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </div>

          {/* Veterinarian / Administered By */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              {t('veterinarian')} *
            </label>
            <input
              type="text"
              required
              value={administeredBy}
              onChange={(e) => setAdministeredBy(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 font-medium focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                Treatment Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                {t('nextDueDate')}
              </label>
              <input
                type="date"
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Clinical Notes */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              {t('notes')}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 text-xs focus:ring-2 focus:ring-emerald-600"
              placeholder="Dosage, batch number, clinical observation notes..."
            />
          </div>

          {/* Actions */}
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
              className="px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold shadow-md shadow-emerald-950/20"
            >
              {t('save')}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
