import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductListing } from '../../types';
import {
  X,
  Tag,
  Scale,
  Calendar,
  ShieldCheck,
  Phone,
  MapPin,
  CheckCircle2,
  Truck,
  CreditCard,
  Syringe,
  Clock,
  Beef,
  QrCode,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Info,
} from 'lucide-react';

interface ProductDetailModalProps {
  listing: ProductListing | null;
  isOpen: boolean;
  onClose: () => void;
  onInitiateBuy: (listing: ProductListing) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  listing,
  isOpen,
  onClose,
  onInitiateBuy,
}) => {
  const { healthRecords, weightRecords, t, currentRole, language } = useApp();
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number>(0);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);

  if (!isOpen || !listing) return null;

  // Build photo array (up to 5 photos)
  const photos = listing.images && listing.images.length > 0
    ? listing.images
    : [listing.imageUrl];

  const currentPhoto = photos[selectedPhotoIndex] || listing.imageUrl;

  const animalHealth = healthRecords
    .filter((h) => h.animalId === listing.animalId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const animalWeights = weightRecords
    .filter((w) => w.animalId === listing.animalId)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Carcass yield calculation
  const dressingPercentage =
    listing.species === 'cattle' ? 54 : listing.species === 'sheep' ? 48 : listing.species === 'dairy' ? 50 : 46;
  const estimatedCarcassKg = Math.round(listing.weightKg * (dressingPercentage / 100));
  const pricePerKgLive = Math.round(listing.price / (listing.weightKg || 1));
  const pricePerKgCarcass = Math.round(listing.price / (estimatedCarcassKg || 1));

  // Expiry calculation
  const expiresDate = new Date(listing.expiresAt);
  const isExpired = new Date() > expiresDate || listing.status === 'expired';
  const daysLeft = Math.max(0, Math.ceil((expiresDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-3xl w-full shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
        
        {/* Modal Top Gallery / Banner */}
        <div className="relative h-64 sm:h-72 bg-stone-950 shrink-0">
          <img
            src={currentPhoto}
            alt={listing.breed}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90 transition-all duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-stone-900/80 hover:bg-stone-800 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Photo Navigation (if multiple photos) */}
          {photos.length > 1 && (
            <div className="absolute inset-y-0 inset-x-3 flex items-center justify-between pointer-events-none">
              <button
                type="button"
                onClick={() => setSelectedPhotoIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1))}
                className="p-1.5 rounded-full bg-stone-900/80 hover:bg-stone-800 text-white pointer-events-auto transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedPhotoIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0))}
                className="p-1.5 rounded-full bg-stone-900/80 hover:bg-stone-800 text-white pointer-events-auto transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Photo Dots / Thumbnails */}
          {photos.length > 1 && (
            <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-stone-900/80 backdrop-blur-xs p-1 rounded-lg border border-white/10">
              {photos.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedPhotoIndex(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    selectedPhotoIndex === idx ? 'bg-amber-400 w-4' : 'bg-stone-500'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="absolute bottom-4 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-white">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-md font-mono font-extrabold text-xs bg-emerald-500 text-stone-950">
                  {listing.animalTag}
                </span>
                <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-white/20 backdrop-blur-xs text-white border border-white/30 capitalize">
                  {listing.species}
                </span>
                <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                  <ShieldCheck className="w-4 h-4" /> MoA Certified
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black">{listing.breed}</h2>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xs text-stone-300 block font-medium">Verified Price</span>
              <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">
                ETB {listing.price.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs sm:text-sm overflow-y-auto flex-1">
          
          {/* Key Traits Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
              <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-[11px] font-bold uppercase mb-1">
                <Scale className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{t('weight')}</span>
              </div>
              <p className="text-base font-extrabold text-stone-900 dark:text-white font-mono">{listing.weightKg} {t('kg')}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
              <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-[11px] font-bold uppercase mb-1">
                <Calendar className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>{t('age')}</span>
              </div>
              <p className="text-base font-extrabold text-stone-900 dark:text-white font-mono">{listing.ageMonths} {t('months')}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
              <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-[11px] font-bold uppercase mb-1">
                <MapPin className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>Location</span>
              </div>
              <p className="text-xs font-extrabold text-stone-900 dark:text-white truncate">{listing.sellerLocation}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
              <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-[11px] font-bold uppercase mb-1">
                <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Listing Status</span>
              </div>
              <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 capitalize">
                {isExpired ? 'Expired' : listing.status === 'active' ? `Active (${daysLeft}d left)` : listing.status}
              </p>
            </div>
          </div>

          {/* Carcass Yield & Live-Weight Financial Breakdown */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Beef className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Commercial Carcass & Live Weight Metrics</span>
              </h4>
              <span className="text-[11px] font-bold text-amber-800 dark:text-amber-400">
                Dressing: ~{dressingPercentage}%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white dark:bg-stone-800 border border-amber-200 dark:border-amber-900/40">
                <span className="text-[10px] text-stone-500 dark:text-stone-400 block font-semibold">Live Price / KG</span>
                <strong className="text-sm font-extrabold text-stone-900 dark:text-white font-mono">
                  ETB {pricePerKgLive}
                </strong>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-stone-800 border border-amber-200 dark:border-amber-900/40">
                <span className="text-[10px] text-stone-500 dark:text-stone-400 block font-semibold">Est. Carcass Weight</span>
                <strong className="text-sm font-extrabold text-stone-900 dark:text-white font-mono">
                  {estimatedCarcassKg} kg
                </strong>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-stone-800 border border-amber-200 dark:border-amber-900/40">
                <span className="text-[10px] text-stone-500 dark:text-stone-400 block font-semibold">Dressed Price / KG</span>
                <strong className="text-sm font-extrabold text-stone-900 dark:text-white font-mono">
                  ETB {pricePerKgCarcass}
                </strong>
              </div>
            </div>
          </div>

          {/* Seller Information */}
          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                {t('sellerInfo')}
              </p>
              <h4 className="text-sm font-extrabold text-stone-900 dark:text-white flex items-center gap-2">
                <span>{listing.sellerName}</span>
                {listing.isIndependentSeller || listing.sellerType === 'independent_seller' ? (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-500 text-stone-950">
                    Independent Trader
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-800 text-white">
                    Farm Direct
                  </span>
                )}
              </h4>
              <p className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-stone-400" /> {listing.sellerLocation} •{' '}
                <Phone className="w-3.5 h-3.5 text-stone-400" /> {listing.sellerPhone}
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[11px] font-bold text-stone-700 dark:text-stone-300 shadow-xs">
              {listing.isIndependentSeller || listing.sellerType === 'independent_seller'
                ? 'Direct Trader Lot'
                : 'Registered Farm Herd'}
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1">
              Producer Notes & Feed Routine
            </h4>
            <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed bg-stone-50 dark:bg-stone-800/40 p-4 rounded-xl border border-stone-200 dark:border-stone-800">
              {listing.description}
            </p>
          </div>

          {/* Verified Health History Log */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                <Syringe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Verified Veterinary Passport & Immunization Record
              </h4>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">
                {animalHealth.length} Recorded Treatments
              </span>
            </div>

            <div className="space-y-2 max-h-36 overflow-y-auto">
              {animalHealth.length === 0 ? (
                <p className="text-xs text-stone-400 py-2">Standard initial veterinary inspection verified by MoA field officer.</p>
              ) : (
                animalHealth.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 text-xs"
                  >
                    <div>
                      <span className="font-bold text-stone-900 dark:text-white">{h.vaccineOrMedicine}</span>
                      <span className="text-[11px] text-stone-500 dark:text-stone-400 block">
                        Administered: {h.date} by {h.administeredBy}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold capitalize">
                      {h.treatmentType}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Checkout / Buy Action */}
          <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400">
              <Truck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Escrow protected with TeleBirr & MoA transit manifest.</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 font-bold hover:bg-stone-50 dark:hover:bg-stone-800 cursor-pointer"
              >
                {t('close')}
              </button>

              {listing.status === 'active' && !isExpired && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInitiateBuy(listing);
                  }}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold shadow-md shadow-emerald-950/20 transition-all cursor-pointer"
                >
                  <CreditCard className="w-4 h-4 text-amber-300" />
                  <span>Place Order (ETB {listing.price.toLocaleString()})</span>
                </button>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
