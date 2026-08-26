import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Order, OrderDispute } from '../../types';
import {
  ShieldAlert,
  AlertTriangle,
  X,
  Send,
  Lock,
  Scale,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

interface DisputeModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
  onSubmitDispute: (orderId: string, reason: OrderDispute['reason'], description: string) => void;
}

export const DisputeModal: React.FC<DisputeModalProps> = ({
  order,
  isOpen,
  onClose,
  onSubmitDispute,
}) => {
  const { language, t } = useApp();

  const [reason, setReason] = useState<OrderDispute['reason']>('health_issue');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      onSubmitDispute(order.id, reason, description.trim());
      setIsSubmitting(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-stone-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-900 to-rose-950 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-rose-300">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                MoA Escrow Protection
              </span>
              <h3 className="text-lg font-black font-display">
                {language === 'am' ? 'የግጭት መፍቻ እና የክፍያ ማገጃ' : 'Initiate Escrow Dispute'}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-amber-950 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>Escrow Fund Freeze:</strong> Filing a dispute immediately freezes the TeleBirr escrow payout of{' '}
              <span className="font-bold text-rose-900">ETB {order.totalAmount.toLocaleString()}</span>. A Dire Farms MoA veterinary officer will inspect the case within 24 hours.
            </div>
          </div>

          {/* Reason selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
              Dispute Category
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as OrderDispute['reason'])}
              className="w-full p-3 rounded-xl border border-stone-300 bg-stone-50 font-bold text-xs text-stone-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            >
              <option value="health_issue">Health & Veterinary Inspection Failure (Fever, Lesions, Lethargy)</option>
              <option value="tag_mismatch">Ear Tag or Breed Mismatch on Arrival</option>
              <option value="weight_discrepancy">Significant Weight Discrepancy (&gt; 8% shrinkage / weight loss)</option>
              <option value="transit_delay">Unacceptable Transit Delay or Casualty in Route</option>
              <option value="other">Other Commercial Dispute</option>
            </select>
          </div>

          {/* Description & Evidence */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
              Detailed Reason & Evidence Description
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the discrepancy observed during physical intake inspection, ear tag readings, or veterinary scale check..."
              className="w-full p-3 rounded-xl border border-stone-300 bg-stone-50 text-xs text-stone-900 focus:ring-2 focus:ring-rose-500 focus:outline-none placeholder:text-stone-400"
            />
          </div>

          {/* Order Details Brief */}
          <div className="p-3 bg-stone-100 rounded-xl text-xs space-y-1 text-stone-600 font-mono">
            <div className="flex justify-between">
              <span>Order Number:</span>
              <strong className="text-stone-900">{order.orderNumber}</strong>
            </div>
            <div className="flex justify-between">
              <span>Livestock Tag:</span>
              <strong className="text-stone-900">{order.animalTag} ({order.breed})</strong>
            </div>
            <div className="flex justify-between">
              <span>Escrow Held Amount:</span>
              <strong className="text-stone-900">ETB {order.totalAmount.toLocaleString()}</strong>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 font-bold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !description.trim()}
              className="px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting & Freezing...' : 'Lock Escrow & Open Dispute'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
