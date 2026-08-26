import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal, BreedingRecord, VaccineScheduleItem } from '../../types';
import { HealthRecordModal } from './HealthRecordModal';
import { WeightRecordModal } from './WeightRecordModal';
import { BreedingLogModal } from './BreedingLogModal';
import { VaccineScheduleModal } from './VaccineScheduleModal';
import { QuarantineModal } from './QuarantineModal';
import { AnimalPassportModal } from './AnimalPassportModal';
import {
  X,
  Tag,
  Calendar,
  Scale,
  Activity,
  Syringe,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Award,
  CheckCircle,
  Zap,
  Heart,
  ShieldAlert,
  Plus,
  QrCode,
  FileDown,
  Clock,
  AlertTriangle,
  Layers,
  ChevronRight,
} from 'lucide-react';

interface AnimalDetailModalProps {
  animal: Animal | null;
  isOpen: boolean;
  onClose: () => void;
  onListForSale?: (animal: Animal) => void;
}

export const AnimalDetailModal: React.FC<AnimalDetailModalProps> = ({
  animal,
  isOpen,
  onClose,
  onListForSale,
}) => {
  const {
    healthRecords,
    weightRecords,
    breedingRecords,
    vaccineSchedules,
    quarantineLogs,
    quickListAnimalForSale,
    t,
    language,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'breeding' | 'vaccines' | 'weights' | 'quarantine'>('overview');

  // Modals state
  const [isHealthModalOpen, setIsHealthModalOpen] = useState(false);
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [isBreedingModalOpen, setIsBreedingModalOpen] = useState(false);
  const [selectedBreedingRecord, setSelectedBreedingRecord] = useState<BreedingRecord | null>(null);
  const [isVaccineModalOpen, setIsVaccineModalOpen] = useState(false);
  const [selectedVaccineSchedule, setSelectedVaccineSchedule] = useState<VaccineScheduleItem | null>(null);
  const [isMarkingVaccineAdministered, setIsMarkingVaccineAdministered] = useState(false);
  const [isQuarantineModalOpen, setIsQuarantineModalOpen] = useState(false);
  const [isPassportModalOpen, setIsPassportModalOpen] = useState(false);

  if (!isOpen || !animal) return null;

  const handleQuickSell = () => {
    quickListAnimalForSale(animal.id, animal.sellingPrice);
    onClose();
  };

  const animalHealthRecords = healthRecords
    .filter((h) => h.animalId === animal.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const animalWeightRecords = weightRecords
    .filter((w) => w.animalId === animal.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const animalBreedingRecords = breedingRecords
    .filter((b) => b.damId === animal.id || b.damTag === animal.animalTag)
    .sort((a, b) => new Date(b.inseminationDate).getTime() - new Date(a.inseminationDate).getTime());

  const animalVaccineSchedules = vaccineSchedules
    .filter((v) => v.animalId === animal.id)
    .sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime());

  const animalQuarantineLogs = quarantineLogs
    .filter((q) => q.animalId === animal.id)
    .sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());

  // Calculate ADG (Average Daily Gain)
  let adgValue = '0.42 kg/d';
  if (animalWeightRecords.length >= 2) {
    const first = animalWeightRecords[0];
    const last = animalWeightRecords[animalWeightRecords.length - 1];
    const days = Math.max(
      1,
      Math.round(
        (new Date(last.date).getTime() - new Date(first.date).getTime()) / (1000 * 3600 * 24)
      )
    );
    const gain = last.weightKg - first.weightKg;
    if (days > 0 && gain > 0) {
      adgValue = `${(gain / days).toFixed(2)} kg/d`;
    }
  }

  // Calculate age in months
  const birthDateObj = new Date(animal.birthDate);
  const now = new Date();
  const ageMonths = Math.max(
    1,
    (now.getFullYear() - birthDateObj.getFullYear()) * 12 +
      (now.getMonth() - birthDateObj.getMonth())
  );

  const getHealthBadge = () => {
    switch (animal.healthStatus) {
      case 'healthy':
        return { label: t('healthy'), bg: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' };
      case 'treatment':
        return { label: t('treatment'), bg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800' };
      case 'quarantine':
        return { label: t('quarantine'), bg: 'bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-300 border-rose-300 dark:border-rose-800' };
      default:
        return { label: t('vaccinated'), bg: 'bg-sky-100 dark:bg-sky-950/60 text-sky-900 dark:text-sky-300 border-sky-300 dark:border-sky-800' };
    }
  };

  const badge = getHealthBadge();

  // Active Pregnancy check
  const activePregnancy = animalBreedingRecords.find(
    (b) => b.pregnancyCheckStatus === 'confirmed_pregnant'
  );

  // Gestation progress calculation
  let gestationProgressPercent = 0;
  let daysRemaining = 0;
  if (activePregnancy && activePregnancy.inseminationDate && activePregnancy.expectedDueDate) {
    const start = new Date(activePregnancy.inseminationDate).getTime();
    const end = new Date(activePregnancy.expectedDueDate).getTime();
    const current = new Date().getTime();
    const totalDuration = Math.max(1, end - start);
    const elapsed = Math.max(0, current - start);
    gestationProgressPercent = Math.min(100, Math.round((elapsed / totalDuration) * 100));
    daysRemaining = Math.max(0, Math.round((end - current) / (1000 * 3600 * 24)));
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/70 backdrop-blur-xs overflow-y-auto">
        <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-4xl w-full p-5 sm:p-7 shadow-2xl border border-stone-200 dark:border-stone-800 my-6 text-stone-900 dark:text-stone-100 transition-colors">
          
          {/* Top Bar Header */}
          <div className="flex items-start justify-between pb-4 border-b border-stone-100 dark:border-stone-800">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 flex items-center justify-center font-black text-lg shrink-0">
                <Tag className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black text-stone-950 dark:text-white tracking-tight font-mono">
                    {animal.animalTag}
                  </h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.bg}`}>
                    {badge.label}
                  </span>
                  {animal.isListedForSale && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                      {t('alreadyListed')}
                    </span>
                  )}
                  {activePregnancy && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-pink-100 dark:bg-pink-950 text-pink-900 dark:text-pink-300 border border-pink-300 dark:border-pink-800 flex items-center gap-1">
                      <Heart className="w-3 h-3 fill-pink-500 text-pink-500" />
                      <span>{language === 'am' ? 'እርጉዝ' : 'Pregnant'}</span>
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-medium mt-0.5">
                  {animal.breed} ({animal.breedAm || 'ኢትዮጵያ'}) • {t(animal.species)} ({t(animal.gender)})
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPassportModalOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-bold transition-colors"
                title="View and print Government Livestock Passport"
              >
                <QrCode className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Digital Passport</span>
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto py-3 border-b border-stone-200 dark:border-stone-800 scrollbar-none text-xs font-bold">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'አጠቃላይ መረጃ' : 'Overview & Vitals'}</span>
            </button>

            <button
              onClick={() => setActiveTab('breeding')}
              className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'breeding'
                  ? 'bg-pink-700 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'እርባታና ዘር' : 'Breeding & Pedigree'}</span>
              {animalBreedingRecords.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">
                  {animalBreedingRecords.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('vaccines')}
              className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'vaccines'
                  ? 'bg-sky-700 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Syringe className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'ክትባትና ህክምና' : 'Vaccines & Health'}</span>
              {animalVaccineSchedules.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">
                  {animalVaccineSchedules.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('weights')}
              className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'weights'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'ክብደትና እድገት' : 'Weight & ADG'}</span>
            </button>

            <button
              onClick={() => setActiveTab('quarantine')}
              className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'quarantine'
                  ? 'bg-rose-700 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'ለይቶ ማቆያ' : 'Biosecurity & Quarantine'}</span>
              {animal.healthStatus === 'quarantine' && (
                <span className="ml-1 w-2 h-2 rounded-full bg-rose-400 animate-pulse"></span>
              )}
            </button>
          </div>

          {/* TAB 1: OVERVIEW & VITALS */}
          {activeTab === 'overview' && (
            <div className="space-y-5 pt-4">
              
              {/* Quick Metrics Bento Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800">
                  <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-[11px] font-bold uppercase mb-1">
                    <Scale className="w-3.5 h-3.5 text-amber-600" />
                    <span>{t('weight')}</span>
                  </div>
                  <p className="text-xl font-extrabold text-stone-900 dark:text-white">{animal.weightKg} {t('kg')}</p>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                    ADG: {adgValue}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800">
                  <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-[11px] font-bold uppercase mb-1">
                    <Calendar className="w-3.5 h-3.5 text-sky-600" />
                    <span>{t('age')}</span>
                  </div>
                  <p className="text-xl font-extrabold text-stone-900 dark:text-white">{ageMonths} {t('months')}</p>
                  <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-0.5">
                    Born: {animal.birthDate}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800">
                  <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-[11px] font-bold uppercase mb-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{t('healthStatus')}</span>
                  </div>
                  <p className="text-base font-extrabold capitalize text-stone-900 dark:text-white">{badge.label}</p>
                  <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-0.5">
                    {animalHealthRecords.length} clinical logs
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800">
                  <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-[11px] font-bold uppercase mb-1">
                    <Award className="w-3.5 h-3.5 text-pink-600" />
                    <span>Est. Market Value</span>
                  </div>
                  <p className="text-xl font-extrabold text-stone-900 dark:text-white">
                    ETB {(animal.sellingPrice || animal.weightKg * 160).toLocaleString()}
                  </p>
                  <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-0.5">
                    {animal.isListedForSale ? 'Active Listing' : 'Farm Asset'}
                  </p>
                </div>
              </div>

              {/* Active Gestation Alert if Pregnant */}
              {activePregnancy && (
                <div className="p-4 rounded-2xl bg-pink-50 dark:bg-pink-950/30 border border-pink-200 dark:border-pink-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-pink-900 dark:text-pink-300 font-bold text-xs">
                      <Heart className="w-4 h-4 text-pink-600 fill-pink-600" />
                      <span>Active Gestation: Sire {activePregnancy.sireTag}</span>
                    </div>
                    <span className="text-xs font-black text-pink-700 dark:text-pink-400">
                      {daysRemaining} Days to Expected Calving ({activePregnancy.expectedDueDate})
                    </span>
                  </div>
                  <div className="w-full bg-pink-200 dark:bg-pink-900/60 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-pink-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${gestationProgressPercent}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Quick Actions Row */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  onClick={() => setIsHealthModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Treatment</span>
                </button>

                <button
                  onClick={() => setIsWeightModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Log Weight</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedBreedingRecord(null);
                    setIsBreedingModalOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-800 dark:text-pink-300 hover:bg-pink-200 dark:hover:bg-pink-900 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>Log Breeding</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedVaccineSchedule(null);
                    setIsMarkingVaccineAdministered(false);
                    setIsVaccineModalOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-900 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Syringe className="w-3.5 h-3.5" />
                  <span>Schedule Vaccine</span>
                </button>

                <button
                  onClick={() => setIsQuarantineModalOpen(true)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    animal.healthStatus === 'quarantine'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 hover:bg-rose-200'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{animal.healthStatus === 'quarantine' ? 'Clear Quarantine' : 'Quarantine'}</span>
                </button>

                <button
                  onClick={() => setIsPassportModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Digital Passport</span>
                </button>
              </div>

            </div>
          )}

          {/* TAB 2: BREEDING & PEDIGREE */}
          {activeTab === 'breeding' && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                    {language === 'am' ? 'የእርባታ እና የዘር ሐረግ ታሪክ' : 'Genealogy & Reproductive Performance'}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Track artificial insemination cycles, sire straws, pregnancy checks, and calving deliveries.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedBreedingRecord(null);
                    setIsBreedingModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'am' ? 'አዲስ እርባታ መዝግብ' : '+ Log Breeding Cycle'}</span>
                </button>
              </div>

              {animalBreedingRecords.length > 0 ? (
                <div className="space-y-3">
                  {animalBreedingRecords.map((record) => (
                    <div
                      key={record.id}
                      className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80 space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase ${
                            record.pregnancyCheckStatus === 'confirmed_pregnant'
                              ? 'bg-pink-100 text-pink-800 border border-pink-300'
                              : record.pregnancyCheckStatus === 'calved_delivered'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : record.pregnancyCheckStatus === 'not_pregnant'
                              ? 'bg-stone-200 text-stone-700'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}>
                            {record.pregnancyCheckStatus.replace('_', ' ')}
                          </span>
                          <span className="font-bold text-stone-900 dark:text-white capitalize">
                            Method: {record.breedingType.replace('_', ' ')}
                          </span>
                        </div>
                        <span className="text-stone-500 dark:text-stone-400">
                          Inseminated: {record.inseminationDate}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 py-2 border-t border-stone-200 dark:border-stone-700">
                        <div>
                          <span className="text-[10px] font-bold text-stone-400 uppercase">Sire Pedigree</span>
                          <p className="font-semibold text-stone-800 dark:text-stone-200">{record.sireTag || 'Natural Mating Bull'}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-stone-400 uppercase">Expected Due Date</span>
                          <p className="font-semibold text-pink-700 dark:text-pink-400">{record.expectedDueDate || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-stone-400 uppercase">Technician / Vet</span>
                          <p className="font-semibold text-stone-800 dark:text-stone-200">{record.technicianName || 'DVM Staff'}</p>
                        </div>
                      </div>

                      {record.notes && (
                        <p className="text-stone-600 dark:text-stone-400 italic bg-white dark:bg-stone-900 p-2 rounded-lg border border-stone-200 dark:border-stone-800">
                          "{record.notes}"
                        </p>
                      )}

                      {record.offspringTags && record.offspringTags.length > 0 && (
                        <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold">
                          <span>Offspring Tag(s):</span>
                          {record.offspringTags.map((tag, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-mono text-[11px]">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-dashed border-stone-300 dark:border-stone-700 text-stone-500">
                  <Heart className="w-8 h-8 text-pink-400 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-semibold">No breeding cycles recorded yet for {animal.animalTag}.</p>
                  <p className="text-[11px] text-stone-400 mt-1">
                    Click "+ Log Breeding Cycle" to track artificial insemination or natural mating.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VACCINES & HEALTH */}
          {activeTab === 'vaccines' && (
            <div className="space-y-4 pt-4">
              
              {/* Scheduled Calendar */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                    {language === 'am' ? 'የክትባት መርሃ-ግብር እና የቀጠሮ ቀን መቁጠሪያ' : 'Immunization Schedule & Protocol'}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    National Ministry of Agriculture disease prevention courses (FMD, CBPP, PPR, LSD, Anthrax).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedVaccineSchedule(null);
                      setIsMarkingVaccineAdministered(false);
                      setIsVaccineModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Schedule Booster</span>
                  </button>
                </div>
              </div>

              {/* Schedules Table */}
              <div className="space-y-2.5">
                {animalVaccineSchedules.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                          item.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : item.status === 'overdue'
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}>
                          {item.status}
                        </span>
                        <span className="font-extrabold text-stone-900 dark:text-white">
                          {language === 'am' && item.diseaseNameAm ? item.diseaseNameAm : item.diseaseName}
                        </span>
                      </div>
                      <p className="text-stone-500 dark:text-stone-400 text-[11px]">
                        Vaccine: <strong>{item.vaccineName}</strong> • Target Date: <strong>{item.scheduledDate}</strong>
                      </p>
                      {item.batchNumber && (
                        <p className="text-[10px] text-stone-400">
                          Batch: {item.batchNumber} • Administered by: {item.administeredBy} ({item.completedDate})
                        </p>
                      )}
                    </div>

                    {item.status !== 'completed' && (
                      <button
                        onClick={() => {
                          setSelectedVaccineSchedule(item);
                          setIsMarkingVaccineAdministered(true);
                          setIsVaccineModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Administer</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Completed Health Treatments */}
              <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                    Clinical Treatment History ({animalHealthRecords.length})
                  </h4>
                  <button
                    onClick={() => setIsHealthModalOpen(true)}
                    className="text-xs text-emerald-700 dark:text-emerald-400 font-bold hover:underline"
                  >
                    + Add Record
                  </button>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {animalHealthRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-stone-900 dark:text-white capitalize">
                            {rec.treatmentType}:
                          </span>
                          <span className="text-stone-700 dark:text-stone-300 font-medium">
                            {rec.vaccineOrMedicine}
                          </span>
                        </div>
                        {rec.notes && <p className="text-[11px] text-stone-400 italic">{rec.notes}</p>}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-stone-500 text-[11px]">{rec.date}</p>
                        <p className="text-[10px] text-stone-400">{rec.administeredBy}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: WEIGHT & GROWTH */}
          {activeTab === 'weights' && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                    {language === 'am' ? 'የክብደት እና እድገት ጭማሪ ታሪክ' : 'Weight Growth & ADG Tracking'}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Average Daily Gain (ADG): <strong className="text-emerald-600 dark:text-emerald-400">{adgValue}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setIsWeightModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'am' ? 'ክብደት መዝግብ' : '+ Log Weight'}</span>
                </button>
              </div>

              <div className="space-y-2">
                {animalWeightRecords.map((w, idx) => (
                  <div
                    key={w.id}
                    className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 flex items-center justify-center font-bold text-xs">
                        #{idx + 1}
                      </div>
                      <div>
                        <p className="font-extrabold text-stone-900 dark:text-white text-sm">{w.weightKg} kg</p>
                        <p className="text-[11px] text-stone-400">{w.notes || 'Routine weight intake'}</p>
                      </div>
                    </div>
                    <span className="font-mono text-stone-500 text-xs">{w.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: BIOSECURITY & QUARANTINE */}
          {activeTab === 'quarantine' && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                    {language === 'am' ? 'የለይቶ ማቆያ እና የባዮሴኪዩሪቲ ታሪክ' : 'Biosecurity & Isolation Protocol'}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Current Status: <strong className="uppercase">{animal.healthStatus}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setIsQuarantineModalOpen(true)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold text-white shadow-sm transition-colors flex items-center gap-1.5 ${
                    animal.healthStatus === 'quarantine'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{animal.healthStatus === 'quarantine' ? 'Clear Quarantine' : 'Place in Quarantine'}</span>
                </button>
              </div>

              {animalQuarantineLogs.length > 0 ? (
                <div className="space-y-3">
                  {animalQuarantineLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase ${
                          log.status === 'active'
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}>
                          {log.status === 'active' ? 'Active Isolation' : 'Cleared / Discharged'}
                        </span>
                        <span className="text-stone-400 font-mono">
                          Entry: {log.entryDate} {log.exitDate ? `• Exit: ${log.exitDate}` : ''}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 py-1">
                        <div>
                          <span className="text-[10px] font-bold text-stone-400 uppercase">Reason</span>
                          <p className="font-semibold text-stone-800 dark:text-stone-200 capitalize">{log.reason.replace('_', ' ')}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-stone-400 uppercase">Isolation Pen</span>
                          <p className="font-semibold text-stone-800 dark:text-stone-200">{log.isolationPen}</p>
                        </div>
                      </div>

                      <p className="text-stone-600 dark:text-stone-400 italic bg-white dark:bg-stone-900 p-2 rounded-lg border border-stone-200 dark:border-stone-800">
                        "{log.reasonDescription}"
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-dashed border-stone-300 dark:border-stone-700 text-stone-500">
                  <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-60" />
                  <p className="text-xs font-semibold">No quarantine isolations on record for {animal.animalTag}.</p>
                  <p className="text-[11px] text-stone-400 mt-1">
                    Animal has maintained continuous certified biosecurity clearance.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Bottom Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 mt-6 border-t border-stone-200 dark:border-stone-800">
            <div className="text-xs text-stone-500">
              ID: <span className="font-mono">{animal.id}</span> • Registered: {animal.createdAt.split('T')[0]}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 font-bold hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors text-xs"
              >
                {t('close')}
              </button>

              {!animal.isListedForSale && animal.healthStatus !== 'quarantine' && (
                <button
                  onClick={handleQuickSell}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-md transition-colors text-xs flex items-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{t('listForSale')}</span>
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Sub-modals */}
      {isHealthModalOpen && (
        <HealthRecordModal
          animal={animal}
          isOpen={isHealthModalOpen}
          onClose={() => setIsHealthModalOpen(false)}
        />
      )}

      {isWeightModalOpen && (
        <WeightRecordModal
          animal={animal}
          isOpen={isWeightModalOpen}
          onClose={() => setIsWeightModalOpen(false)}
        />
      )}

      {isBreedingModalOpen && (
        <BreedingLogModal
          animal={animal}
          existingRecord={selectedBreedingRecord}
          isOpen={isBreedingModalOpen}
          onClose={() => {
            setIsBreedingModalOpen(false);
            setSelectedBreedingRecord(null);
          }}
        />
      )}

      {isVaccineModalOpen && (
        <VaccineScheduleModal
          animal={animal}
          existingSchedule={selectedVaccineSchedule}
          isMarkingAdministered={isMarkingVaccineAdministered}
          isOpen={isVaccineModalOpen}
          onClose={() => {
            setIsVaccineModalOpen(false);
            setSelectedVaccineSchedule(null);
            setIsMarkingVaccineAdministered(false);
          }}
        />
      )}

      {isQuarantineModalOpen && (
        <QuarantineModal
          animal={animal}
          isOpen={isQuarantineModalOpen}
          onClose={() => setIsQuarantineModalOpen(false)}
        />
      )}

      {isPassportModalOpen && (
        <AnimalPassportModal
          animal={animal}
          isOpen={isPassportModalOpen}
          onClose={() => setIsPassportModalOpen(false)}
        />
      )}
    </>
  );
};
