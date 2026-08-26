import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductListing, AuctionBid } from '../../types';
import {
  Gavel,
  X,
  Clock,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Award,
  ArrowUpRight,
  Flame,
} from 'lucide-react';

interface LiveAuctionBidModalProps {
  listing: ProductListing | null;
  isOpen: boolean;
  onClose: () => void;
  onPlaceBid?: (listingId: string, bidAmount: number) => void;
}

export const LiveAuctionBidModal: React.FC<LiveAuctionBidModalProps> = ({
  listing,
  isOpen,
  onClose,
  onPlaceBid,
}) => {
  const { language, currentUser, updateListing, showToast } = useApp();

  const [bidAmount, setBidAmount] = useState<number>(0);
  const [telebirrPhone, setTelebirrPhone] = useState<string>(currentUser?.phone || '+251911000000');
  const [agreeEscrow, setAgreeEscrow] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const auctionConfig = listing?.auctionConfig;
  const currentHighestBid = auctionConfig?.currentHighestBidEtb || listing?.price || 0;
  const minIncrement = auctionConfig?.bidIncrementEtb || 1000;
  const minAllowedBid = currentHighestBid + minIncrement;

  useEffect(() => {
    if (listing?.auctionConfig) {
      setBidAmount(minAllowedBid);
    }
  }, [listing, minAllowedBid]);

  // Live Countdown Timer
  useEffect(() => {
    if (!listing?.auctionConfig?.auctionEndsAt) return;

    const calculateTimeLeft = () => {
      const difference = +new Date(listing.auctionConfig!.auctionEndsAt) - +new Date();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [listing]);

  if (!isOpen || !listing || !auctionConfig) return null;

  const handleQuickAdd = (increment: number) => {
    setBidAmount((prev) => Math.max(minAllowedBid, prev + increment));
  };

  const handleSubmitBid = (e: React.FormEvent) => {
    e.preventDefault();

    if (bidAmount < minAllowedBid) {
      showToast(
        `Minimum bid must be at least ETB ${minAllowedBid.toLocaleString()} (Min increment: +ETB ${minIncrement.toLocaleString()})`,
        'error'
      );
      return;
    }

    if (!agreeEscrow) {
      showToast('You must authorize the TeleBirr escrow hold to place an official bid.', 'warning');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const newBid: AuctionBid = {
        id: `bid-${Date.now()}`,
        bidderId: currentUser?.id || 'usr-buyer-demo',
        bidderName: currentUser?.fullName || 'Verified Livestock Trader',
        bidderPhone: telebirrPhone,
        amountEtb: bidAmount,
        timestamp: new Date().toISOString(),
      };

      const updatedAuctionConfig = {
        ...auctionConfig,
        currentHighestBidEtb: bidAmount,
        highestBidderId: currentUser?.id || 'usr-buyer-demo',
        highestBidderName: currentUser?.fullName || 'Verified Livestock Trader',
        bidCount: (auctionConfig.bidCount || 0) + 1,
        bidHistory: [newBid, ...(auctionConfig.bidHistory || [])],
      };

      updateListing(listing.id, {
        price: bidAmount,
        auctionConfig: updatedAuctionConfig,
      });

      if (onPlaceBid) {
        onPlaceBid(listing.id, bidAmount);
      }

      setIsSubmitting(false);
      showToast(
        `Your bid of ETB ${bidAmount.toLocaleString()} has been placed successfully! TeleBirr Escrow locked.`,
        'success'
      );
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-stone-950 via-amber-950 to-stone-900 p-6 text-white border-b border-amber-800/40 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-600 text-white flex items-center gap-1 animate-pulse">
              <Flame className="w-3.5 h-3.5" />
              <span>LIVE AUCTION</span>
            </span>
            <span className="text-xs text-amber-300 font-mono">Lot #{listing.animalTag}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            {language === 'am' && listing.breedAm ? listing.breedAm : listing.breed}
          </h2>
          <p className="text-xs text-stone-300 mt-1">
            Seller: {listing.sellerName} • {listing.sellerLocation}
          </p>
        </div>

        {/* Live Countdown & Price Bar */}
        <div className="bg-amber-500/10 dark:bg-amber-950/40 border-b border-amber-500/20 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          {/* Current Bid */}
          <div>
            <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider block">
              Current Highest Bid
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black font-mono text-amber-600 dark:text-amber-400">
                ETB {currentHighestBid.toLocaleString()}
              </span>
              <span className="text-xs text-stone-500">
                ({auctionConfig.bidCount} bids placed)
              </span>
            </div>
          </div>

          {/* Countdown Clock */}
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500 shrink-0" />
            <div className="flex items-center gap-1.5 font-mono font-bold text-xs sm:text-sm text-stone-900 dark:text-stone-100">
              <div className="bg-white dark:bg-stone-800 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 text-center">
                <span className="block text-sm font-black">{timeLeft.days}</span>
                <span className="text-[9px] text-stone-400 font-sans">DAYS</span>
              </div>
              <span>:</span>
              <div className="bg-white dark:bg-stone-800 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 text-center">
                <span className="block text-sm font-black">{timeLeft.hours}</span>
                <span className="text-[9px] text-stone-400 font-sans">HRS</span>
              </div>
              <span>:</span>
              <div className="bg-white dark:bg-stone-800 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 text-center">
                <span className="block text-sm font-black">{timeLeft.minutes}</span>
                <span className="text-[9px] text-stone-400 font-sans">MIN</span>
              </div>
              <span>:</span>
              <div className="bg-white dark:bg-stone-800 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 text-center">
                <span className="block text-sm font-black text-rose-500">{timeLeft.seconds}</span>
                <span className="text-[9px] text-stone-400 font-sans">SEC</span>
              </div>
            </div>
          </div>

        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          
          {/* Bid Submission Form */}
          <form onSubmit={handleSubmitBid} className="space-y-4">
            
            <div>
              <label className="text-xs font-black uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-2">
                Your Bid Amount (ETB)
              </label>
              
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 font-bold font-mono">
                  ETB
                </span>
                <input
                  type="number"
                  min={minAllowedBid}
                  step={minIncrement}
                  value={bidAmount}
                  onChange={(e) => setBidAmount(parseFloat(e.target.value) || minAllowedBid)}
                  className="w-full pl-16 pr-4 py-3 text-lg font-mono font-black bg-stone-50 dark:bg-stone-800 border-2 border-amber-500/60 rounded-2xl text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
              
              <p className="text-[11px] text-stone-500 mt-1.5">
                Minimum required bid is <strong className="font-mono text-stone-800 dark:text-stone-200">ETB {minAllowedBid.toLocaleString()}</strong> (Increment: +ETB {minIncrement.toLocaleString()})
              </p>
            </div>

            {/* Quick Increment Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] text-stone-400 font-semibold">Quick Raise:</span>
              <button
                type="button"
                onClick={() => handleQuickAdd(1500)}
                className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-amber-500 hover:text-stone-950 text-stone-700 dark:text-stone-300 text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                +1,500
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdd(3000)}
                className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-amber-500 hover:text-stone-950 text-stone-700 dark:text-stone-300 text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                +3,000
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdd(5000)}
                className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-amber-500 hover:text-stone-950 text-stone-700 dark:text-stone-300 text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                +5,000
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdd(10000)}
                className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-amber-500 hover:text-stone-950 text-stone-700 dark:text-stone-300 text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                +10,000
              </button>
            </div>

            {/* TeleBirr Escrow Guarantee Box */}
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-750 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-stone-900 dark:text-white">
                <Smartphone className="w-4 h-4 text-emerald-500" />
                <span>TeleBirr Verified Escrow Guarantee</span>
              </div>

              <div>
                <label className="text-[11px] text-stone-500 block mb-1">
                  Payer TeleBirr Mobile Number:
                </label>
                <input
                  type="text"
                  value={telebirrPhone}
                  onChange={(e) => setTelebirrPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono font-bold bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-xl"
                  required
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-stone-600 dark:text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeEscrow}
                  onChange={(e) => setAgreeEscrow(e.target.checked)}
                  className="mt-0.5 rounded text-amber-600 focus:ring-amber-500"
                />
                <span>
                  I understand that placing a bid authorizes a pre-hold verification on my TeleBirr account. Funds are only transferred if my bid wins when the timer expires.
                </span>
              </label>
            </div>

            {/* Submit Bid Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-2xl bg-linear-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-sm shadow-xl shadow-amber-950/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Gavel className="w-5 h-5" />
              <span>
                {isSubmitting
                  ? 'Verifying TeleBirr & Submitting Bid...'
                  : `Place Official Bid • ETB ${bidAmount.toLocaleString()}`}
              </span>
            </button>
          </form>

          {/* Bid History Table */}
          <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-stone-800">
            <h3 className="text-xs font-black uppercase tracking-wider text-stone-400 flex items-center justify-between">
              <span>Live Bid Stream</span>
              <span className="text-[10px] text-emerald-500 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Real-Time Synchronized
              </span>
            </h3>

            <div className="space-y-2">
              {auctionConfig.bidHistory && auctionConfig.bidHistory.length > 0 ? (
                auctionConfig.bidHistory.map((bid, index) => (
                  <div
                    key={bid.id || index}
                    className={`p-3 rounded-xl flex items-center justify-between text-xs border ${
                      index === 0
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 font-bold'
                        : 'bg-stone-50 dark:bg-stone-850 border-stone-200 dark:border-stone-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {index === 0 ? (
                        <Award className="w-4 h-4 text-amber-500 shrink-0" />
                      ) : (
                        <span className="w-4 text-center font-mono text-[11px] text-stone-400">
                          #{auctionConfig.bidHistory.length - index}
                        </span>
                      )}
                      <div>
                        <span className="text-stone-900 dark:text-white">
                          {bid.bidderName}
                        </span>
                        {index === 0 && (
                          <span className="ml-2 px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-500 text-stone-950">
                            LEADER
                          </span>
                        )}
                        <span className="block text-[10px] text-stone-400">
                          {new Date(bid.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-mono font-extrabold text-sm text-stone-900 dark:text-white">
                        ETB {bid.amountEtb.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-stone-400 text-center py-4">No bids placed yet. Be the first to bid!</p>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
