import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal } from '../../types';
import { X, Scale, Calendar } from 'lucide-react';

interface WeightRecordModalProps {
  animal: Animal;
  isOpen: boolean;
  onClose: () => void;
}

export const WeightRecordModal: React.FC<WeightRecordModalProps> = ({ animal, isOpen, onClose }) => {
  const { addWeightRecord, t } = useApp();

  const [weightKg, setWeightKg] = useState<number>(animal.weightKg);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (weightKg <= 0) return;

    addWeightRecord({
      animalId: animal.id,
      date,
      weightKg: Number(weightKg),
      notes: notes.trim(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 my-8">
        
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-stone-900">{t('logWeight')}</h2>
              <p className="text-xs text-stone-500">
                Tag: <strong className="text-stone-800">{animal.animalTag}</strong> (Prev: {animal.weightKg} kg)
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              New Measurement ({t('kg')}) *
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.5"
                min="1"
                max="1500"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 font-extrabold text-stone-900 text-lg focus:ring-2 focus:ring-emerald-600"
              />
              <span className="absolute right-3 top-3 text-stone-400 font-bold">kg</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Measurement Date *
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
              {t('notes')}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 text-xs focus:ring-2 focus:ring-emerald-600"
              placeholder="e.g. Weigh scale check, fattening milestone..."
            />
          </div>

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
