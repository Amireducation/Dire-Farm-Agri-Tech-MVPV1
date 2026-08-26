import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Order } from '../../types';
import {
  X,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Receipt,
  FileCheck,
  RefreshCw,
  QrCode,
  Building2,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface TelebirrPaymentModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentComplete?: () => void;
}

export const TelebirrPaymentModal: React.FC<TelebirrPaymentModalProps> = ({
  order,
  isOpen,
  onClose,
  onPaymentComplete,
}) => {
  const { processTelebirrPayment, currentUser, platformConfig, t } = useApp();

  const [step, setStep] = useState<'input' | 'processing' | 'success'>('input');
  const [payerPhone, setPayerPhone] = useState(currentUser.phone || '+251933887711');
  const [pin, setPin] = useState('123456');
  const [txDetails, setTxDetails] = useState<{ txId: string; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !order) return null;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payerPhone || !pin) return;

    setIsSubmitting(true);
    setStep('processing');

    try {
      const result = await processTelebirrPayment(order.id, payerPhone, pin);
      setTxDetails({ txId: result.txId, message: result.message });
      setStep('success');
      
      // Trigger festive celebration
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // ignore
      }

      if (onPaymentComplete) {
        onPaymentComplete();
      }
    } catch (err: any) {
      alert('Payment failed: ' + err.message);
      setStep('input');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-stone-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* TeleBirr Brand Header */}
        <div className="bg-gradient-to-r from-red-600 via-red-500 to-amber-500 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-red-600 flex items-center justify-center font-black text-lg shadow-md">
              TB
            </div>
            <div>
              <h2 className="font-extrabold text-lg leading-tight">TeleBirr H5 Gateway</h2>
              <p className="text-[11px] text-red-100 font-medium">Ethio Telecom Mobile Money</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-black/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Input & Authorization */}
        {step === 'input' && (
          <div className="p-6 space-y-5 text-xs sm:text-sm">
            
            {/* Merchant Summary Box */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-500 font-medium">Merchant</span>
                <strong className="text-stone-900 font-extrabold">Dire Farms Private Limited</strong>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-500 font-medium">Short Code</span>
                <span className="font-mono font-bold text-stone-700">{platformConfig.telebirrMerchantShortCode}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-500 font-medium">{t('orderNumber')}</span>
                <span className="font-mono font-bold text-stone-700">{order.orderNumber}</span>
              </div>
              <div className="pt-2 border-t border-stone-200 flex items-center justify-between">
                <span className="font-bold text-stone-700 text-xs">Total Amount Due</span>
                <span className="text-xl font-black text-red-600">
                  ETB {order.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handlePay} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  {t('telebirrPhone')} *
                </label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    value={payerPhone}
                    onChange={(e) => setPayerPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 font-mono font-bold text-stone-900 focus:ring-2 focus:ring-red-500"
                    placeholder="+2519..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  {t('telebirrPin')} (Simulation: 123456) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    maxLength={6}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 font-mono text-center tracking-widest font-extrabold text-stone-900 focus:ring-2 focus:ring-red-500"
                    placeholder="••••••"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Encrypted using TeleBirr RSA 2048-bit Merchant Keys. Funds are held in escrow until livestock delivery confirmation.
                </span>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-bold hover:bg-stone-50"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold shadow-md shadow-red-950/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Authorize ETB {order.totalAmount.toLocaleString()}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

          </div>
        )}

        {/* Step 2: Processing state */}
        {step === 'processing' && (
          <div className="p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto animate-spin">
              <RefreshCw className="w-8 h-8" />
            </div>
            <h3 className="text-base font-extrabold text-stone-900">
              Connecting with Ethio Telecom TeleBirr...
            </h3>
            <p className="text-xs text-stone-500 max-w-xs mx-auto">
              Verifying wallet credentials, checking balance, and generating cryptographically signed transaction token.
            </p>
          </div>
        )}

        {/* Step 3: Success Receipt */}
        {step === 'success' && txDetails && (
          <div className="p-6 space-y-5 text-xs sm:text-sm">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto font-black shadow-xs">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-black text-stone-900 pt-2">Payment Authorized!</h3>
              <p className="text-xs text-stone-500">TeleBirr instant notification sent to {payerPhone}</p>
            </div>

            {/* Official Electronic Receipt Card */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2.5 text-xs font-mono">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <span className="text-stone-500 font-sans font-bold uppercase text-[10px]">
                  {t('txId')}
                </span>
                <span className="font-extrabold text-stone-900">{txDetails.txId}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-stone-500 font-sans font-medium">Order Number:</span>
                <span className="font-bold text-stone-800">{order.orderNumber}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-stone-500 font-sans font-medium">Amount Settled:</span>
                <span className="font-extrabold text-emerald-700 text-sm font-sans">
                  ETB {order.totalAmount.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-stone-500 font-sans font-medium">Payment Timestamp:</span>
                <span className="text-stone-700">{new Date().toLocaleString()}</span>
              </div>

              <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-[11px] font-sans">
                <span className="text-stone-500">Reconciliation Status:</span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  Reconciled (Core API)
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-extrabold shadow-md transition-colors"
            >
              Done & View Order
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
