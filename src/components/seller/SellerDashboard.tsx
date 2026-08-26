import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductListing } from '../../types';
import { ProductDetailModal } from '../marketplace/ProductDetailModal';
import {
  Plus,
  ShoppingBag,
  TrendingUp,
  CreditCard,
  Truck,
  ShieldCheck,
  MapPin,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  Building,
  DollarSign,
  Package,
} from 'lucide-react';

interface SellerDashboardProps {
  onNavigate: (tab: any) => void;
  onOpenCreateListing: () => void;
}

export const SellerDashboard: React.FC<SellerDashboardProps> = ({
  onNavigate,
  onOpenCreateListing,
}) => {
  const { currentUser, listings, orders, payments, deleteListing, t, language } = useApp();
  const [selectedListing, setSelectedListing] = useState<ProductListing | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Seller's specific listings
  const sellerListings = listings.filter(
    (l) => l.sellerId === currentUser.id || (l.isIndependentSeller && l.sellerPhone === currentUser.phone)
  );

  // Seller's sales orders
  const sellerListingIds = new Set(sellerListings.map((l) => l.id));
  const sellerOrders = orders.filter((o) => sellerListingIds.has(o.listingId));
  const completedOrders = sellerOrders.filter((o) => o.status === 'delivered' || o.status === 'in_transit');
  
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalActiveValue = sellerListings
    .filter((l) => l.status === 'active')
    .reduce((sum, l) => sum + l.price, 0);

  const pendingOrders = sellerOrders.filter((o) => o.status === 'pending' || o.status === 'confirmed');

  const handleDelete = (listingId: string) => {
    deleteListing(listingId);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Seller Header Hero */}
      <div className="bg-gradient-to-r from-stone-900 via-amber-950/40 to-stone-900 border border-amber-900/30 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500 text-stone-950 shadow-md">
              INDEPENDENT SELLER PORTAL
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              MoA Verified Trading Entity
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-100 font-display">
            {currentUser.businessName || currentUser.fullName}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl flex items-center gap-2">
            <Building className="w-4 h-4 text-amber-400" />
            <span>
              {currentUser.businessNameAm ? `${currentUser.businessNameAm} • ` : ''}
              Trading & Direct Livestock Marketplace Gateway ({currentUser.location})
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onOpenCreateListing}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-950/50 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('createListing')}</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Active Lots */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Active Lots
            </span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-stone-900 font-display">
              {sellerListings.filter((l) => l.status === 'active').length}
            </h3>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Total Listed: {sellerListings.length} Animals
            </p>
          </div>
        </div>

        {/* Inventory Value */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Listed Valuation
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-stone-900 font-display">
              ETB {totalActiveValue.toLocaleString()}
            </h3>
            <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              Verified market pricing
            </p>
          </div>
        </div>

        {/* Sales Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Fulfilled Revenue
            </span>
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-stone-900 font-display">
              ETB {totalRevenue.toLocaleString()}
            </h3>
            <p className="text-[11px] text-stone-500 mt-0.5">
              TeleBirr auto-settled
            </p>
          </div>
        </div>

        {/* Buyer Orders */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Incoming Orders
            </span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Truck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-stone-900 font-display">
              {pendingOrders.length}
            </h3>
            <p className="text-[11px] text-amber-700 font-semibold mt-0.5">
              {pendingOrders.length > 0 ? 'Action required' : 'All orders dispatched'}
            </p>
          </div>
        </div>

      </div>

      {/* Seller Listings Management */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-stone-900 font-display">
              My Marketplace Inventory ({sellerListings.length})
            </h2>
            <p className="text-xs text-stone-500">
              Manage your direct seller listings, prices, and stock statuses.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('marketplace')}
              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors"
            >
              View Public Market
            </button>
            <button
              onClick={onOpenCreateListing}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {sellerListings.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-stone-800 mb-1">
              You haven't listed any livestock yet
            </h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto mb-4">
              As an independent seller, you can directly list cattle, sheep, or goats for buyers across Ethiopia without managing a full farm herd.
            </p>
            <button
              onClick={onOpenCreateListing}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-xs shadow-md transition-colors"
            >
              + Create First Marketplace Listing
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-500 font-bold uppercase tracking-wider text-[10px] border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Animal / Breed</th>
                  <th className="py-3 px-4">Tag #</th>
                  <th className="py-3 px-4">Specs</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {sellerListings.map((item) => (
                  <tr key={item.id} className="hover:bg-stone-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.breed}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-lg object-cover bg-stone-100 border border-stone-200 shrink-0"
                        />
                        <div>
                          <div className="font-extrabold text-stone-900 text-xs sm:text-sm">
                            {item.breed}
                          </div>
                          <div className="text-[11px] text-stone-500 capitalize">
                            {t(item.species)} • {item.sellerLocation}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-stone-800">
                      {item.animalTag}
                    </td>

                    <td className="py-3.5 px-4 text-stone-700">
                      <div>{item.weightKg} kg</div>
                      <div className="text-[10px] text-stone-400">{item.ageMonths} months</div>
                    </td>

                    <td className="py-3.5 px-4 font-extrabold text-amber-900 text-xs sm:text-sm">
                      ETB {item.price.toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : item.status === 'sold'
                            ? 'bg-stone-200 text-stone-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.status === 'active' && <CheckCircle2 className="w-3 h-3" />}
                        {item.status.toUpperCase()}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedListing(item)}
                          className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
                          title="View Livestock Passport"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        
                        {confirmDeleteId === item.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="px-2 py-1 rounded-lg bg-rose-600 text-white font-bold text-[10px]"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-lg bg-stone-200 text-stone-700 text-[10px]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                            title="Remove Listing"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Selected Product Passport Modal */}
      {selectedListing && (
        <ProductDetailModal
          listing={selectedListing}
          isOpen={!!selectedListing}
          onClose={() => setSelectedListing(null)}
          onInitiateBuy={() => {
            setSelectedListing(null);
            onNavigate('marketplace');
          }}
        />
      )}

    </div>
  );
};
