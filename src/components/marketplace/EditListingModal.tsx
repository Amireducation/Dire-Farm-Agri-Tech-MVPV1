import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductListing } from '../../types';
import {
  X,
  Edit3,
  DollarSign,
  PauseCircle,
  PlayCircle,
  Trash2,
  Calendar,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';

interface EditListingModalProps {
  listing: ProductListing | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EditListingModal: React.FC<EditListingModalProps> = ({
  listing,
  isOpen,
  onClose,
}) => {
  const { updateListing, pauseListing, reactivateListing, deleteListing, t, language } = useApp();

  const [price, setPrice] = useState<number>(listing?.price || 0);
  const [description, setDescription] = useState<string>(listing?.description || '');
  const [imageUrl, setImageUrl] = useState<string>(listing?.imageUrl || '');
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Sync state if listing changes
  React.useEffect(() => {
    if (listing) {
      setPrice(listing.price);
      setDescription(listing.description);
      setImageUrl(listing.imageUrl);
      setIsDeleting(false);
    }
  }, [listing]);

  if (!isOpen || !listing) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (price <= 0) return;

    updateListing(listing.id, {
      price: Number(price),
      description: description.trim(),
      imageUrl: imageUrl.trim() || listing.imageUrl,
    });

    onClose();
  };

  const handleTogglePause = () => {
    if (listing.status === 'paused' || listing.status === 'expired') {
      reactivateListing(listing.id);
    } else {
      pauseListing(listing.id);
    }
    onClose();
  };

  const handleDelete = () => {
    deleteListing(listing.id);
    onClose();
  };

  const expiresDate = new Date(listing.expiresAt);
  const isExpired = new Date() > expiresDate || listing.status === 'expired';
  const daysLeft = Math.max(0, Math.ceil((expiresDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl text-stone-900 dark:text-stone-100 my-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center border border-emerald-300 dark:border-emerald-800">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                {language === 'am' ? 'የገበያ ዝርዝር አርትዕ' : 'Manage Product Listing'}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {listing.animalTag} • {listing.breed}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Listing Status Bar & Expiry Notice */}
        <div className="mt-4 p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-stone-600 dark:text-stone-400">Status:</span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-extrabold capitalize ${
                listing.status === 'active'
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                  : listing.status === 'paused'
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                  : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
              }`}
            >
              {listing.status}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 font-mono text-[11px]">
            <Clock className="w-3.5 h-3.5 text-stone-400" />
            <span>{isExpired ? 'Expired' : `${daysLeft} days left`}</span>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          
          {/* Price (ETB) - BR-MKT-002: Must be positive */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
              {t('price')} (ETB - Ethiopian Birr) *
            </label>
            <div className="relative">
              <input
                type="number"
                min="500"
                step="500"
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full pl-4 pr-16 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white font-extrabold text-base focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
              />
              <span className="absolute right-4 top-3 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                ETB
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
              {t('description')}
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              placeholder="Description, health paperwork details, feeding notes..."
            />
          </div>

          {/* Main Photo URL */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
              Primary Photo URL
            </label>
            <div className="relative">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <ImageIcon className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Quick Actions (Pause/Reactivate/Delete) */}
          <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleTogglePause}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                listing.status === 'paused' || listing.status === 'expired'
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-stone-950'
                  : 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 hover:bg-amber-200'
              }`}
            >
              {listing.status === 'paused' || listing.status === 'expired' ? (
                <>
                  <PlayCircle className="w-4 h-4" />
                  <span>Reactivate (30 Days)</span>
                </>
              ) : (
                <>
                  <PauseCircle className="w-4 h-4" />
                  <span>Pause Listing</span>
                </>
              )}
            </button>

            {!isDeleting ? (
              <button
                type="button"
                onClick={() => setIsDeleting(true)}
                className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-rose-600 font-bold">Confirm delete?</span>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  Yes, Remove
                </button>
                <button
                  type="button"
                  onClick={() => setIsDeleting(false)}
                  className="px-2.5 py-1 rounded-lg bg-stone-200 dark:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Form Submit Footer */}
          <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 font-bold text-xs hover:bg-stone-50 dark:hover:bg-stone-800"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={price <= 0}
              className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-950/20 transition-all cursor-pointer"
            >
              {t('save')}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
