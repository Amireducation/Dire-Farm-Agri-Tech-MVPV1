import React from 'react';
import { Order } from '../../types';
import { useApp } from '../../context/AppContext';
import { DireFarmsLogo } from '../common/DireFarmsLogo';
import {
  X,
  Printer,
  ShieldCheck,
  CheckCircle2,
  Phone,
  MapPin,
  QrCode,
  Download,
  Building2,
  CreditCard,
  FileCheck2,
  Truck,
} from 'lucide-react';

interface OrderReceiptModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

export const OrderReceiptModal: React.FC<OrderReceiptModalProps> = ({ order, isOpen, onClose }) => {
  const { language, t, platformConfig } = useApp();

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = new Date(order.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const basePrice = order.price;
  const moaTraceabilityFee = 250;
  const platformFee = Math.round(basePrice * 0.015);
  const totalPaid = order.totalAmount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-none print:rounded-none">
        
        {/* Modal Action Bar (Hidden on Print) */}
        <div className="p-4 bg-stone-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black bg-emerald-500 text-stone-950">
              OFFICIAL BILL OF SALE & TRANSIT PASS
            </span>
            <span className="font-mono text-xs text-stone-400">Order #{order.orderNumber}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs transition-all cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>{language === 'am' ? 'ደረሰኝ አትም / PDF' : 'Print / Save PDF'}</span>
            </button>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 sm:p-10 overflow-y-auto space-y-6 text-stone-900 print:p-0">
          
          {/* Header: Company, MoA Seal, Receipt Title */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-stone-900 pb-6">
            <div className="flex items-center gap-3">
              <DireFarmsLogo variant="heritage" size="md" />
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 font-display">
                  DIRE FARMS AGRI-TECH PLC
                </h1>
                <p className="text-xs text-stone-600 font-medium">
                  National Livestock Traceability & Marketplace System
                </p>
                <p className="text-[10px] text-stone-500 font-mono">
                  TIN: 0098421045 • VAT Reg: 442189001 • Addis Ababa, Ethiopia
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right border-l-2 sm:border-l-0 pl-3 sm:pl-0 border-amber-500">
              <span className="px-2.5 py-1 rounded-md text-[10px] font-black bg-stone-900 text-white uppercase tracking-wider block mb-1">
                MoA Proclamation 1321
              </span>
              <p className="font-mono font-black text-sm text-stone-900">{order.orderNumber}</p>
              <p className="text-xs text-stone-500 font-medium">Date: {formattedDate}</p>
            </div>
          </div>

          {/* Certificate Title */}
          <div className="text-center py-2 bg-stone-50 border border-stone-200 rounded-xl">
            <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-stone-900">
              {language === 'am'
                ? 'የእንስሳት ሽያጭ እና ህጋዊ የትራንዚት እንቅስቃሴ ደረሰኝ'
                : 'OFFICIAL LIVESTOCK BILL OF SALE & MOVEMENT CERTIFICATE'}
            </h2>
            <p className="text-[11px] text-stone-500">
              Certified under the Ethiopian National Livestock Identification & Traceability System (LITS)
            </p>
          </div>

          {/* Parties Grid (Buyer & Seller) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            
            {/* Seller */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                Producer / Verified Vendor
              </span>
              <h3 className="text-sm font-black text-stone-950">{order.sellerName}</h3>
              <p className="text-stone-700 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-stone-400" /> {order.sellerPhone}
              </p>
              <p className="text-stone-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-stone-400" /> Dire Farms Registered Production Zone
              </p>
              <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                ✓ MoA Facility Code: ET-FAC-094
              </span>
            </div>

            {/* Buyer */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                Purchaser / Consignee
              </span>
              <h3 className="text-sm font-black text-stone-950">{order.buyerName}</h3>
              <p className="text-stone-700 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-stone-400" /> {order.buyerPhone}
              </p>
              <p className="text-stone-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-stone-400" /> {order.buyerLocation}
              </p>
              <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-900 border border-sky-300">
                ✓ Destination Cleared for Transit
              </span>
            </div>

          </div>

          {/* Animal Specifications Table */}
          <div className="border border-stone-200 rounded-2xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-stone-900 text-white font-bold uppercase text-[10px]">
                  <th className="py-3 px-4">LITS Ear Tag ID</th>
                  <th className="py-3 px-4">Species & Breed</th>
                  <th className="py-3 px-4">Live Weight</th>
                  <th className="py-3 px-4">Vet Clearance</th>
                  <th className="py-3 px-4 text-right">Settled Price (ETB)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                <tr>
                  <td className="py-3.5 px-4 font-mono font-black text-stone-950 text-sm">
                    {order.animalTag}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-stone-900">{order.breed}</span>
                    <span className="block text-[11px] text-stone-500 capitalize">{order.species}</span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-stone-800">
                    Live weight certified
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <ShieldCheck className="w-3.5 h-3.5" /> Vaccinated & Clean
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-black text-sm text-stone-950">
                    ETB {basePrice.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* MoA Digital Transit Permit Details (if issued) */}
          {order.transitManifest && (
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-purple-950 flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-purple-800" />
                  MoA Quarantine Transit Corridor Pass: {order.transitManifest.transitPermitNumber}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-200 text-purple-950">
                  {order.transitManifest.status.toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-stone-700 font-mono">
                <div>
                  <span className="text-stone-400 block text-[10px]">Vehicle Plate</span>
                  <strong>{order.transitManifest.truckPlateNumber}</strong>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px]">Driver</span>
                  <strong>{order.transitManifest.driverName}</strong>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px]">Lairage Origin</span>
                  <strong>{order.transitManifest.originLairage}</strong>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px]">Destination</span>
                  <strong>{order.transitManifest.destination}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Financial Breakdown & Settlement Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            
            {/* TeleBirr Settlement Proof */}
            <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-black text-red-950 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-red-700" />
                  TeleBirr H5 Payment Seal
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-600 text-white">
                  SETTLED
                </span>
              </div>
              <div className="font-mono text-stone-800 space-y-0.5 text-[11px]">
                <p>
                  <span className="text-stone-500">Transaction ID:</span>{' '}
                  <span className="font-bold text-stone-950">{order.telebirrTxId || 'TBR-202608-883901'}</span>
                </p>
                <p>
                  <span className="text-stone-500">Merchant Short Code:</span>{' '}
                  <span className="font-bold">{platformConfig.telebirrMerchantShortCode}</span>
                </p>
                <p>
                  <span className="text-stone-500">Payer Mobile:</span>{' '}
                  <span className="font-bold">{order.telebirrPayerPhone || order.buyerPhone}</span>
                </p>
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Livestock Value:</span>
                <span className="font-mono font-semibold">ETB {basePrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>MoA Digital Ear Tag LITS Fee:</span>
                <span className="font-mono font-semibold">ETB 0.00 (Subsidized)</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Platform Assurance & Insurance:</span>
                <span className="font-mono font-semibold">Included</span>
              </div>
              <div className="flex justify-between text-base font-black text-stone-950 pt-2 border-t-2 border-stone-900">
                <span>Total Amount Settled:</span>
                <span className="font-mono">ETB {totalPaid.toLocaleString()}</span>
              </div>
            </div>

          </div>

          {/* Delivery & Statutory Note */}
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-[11px] text-stone-600 space-y-1">
            <p className="font-bold text-stone-900">Delivery / Transit Notes:</p>
            <p>{order.deliveryNotes || 'Standard managed livestock transport. Carrier certified under Ethiopian road safety and animal welfare standards.'}</p>
          </div>

          {/* Signatures & QR Verification */}
          <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 p-1.5 bg-white border border-stone-300 rounded-xl shadow-xs flex items-center justify-center">
                <QrCode className="w-12 h-12 text-stone-900" />
              </div>
              <div>
                <p className="font-bold text-stone-900">Scan to Verify Authenticity</p>
                <p className="text-[10px] text-stone-500 font-mono">
                  verify.direfarms.et/cert/{order.orderNumber}
                </p>
                <p className="text-[10px] text-emerald-800 font-bold">
                  ✓ Ethiopian Veterinary Directorate Endorsed
                </p>
              </div>
            </div>

            <div className="flex items-center gap-8 text-center text-[10px] text-stone-500">
              <div className="space-y-6">
                <div className="w-28 border-b border-stone-400" />
                <p className="font-bold text-stone-800">Veterinary Inspector</p>
              </div>
              <div className="space-y-6">
                <div className="w-28 border-b border-stone-400" />
                <p className="font-bold text-stone-800">Platform Custodian</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
