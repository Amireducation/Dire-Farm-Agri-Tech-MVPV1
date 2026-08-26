import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Order, OrderStatus } from '../../types';
import { TelebirrPaymentModal } from '../payment/TelebirrPaymentModal';
import { OrderReceiptModal } from './OrderReceiptModal';
import { TransitTrackingModal } from './TransitTrackingModal';
import { DisputeModal } from './DisputeModal';
import {
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
  CreditCard,
  Phone,
  MapPin,
  Tag,
  ChevronRight,
  ShieldCheck,
  FileText,
  AlertCircle,
  FileCheck2,
  Printer,
  ShieldAlert,
  Lock,
  Unlock,
  Navigation,
  Sparkles,
} from 'lucide-react';

export const OrderManagement: React.FC = () => {
  const {
    orders,
    updateOrderStatus,
    releaseEscrowMilestone,
    raiseOrderDispute,
    resolveOrderDispute,
    addTransitCheckpoint,
    currentRole,
    currentUser,
    t,
    language,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState<Order | null>(null);
  const [selectedOrderForReceipt, setSelectedOrderForReceipt] = useState<Order | null>(null);
  const [selectedOrderForTransit, setSelectedOrderForTransit] = useState<Order | null>(null);
  const [selectedOrderForDispute, setSelectedOrderForDispute] = useState<Order | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Filter orders based on user role
  const relevantOrders = useMemo(() => {
    if (currentRole === 'admin') return orders;
    if (currentRole === 'farmer' || currentRole === 'seller') {
      return orders.filter(
        (o) => o.sellerId === currentUser.id || o.sellerPhone === currentUser.phone
      );
    }
    return orders.filter((o) => o.buyerId === currentUser.id);
  }, [orders, currentRole, currentUser]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return relevantOrders;
    return relevantOrders.filter((o) => o.status === statusFilter);
  }, [relevantOrders, statusFilter]);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return { label: t('pending'), bg: 'bg-amber-100 text-amber-900 border-amber-300' };
      case 'confirmed':
        return { label: t('confirmed'), bg: 'bg-sky-100 text-sky-900 border-sky-300' };
      case 'in_transit':
        return { label: t('in_transit'), bg: 'bg-purple-100 text-purple-900 border-purple-300' };
      case 'delivered':
        return { label: t('delivered'), bg: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
      case 'cancelled':
        return { label: t('cancelled'), bg: 'bg-rose-100 text-rose-900 border-rose-300' };
    }
  };

  const getStepNumber = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return 1;
      case 'confirmed':
        return 2;
      case 'in_transit':
        return 3;
      case 'delivered':
        return 4;
      case 'cancelled':
        return 0;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">
            {t('ordersTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            {currentRole === 'farmer'
              ? 'Incoming livestock orders awaiting confirmation, logistics, and dispatch'
              : currentRole === 'buyer'
              ? 'Your purchased livestock orders and real-time transit tracking'
              : 'Master Platform Order Management & Audit Pipeline'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-stone-500 bg-stone-100 px-3 py-1.5 rounded-xl">
            {filteredOrders.length} {filteredOrders.length === 1 ? 'Order' : 'Orders'}
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-white p-2 rounded-2xl border border-stone-200 shadow-xs scrollbar-none">
        {[
          { id: 'all', label: 'All Orders' },
          { id: 'pending', label: t('pending') },
          { id: 'confirmed', label: t('confirmed') },
          { id: 'in_transit', label: t('in_transit') },
          { id: 'delivered', label: t('delivered') },
          { id: 'cancelled', label: t('cancelled') },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              statusFilter === tab.id
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-stone-300 p-12 text-center">
          <Truck className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-stone-800 mb-1">No orders found in this category</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            {currentRole === 'buyer'
              ? 'Browse the digital marketplace to purchase certified livestock.'
              : 'Orders placed by verified buyers will appear here in real time.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const badge = getStatusBadge(order.status);
            const currentStep = getStepNumber(order.status);
            const isExpanded = expandedOrderId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden transition-all hover:border-stone-300"
              >
                {/* Main Order Card Row */}
                <div className="p-5 sm:p-6 space-y-4">
                  
                  {/* Top Bar: Order ID, Status, Amount */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-sm">
                        <Truck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-extrabold text-sm sm:text-base text-stone-900">
                            {order.orderNumber}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.bg}`}>
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          Placed on {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-[10px] uppercase font-bold text-stone-400 block">Total Amount</span>
                      <span className="text-xl font-extrabold text-stone-900">
                        ETB {order.totalAmount.toLocaleString()}
                      </span>
                      <div className="mt-0.5 flex flex-col sm:items-end gap-1">
                        {order.paymentStatus === 'paid' ? (
                          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-flex items-center gap-1 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" /> TeleBirr Paid ({order.telebirrTxId})
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md inline-flex items-center gap-1 border border-amber-200">
                            <Clock className="w-3 h-3" /> Payment Pending
                          </span>
                        )}

                        {/* Escrow Stage Indicator */}
                        {order.escrowStage && (
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                              order.escrowStage === 'released'
                                ? 'bg-emerald-500/10 text-emerald-800 border-emerald-300'
                                : order.escrowStage === 'disputed'
                                ? 'bg-rose-500/10 text-rose-800 border-rose-300'
                                : 'bg-purple-500/10 text-purple-800 border-purple-300'
                            }`}
                          >
                            <Lock className="w-2.5 h-2.5" />
                            Escrow: {order.escrowStage.toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Summary Grid: Livestock Details & Parties */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    
                    {/* Animal Details */}
                    <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-100 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                        Livestock Purchased
                      </span>
                      <p className="font-mono font-extrabold text-stone-900 text-sm">{order.animalTag}</p>
                      <p className="text-stone-700 font-semibold">{order.breed}</p>
                      <p className="text-[11px] text-stone-500 capitalize">{t(order.species)}</p>
                    </div>

                    {/* Buyer Details */}
                    <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-100 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                        Buyer Details
                      </span>
                      <p className="font-extrabold text-stone-900">{order.buyerName}</p>
                      <p className="text-stone-600 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-stone-400" /> {order.buyerPhone}
                      </p>
                      <p className="text-[11px] text-stone-500 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-stone-400" /> {order.buyerLocation}
                      </p>
                    </div>

                    {/* Seller Details */}
                    <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-100 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                        Producer / Seller
                      </span>
                      <p className="font-extrabold text-stone-900">{order.sellerName}</p>
                      <p className="text-stone-600 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-stone-400" /> {order.sellerPhone}
                      </p>
                      <p className="text-[11px] text-stone-500">Dire Farms Verified Partner</p>
                    </div>

                  </div>

                  {/* Active Dispute Notice Banner (if disputed) */}
                  {order.dispute && (
                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-rose-900 flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-rose-700" />
                          Active Escrow Dispute: {order.dispute.reason.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-200 text-rose-950">
                          {order.dispute.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-stone-700 font-medium">{order.dispute.description}</p>
                      
                      {currentRole === 'admin' && order.dispute.status === 'opened' && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={() => resolveOrderDispute(order.id, 'refund_buyer', 'Buyer physical inspection verified health disqualification.')}
                            className="px-3 py-1.5 rounded-xl bg-rose-700 text-white font-bold text-[11px] hover:bg-rose-600 cursor-pointer"
                          >
                            Resolve: Refund Buyer (100%)
                          </button>
                          <button
                            onClick={() => resolveOrderDispute(order.id, 'release_seller', 'MoA vet verified stock met agreed weight & health criteria.')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-800 text-white font-bold text-[11px] hover:bg-emerald-700 cursor-pointer"
                          >
                            Resolve: Release to Seller
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 5-Stage Visual Progress Pipeline */}
                  {order.status !== 'cancelled' && (
                    <div className="pt-2">
                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        {[
                          { step: 1, label: '1. Placed & Unconfirmed', id: 'pending' },
                          { step: 2, label: '2. Confirmed & Paid', id: 'confirmed' },
                          { step: 3, label: '3. In Transit (Truck)', id: 'in_transit' },
                          { step: 4, label: '4. Delivered', id: 'delivered' },
                        ].map((s) => {
                          const isDone = currentStep >= s.step;
                          const isCurrent = currentStep === s.step;
                          return (
                            <div key={s.step} className="space-y-1.5">
                              <div
                                className={`h-2 rounded-full transition-all ${
                                  isDone ? 'bg-emerald-600' : 'bg-stone-200'
                                } ${isCurrent ? 'ring-2 ring-emerald-400 ring-offset-1' : ''}`}
                              />
                              <span
                                className={`block text-[11px] font-bold ${
                                  isDone ? 'text-stone-900' : 'text-stone-400'
                                }`}
                              >
                                {s.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Actions & Lifecycle Triggers */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100">
                    <button
                      onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                      className="text-xs font-bold text-stone-600 hover:text-stone-900 flex items-center gap-1"
                    >
                      <FileText className="w-4 h-4 text-stone-400" />
                      <span>{isExpanded ? 'Hide Status History' : 'View Audit Timeline'}</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      
                      {/* Transit Pass / Tracking Modal Button */}
                      {order.transitManifest && (
                        <button
                          onClick={() => setSelectedOrderForTransit(order)}
                          className="flex items-center gap-1 px-3 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-950 font-extrabold text-xs transition-colors cursor-pointer border border-purple-300 shadow-2xs"
                        >
                          <Truck className="w-4 h-4 text-purple-800" />
                          <span>{language === 'am' ? 'የትራንዚት ክትትል' : 'Transit Corridor GPS'}</span>
                        </button>
                      )}

                      {/* Official Bill of Sale & MoA Transit Receipt Button */}
                      {(order.paymentStatus === 'paid' || order.status === 'delivered' || order.status === 'confirmed' || order.status === 'in_transit') && (
                        <button
                          onClick={() => setSelectedOrderForReceipt(order)}
                          className="flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold text-xs transition-colors cursor-pointer border border-amber-300 shadow-2xs"
                        >
                          <FileCheck2 className="w-4 h-4 text-amber-800" />
                          <span>{language === 'am' ? 'ህጋዊ ደረሰኝ' : 'Bill of Sale / Pass'}</span>
                        </button>
                      )}

                      {/* Buyer Pay button if unpaid */}
                      {order.paymentStatus !== 'paid' && order.status !== 'cancelled' && (
                        <button
                          onClick={() => setSelectedOrderForPayment(order)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs shadow-xs cursor-pointer"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>{t('payWithTelebirr')}</span>
                        </button>
                      )}

                      {/* Buyer Escrow Release / Dispute triggers */}
                      {order.paymentStatus === 'paid' && order.status === 'in_transit' && (currentRole === 'buyer' || currentRole === 'admin') && !order.dispute && (
                        <>
                          <button
                            onClick={() => releaseEscrowMilestone(order.id)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs shadow-xs cursor-pointer"
                          >
                            <Unlock className="w-3.5 h-3.5" />
                            <span>Confirm Intake & Release Escrow</span>
                          </button>
                          <button
                            onClick={() => setSelectedOrderForDispute(order)}
                            className="flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 font-bold text-xs cursor-pointer"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>Open Dispute</span>
                          </button>
                        </>
                      )}

                      {/* Farmer / Seller / Admin Vendor actions */}
                      {(currentRole === 'farmer' || currentRole === 'seller' || currentRole === 'admin') && (
                        <>
                          {order.status === 'pending' && (
                            <button
                              onClick={() =>
                                updateOrderStatus(
                                  order.id,
                                  'confirmed',
                                  `Order accepted and confirmed for preparation by ${currentUser.fullName}.`
                                )
                              }
                              className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                            >
                              {t('confirmOrder')}
                            </button>
                          )}

                          {order.status === 'confirmed' && (
                            <button
                              onClick={() =>
                                updateOrderStatus(
                                  order.id,
                                  'in_transit',
                                  `Livestock loaded onto carrier (Reg: ET-3-88204) and dispatched with MoA transit pass.`
                                )
                              }
                              className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-bold text-xs shadow-xs cursor-pointer"
                            >
                              {t('dispatchOrder')}
                            </button>
                          )}

                          {order.status === 'in_transit' && (
                            <button
                              onClick={() =>
                                updateOrderStatus(
                                  order.id,
                                  'delivered',
                                  `Delivered to destination and verified healthy upon receipt.`
                                )
                              }
                              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs shadow-xs cursor-pointer"
                            >
                              {t('markDelivered')}
                            </button>
                          )}
                        </>
                      )}

                      {/* Cancel action if still pending */}
                      {order.status === 'pending' && (
                        <button
                          onClick={() =>
                            updateOrderStatus(order.id, 'cancelled', `Order cancelled by user request.`)
                          }
                          className="px-3 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 font-bold text-xs cursor-pointer"
                        >
                          {t('cancelOrder')}
                        </button>
                      )}

                    </div>
                  </div>

                </div>

                {/* Expanded Timeline Drawer */}
                {isExpanded && (
                  <div className="bg-stone-50 p-5 border-t border-stone-200 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                      {t('timeline')} & Audit Log
                    </h4>
                    <div className="space-y-2">
                      {order.statusTimeline.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-xs">
                          <div className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                          <div className="space-y-0.5">
                            <span className="text-[11px] text-stone-400 font-mono font-medium">
                              {new Date(item.timestamp).toLocaleString()}
                            </span>
                            <p className="text-stone-800 font-semibold">{item.note}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* TeleBirr Modal */}
      {selectedOrderForPayment && (
        <TelebirrPaymentModal
          order={selectedOrderForPayment}
          isOpen={!!selectedOrderForPayment}
          onClose={() => setSelectedOrderForPayment(null)}
        />
      )}

      {/* Official Bill of Sale / Receipt Modal */}
      {selectedOrderForReceipt && (
        <OrderReceiptModal
          order={selectedOrderForReceipt}
          isOpen={!!selectedOrderForReceipt}
          onClose={() => setSelectedOrderForReceipt(null)}
        />
      )}

      {/* Transit Corridor GPS & Checkpoint Tracking Modal */}
      {selectedOrderForTransit && selectedOrderForTransit.transitManifest && (
        <TransitTrackingModal
          manifest={selectedOrderForTransit.transitManifest}
          orderNumber={selectedOrderForTransit.orderNumber}
          isOpen={!!selectedOrderForTransit}
          onClose={() => setSelectedOrderForTransit(null)}
          onAddCheckpointLog={(log) => addTransitCheckpoint(selectedOrderForTransit.id, log)}
        />
      )}

      {/* Escrow Dispute Modal */}
      {selectedOrderForDispute && (
        <DisputeModal
          order={selectedOrderForDispute}
          isOpen={!!selectedOrderForDispute}
          onClose={() => setSelectedOrderForDispute(null)}
          onSubmitDispute={(orderId, reason, description) =>
            raiseOrderDispute(orderId, reason, description)
          }
        />
      )}

    </div>
  );
};
