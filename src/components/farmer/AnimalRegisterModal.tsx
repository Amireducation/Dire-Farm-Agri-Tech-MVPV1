import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Species, HealthStatus } from '../../types';
import { X, Tag, Calendar, Scale, Shield, AlertCircle, ShoppingBag, Zap } from 'lucide-react';

interface AnimalRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BREED_PRESETS: Record<Species, string[]> = {
  cattle: [
    'Boran Bull (Pure Ethiopian Breed)',
    'Hararghe Highland Steer',
    'Fogera Dairy Cow',
    'Horro Oxen',
    'Sheko Breed',
  ],
  goat: [
    'Afar / Hararghe Highland Goat',
    'Central Highland Goat',
    'Woyto-Guji Goat',
    'Somali Galla Goat',
  ],
  sheep: [
    'Blackhead Somali Sheep (Fat-tailed)',
    'Arsi-Bale Highland Ram',
    'Menz Wool Sheep',
    'Washera / Dangila Sheep',
  ],
  dairy: [
    'Holstein Friesian Cross',
    'Fogera Dairy Cow',
    'Jersey Cross',
    'Boran Dairy Cow',
  ],
};

const generateAnimalTag = (sp: Species) => {
  const prefix = sp.toUpperCase();
  const year = new Date().getFullYear();
  const randomNum = String(Math.floor(1 + Math.random() * 999)).padStart(3, '0');
  return `${prefix}-${year}-${randomNum}`;
};

