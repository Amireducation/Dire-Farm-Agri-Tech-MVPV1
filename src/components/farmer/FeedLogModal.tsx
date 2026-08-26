import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal, FeedType } from '../../types';
import { X, Utensils, Calendar, DollarSign, Scale, User, FileText } from 'lucide-react';

interface FeedLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetAnimal?: Animal | null;
}

export const FeedLogModal: React.FC<FeedLogModalProps> = ({ isOpen, onClose, targetAnimal }) => {
  const { animals, addFeedRecord, currentUser, currentRole, t, language } = useApp();

  const userAnimals = currentRole === 'admin' ? animals : animals.filter((a) => a.ownerId === currentUser.id);

  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(targetAnimal?.id || (userAnimals[0]?.id ?? ''));
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [feedType, setFeedType] = useState<FeedType>('concentrate');
  const [quantityKg, setQuantityKg] = useState<number>(5.0);
  const [costEtb, setCostEtb] = useState<number>(150);
  const [fedBy, setFedBy] = useState<string>(currentUser.fullName);
  const [notes, setNotes] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const animal = userAnimals.find((a) => a.id === selectedAnimalId);

    const feedAmharicNames: Record<FeedType, string> = {
      alfalfa: 'አልፋልፋ (የተመረጠ ሳር)',
      teff_straw: 'የጤፍ ጭድ',
      concentrate: 'የተቀነባበረ ማጎሪያ መኖ',
      mineral_block: 'የማዕድን ጨው ማላሻ',
      cottonseed_cake: 'የጥጥ ፍሬ ፋጉሎ',
      silage: 'የታመቀ የበቆሎ ሳይሌጅ',
      green_pasture: 'የተፈጥሮ ግጦሽ',
    };

    addFeedRecord({
      farmId: currentUser.farmName ? `farm-${currentUser.id.slice(-4)}` : 'farm-001',
      animalId: animal?.id,
      animalTag: animal?.animalTag || 'Herd Batch',
      date,
      feedType,
      feedTypeAm: feedAmharicNames[feedType],
      quantityKg: Number(quantityKg),
      costEtb: Number(costEtb),
      fedBy,
      notes,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden text-stone-100 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-stone-800 flex items-center justify-between bg-stone-900/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-100">
                {language === 'am' ? 'የመኖ አጠቃቀም መመዝገቢያ' : 'Log Feed Consumption'}
              </h2>
              <p className="text-xs text-stone-400">
                {targetAnimal ? `Animal: ${targetAnimal.animalTag} (${targetAnimal.breed})` : 'Record daily nutrition & feed expenditure'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Target Animal / Batch */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1">
              {language === 'am' ? 'የእንስሳው መለያ ቁጥር' : 'Select Livestock Target'}
            </label>
            <select
              value={selectedAnimalId}
              onChange={(e) => setSelectedAnimalId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-200 text-sm focus:outline-none focus:border-amber-500"
            >
              <option value="">-- {language === 'am' ? 'ጠቅላላ መንጋ / ቡድን' : 'Entire Herd / Batch'} --</option>
              {userAnimals.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.animalTag} — {a.breed} ({a.weightKg} kg)
                </option>
              ))}
            </select>
          </div>

          {/* Date & Feed Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'am' ? 'ቀን' : 'Feeding Date'}</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-200 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1 flex items-center gap-1">
                <Utensils className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'am' ? 'የመኖ አይነት' : 'Feed Type'}</span>
              </label>
              <select
                value={feedType}
                onChange={(e) => setFeedType(e.target.value as FeedType)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-200 text-sm focus:outline-none focus:border-amber-500"
              >
                <option value="concentrate">Concentrate (የተቀነባበረ ማጎሪያ)</option>
                <option value="alfalfa">Alfalfa / Lucerne (አልፋልፋ)</option>
                <option value="teff_straw">Teff Straw (የጤፍ ጭድ)</option>
                <option value="cottonseed_cake">Cottonseed Cake (የጥጥ ፋጉሎ)</option>
                <option value="silage">Corn Silage (የበቆሎ ሳይሌጅ)</option>
                <option value="mineral_block">Mineral Salt Block (የጨው ማላሻ)</option>
                <option value="green_pasture">Pasture Grazing (የተፈጥሮ ግጦሽ)</option>
              </select>
            </div>
          </div>

          {/* Quantity & Cost */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1 flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'am' ? 'መጠን (በኪሎ ግራም)' : 'Quantity (kg)'}</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={quantityKg}
                onChange={(e) => setQuantityKg(parseFloat(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-200 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span>{language === 'am' ? 'ወጪ (በብር)' : 'Feed Cost (ETB)'}</span>
              </label>
              <input
                type="number"
                min="0"
                required
                value={costEtb}
                onChange={(e) => setCostEtb(parseFloat(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-200 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Administered By */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-stone-400" />
              <span>{language === 'am' ? 'የመገበው ባለሙያ' : 'Feed Handler / Person in Charge'}</span>
            </label>
            <input
              type="text"
              required
              value={fedBy}
              onChange={(e) => setFedBy(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-200 text-sm focus:outline-none focus:border-amber-500"
              placeholder="e.g. Tariku Mengesha"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-stone-400" />
              <span>{language === 'am' ? 'ማስታወሻ / አስተያየት' : 'Observations & Ration Notes'}</span>
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-200 text-sm focus:outline-none focus:border-amber-500 resize-none"
              placeholder={language === 'am' ? 'የመኖ ተቀባይነት ወይም ልዩ ሁኔታ...' : 'Feed intake response, supplements added, etc.'}
            />
          </div>

          {/* Buttons */}
          <div className="pt-3 border-t border-stone-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-lg shadow-amber-950/40 transition-colors"
            >
              {language === 'am' ? 'መዝግብ' : 'Save Feed Record'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
