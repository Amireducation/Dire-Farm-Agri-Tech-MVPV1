import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PaymentTransaction } from '../../types';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  ShieldCheck,
  Building2,
  FileCheck2,
  AlertCircle,
  Download,
} from 'lucide-react';

export const PaymentsLedgerView: React.FC = () => {
  const { payments, reconcileTransaction, reconcileAllTransactions, t, platformConfig, currentRole } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterReconciled, setFilterReconciled] = useState<'all' | 'reconciled' | 'pending'>('all');

  const filteredPayments = payments.filter((p) => {
    const matchSearch =
      p.transactionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.payerPhone.toLowerCase().includes(searchQuery.toLowerCase());

    const matchReconciled =
      filterReconciled === 'all'
        ? true
        : filterReconciled === 'reconciled'
        ? p.isReconciled
        : !p.isReconciled;

    return matchSearch && matchReconciled;
  });

  const totalVolume = payments.reduce((sum, p) => (p.status === 'completed' ? sum + p.amount : sum), 0);
  const reconciledCount = payments.filter((p) => p.isReconciled).length;
  const pendingCount = payments.filter((p) => !p.isReconciled).length;

  const exportPaymentsCsv = () => {
    const headers = ['Transaction ID', 'Order Number', 'Amount (ETB)', 'Payer Phone', 'Short Code', 'Status', 'Reconciled', 'Timestamp'];
    const rows = payments.map((p) => [
      p.transactionId,
      p.orderNumber,
      p.amount,
      p.payerPhone,
      p.shortCode,
      p.status,
      p.isReconciled ? 'YES' : 'NO',
      p.createdAt,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `TeleBirr_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-700 via-stone-900 to-emerald-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-500/30 text-red-200 border border-red-500/40">
              Ethio Telecom TeleBirr H5 C2B API
            </span>
            <span className="text-xs text-stone-400">• Merchant Short Code: {platformConfig.telebirrMerchantShortCode}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t('telebirrTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl">
            {t('telebirrSubtitle')} — Automated payment verification and core banking ledger reconciliation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={exportPaymentsCsv}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          {(currentRole === 'admin' || currentRole === 'farmer') && pendingCount > 0 && (
            <button
              onClick={reconcileAllTransactions}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-stone-950 font-black text-xs shadow-lg shadow-red-950/40 transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{t('reconcileBtn')} ({pendingCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
            Total TeleBirr Volume
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-stone-900">
            ETB {totalVolume.toLocaleString()}
          </h3>
          <p className="text-xs text-emerald-700 font-bold mt-1">100% Mobile Settlement</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
            Reconciled Transactions
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-emerald-700">
            {reconciledCount} / {payments.length}
          </h3>
          <p className="text-xs text-stone-500 font-semibold mt-1">Direct API Cross-Check Match</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
            Gateway Encryption
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-stone-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            RSA 2048 / TLS 1.3
          </h3>
          <p className="text-xs text-stone-500 font-semibold mt-1">Proclamation No. 1321 Compliant</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search TeleBirr Tx ID (e.g., TBR-202608...), Order #, phone..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 bg-stone-50/50 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'reconciled', 'pending'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setFilterReconciled(mode)}
              className={`px-3 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
                filterReconciled === mode
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-stone-100 flex items-center justify-between">
          <h2 className="font-extrabold text-sm text-stone-900">{t('transactionLedger')}</h2>
          <span className="text-xs text-stone-500 font-mono">
            {filteredPayments.length} entries recorded
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50 text-stone-500 font-bold uppercase text-[10px] border-b border-stone-200">
                <th className="py-3 px-4">Transaction ID</th>
                <th className="py-3 px-4">Order Ref</th>
                <th className="py-3 px-4">Payer Phone</th>
                <th className="py-3 px-4">Settled Amount</th>
                <th className="py-3 px-4">Reconciliation</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-medium">
              {filteredPayments.map((p) => (
                <tr key={p.id} className="hover:bg-stone-50/50">
                  <td className="py-3 px-4 font-mono font-bold text-stone-900">
                    {p.transactionId}
                  </td>
                  <td className="py-3 px-4 font-mono text-stone-700">
                    {p.orderNumber}
                  </td>
                  <td className="py-3 px-4 font-mono text-stone-600">
                    {p.payerPhone}
                  </td>
                  <td className="py-3 px-4 font-extrabold text-stone-900">
                    ETB {p.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    {p.isReconciled ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Reconciled
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Pending Match
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-stone-500 font-mono text-[11px]">
                    {new Date(p.createdAt).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {!p.isReconciled ? (
                      <button
                        onClick={() => reconcileTransaction(p.id)}
                        className="px-3 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors"
                      >
                        Reconcile
                      </button>
                    ) : (
                      <span className="text-[11px] text-stone-400 font-medium">Verified</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