export const AnimalRegisterModal: React.FC<AnimalRegisterModalProps> = ({ isOpen, onClose }) => {
  const { addAnimal, createListing, t, language, currentUser, showToast } = useApp();

  const [species, setSpecies] = useState<Species>('cattle');
  const [animalTag, setAnimalTag] = useState(() => generateAnimalTag('cattle'));
  const [breed, setBreed] = useState(BREED_PRESETS.cattle[0]);
  const [birthDate, setBirthDate] = useState('2024-06-15');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [weightKg, setWeightKg] = useState<number>(350);
  const [sellingPrice, setSellingPrice] = useState<number>(56000);
  const [listForSale, setListForSale] = useState<boolean>(false);
  const [healthStatus, setHealthStatus] = useState<HealthStatus>('healthy');
  const [notes, setNotes] = useState('');
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80'
  );

  useEffect(() => {
    if (isOpen) {
      setAnimalTag(generateAnimalTag(species));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSpeciesChange = (newSpecies: Species) => {
    setSpecies(newSpecies);
    setAnimalTag(generateAnimalTag(newSpecies));
    setBreed(BREED_PRESETS[newSpecies][0]);
    if (newSpecies === 'cattle') {
      setWeightKg(350);
      setSellingPrice(56000);
      setImageUrl('https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80');
    } else if (newSpecies === 'dairy') {
      setWeightKg(420);
      setSellingPrice(75000);
      setImageUrl('https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80');
    } else if (newSpecies === 'goat') {
      setWeightKg(40);
      setSellingPrice(7000);
      setImageUrl('https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80');
    } else {
      setWeightKg(35);
      setSellingPrice(6500);
      setImageUrl('https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!animalTag.trim()) {
      showToast('Animal tag is required', 'error');
      return;
    }

    if (weightKg <= 0) {
      showToast('Weight must be a positive number (FARM-002)', 'error');
      return;
    }

    const birthDateObj = new Date(birthDate);
    const now = new Date();
    if (birthDateObj > now) {
      showToast('Birth date cannot be in the future (FARM-003)', 'error');
      return;
    }

    const newAnimal = addAnimal({
      animalTag: animalTag.trim().toUpperCase(),
      species,
      breed,
      birthDate,
      gender,
      weightKg: Number(weightKg),
      healthStatus,
      notes: notes.trim(),
      imageUrl,
      sellingPrice: Number(sellingPrice),
      isListedForSale: listForSale && healthStatus === 'healthy',
    });

    if (listForSale && healthStatus === 'healthy') {
      const ageMonths = Math.max(
        1,
        (now.getFullYear() - birthDateObj.getFullYear()) * 12 +
          (now.getMonth() - birthDateObj.getMonth())
      );

      createListing({
        animalId: newAnimal.id,
        animalTag: newAnimal.animalTag,
        species: newAnimal.species,
        breed: newAnimal.breed,
        ageMonths,
        weightKg: newAnimal.weightKg,
        healthStatus: newAnimal.healthStatus,
        price: Number(sellingPrice) || 50000,
        description: `Verified ${newAnimal.breed} (${newAnimal.animalTag}) from ${currentUser.farmName || currentUser.fullName}'s farm in ${currentUser.location}. MoA certified healthy.`,
        imageUrl,
        status: 'active',
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-stone-200 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-stone-900">{t('registerAnimal')}</h2>
              <p className="text-xs text-stone-500">Official MoA Livestock Identification & Tagging (SPECIES-YYYY-NNN)</p>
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
          
          {/* Species Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              {t('species')} * (BR-FARM-002: Cattle, Goat, Sheep, Dairy)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['cattle', 'goat', 'sheep', 'dairy'] as Species[]).map((sp) => (
                <button
                  type="button"
                  key={sp}
                  onClick={() => handleSpeciesChange(sp)}
                  className={`py-2.5 px-2 rounded-xl border text-center font-bold capitalize transition-all ${
                    species === sp
                      ? 'bg-emerald-800 text-white border-emerald-900 shadow-xs'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {t(sp)}
                </button>
              ))}
            </div>
          </div>

          {/* Tag ID & Breed */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  {t('animalTag')} *
                </label>
                <button
                  type="button"
                  onClick={() => setAnimalTag(generateAnimalTag(species))}
                  className="text-[10px] text-emerald-700 hover:underline font-bold"
                >
                  Regenerate
                </button>
              </div>
              <input
                type="text"
                required
                value={animalTag}
                onChange={(e) => setAnimalTag(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-mono font-bold text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
                placeholder="e.g. CATTLE-2026-001"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                {t('breed')} *
              </label>
              <select
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium text-stone-900 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
              >
                {BREED_PRESETS[species].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Gender & Birth Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                {t('gender')} *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    gender === 'male'
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-stone-50 border-stone-200 text-stone-700'
                  }`}
                >
                  {t('male')}
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    gender === 'female'
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-stone-50 border-stone-200 text-stone-700'
                  }`}
                >
                  {t('female')}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                {t('birthDate')} *
              </label>
              <input
                type="date"
                required
                max={new Date().toISOString().split('T')[0]}
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Weight & Health Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                {t('weight')} ({t('kg')}) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="1200"
                  step="0.5"
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-bold text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
                />
                <span className="absolute right-3 top-2 text-stone-400 font-bold">kg</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                {t('healthStatus')} *
              </label>
              <select
                value={healthStatus}
                onChange={(e) => setHealthStatus(e.target.value as HealthStatus)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-semibold text-stone-900 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
              >
                <option value="healthy">{t('healthy')}</option>
                <option value="treatment">{t('treatment')}</option>
                <option value="quarantine">{t('quarantine')}</option>
                <option value="vaccinated">{t('vaccinated')}</option>
                <option value="sold">Sold (ተሽጧል)</option>
                <option value="deceased">Deceased (የሞተ)</option>
              </select>
            </div>
          </div>

          {/* Selling Price & Marketplace 1-Click Listing */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={listForSale}
                  onChange={(e) => setListForSale(e.target.checked)}
                  className="w-4 h-4 rounded-md border-stone-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <span className="text-xs font-extrabold text-stone-900 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                  <span>{language === 'am' ? 'ወዲያውኑ በገበያው ላይ ይለጠፍ (1-ጠቅታ)' : '1-Click List on Digital Marketplace'}</span>
                </span>
              </label>

              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-md bg-amber-200/80 text-amber-900 font-bold">
                Optional
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 mb-1">
                  {language === 'am' ? 'የመሸጫ ዋጋ (ብር)' : 'Target Selling Price (ETB)'}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(Number(e.target.value))}
                    className="w-full pl-3 pr-12 py-2 rounded-xl border border-stone-300 font-bold text-stone-900 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
                    placeholder="e.g. 60000"
                  />
                  <span className="absolute right-3 top-2 text-stone-400 font-bold text-xs">ETB</span>
                </div>
              </div>

              <div className="flex items-center text-xs text-stone-500">
                <p className="text-[11px] leading-relaxed">
                  {listForSale
                    ? '⚡ Animal will be published to the buyer marketplace immediately with MoA verification.'
                    : 'Animal will be recorded in your internal registry. You can list it anytime with 1-click.'}
                </p>
              </div>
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
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-600 text-xs"
              placeholder="e.g. Pedigree background, pasture feeding regimen, distinctive color markings..."
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-bold hover:bg-stone-50 transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold shadow-md shadow-emerald-950/20 transition-colors"
            >
              {t('save')}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
