import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal, Species, HealthStatus } from '../../types';
import {
  X,
  ShoppingBag,
  DollarSign,
  Tag,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  MapPin,
  Camera,
  Layers,
  ArrowRight,
  Info,
  Store,
  UserCheck,
} from 'lucide-react';

interface CreateListingModalProps {
  preselectedAnimal?: Animal | null;
  isOpen: boolean;
  onClose: () => void;
}

const STOCK_PHOTOS: Record<Species, Array<{ label: string; url: string }>> = {
  cattle: [
    {
      label: 'Boran Bull (Prime)',
      url: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Hararghe Steer',
      url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Ethiopian Zebu Cow',
      url: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80',
    },
  ],
  dairy: [
    {
      label: 'Holstein Friesian Dairy Cow',
      url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Jersey Milking Cow',
      url: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80',
    },
  ],
  sheep: [
    {
      label: 'Blackhead Somali Sheep',
      url: 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Arsi-Bale Highland Ram',
      url: 'https://images.unsplash.com/photo-1535083783855-76ae62b2914e?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Wollo Fat-Tailed Sheep',
      url: 'https://images.unsplash.com/photo-1508873696983-2df5293cb32b?auto=format&fit=crop&w=800&q=80',
    },
  ],
  goat: [
    {
      label: 'Highland Meat Goat',
      url: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Afar / Harar Goat',
      url: 'https://images.unsplash.com/photo-1560807707-8cc77767d783?auto=format&fit=crop&w=800&q=80',
    },
  ],
};

