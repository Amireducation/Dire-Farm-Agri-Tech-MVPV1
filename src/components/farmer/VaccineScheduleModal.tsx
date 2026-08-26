import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal, VaccineScheduleItem } from '../../types';
import { X, Syringe, Calendar, ShieldCheck, CheckCircle2, AlertTriangle, Clock, UserCheck } from 'lucide-react';

interface VaccineScheduleModalProps {
  animal?: Animal | null;
  existingSchedule?: VaccineScheduleItem | null;
  isOpen: boolean;
  onClose: () => void;
  isMarkingAdministered?: boolean;
}

const COMMON_ETHIOPIAN_VACCINES = [
  { diseaseName: 'Foot & Mouth Disease (FMD)', diseaseNameAm: 'የአፍና ሰኮና በሽታ (FMD)', vaccineName: 'FMD Quadrivalent O-A-SAT2 Inactivated', species: ['cattle'] },
  { diseaseName: 'Contagious Bovine Pleuropneumonia (CBPP)', diseaseNameAm: 'የከብቶች ሳንባ ነቀርሳ (CBPP)', vaccineName: 'CBPP Live T1/44 Vaccine', species: ['cattle'] },
  { diseaseName: 'Peste des Petits Ruminants (PPR)', diseaseNameAm: 'የአነስተኛ እንስሳት ቸነፈር (PPR)', vaccineName: 'PPR Attenuated Vaccine', species: ['goat', 'sheep'] },
  { diseaseName: 'Sheep & Goat Pox', diseaseNameAm: 'የበግ እና ፍየል ፈንጣጣ', vaccineName: 'Capripox Live Vaccine', species: ['goat', 'sheep'] },
  { diseaseName: 'Lumpy Skin Disease (LSD)', diseaseNameAm: 'የቆዳ እባጭ በሽታ (LSD)', vaccineName: 'Neethling Strain Live Vaccine', species: ['cattle'] },
  { diseaseName: 'Anthrax', diseaseNameAm: 'አባሰንጋ (Anthrax)', vaccineName: 'Sterne Strain Live Spore Vaccine', species: ['cattle', 'goat', 'sheep'] },
  { diseaseName: 'Blackleg (Clostridial)', diseaseNameAm: 'የጡንቻ እብጠት (Blackleg)', vaccineName: 'Clostridium Chauvoei Bacterin', species: ['cattle', 'sheep'] },
  { diseaseName: 'Broad-Spectrum Deworming', diseaseNameAm: 'የሆድ ዕቃ ጥገኛ ትላትል ህክምና', vaccineName: 'Albendazole / Ivermectin Oral Suspension', species: ['cattle', 'goat', 'sheep'] },
];

