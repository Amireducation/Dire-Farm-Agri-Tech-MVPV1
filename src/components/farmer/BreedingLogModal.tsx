import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal, BreedingRecord } from '../../types';
import { X, Heart, Sparkles, Calendar, UserCheck, Activity, CheckCircle2, AlertCircle } from 'lucide-react';

interface BreedingLogModalProps {
  animal: Animal;
  existingRecord?: BreedingRecord | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BreedingLogModal: React.FC<BreedingLogModalProps> = ({
  animal,
  existingRecord,
  isOpen,
  onClose,
}) => {
  const { addBreedingRecord, updateBreedingRecord, animals, currentUser, language, t } = useApp();

  const [damId, setDamId] = useState<string>(existingRecord?.damId || (animal.gender === 'female' ? animal.id : ''));
  const [damTag, setDamTag] = useState<string>(existingRecord?.damTag || (animal.gender === 'female' ? animal.animalTag : ''));
  const [sireTag, setSireTag] = useState<string>(existingRecord?.sireTag || (animal.gender === 'male' ? `${animal.animalTag} (In-Herd Sire)` : ''));
  const [breedingType, setBreedingType] = useState<BreedingRecord['breedingType']>(existingRecord?.breedingType || 'artificial_insemination');
  const [inseminationDate, setInseminationDate] = useState<string>(existingRecord?.inseminationDate || new Date().toISOString().split('T')[0]);
  const [pregnancyCheckStatus, setPregnancyCheckStatus] = useState<BreedingRecord['pregnancyCheckStatus']>(existingRecord?.pregnancyCheckStatus || 'pending_check');
  const [checkDate, setCheckDate] = useState<string>(existingRecord?.checkDate || '');
  const [expectedDueDate, setExpectedDueDate] = useState<string>(() => {
    if (existingRecord?.expectedDueDate) return existingRecord.expectedDueDate;
    // Calculate typical gestation: ~283 days for cattle, ~150 days for sheep/goats
    const insDate = new Date();
    const gestationDays = animal.species === 'cattle' ? 283 : 150;
    insDate.setDate(insDate.getDate() + gestationDays);
    return insDate.toISOString().split('T')[0];
  });
  const [technicianName, setTechnicianName] = useState<string>(existingRecord?.technicianName || currentUser.fullName);
  const [notes, setNotes] = useState<string>(existingRecord?.notes || '');
  const [actualDeliveryDate, setActualDeliveryDate] = useState<string>(existingRecord?.actualDeliveryDate || '');
  const [offspringCount, setOffspringCount] = useState<number>(existingRecord?.offspringCount || 1);
  const [offspringTagsStr, setOffspringTagsStr] = useState<string>(existingRecord?.offspringTags?.join(', ') || '');

  if (!isOpen) return null;

  // Handle gestation auto-calculation on date change
  const handleInseminationDateChange = (newDateStr: string) => {
    setInseminationDate(newDateStr);
    try {
      const d = new Date(newDateStr);
      if (!isNaN(d.getTime())) {
        const gestationDays = animal.species === 'cattle' ? 283 : 150;
        d.setDate(d.getDate() + gestationDays);
        setExpectedDueDate(d.toISOString().split('T')[0]);
      }
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const offspringTags = offspringTagsStr
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    if (existingRecord) {
      updateBreedingRecord(existingRecord.id, {
        damId,
        damTag,
        sireTag,
        breedingType,
        inseminationDate,
        pregnancyCheckStatus,
        checkDate: checkDate || undefined,
        expectedDueDate: expectedDueDate || undefined,
        actualDeliveryDate: actualDeliveryDate || undefined,
        offspringCount: pregnancyCheckStatus === 'calved_delivered' ? offspringCount : undefined,
        offspringTags: offspringTags.length > 0 ? offspringTags : undefined,
        technicianName,
        notes,
      });
    } else {
      addBreedingRecord({
        damId,
        damTag: damTag || animal.animalTag,
        sireTag,
        breedingType,
        inseminationDate,
        pregnancyCheckStatus,
        checkDate: checkDate || undefined,
        expectedDueDate: expectedDueDate || undefined,
        actualDeliveryDate: actualDeliveryDate || undefined,
        offspringCount: pregnancyCheckStatus === 'calved_delivered' ? offspringCount : undefined,
        offspringTags: offspringTags.length > 0 ? offspringTags : undefined,
        technicianName,
        notes,
      });
    }

    onClose();
  };

  // Female animals for Dam selection if needed
  const availableFemales = animals.filter((a) => a.gender === 'female');
  const availableMales = animals.filter((a) => a.gender === 'male');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-stone-900 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 my-8 text-stone-900 dark:text-stone-100">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-400 flex items-center justify-center">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                {existingRecord
                  ? language === 'am' ? 'የእርባታ መዝገብ አስተካክል' : 'Edit Breeding & Insemination Log'
                  : language === 'am' ? 'አዲስ የእርባታ ሂደት መዝግብ' : 'Log Breeding & Insemination Cycle'}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {animal.animalTag} • {animal.breed} ({t(animal.gender)})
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
          
          {/* Breeding Type & Insemination Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                {language === 'am' ? 'የእርባታ ዘዴ' : 'Breeding Method'}
              </label>
              <select
                value={breedingType}
                onChange={(e) => setBreedingType(e.target.value as BreedingRecord['breedingType'])}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-pink-500 focus:outline-none"
              >
                <option value="artificial_insemination">
                  {language === 'am' ? 'ሰው ሰራሽ ማዳቀል (AI - Artificial Insemination)' : 'Artificial Insemination (AI Semen)'}
                </option>
                <option value="natural">
                  {language === 'am' ? 'ተፈጥሯዊ ማዳቀል (Natural Mating)' : 'Natural Mating (Live Sire)'}
                </option>
                <option value="embryo_transfer">
                  {language === 'am' ? 'ፅንስ ማዛወር (Embryo Transfer)' : 'Embryo Transfer'}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                {language === 'am' ? 'የተዳቀለበት / የተከተተበት ቀን' : 'Service / Insemination Date'}
              </label>
              <input
                type="date"
                required
                value={inseminationDate}
                onChange={(e) => handleInseminationDateChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-pink-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Dam and Sire Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                {language === 'am' ? 'እናት እንስሳ (Dam ID)' : 'Dam (Mother Ear Tag)'}
              </label>
              {availableFemales.length > 0 ? (
                <div className="flex gap-2">
                  <select
                    value={damTag}
                    onChange={(e) => {
                      setDamTag(e.target.value);
                      const match = animals.find((a) => a.animalTag === e.target.value);
                      if (match) setDamId(match.id);
                    }}
                    className="flex-1 px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-pink-500 focus:outline-none"
                  >
                    <option value={animal.animalTag}>{animal.animalTag} ({animal.breed})</option>
                    {availableFemales
                      .filter((f) => f.animalTag !== animal.animalTag)
                      .map((f) => (
                        <option key={f.id} value={f.animalTag}>
                          {f.animalTag} ({f.breed})
                        </option>
                      ))}
                  </select>
                </div>
              ) : (
                <input
                  type="text"
                  required
                  value={damTag}
                  onChange={(e) => setDamTag(e.target.value)}
                  placeholder="e.g. ET-DIR-2026-105"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-pink-500 focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                {language === 'am' ? 'አባት / የዘር ኮድ (Sire Tag / Semen Straw)' : 'Sire Tag / Pedigree Straw #'}
              </label>
              <input
                type="text"
                required
                value={sireTag}
                onChange={(e) => setSireTag(e.target.value)}
                placeholder="e.g. ET-DIR-2026-101 (Boran Elite Sire)"
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-pink-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Pregnancy Status & Expected Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-xl bg-pink-50/50 dark:bg-pink-950/20 border border-pink-100 dark:border-pink-900/30">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                {language === 'am' ? 'የእርግዝና ምርመራ ሁኔታ' : 'Pregnancy Check Status'}
              </label>
              <select
                value={pregnancyCheckStatus}
                onChange={(e) => setPregnancyCheckStatus(e.target.value as BreedingRecord['pregnancyCheckStatus'])}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-pink-500 focus:outline-none"
              >
                <option value="pending_check">
                  {language === 'am' ? 'ምርመራ በመጠባበቅ ላይ (Pending Check)' : 'Pending Vet Check (45-60 Days)'}
                </option>
                <option value="confirmed_pregnant">
                  {language === 'am' ? 'እርግዝና የተረጋገጠ (Confirmed Pregnant)' : 'Confirmed Pregnant'}
                </option>
                <option value="not_pregnant">
                  {language === 'am' ? 'እርግዝና የለም (Not Pregnant / Open)' : 'Not Pregnant / Open'}
                </option>
                <option value="calved_delivered">
                  {language === 'am' ? 'የወለደች / ጥጃ የተገኘ (Calved / Delivered)' : 'Calved / Delivered'}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>{language === 'am' ? 'የሚወልዱበት ግምታዊ ቀን' : 'Calculated Due Date'}</span>
                <span className="text-[10px] text-pink-600 dark:text-pink-400 font-semibold lowercase">
                  (~{animal.species === 'cattle' ? '283d' : '150d'})
                </span>
              </label>
              <input
                type="date"
                value={expectedDueDate}
                onChange={(e) => setExpectedDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-pink-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Calved Details if Delivered */}
          {pregnancyCheckStatus === 'calved_delivered' && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
                <Sparkles className="w-4 h-4" />
                <span>{language === 'am' ? 'የተወለደው ጥጃ / ግልገል መረጃ' : 'Delivery & Offspring Information'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {language === 'am' ? 'የተወለደበት ቀን' : 'Actual Delivery Date'}
                  </label>
                  <input
                    type="date"
                    value={actualDeliveryDate}
                    onChange={(e) => setActualDeliveryDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {language === 'am' ? 'የጥጃ / ግልገል ብዛት' : 'Offspring Count'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={offspringCount}
                    onChange={(e) => setOffspringCount(parseInt(e.target.value) || 1)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {language === 'am' ? 'የጆሮ መለያ ቁጥሮች' : 'New Tag(s) (Comma separated)'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ET-DIR-2026-CALF-01"
                    value={offspringTagsStr}
                    onChange={(e) => setOffspringTagsStr(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Technician & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                {language === 'am' ? 'ባለሙያ / ዶክተር' : 'Inseminator / DVM Technician'}
              </label>
              <input
                type="text"
                required
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                placeholder="Dr. Getachew Bekele (DVM)"
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-pink-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                {language === 'am' ? 'ማስታወሻ' : 'Clinical / Ultrasound Notes'}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ultrasound confirmed single fetus, good motility..."
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-pink-500 focus:outline-none"
              />
            </div>
          </div>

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
              className="px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold shadow-md transition-colors flex items-center gap-2"
            >
              <Heart className="w-4 h-4" />
              <span>{existingRecord ? t('save') : language === 'am' ? 'መዝግብ' : 'Record Breeding'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
