import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal, Species, HealthStatus } from '../../types';
import { AnimalRegisterModal } from './AnimalRegisterModal';
import { AnimalDetailModal } from './AnimalDetailModal';
import { ImportLivestockModal } from './ImportLivestockModal';
import { BreedingLogModal } from './BreedingLogModal';
import { VaccineScheduleModal } from './VaccineScheduleModal';
import { QuarantineModal } from './QuarantineModal';
import { AnimalPassportModal } from './AnimalPassportModal';
import {
  Search,
  Plus,
  Tag,
  Filter,
  Eye,
  Activity,
  Scale,
  ShieldCheck,
  ShoppingBag,
  FileSpreadsheet,
  Zap,
  CheckCircle,
  Syringe,
  Heart,
  ShieldAlert,
  QrCode,
  CheckSquare,
  Square,
  Layers,
  ArrowUpDown,
  Sparkles,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface AnimalListProps {
  onListForSale?: (animal: Animal) => void;
}

export const AnimalList: React.FC<AnimalListProps> = ({ onListForSale }) => {
  const {
    animals,
    breedingRecords,
    quickListAnimalForSale,
    batchVaccinateAnimals,
    batchUpdateHealthStatus,
    batchListAnimalsForSale,
    toggleAnimalQuarantine,
    t,
    currentRole,
    currentUser,
    language,
    addToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState<string>('all');
  const [selectedHealth, setSelectedHealth] = useState<string>('all');
  const [selectedBreedingFilter, setSelectedBreedingFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  // Modals state
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [isBreedingModalAnimal, setIsBreedingModalAnimal] = useState<Animal | null>(null);
  const [isVaccineModalAnimal, setIsVaccineModalAnimal] = useState<Animal | null>(null);
  const [isQuarantineModalAnimal, setIsQuarantineModalAnimal] = useState<Animal | null>(null);
  const [isPassportModalAnimal, setIsPassportModalAnimal] = useState<Animal | null>(null);

  // Batch Selection State
  const [selectedAnimalIds, setSelectedAnimalIds] = useState<string[]>([]);
  const [isBatchVaccineOpen, setIsBatchVaccineOpen] = useState(false);
  const [batchVaccineName, setBatchVaccineName] = useState('FMD Quadrivalent O-A-SAT2 Inactivated');
  const [batchDiseaseName, setBatchDiseaseName] = useState('Foot & Mouth Disease (FMD)');
  const [batchTechName, setBatchTechName] = useState(currentUser.fullName);

  // If farmer, show primarily their own animals or all if admin
  const relevantAnimals = useMemo(() => {
    if (currentRole === 'admin') return animals;
    return animals.filter((a) => a.ownerId === currentUser.id);
  }, [animals, currentRole, currentUser]);

  const filteredAnimals = useMemo(() => {
    return relevantAnimals.filter((animal) => {
      const matchSearch =
        animal.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        animal.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (animal.notes && animal.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchSpecies = selectedSpecies === 'all' || animal.species === selectedSpecies;
      const matchHealth = selectedHealth === 'all' || animal.healthStatus === selectedHealth;

      // Breeding filter
      let matchBreeding = true;
      if (selectedBreedingFilter === 'pregnant') {
        matchBreeding = breedingRecords.some(
          (b) => (b.damId === animal.id || b.damTag === animal.animalTag) && b.pregnancyCheckStatus === 'confirmed_pregnant'
        );
      } else if (selectedBreedingFilter === 'female') {
        matchBreeding = animal.gender === 'female';
      } else if (selectedBreedingFilter === 'male') {
        matchBreeding = animal.gender === 'male';
      }

      return matchSearch && matchSpecies && matchHealth && matchBreeding;
    });
  }, [relevantAnimals, searchQuery, selectedSpecies, selectedHealth, selectedBreedingFilter, breedingRecords]);

  // Pagination calculation (FARM-002)
  const totalPages = Math.ceil(filteredAnimals.length / pageSize) || 1;
  const paginatedAnimals = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAnimals.slice(start, start + pageSize);
  }, [filteredAnimals, currentPage, pageSize]);

  const getHealthBadge = (status: HealthStatus) => {
    switch (status) {
      case 'healthy':
        return { label: t('healthy'), bg: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' };
      case 'treatment':
        return { label: t('treatment'), bg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800' };
      case 'quarantine':
        return { label: t('quarantine'), bg: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800' };
      case 'sold':
        return { label: 'Sold (ተሽጧል)', bg: 'bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-300 border-stone-300 dark:border-stone-700' };
      case 'deceased':
        return { label: 'Deceased (የሞተ)', bg: 'bg-red-950 text-red-200 border-red-800' };
      default:
        return { label: t('vaccinated'), bg: 'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800' };
    }
  };

  const handleOneClickSell = (animal: Animal) => {
    quickListAnimalForSale(animal.id);
  };

  // Selection helpers
  const handleToggleSelectAll = () => {
    if (selectedAnimalIds.length === filteredAnimals.length) {
      setSelectedAnimalIds([]);
    } else {
      setSelectedAnimalIds(filteredAnimals.map((a) => a.id));
    }
  };

  const handleToggleSelectOne = (id: string) => {
    setSelectedAnimalIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExecuteBatchVaccine = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAnimalIds.length === 0) return;
    batchVaccinateAnimals(selectedAnimalIds, batchVaccineName, batchDiseaseName, batchTechName);
    setIsBatchVaccineOpen(false);
    setSelectedAnimalIds([]);
  };

  const handleExecuteBatchHealthStatus = (status: HealthStatus) => {
    if (selectedAnimalIds.length === 0) return;
    batchUpdateHealthStatus(selectedAnimalIds, status);
    setSelectedAnimalIds([]);
  };

  const handleExecuteBatchListing = () => {
    if (selectedAnimalIds.length === 0) return;
    batchListAnimalsForSale(selectedAnimalIds);
    setSelectedAnimalIds([]);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-stone-900 p-5 sm:p-6 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-sm transition-colors">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
              HERD MODULE 1
            </span>
            <span className="text-xs text-stone-400">• MoA Compliant Registry</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-white tracking-tight">
            {t('registeredLivestock')}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-0.5">
            {currentRole === 'admin'
              ? 'Central Livestock Biometrics, Pedigree & National Veterinary Registry'
              : `${currentUser.farmName || 'My Farm Operations'} • ${filteredAnimals.length} animals tracked`}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {/* Import Livestock Button */}
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-2xl bg-stone-900 dark:bg-stone-800 hover:bg-stone-800 dark:hover:bg-stone-700 text-stone-100 text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer border border-stone-700"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>{language === 'am' ? 'የእንስሳት ጅምላ ማስመጫ' : 'Import Livestock'}</span>
          </button>

          {/* Register Single Animal */}
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-950/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('registerAnimal')}</span>
          </button>
        </div>
      </div>

      {/* Batch Operations Sticky Toolbar (when items selected) */}
      {selectedAnimalIds.length > 0 && (
        <div className="sticky top-20 z-30 p-3 sm:p-4 rounded-2xl bg-stone-950 text-white shadow-2xl border border-stone-800 flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-400 font-extrabold text-xs border border-emerald-500/30 font-mono">
              {selectedAnimalIds.length} SELECTED
            </span>
            <span className="text-xs text-stone-300 hidden sm:inline">
              Bulk actions for selected herd members:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <button
              onClick={() => setIsBatchVaccineOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Syringe className="w-3.5 h-3.5" />
              <span>Batch Vaccinate</span>
            </button>

            <button
              onClick={() => handleExecuteBatchHealthStatus('healthy')}
              className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Mark Healthy</span>
            </button>

            <button
              onClick={handleExecuteBatchListing}
              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>1-Click List for Sale</span>
            </button>

            <button
              onClick={() => setSelectedAnimalIds([])}
              className="px-2.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white transition-colors cursor-pointer text-xs"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Search & Filters Bar */}
      <div className="bg-white dark:bg-stone-900 p-4 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs space-y-3 transition-colors">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          
          {/* Search Input */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={language === 'am' ? 'በመለያ ቁጥር ወይም በዘር ፈልግ...' : 'Search tag, breed, or notes...'}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Species Filter (BR-FARM-002: Cattle, Goat, Sheep, Dairy) */}
          <div>
            <select
              value={selectedSpecies}
              onChange={(e) => {
                setSelectedSpecies(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="all">{language === 'am' ? 'ሁሉም ዝርያዎች' : 'All Species'}</option>
              <option value="cattle">{t('cattle')}</option>
              <option value="dairy">Dairy Cow (የወተት ላም)</option>
              <option value="goat">{t('goat')}</option>
              <option value="sheep">{t('sheep')}</option>
            </select>
          </div>

          {/* Health Status Filter (BR-FARM-005) */}
          <div>
            <select
              value={selectedHealth}
              onChange={(e) => {
                setSelectedHealth(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="all">{language === 'am' ? 'ሁሉም የጤና ደረጃ' : 'All Health Statuses'}</option>
              <option value="healthy">{t('healthy')}</option>
              <option value="treatment">{t('treatment')}</option>
              <option value="quarantine">{t('quarantine')}</option>
              <option value="vaccinated">{t('vaccinated')}</option>
              <option value="sold">Sold (ተሽጧል)</option>
              <option value="deceased">Deceased (የሞተ)</option>
            </select>
          </div>

          {/* Breeding & Gender Filter */}
          <div>
            <select
              value={selectedBreedingFilter}
              onChange={(e) => {
                setSelectedBreedingFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm text-stone-900 dark:text-stone-100 font-medium focus:ring-2 focus:ring-pink-500 focus:outline-none"
            >
              <option value="all">{language === 'am' ? 'ሁሉም ጾታና እርባታ' : 'All Breeding & Gender'}</option>
              <option value="pregnant">{language === 'am' ? 'እርጉዝ ብቻ (Pregnant Cows/Ewes)' : 'Confirmed Pregnant Only'}</option>
              <option value="female">{language === 'am' ? 'አንስታይ (Females / Dams)' : 'Female Dams'}</option>
              <option value="male">{language === 'am' ? 'ተባዕት (Males / Sires)' : 'Male Sires'}</option>
            </select>
          </div>

        </div>

        {/* Toolbar: Select All + View Mode Toggle + Page Size */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-stone-500 dark:text-stone-400 border-t border-stone-100 dark:border-stone-800">
          <button
            onClick={handleToggleSelectAll}
            className="flex items-center gap-1.5 font-bold text-stone-700 dark:text-stone-300 hover:text-emerald-600 transition-colors cursor-pointer"
          >
            {selectedAnimalIds.length === filteredAnimals.length && filteredAnimals.length > 0 ? (
              <CheckSquare className="w-4 h-4 text-emerald-600" />
            ) : (
              <Square className="w-4 h-4 text-stone-400" />
            )}
            <span>Select All {filteredAnimals.length} Records</span>
          </button>

          <div className="flex items-center gap-4">
            <span className="text-[11px] hidden sm:inline">
              Showing {paginatedAnimals.length} of {filteredAnimals.length} records (Page {currentPage} of {totalPages})
            </span>

            {/* View Mode Switcher */}
            <div className="flex items-center bg-stone-100 dark:bg-stone-800 p-0.5 rounded-xl border border-stone-200 dark:border-stone-700">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-stone-700 text-emerald-700 dark:text-emerald-400 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                }`}
                title="Grid Card View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="text-[11px]">Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-stone-700 text-emerald-700 dark:text-emerald-400 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                }`}
                title="Table List View"
              >
                <List className="w-3.5 h-3.5" />
                <span className="text-[11px]">Table</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Livestock Content (Grid or Table View) */}
      {filteredAnimals.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedAnimals.map((animal) => {
              const badge = getHealthBadge(animal.healthStatus);
              const isSelected = selectedAnimalIds.includes(animal.id);

              const isPregnant = breedingRecords.some(
                (b) => (b.damId === animal.id || b.damTag === animal.animalTag) && b.pregnancyCheckStatus === 'confirmed_pregnant'
              );

              return (
                <div
                  key={animal.id}
                  className={`bg-white dark:bg-stone-900 rounded-3xl border transition-all duration-200 flex flex-col justify-between overflow-hidden relative group shadow-xs hover:shadow-lg ${
                    isSelected
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                  }`}
                >
                  {/* Animal Photo or Placeholder */}
                  <div className="h-44 w-full bg-stone-100 dark:bg-stone-800 relative overflow-hidden">
                    <img
                      src={
                        animal.imageUrl ||
                        (animal.species === 'cattle'
                          ? 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80'
                          : animal.species === 'dairy'
                          ? 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80'
                          : animal.species === 'sheep'
                          ? 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80'
                          : 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80')
                      }
                      alt={animal.breed}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />

                    {/* Multi-select Checkbox on Top Left */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSelectOne(animal.id);
                      }}
                      className="absolute top-3 left-3 z-10 p-1.5 rounded-xl bg-black/60 backdrop-blur-xs text-white cursor-pointer hover:bg-black/80 transition-colors"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4 text-stone-300" />
                      )}
                    </div>

                    {/* Health and Breeding Badges on Top Right */}
                    <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border backdrop-blur-xs shadow-xs ${badge.bg}`}>
                        {badge.label}
                      </span>
                      {isPregnant && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-600/90 text-white shadow-xs flex items-center gap-1">
                          <Heart className="w-2.5 h-2.5 fill-white" />
                          <span>Pregnant</span>
                        </span>
                      )}
                      {animal.isListedForSale && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-stone-950 shadow-xs">
                          {t('alreadyListed')}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-3 bg-stone-900/80 backdrop-blur-xs px-2.5 py-1 rounded-xl text-white font-mono text-xs font-bold">
                      {animal.animalTag}
                    </div>
                  </div>

                  {/* Details Body */}
                  <div className="p-5 space-y-4 flex-1">
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-extrabold text-base text-stone-900 dark:text-white">
                          {animal.breed}
                        </h3>
                        <span className="text-xs font-bold text-stone-500 dark:text-stone-400 capitalize">
                          {t(animal.gender)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                        {animal.breedAm || animal.breed} • {t(animal.species)}
                      </p>
                    </div>

                    {/* Metrics Box */}
                    <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-100 dark:border-stone-800 text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-stone-400 uppercase">{t('weight')}</span>
                        <p className="font-extrabold text-stone-900 dark:text-white text-sm">{animal.weightKg} {t('kg')}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-stone-400 uppercase">{t('birthDate')}</span>
                        <p className="font-semibold text-stone-700 dark:text-stone-300 text-xs">{animal.birthDate}</p>
                      </div>
                    </div>

                    {animal.notes && (
                      <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 italic">
                        "{animal.notes}"
                      </p>
                    )}
                  </div>

                  {/* Card Action Footer */}
                  <div className="p-4 bg-stone-50/80 dark:bg-stone-800/40 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2">
                    <button
                      onClick={() => setSelectedAnimal(animal)}
                      className="flex-1 py-2 rounded-xl bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{t('viewDetails')}</span>
                    </button>

                    <button
                      onClick={() => setIsPassportModalAnimal(animal)}
                      className="p-2 rounded-xl bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                      title="View Digital Passport"
                    >
                      <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    </button>

                    {!animal.isListedForSale && animal.healthStatus !== 'quarantine' && animal.healthStatus !== 'sold' && animal.healthStatus !== 'deceased' && (
                      <button
                        onClick={() => handleOneClickSell(animal)}
                        className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-xs"
                        title={t('listForSale')}
                      >
                        <Zap className="w-3.5 h-3.5 fill-stone-950" />
                        <span className="hidden sm:inline">1-Click Sell</span>
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          /* Table View (FARM-002: Tag, Species, Breed, Weight, Health Status) */
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-sm overflow-hidden transition-colors">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-stone-50 dark:bg-stone-800/80 text-stone-600 dark:text-stone-300 font-bold uppercase tracking-wider text-[11px] border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className="py-3 px-4 w-10">
                      <button onClick={handleToggleSelectAll} className="cursor-pointer">
                        {selectedAnimalIds.length === filteredAnimals.length && filteredAnimals.length > 0 ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Square className="w-4 h-4 text-stone-400" />
                        )}
                      </button>
                    </th>
                    <th className="py-3 px-4">Tag ID</th>
                    <th className="py-3 px-4">Species & Breed</th>
                    <th className="py-3 px-4">Gender</th>
                    <th className="py-3 px-4">Weight (kg)</th>
                    <th className="py-3 px-4">Health Status</th>
                    <th className="py-3 px-4">Marketplace</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800 font-medium text-stone-800 dark:text-stone-200">
                  {paginatedAnimals.map((animal) => {
                    const badge = getHealthBadge(animal.healthStatus);
                    const isSelected = selectedAnimalIds.includes(animal.id);

                    return (
                      <tr
                        key={animal.id}
                        className={`hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-colors ${
                          isSelected ? 'bg-emerald-50/50 dark:bg-emerald-950/30' : ''
                        }`}
                      >
                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleToggleSelectOne(animal.id)}
                            className="cursor-pointer text-stone-400 hover:text-emerald-600"
                          >
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Square className="w-4 h-4 text-stone-400" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-stone-900 dark:text-white">
                          {animal.animalTag}
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <span className="font-bold text-stone-900 dark:text-white">{animal.breed}</span>
                            <span className="block text-[11px] text-stone-500 capitalize">{animal.species}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 capitalize font-semibold">
                          {t(animal.gender)}
                        </td>
                        <td className="py-3 px-4 font-bold text-stone-900 dark:text-white">
                          {animal.weightKg} kg
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.bg}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {animal.isListedForSale ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              Listed for Sale
                            </span>
                          ) : (
                            <span className="text-[11px] text-stone-400">In Farm Inventory</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedAnimal(animal)}
                              className="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-bold transition-colors cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              onClick={() => setIsPassportModalAnimal(animal)}
                              className="p-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                              title="Digital QR Passport"
                            >
                              <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                            </button>
                            {!animal.isListedForSale && animal.healthStatus === 'healthy' && (
                              <button
                                onClick={() => handleOneClickSell(animal)}
                                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold transition-colors cursor-pointer"
                              >
                                Sell
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <div className="text-center py-16 bg-white dark:bg-stone-900 rounded-3xl border border-dashed border-stone-300 dark:border-stone-800 p-8">
          <Tag className="w-12 h-12 text-stone-400 mx-auto mb-3 opacity-50" />
          <h3 className="text-base font-bold text-stone-900 dark:text-white">
            {language === 'am' ? 'ምንም እንስሳ አልተገኘም' : 'No Livestock Records Found'}
          </h3>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 max-w-md mx-auto">
            {language === 'am'
              ? 'የተመረጠውን ማጣሪያ ይቀይሩ ወይም አዲስ እንስሳ ይመዝግቡ።'
              : 'Try clearing your search query or filter tags, or register a new livestock record.'}
          </p>
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t('registerAnimal')}</span>
          </button>
        </div>
      )}

      {/* Pagination Controls (FARM-002: Pagination for large lists) */}
      {filteredAnimals.length > 0 && totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold"
            >
              <option value={6}>6</option>
              <option value={12}>12</option>
              <option value={24}>24</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-xl border border-stone-200 dark:border-stone-700 disabled:opacity-40 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="font-bold px-2">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-xl border border-stone-200 dark:border-stone-700 disabled:opacity-40 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {isRegisterModalOpen && (
        <AnimalRegisterModal
          isOpen={isRegisterModalOpen}
          onClose={() => setIsRegisterModalOpen(false)}
        />
      )}

      {isImportModalOpen && (
        <ImportLivestockModal
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
        />
      )}

      {selectedAnimal && (
        <AnimalDetailModal
          animal={selectedAnimal}
          isOpen={!!selectedAnimal}
          onClose={() => setSelectedAnimal(null)}
          onListForSale={onListForSale}
        />
      )}

      {isPassportModalAnimal && (
        <AnimalPassportModal
          animal={isPassportModalAnimal}
          isOpen={!!isPassportModalAnimal}
          onClose={() => setIsPassportModalAnimal(null)}
        />
      )}

      {/* Batch Vaccination Modal */}
      {isBatchVaccineOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100">
            <h3 className="text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
              <Syringe className="w-5 h-5 text-sky-600" />
              <span>Batch Immunize {selectedAnimalIds.length} Animals</span>
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Apply a synchronized vaccination protocol to all selected livestock and log into health ledgers.
            </p>

            <form onSubmit={handleExecuteBatchVaccine} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  Disease Target
                </label>
                <select
                  value={batchDiseaseName}
                  onChange={(e) => setBatchDiseaseName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-medium"
                >
                  <option value="Foot & Mouth Disease (FMD)">Foot & Mouth Disease (FMD / የአፍና ሰኮና በሽታ)</option>
                  <option value="Contagious Bovine Pleuropneumonia (CBPP)">CBPP (የከብቶች ሳንባ ነቀርሳ)</option>
                  <option value="Peste des Petits Ruminants (PPR)">PPR (የአነስተኛ እንስሳት ቸነፈር)</option>
                  <option value="Lumpy Skin Disease (LSD)">LSD (የቆዳ እባጭ በሽታ)</option>
                  <option value="Anthrax">Anthrax (አባሰንጋ)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  Vaccine Formulation / Commercial Name
                </label>
                <input
                  type="text"
                  required
                  value={batchVaccineName}
                  onChange={(e) => setBatchVaccineName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  Administering Veterinarian
                </label>
                <input
                  type="text"
                  required
                  value={batchTechName}
                  onChange={(e) => setBatchTechName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsBatchVaccineOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 font-bold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold shadow-md"
                >
                  Confirm Batch Immunization
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