export const VaccineScheduleModal: React.FC<VaccineScheduleModalProps> = ({
  animal,
  existingSchedule,
  isOpen,
  onClose,
  isMarkingAdministered = false,
}) => {
  const { addVaccineSchedule, administerVaccineSchedule, animals, currentUser, language, t } = useApp();

  const selectedAnimal = animal || (existingSchedule ? animals.find((a) => a.id === existingSchedule.animalId) : null) || animals[0];

  const [animalId, setAnimalId] = useState<string>(selectedAnimal?.id || '');
  const [selectedDiseaseIdx, setSelectedDiseaseIdx] = useState<number>(0);
  const [customDiseaseName, setCustomDiseaseName] = useState<string>('');
  const [customVaccineName, setCustomVaccineName] = useState<string>('');
  const [scheduledDate, setScheduledDate] = useState<string>(
    existingSchedule?.scheduledDate || new Date().toISOString().split('T')[0]
  );
  const [administeredBy, setAdministeredBy] = useState<string>(
    existingSchedule?.administeredBy || currentUser.fullName
  );
  const [batchNumber, setBatchNumber] = useState<string>(
    existingSchedule?.batchNumber || `ETH-VAX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [completedDate, setCompletedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState<string>(existingSchedule?.notes || '');

  if (!isOpen) return null;

  const currentAnimal = animals.find((a) => a.id === animalId) || selectedAnimal;

  // Filter recommendations matching species
  const relevantVaccines = COMMON_ETHIOPIAN_VACCINES.filter(
    (v) => !currentAnimal || v.species.includes(currentAnimal.species)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isMarkingAdministered && existingSchedule) {
      administerVaccineSchedule(existingSchedule.id, {
        administeredBy,
        batchNumber,
        completedDate,
        notes,
      });
    } else {
      const selectedDef = relevantVaccines[selectedDiseaseIdx] || COMMON_ETHIOPIAN_VACCINES[0];
      const diseaseName = customDiseaseName.trim() || selectedDef.diseaseName;
      const diseaseNameAm = selectedDef.diseaseNameAm;
      const vaccineName = customVaccineName.trim() || selectedDef.vaccineName;

      addVaccineSchedule({
        animalId: currentAnimal.id,
        animalTag: currentAnimal.animalTag,
        species: currentAnimal.species,
        diseaseName,
        diseaseNameAm,
        vaccineName,
        scheduledDate,
        status: 'scheduled',
        notes,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-stone-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 my-8 text-stone-900 dark:text-stone-100">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 flex items-center justify-center">
              <Syringe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                {isMarkingAdministered
                  ? language === 'am' ? 'ክትባት መሰጠቱን አረጋግጥ' : 'Confirm Vaccine Administration'
                  : language === 'am' ? 'አዲስ የክትባት መርሃ-ግብር አዘጋጅ' : 'Schedule Livestock Vaccination'}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {currentAnimal ? `${currentAnimal.animalTag} • ${currentAnimal.breed}` : 'National MoA Veterinary Protocol'}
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
          
          {/* Target Animal Selector */}
          {!animal && !existingSchedule && (
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                {language === 'am' ? 'የሚከተበው እንስሳ' : 'Target Livestock'}
              </label>
              <select
                value={animalId}
                onChange={(e) => setAnimalId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none"
              >
                {animals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.animalTag} — {a.breed} ({t(a.species)}) [{t(a.healthStatus)}]
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Disease and Vaccine Selector if new */}
          {!isMarkingAdministered && (
            <>
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                  {language === 'am' ? 'የበሽታ ዓይነት (MoA Priority Diseases)' : 'Disease / Immunization Protocol'}
                </label>
                <select
                  value={selectedDiseaseIdx}
                  onChange={(e) => setSelectedDiseaseIdx(parseInt(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none"
                >
                  {relevantVaccines.map((v, idx) => (
                    <option key={idx} value={idx}>
                      {language === 'am' ? v.diseaseNameAm : v.diseaseName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 rounded-xl bg-sky-50/60 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/40 text-xs space-y-1">
                <div className="text-sky-900 dark:text-sky-300 font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>{relevantVaccines[selectedDiseaseIdx]?.vaccineName || 'Selected Vaccine'}</span>
                </div>
                <p className="text-stone-500 dark:text-stone-400 text-[11px]">
                  Ministry of Agriculture certified bi-annual immunization requirement.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
                  {language === 'am' ? 'የሚሰጥበት ቀን' : 'Scheduled Target Date'}
                </label>
                <input
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>
            </>
          )}

          {/* Administering Mode Details */}
          {isMarkingAdministered && (
            <div className="space-y-3 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {existingSchedule?.diseaseName} — {existingSchedule?.vaccineName}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {language === 'am' ? 'የተሰጠበት ቀን' : 'Administered Date'}
                  </label>
                  <input
                    type="date"
                    required
                    value={completedDate}
                    onChange={(e) => setCompletedDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {language === 'am' ? 'የክትባት ባች ቁጥር (Batch #)' : 'Vaccine Batch / Lot #'}
                  </label>
                  <input
                    type="text"
                    required
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {language === 'am' ? 'የክትባት ሰጪው ስም / ዶክተር' : 'Administered By (DVM / Tech)'}
                </label>
                <input
                  type="text"
                  required
                  value={administeredBy}
                  onChange={(e) => setAdministeredBy(e.target.value)}
                  placeholder="Dr. Mohammed Ahmed (DVM)"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium"
                />
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1.5">
              {language === 'am' ? 'ተጨማሪ ማስታወሻ' : 'Veterinary Notes / Observations'}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Seasonal booster before wet season migration..."
              className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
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
              className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold shadow-md transition-colors flex items-center gap-2"
            >
              <Syringe className="w-4 h-4" />
              <span>
                {isMarkingAdministered
                  ? language === 'am' ? 'ተሰጥቷል ብለህ መዝግብ' : 'Confirm Administered'
                  : language === 'am' ? 'መርሃ-ግብር መዝግብ' : 'Save Vaccine Schedule'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
