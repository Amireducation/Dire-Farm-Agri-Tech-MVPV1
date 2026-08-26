import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductListing, Species } from '../../types';
import { ProductDetailModal } from './ProductDetailModal';
import { CreateListingModal } from './CreateListingModal';
import { EditListingModal } from './EditListingModal';
import { MarketPriceTrends } from './MarketPriceTrends';
import { CarcassYieldEstimator } from './CarcassYieldEstimator';
import { LiveAuctionBidModal } from './LiveAuctionBidModal';
import {
  Search,
  Filter,
  ShoppingBag,
  ShieldCheck,
  MapPin,
  Scale,
  CreditCard,
  Plus,
  Eye,
  Edit3,
  SlidersHorizontal,
  TrendingUp,
  Beef,
  X,
  RotateCcw,
  ArrowUpDown,
  UserCheck,
  CheckCircle2,
  Tag,
  Building2,
  ChevronDown,
  Sparkles,
  Clock,
  PauseCircle,
  PlayCircle,
  Gavel,
  Flame,
  Layers,
} from 'lucide-react';

interface MarketplaceViewProps {
  onDirectBuy: (listing: ProductListing) => void;
}

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'weight_desc' | 'weight_asc' | 'breed_asc';
type WeightBracket = 'all' | 'under_40' | '40_100' | '100_300' | '300_450' | 'over_450';

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({ onDirectBuy }) => {
  const { listings, t, currentRole, currentUser, language } = useApp();

  const [activeMarketMode, setActiveMarketMode] = useState<'listings' | 'price_index' | 'carcass_yield'>('listings');
  
  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState<string>('all');
  const [selectedBreed, setSelectedBreed] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedChannel, setSelectedChannel] = useState<'all' | 'independent' | 'farm_direct' | 'my_listings'>('all');
  const [selectedFormat, setSelectedFormat] = useState<'all' | 'fixed_price' | 'live_auction' | 'bulk_batch_consignment'>('all');
  const [weightBracket, setWeightBracket] = useState<WeightBracket>('all');
  const [minWeight, setMinWeight] = useState<string>('');
  const [maxWeight, setMaxWeight] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<number>(150000);
  const [onlyVerified, setOnlyVerified] = useState<boolean>(true);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);

  const [selectedListing, setSelectedListing] = useState<ProductListing | null>(null);
  const [listingToEdit, setListingToEdit] = useState<ProductListing | null>(null);
  const [auctionBidListing, setAuctionBidListing] = useState<ProductListing | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Dynamic list of unique breeds from current listings
  const availableBreeds = useMemo(() => {
    const breedsSet = new Set<string>();
    listings.forEach((item) => {
      if (selectedSpecies === 'all' || item.species === selectedSpecies) {
        if (item.breed) breedsSet.add(item.breed);
      }
    });
    return Array.from(breedsSet).sort();
  }, [listings, selectedSpecies]);

  // Dynamic list of unique locations/regions
  const availableLocations = useMemo(() => {
    const locSet = new Set<string>();
    listings.forEach((item) => {
      if (item.sellerLocation) {
        // Extract primary city/hub
        const city = item.sellerLocation.split('/')[0].split('(')[0].trim();
        if (city) locSet.add(city);
      }
    });
    return Array.from(locSet).sort();
  }, [listings]);

  // Species counts
  const speciesCounts = useMemo(() => {
    const counts: Record<string, number> = { all: listings.length, cattle: 0, sheep: 0, goat: 0, dairy: 0 };
    listings.forEach((item) => {
      if (counts[item.species] !== undefined) {
        counts[item.species]++;
      }
    });
    return counts;
  }, [listings]);

  // Filter and Sort listings
  const filteredListings = useMemo(() => {
    let result = listings.filter((item) => {
      // 1. Global Search (Breed, Tag, Location, Seller Name, Description)
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        item.breed.toLowerCase().includes(q) ||
        (item.breedAm && item.breedAm.toLowerCase().includes(q)) ||
        item.animalTag.toLowerCase().includes(q) ||
        item.sellerLocation.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.species.toLowerCase().includes(q);

      // 2. Species filter
      const matchSpecies = selectedSpecies === 'all' || item.species === selectedSpecies;

      // 3. Breed filter
      const matchBreed = selectedBreed === 'all' || item.breed === selectedBreed;

      // 4. Location / Region filter
      const matchLocation =
        selectedLocation === 'all' ||
        item.sellerLocation.toLowerCase().includes(selectedLocation.toLowerCase());

      // 5. Price filter
      const matchPrice = item.price <= maxPrice;

      // 6. Health verification filter
      const matchHealth = onlyVerified ? item.healthStatus === 'healthy' : true;

      // 7. Seller Origin Channel
      let matchChannel = true;
      if (selectedChannel === 'independent') {
        matchChannel = item.isIndependentSeller || item.sellerType === 'independent_seller';
      } else if (selectedChannel === 'farm_direct') {
        matchChannel = !item.isIndependentSeller && item.sellerType !== 'independent_seller';
      } else if (selectedChannel === 'my_listings') {
        matchChannel = item.sellerId === currentUser.id || item.sellerPhone === currentUser.phone;
      }

      // 8. Listing Format (Fixed Price, Live Auction, Bulk Consignment)
      let matchFormat = true;
      if (selectedFormat === 'live_auction') {
        matchFormat = item.listingType === 'live_auction';
      } else if (selectedFormat === 'bulk_batch_consignment') {
        matchFormat = item.listingType === 'bulk_batch_consignment';
      } else if (selectedFormat === 'fixed_price') {
        matchFormat = !item.listingType || item.listingType === 'fixed_price';
      }

      // 9. Weight Bracket & Custom Weight
      let matchWeight = true;
      if (weightBracket === 'under_40') {
        matchWeight = item.weightKg < 40;
      } else if (weightBracket === '40_100') {
        matchWeight = item.weightKg >= 40 && item.weightKg <= 100;
      } else if (weightBracket === '100_300') {
        matchWeight = item.weightKg > 100 && item.weightKg <= 300;
      } else if (weightBracket === '300_450') {
        matchWeight = item.weightKg > 300 && item.weightKg <= 450;
      } else if (weightBracket === 'over_450') {
        matchWeight = item.weightKg > 450;
      }

      // Custom numeric weight bounds override bracket if specified
      const minW = parseFloat(minWeight);
      const maxW = parseFloat(maxWeight);
      if (!isNaN(minW) && item.weightKg < minW) {
        matchWeight = false;
      }
      if (!isNaN(maxW) && item.weightKg > maxW) {
        matchWeight = false;
      }

      return (
        matchSearch &&
        matchSpecies &&
        matchBreed &&
        matchLocation &&
        matchPrice &&
        matchHealth &&
        matchChannel &&
        matchFormat &&
        matchWeight
      );
    });

    // Apply Sorting
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'price_asc') {
        return a.price - b.price;
      }
      if (sortBy === 'price_desc') {
        return b.price - a.price;
      }
      if (sortBy === 'weight_desc') {
        return b.weightKg - a.weightKg;
      }
      if (sortBy === 'weight_asc') {
        return a.weightKg - b.weightKg;
      }
      if (sortBy === 'breed_asc') {
        return a.breed.localeCompare(b.breed);
      }
      return 0;
    });

    return result;
  }, [
    listings,
    searchQuery,
    selectedSpecies,
    selectedBreed,
    selectedLocation,
    selectedChannel,
    selectedFormat,
    weightBracket,
    minWeight,
    maxWeight,
    maxPrice,
    onlyVerified,
    currentUser,
    sortBy,
  ]);

  // Check if any filter is active
  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery.trim() !== '' ||
      selectedSpecies !== 'all' ||
      selectedBreed !== 'all' ||
      selectedLocation !== 'all' ||
      selectedChannel !== 'all' ||
      selectedFormat !== 'all' ||
      weightBracket !== 'all' ||
      minWeight !== '' ||
      maxWeight !== '' ||
      maxPrice < 150000 ||
      !onlyVerified
    );
  }, [
    searchQuery,
    selectedSpecies,
    selectedBreed,
    selectedLocation,
    selectedChannel,
    selectedFormat,
    weightBracket,
    minWeight,
    maxWeight,
    maxPrice,
    onlyVerified,
  ]);

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedSpecies('all');
    setSelectedBreed('all');
    setSelectedLocation('all');
    setSelectedChannel('all');
    setSelectedFormat('all');
    setWeightBracket('all');
    setMinWeight('');
    setMaxWeight('');
    setMaxPrice(150000);
    setOnlyVerified(true);
    setSortBy('newest');
  };

  const quickSearchTags = [
    'Boran Bull',
    'Hararghe Steer',
    'Somali Sheep',
    'Bishoftu',
    'Dire Dawa',
    'Kera Terminal',
    'Export Grade',
  ];

  return (
    <div className="space-y-6">
      
      {/* Marketplace Banner */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-850 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Direct Farm Gate & Independent Seller Hub
            </span>
            <span className="text-xs text-stone-400">• Real-Time Ethiopian Livestock Exchange</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
            {t('marketplaceTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl">
            {t('marketplaceSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Sub-view switcher: Listings vs Price Index vs Carcass Yield */}
          <div className="flex items-center bg-stone-800/80 border border-stone-700 p-1 rounded-2xl">
            <button
              onClick={() => setActiveMarketMode('listings')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeMarketMode === 'listings'
                  ? 'bg-amber-500 text-stone-950 font-black shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'የገበያ ዝርዝር' : 'Livestock Listings'}</span>
            </button>
            <button
              onClick={() => setActiveMarketMode('price_index')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeMarketMode === 'price_index'
                  ? 'bg-amber-500 text-stone-950 font-black shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'የቀጥታ ዋጋ' : 'Price Index'}</span>
            </button>
            <button
              onClick={() => setActiveMarketMode('carcass_yield')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeMarketMode === 'carcass_yield'
                  ? 'bg-rose-700 text-white font-black shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <Beef className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'የስጋ ምርት' : 'Carcass Yield'}</span>
            </button>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-950/40 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>
              {currentRole === 'seller'
                ? 'List Livestock Lot'
                : currentRole === 'farmer'
                ? t('createListing')
                : 'Sell on Marketplace'}
            </span>
          </button>
        </div>
      </div>

      {activeMarketMode === 'price_index' ? (
        <MarketPriceTrends />
      ) : activeMarketMode === 'carcass_yield' ? (
        <CarcassYieldEstimator />
      ) : (
        <>
          {/* Main Global Search & Filter Container */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4">
            
            {/* Top Row: Global Search Input + Sort Dropdown + Filter Expand Toggle */}
            <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
              
              {/* Search Box with Clear Button */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    language === 'am'
                      ? 'በዝርያ፣ በጆሮ ታግ፣ በሻጭ ስም ወይም በከተማ ይፈልጉ...'
                      : 'Search by breed (e.g. Boran), tag (ET-DIR-2026), seller, or city...'
                  }
                  className="w-full pl-10 pr-10 py-3 text-xs sm:text-sm rounded-2xl border border-stone-300 bg-stone-50/70 text-stone-900 font-medium placeholder:text-stone-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all shadow-inner"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-3 p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200 cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Sort Selector & Advanced Filters Toggle */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1.5 bg-stone-50 border border-stone-300 rounded-2xl px-3 py-2 text-xs">
                  <ArrowUpDown className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                  <span className="text-stone-400 font-semibold hidden sm:inline">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="bg-transparent text-stone-900 font-bold focus:outline-hidden cursor-pointer"
                  >
                    <option value="newest">Newest Listed</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="weight_desc">Weight: Heaviest First</option>
                    <option value="weight_asc">Weight: Lightest First</option>
                    <option value="breed_asc">Breed Name (A-Z)</option>
                  </select>
                </div>

                <button
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                    showAdvancedFilters || hasActiveFilters
                      ? 'bg-emerald-800 text-white border-emerald-900 shadow-xs'
                      : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{language === 'am' ? 'ተጨማሪ ማጣሪያ' : 'Filters'}</span>
                  {hasActiveFilters && (
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                  )}
                </button>
              </div>

            </div>

            {/* Quick Search Suggestions */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs text-stone-500">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 shrink-0 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Popular:
              </span>
              {quickSearchTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSearchQuery(tag)}
                  className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 text-stone-600 font-medium text-[11px] transition-colors border border-stone-200 cursor-pointer shrink-0"
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Row 2: Species Category Badges */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-t border-stone-100 pt-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 shrink-0 mr-1">
                Species:
              </span>
              {[
                { id: 'all', label: t('all'), count: speciesCounts.all },
                { id: 'cattle', label: t('cattle'), count: speciesCounts.cattle },
                { id: 'sheep', label: t('sheep'), count: speciesCounts.sheep },
                { id: 'goat', label: t('goat'), count: speciesCounts.goat },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setSelectedSpecies(tab.id);
                    setSelectedBreed('all'); // reset breed if species changes
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    selectedSpecies === tab.id
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono ${
                      selectedSpecies === tab.id
                        ? 'bg-emerald-950/60 text-emerald-200'
                        : 'bg-stone-200/80 text-stone-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Row 3: Weight Range Brackets */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-t border-stone-100 pt-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 shrink-0 mr-1 flex items-center gap-1">
                <Scale className="w-3 h-3 text-stone-400" /> Weight:
              </span>
              {[
                { id: 'all', label: 'All Weights' },
                { id: 'under_40', label: '< 40 kg (Small Ruminants)' },
                { id: '40_100', label: '40 - 100 kg (Large Sheep/Goats)' },
                { id: '100_300', label: '100 - 300 kg (Young Cattle)' },
                { id: '300_450', label: '300 - 450 kg (Prime Steers)' },
                { id: 'over_450', label: '> 450 kg (Heavy Commercial)' },
              ].map((w) => (
                <button
                  key={w.id}
                  onClick={() => {
                    setWeightBracket(w.id as WeightBracket);
                    setMinWeight('');
                    setMaxWeight('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    weightBracket === w.id
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>

            {/* Expandable Advanced Filters Panel */}
            {showAdvancedFilters && (
              <div className="pt-4 border-t border-stone-200 space-y-4 bg-stone-50/70 p-4 rounded-2xl border">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  
                  {/* Breed Selector */}
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1 flex items-center gap-1">
                      <Tag className="w-3 h-3 text-emerald-700" /> Breed Archetype
                    </label>
                    <select
                      value={selectedBreed}
                      onChange={(e) => setSelectedBreed(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-semibold focus:ring-2 focus:ring-emerald-700"
                    >
                      <option value="all">All Breeds ({availableBreeds.length})</option>
                      {availableBreeds.map((breed) => (
                        <option key={breed} value={breed}>
                          {breed}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Location / Region Hub */}
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-rose-600" /> Origin / Trading Hub
                    </label>
                    <select
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-semibold focus:ring-2 focus:ring-emerald-700"
                    >
                      <option value="all">All Regional Markets</option>
                      {availableLocations.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Seller Origin Channel */}
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1 flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-purple-700" /> Seller Channel
                    </label>
                    <select
                      value={selectedChannel}
                      onChange={(e) => setSelectedChannel(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-semibold focus:ring-2 focus:ring-emerald-700"
                    >
                      <option value="all">All Sellers</option>
                      <option value="farm_direct">Farm Herd Direct (Producers)</option>
                      <option value="independent">Independent Aggregators / Merchants</option>
                      <option value="my_listings">My Listings Only</option>
                    </select>
                  </div>

                  {/* Custom Weight Min / Max Bounds */}
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1 flex items-center gap-1">
                      <Scale className="w-3 h-3 text-amber-600" /> Exact Weight Range (kg)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        placeholder="Min kg"
                        value={minWeight}
                        onChange={(e) => {
                          setMinWeight(e.target.value);
                          setWeightBracket('all');
                        }}
                        className="w-1/2 px-2.5 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-semibold focus:ring-2 focus:ring-emerald-700 text-xs"
                      />
                      <span className="text-stone-400 font-bold">-</span>
                      <input
                        type="number"
                        placeholder="Max kg"
                        value={maxWeight}
                        onChange={(e) => {
                          setMaxWeight(e.target.value);
                          setWeightBracket('all');
                        }}
                        className="w-1/2 px-2.5 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-semibold focus:ring-2 focus:ring-emerald-700 text-xs"
                      />
                    </div>
                  </div>

                </div>

                {/* Price ceiling slider & MoA Certified checkbox */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-200 text-xs">
                  
                  {/* Price Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                        Max Price Ceiling:
                      </label>
                      <span className="text-emerald-800 font-extrabold font-mono">
                        ETB {maxPrice.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="10000"
                      max="150000"
                      step="5000"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="w-full accent-emerald-800 cursor-pointer"
                    />
                  </div>

                  {/* MoA Health Checkbox */}
                  <div className="flex items-center sm:justify-end">
                    <label className="flex items-center gap-2 cursor-pointer pt-2 font-bold text-stone-800 select-none bg-white px-3 py-2 rounded-xl border border-stone-200">
                      <input
                        type="checkbox"
                        checked={onlyVerified}
                        onChange={(e) => setOnlyVerified(e.target.checked)}
                        className="w-4 h-4 rounded text-emerald-800 focus:ring-emerald-600 accent-emerald-800"
                      />
                      <span className="flex items-center gap-1.5 text-xs">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        {t('filterByHealth')}
                      </span>
                    </label>
                  </div>

                </div>
              </div>
            )}

            {/* Active Filters Badges & Result Count */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs">
              
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-stone-500 font-bold">
                  Showing <strong className="text-stone-900">{filteredListings.length}</strong> of {listings.length} lots:
                </span>

                {/* Active Pill: Search */}
                {searchQuery && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-[11px] font-bold">
                    Search: "{searchQuery}"
                    <button onClick={() => setSearchQuery('')} className="hover:text-rose-600 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {/* Active Pill: Species */}
                {selectedSpecies !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-[11px] font-bold capitalize">
                    {selectedSpecies}
                    <button onClick={() => setSelectedSpecies('all')} className="hover:text-rose-600 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {/* Active Pill: Breed */}
                {selectedBreed !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-[11px] font-bold">
                    Breed: {selectedBreed}
                    <button onClick={() => setSelectedBreed('all')} className="hover:text-rose-600 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {/* Active Pill: Location */}
                {selectedLocation !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200 text-[11px] font-bold">
                    Region: {selectedLocation}
                    <button onClick={() => setSelectedLocation('all')} className="hover:text-rose-600 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {/* Active Pill: Weight Bracket */}
                {weightBracket !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-100 text-stone-900 border border-stone-300 text-[11px] font-bold">
                    Weight: {weightBracket.replace('_', ' ')}
                    <button onClick={() => setWeightBracket('all')} className="hover:text-rose-600 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {/* Active Pill: Custom Weight */}
                {(minWeight || maxWeight) && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-100 text-stone-900 border border-stone-300 text-[11px] font-bold font-mono">
                    Weight: {minWeight || '0'} - {maxWeight || '∞'} kg
                    <button
                      onClick={() => {
                        setMinWeight('');
                        setMaxWeight('');
                      }}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {/* Active Pill: Channel */}
                {selectedChannel !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-purple-900 border border-purple-200 text-[11px] font-bold">
                    Channel: {selectedChannel.replace('_', ' ')}
                    <button onClick={() => setSelectedChannel('all')} className="hover:text-rose-600 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {/* Active Pill: Price Ceiling */}
                {maxPrice < 150000 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold">
                    Max: ETB {maxPrice.toLocaleString()}
                    <button onClick={() => setMaxPrice(150000)} className="hover:text-rose-600 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>

              {/* Reset All Filters Button */}
              {hasActiveFilters && (
                <button
                  onClick={resetAllFilters}
                  className="flex items-center gap-1 text-xs font-bold text-rose-700 hover:text-rose-900 cursor-pointer underline hover:no-underline"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Clear All Filters</span>
                </button>
              )}

            </div>

          </div>

          {/* Listings Grid */}
          {filteredListings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-stone-300 p-12 text-center space-y-3">
              <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-stone-400">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-black text-stone-900">No marketplace listings match your filter criteria</h3>
              <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto">
                Try widening your weight limits, adjusting price ceilings, or resetting search keywords to explore all available livestock.
              </p>
              <div className="pt-2">
                <button
                  onClick={resetAllFilters}
                  className="px-5 py-2.5 rounded-2xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-black shadow-sm cursor-pointer transition-colors inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredListings.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-stone-200 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
                >
                  <div>
                    
                    {/* Photo & Tag Header */}
                    <div className="relative h-52 bg-stone-100 overflow-hidden">
                      <img
                        src={item.imageUrl}
                        alt={item.breed}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                        <span className="px-2.5 py-1 rounded-xl bg-stone-950/85 backdrop-blur-xs text-white font-mono font-black text-xs border border-white/10 shadow-sm">
                          {item.animalTag}
                        </span>
                        {item.isIndependentSeller || item.sellerType === 'independent_seller' ? (
                          <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-amber-500 text-stone-950 shadow-xs">
                            Independent Merchant
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-emerald-800 text-white shadow-xs">
                            Farm Herd Direct
                          </span>
                        )}
                      </div>

                      <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
                        <span className="px-2.5 py-1 rounded-xl text-[11px] font-extrabold bg-emerald-100 text-emerald-950 border border-emerald-300 shadow-sm flex items-center gap-1 backdrop-blur-xs">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                          MoA Certified
                        </span>
                        {(item.sellerId === currentUser.id || item.sellerPhone === currentUser.phone) && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                            My Listing
                          </span>
                        )}
                      </div>

                      {item.status === 'sold' && (
                        <div className="absolute inset-0 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center">
                          <span className="px-5 py-2 rounded-2xl bg-rose-600 text-white font-black uppercase text-sm tracking-wider shadow-lg">
                            Sold Out
                          </span>
                        </div>
                      )}

                      <div className="absolute bottom-3 right-3 bg-stone-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl text-amber-300 font-extrabold text-sm border border-white/10 shadow-md">
                        ETB {item.price.toLocaleString()}
                      </div>
                    </div>

                    {/* Listing Metadata */}
                    <div className="p-5 space-y-3">
                      <div>
                        <h3 className="font-black text-stone-950 text-base font-display">{item.breed}</h3>
                        <div className="flex items-center justify-between text-xs text-stone-500 mt-1">
                          <p className="capitalize flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-rose-500" />
                            {item.sellerLocation} • {t(item.species)}
                          </p>
                          <span className="text-[11px] font-semibold text-stone-700 truncate max-w-[130px]">
                            {item.sellerName}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-stone-50 border border-stone-100 text-xs">
                        <div>
                          <span className="text-stone-400 text-[10px] uppercase font-bold block">{t('weight')}</span>
                          <strong className="text-stone-900 font-extrabold text-xs font-mono">{item.weightKg} {t('kg')}</strong>
                        </div>
                        <div>
                          <span className="text-stone-400 text-[10px] uppercase font-bold block">{t('age')}</span>
                          <strong className="text-stone-900 font-extrabold text-xs font-mono">{item.ageMonths} {t('months')}</strong>
                        </div>
                      </div>

                      <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                  </div>

                  {/* Action Footer */}
                  <div className="p-3 bg-stone-50 border-t border-stone-100 flex items-center gap-2">
                    <button
                      onClick={() => setSelectedListing(item)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-white hover:bg-stone-100 border border-stone-300 text-stone-800 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-stone-500" />
                      <span>{t('viewLivestockPassport')}</span>
                    </button>

                    {(item.sellerId === currentUser.id || item.sellerPhone === currentUser.phone || currentRole === 'admin') ? (
                      <button
                        onClick={() => {
                          setListingToEdit(item);
                          setIsEditModalOpen(true);
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black shadow-xs transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Manage</span>
                      </button>
                    ) : item.status === 'active' ? (
                      <button
                        onClick={() => onDirectBuy(item)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-black shadow-xs transition-colors cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5 text-amber-300" />
                        <span>{t('buyNow')}</span>
                      </button>
                    ) : null}
                  </div>

                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {selectedListing && (
        <ProductDetailModal
          listing={selectedListing}
          isOpen={!!selectedListing}
          onClose={() => setSelectedListing(null)}
          onInitiateBuy={onDirectBuy}
        />
      )}

      {listingToEdit && isEditModalOpen && (
        <EditListingModal
          listing={listingToEdit}
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setListingToEdit(null);
          }}
        />
      )}

      {isCreateModalOpen && (
        <CreateListingModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

    </div>
  );
};