export const CreateListingModal: React.FC<CreateListingModalProps> = ({
  preselectedAnimal,
  isOpen,
  onClose,
}) => {
  const {
    animals,
    createListing,
    currentUser,
    currentRole,
    upgradeToSeller,
    t,
    language,
  } = useApp();

  // Determine user mode
  const isFarmer = currentRole === 'farmer';
  const isSeller = currentRole === 'seller';
  const isBuyer = currentRole === 'buyer';

  // Farmer's available registered herd animals
  const availableAnimals = animals.filter(
    (a) => a.ownerId === currentUser.id && a.healthStatus === 'healthy' && !a.isListedForSale
  );

  // Mode: 'farm_herd' (for farmers picking from herd) or 'direct_seller' (for independent sellers or direct entry)
  const [listingMode, setListingMode] = useState<'farm_herd' | 'direct_seller'>(
    isFarmer && availableAnimals.length > 0 ? 'farm_herd' : 'direct_seller'
  );

  // Farm herd state
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(
    preselectedAnimal?.id || (availableAnimals[0]?.id ?? '')
  );

  // Direct seller state (for sellers not managing animals in farm management)
  const [species, setSpecies] = useState<Species>('cattle');
  const [breed, setBreed] = useState('Boran Bull (Market Ready)');
  const [breedAm, setBreedAm] = useState('የቦረና ኮርማ');
  const [animalTag, setAnimalTag] = useState(
    () => `ET-MKT-2026-${Math.floor(100 + Math.random() * 900)}`
  );
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [weightKg, setWeightKg] = useState<number>(380);
  const [ageMonths, setAgeMonths] = useState<number>(24);
  const [healthStatus, setHealthStatus] = useState<HealthStatus>('healthy');
  const [sellerLocation, setSellerLocation] = useState(
    currentUser.location || 'Bishoftu / Debre Zeit, Oromia'
  );
  const [imageUrl, setImageUrl] = useState(STOCK_PHOTOS.cattle[0].url);
  const [price, setPrice] = useState<number>(75000);
  const [description, setDescription] = useState(
    'Certified healthy Ethiopian livestock from authorized seller. Fully vaccinated with veterinary inspection paperwork. Ready for transport or inspection.'
  );
  const [moaConsent, setMoaConsent] = useState(true);
  const [isUpgrading, setIsUpgrading] = useState(false);

  if (!isOpen) return null;

  const currentSelectedAnimal =
    animals.find((a) => a.id === selectedAnimalId) || preselectedAnimal || availableAnimals[0];

  const handleSpeciesChange = (newSpecies: Species) => {
    setSpecies(newSpecies);
    setImageUrl(STOCK_PHOTOS[newSpecies][0].url);
    if (newSpecies === 'cattle') {
      setBreed('Boran Bull (Market Ready)');
      setBreedAm('የቦረና ኮርማ');
      setWeightKg(400);
      setPrice(80000);
    } else if (newSpecies === 'sheep') {
      setBreed('Blackhead Somali Ram (Fat-tailed)');
      setBreedAm('የሶማሌ ጥቁር ራስ በግ');
      setWeightKg(42);
      setPrice(14000);
    } else {
      setBreed('Highland Meat Goat');
      setBreedAm('የደጋ ፍየል');
      setWeightKg(38);
      setPrice(12500);
    }
  };

  const handleUpgradeToSeller = async () => {
    try {
      setIsUpgrading(true);
      await upgradeToSeller(
        `${currentUser.fullName} Livestock Trading`,
        currentUser.location || 'Addis Ababa Livestock Exchange'
      );
      setListingMode('direct_seller');
    } finally {
      setIsUpgrading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (price <= 0) return;

    if (listingMode === 'farm_herd' && currentSelectedAnimal) {
      const birthDateObj = new Date(currentSelectedAnimal.birthDate);
      const now = new Date();
      const calculatedAge = Math.max(
        1,
        (now.getFullYear() - birthDateObj.getFullYear()) * 12 +
          (now.getMonth() - birthDateObj.getMonth())
      );

      createListing({
        animalId: currentSelectedAnimal.id,
        animalTag: currentSelectedAnimal.animalTag,
        species: currentSelectedAnimal.species,
        breed: currentSelectedAnimal.breed,
        breedAm: currentSelectedAnimal.breedAm,
        ageMonths: calculatedAge,
        weightKg: currentSelectedAnimal.weightKg,
        healthStatus: currentSelectedAnimal.healthStatus,
        price: Number(price),
        description: description.trim(),
        imageUrl: currentSelectedAnimal.imageUrl || imageUrl,
        status: 'active',
        isIndependentSeller: false,
        sellerType: 'farmer',
      });
    } else {
      // Direct Seller listing mode (for independent sellers NOT registered under farm management)
      createListing({
        animalId: `seller-item-${Date.now()}`,
        animalTag: animalTag.trim() || `ET-MKT-${Date.now().toString().slice(-4)}`,
        species,
        breed: breed.trim(),
        breedAm: breedAm.trim() || breed.trim(),
        ageMonths: Number(ageMonths) || 18,
        weightKg: Number(weightKg) || 100,
        healthStatus,
        price: Number(price),
        description: description.trim(),
        imageUrl,
        status: 'active',
        isIndependentSeller: true,
        sellerType: 'independent_seller',
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl text-stone-100 my-6 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-stone-100">
                  {language === 'am' ? 'ምርት ለገበያ አቅርብ' : 'Create Marketplace Product'}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {isSeller
                    ? 'Seller (Non-Farmer)'
                    : isFarmer
                    ? 'Registered Farmer'
                    : 'Authorized Seller'}
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                {isSeller
                  ? 'Independent Livestock Seller Mode (Direct marketplace publishing without farm herd registration)'
                  : 'Publish live livestock to the Dire Farms Digital Marketplace'}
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

        {/* Buyer Intercept Gate */}
        {isBuyer && (
          <div className="py-6 px-4 text-center space-y-4 my-auto">
            <div className="w-14 h-14 rounded-3xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
              <Store className="w-7 h-7" />
            </div>
            <div className="max-w-md mx-auto">
              <h3 className="text-lg font-bold text-stone-100">
                {language === 'am' ? 'ሻጭ ሆነው መመዝገብ ይፈልጋሉ?' : 'Activate Seller Account to List Products'}
              </h3>
              <p className="text-xs text-stone-400 mt-2">
                {language === 'am'
                  ? 'በድሬ ፋርምስ የዲጂታል ገበያ ላይ ምርቶችን ለመሸጥ የተፈቀደለት ሻጭ መሆን አለብዎት። የእርሻ አስተዳደር ሳያስፈልግዎ በቀጥታ ሻጭ ሆነው መሸጥ ይችላሉ።'
                  : 'To list and sell livestock products on the marketplace without managing on-farm herd records, upgrade your account to an authorized Marketplace Seller.'}
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={handleUpgradeToSeller}
                disabled={isUpgrading}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-extrabold shadow-lg shadow-emerald-950/40"
              >
                <UserCheck className="w-4 h-4" />
                <span>{isUpgrading ? 'Activating...' : (language === 'am' ? 'የሻጭ መለያ አግብር' : 'Activate Seller Account')}</span>
              </button>
            </div>
          </div>
        )}

        {/* Form Body for Sellers and Farmers */}
        {!isBuyer && (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1">
            
            {/* Notice / Mode Switcher */}
            {isFarmer ? (
              <div className="flex items-center justify-between p-2 rounded-2xl bg-stone-950 border border-stone-800">
                <button
                  type="button"
                  onClick={() => setListingMode('farm_herd')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    listingMode === 'farm_herd'
                      ? 'bg-emerald-500 text-stone-950 shadow-md shadow-emerald-950/30'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {language === 'am' ? 'ከተመዘገበ የእርሻ መንጋ ምረጥ' : 'From Registered Farm Herd'}
                </button>
                <button
                  type="button"
                  onClick={() => setListingMode('direct_seller')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    listingMode === 'direct_seller'
                      ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-950/30'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {language === 'am' ? 'ቀጥታ የሻጭ ዝርዝር (Direct Lot)' : 'Direct Seller Lot Entry'}
                </button>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Independent Marketplace Seller Mode:</span> You are listing livestock directly for commercial sale without needing to register or track animals in the internal Farm Management system.
                </div>
              </div>
            )}

            {/* Farm Herd Selection Mode (For Farmers) */}
            {listingMode === 'farm_herd' && isFarmer && (
              <div className="space-y-4">
                {availableAnimals.length === 0 ? (
                  <div className="py-6 text-center bg-stone-950 rounded-2xl border border-stone-800 p-4">
                    <Tag className="w-8 h-8 text-stone-500 mx-auto mb-2" />
                    <p className="text-xs font-bold text-stone-300">No unlisted healthy animals in your farm herd</p>
                    <p className="text-[11px] text-stone-500 mt-1">
                      You can switch to Direct Seller Lot Entry to list without farm registry.
                    </p>
                    <button
                      type="button"
                      onClick={() => setListingMode('direct_seller')}
                      className="mt-3 px-4 py-1.5 rounded-xl bg-amber-500 text-stone-950 font-bold text-xs"
                    >
                      Switch to Direct Seller Entry
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                        Select Farm Animal to Sell *
                      </label>
                      <select
                        value={selectedAnimalId}
                        onChange={(e) => setSelectedAnimalId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                      >
                        {availableAnimals.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.animalTag} — {a.breed} ({a.weightKg} kg, {a.species})
                          </option>
                        ))}
                      </select>
                    </div>

                    {currentSelectedAnimal && (
                      <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 flex items-center gap-3">
                        <img
                          src={currentSelectedAnimal.imageUrl}
                          alt={currentSelectedAnimal.breed}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-xl object-cover border border-stone-800 shrink-0"
                        />
                        <div className="text-xs space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-stone-100">
                              {currentSelectedAnimal.animalTag}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              MoA Certified
                            </span>
                          </div>
                          <p className="text-stone-300 font-semibold">{currentSelectedAnimal.breed}</p>
                          <p className="text-stone-400 text-[11px]">
                            Weight: {currentSelectedAnimal.weightKg} kg • Gender: {currentSelectedAnimal.gender}
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Direct Seller Mode (For Sellers who are NOT farmers or direct entry) */}
            {listingMode === 'direct_seller' && (
              <div className="space-y-4">
                
                {/* Species Selector */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                    Livestock Species *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['cattle', 'sheep', 'goat'] as Species[]).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => handleSpeciesChange(sp)}
                        className={`p-3 rounded-xl border text-center transition-all capitalize font-bold text-xs cursor-pointer ${
                          species === sp
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-md shadow-amber-950/20'
                            : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
                        }`}
                      >
                        {sp === 'cattle' ? '🐂 Cattle (ከብት)' : sp === 'sheep' ? '🐑 Sheep (በግ)' : '🐐 Goat (ፍየል)'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Product Title / Breed & Tag */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                      Product Title / Breed (English) *
                    </label>
                    <input
                      type="text"
                      required
                      value={breed}
                      onChange={(e) => setBreed(e.target.value)}
                      placeholder="e.g. Pure Boran Bull (Export Grade)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                      Ear Tag / Lot Identification # *
                    </label>
                    <input
                      type="text"
                      required
                      value={animalTag}
                      onChange={(e) => setAnimalTag(e.target.value)}
                      placeholder="e.g. ET-MKT-2026-881"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Weight, Age, Gender */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                      Weight (kg) *
                    </label>
                    <input
                      type="number"
                      min="10"
                      max="1200"
                      required
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                      Age (Months)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={ageMonths}
                      onChange={(e) => setAgeMonths(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                      Gender
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as 'male' | 'female')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                    >
                      <option value="male">Male (ኮርማ/አውራ)</option>
                      <option value="female">Female (ላም/ጊደር)</option>
                    </select>
                  </div>
                </div>

                {/* Photo Preset Selector */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1.5 flex items-center justify-between">
                    <span>Product Photo (Click to select)</span>
                    <span className="text-[10px] text-stone-500">Verified Stock Imagery</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {STOCK_PHOTOS[species].map((photo, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setImageUrl(photo.url)}
                        className={`relative rounded-xl overflow-hidden border-2 transition-all p-0.5 cursor-pointer ${
                          imageUrl === photo.url
                            ? 'border-amber-400 ring-2 ring-amber-400/30'
                            : 'border-stone-800 hover:border-stone-700 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={photo.url}
                          alt={photo.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-16 object-cover rounded-lg"
                        />
                        <div className="text-[10px] text-center font-medium text-stone-300 py-1 truncate px-1">
                          {photo.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Location / Dispatch Point */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                    Dispatch Point / Market Location *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-stone-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={sellerLocation}
                      onChange={(e) => setSellerLocation(e.target.value)}
                      placeholder="e.g. Dire Dawa Livestock Exchange / Addis Ababa Kera"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

              </div>
            )}

            {/* Asking Price in ETB (Common to both modes) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                {t('price')} (Ethiopian Birr - ETB) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1000"
                  max="2000000"
                  step="500"
                  required
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full pl-4 pr-16 py-3 rounded-2xl bg-stone-950 border border-stone-800 text-stone-100 font-extrabold text-xl focus:outline-none focus:border-emerald-500 font-mono"
                  placeholder="e.g. 85000"
                />
                <span className="absolute right-4 top-3.5 text-xs font-extrabold text-emerald-400">
                  ETB
                </span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                {[25000, 50000, 85000, 110000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPrice(preset)}
                    className="px-2.5 py-1 rounded-lg bg-stone-800/60 hover:bg-stone-800 text-stone-300 text-[11px] font-mono cursor-pointer"
                  >
                    ETB {preset.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                {t('description')}
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Details on breed, weight verification, feeding status, and delivery arrangements..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Ministry of Agriculture Guarantee */}
            <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 flex items-center gap-3">
              <input
                type="checkbox"
                id="moaConsent"
                checked={moaConsent}
                onChange={(e) => setMoaConsent(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 bg-stone-900 border-stone-700 cursor-pointer"
              />
              <label htmlFor="moaConsent" className="text-[11px] text-stone-300 leading-tight cursor-pointer">
                I declare this livestock is inspected, healthy, and compliant with Ministry of Agriculture Proclamation 1321 for commercial digital sale and TeleBirr settlement.
              </label>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-stone-800 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold cursor-pointer"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                disabled={!moaConsent || price <= 0}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-stone-950 font-extrabold text-xs shadow-lg shadow-emerald-950/40 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{language === 'am' ? 'ወዲያውኑ ለገበያ አቅርብ' : 'Publish Product to Marketplace'}</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
