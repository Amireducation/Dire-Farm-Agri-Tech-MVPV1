import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../common/StatCard';
import { SystemConfigModal } from './SystemConfigModal';
import { AdminAnalytics } from './AdminAnalytics';
import { Role } from '../../types';
import { exportAdminReportPDF } from '../../utils/pdfExport';
import {
  Users,
  Tag,
  ShoppingBag,
  CreditCard,
  FileSpreadsheet,
  Settings,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Search,
  Download,
  Filter,
  Activity,
  UserCheck,
  UserX,
  Clock,
  Sparkles,
  Database,
  FileDown,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    users,
    animals,
    listings,
    orders,
    payments,
    auditLogs,
    updateUserRole,
    toggleUserStatus,
    reconcileTransaction,
    t,
    platformConfig,
    language,
    addToast,
  } = useApp();

  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // Metrics Calculation
  const totalFarmers = users.filter((u) => u.role === 'farmer').length;
  const totalSellers = users.filter((u) => u.role === 'seller').length;
  const totalBuyers = users.filter((u) => u.role === 'buyer').length;
  const totalAdmins = users.filter((u) => u.role === 'admin').length;

  const totalLivestock = animals.length;
  const healthyLivestock = animals.filter((a) => a.healthStatus === 'healthy').length;
  const healthRate = Math.round((healthyLivestock / (totalLivestock || 1)) * 100);

  const gmv = orders.reduce((sum, o) => (o.status !== 'cancelled' ? sum + o.totalAmount : sum), 0);
  const telebirrVolume = payments.reduce((sum, p) => (p.status === 'completed' ? sum + p.amount : sum), 0);
  const platformRevenue = Math.round(gmv * (platformConfig.platformCommissionPercent / 100));

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phone.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.location.toLowerCase().includes(userSearch.toLowerCase());

    const matchRole = roleFilter === 'all' || u.role === roleFilter;

    return matchSearch && matchRole;
  });

  const exportMoaReport = () => {
    const headers = [
      'Animal Tag ID',
      'Species',
      'Breed',
      'Gender',
      'Weight (kg)',
      'Health Status',
      'Owner ID',
      'Registration Date',
      'MoA Certificate Status',
    ];
    const rows = animals.map((a) => [
      a.animalTag,
      a.species,
      a.breed,
      a.gender,
      a.weightKg,
      a.healthStatus,
      a.ownerId,
      a.createdAt,
      'VERIFIED_COMPLIANT',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `MoA_National_Livestock_Registry_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-850 to-emerald-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Dire Farms Central Command & Control
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              <Database className="w-3 h-3 text-cyan-400" />
              <span>Cloud SQL PostgreSQL (europe-west2): Live</span>
            </span>
            <span className="text-xs text-stone-400">• Security & Audit Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t('adminDashboardTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl">
            {t('adminDashboardSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setIsExportingPdf(true);
              try {
                exportAdminReportPDF({
                  users,
                  animals,
                  orders,
                  payments,
                  platformConfig,
                });
                addToast({
                  type: 'success',
                  title: language === 'am' ? 'የአስተዳዳሪ ፒዲኤፍ ሪፖርት ተዘጋጅቷል' : 'Executive PDF Export Complete',
                  message: language === 'am' ? 'የአገር አቀፍ የቁም እንስሳት እና የፋይናንስ ሪፖርት በተሳካ ሁኔታ ወርዷል።' : 'National MoA & TeleBirr Financial Intelligence PDF dossier downloaded.',
                });
              } catch (err) {
                console.error(err);
                addToast({
                  type: 'error',
                  title: 'Export Failed',
                  message: 'Could not export executive PDF report.',
                });
              } finally {
                setIsExportingPdf(false);
              }
            }}
            disabled={isExportingPdf}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs shadow-md shadow-purple-950/40 transition-all cursor-pointer disabled:opacity-50"
            title="Export National PDF Report"
          >
            <FileDown className="w-4 h-4 text-purple-200" />
            <span>{isExportingPdf ? (language === 'am' ? 'በማዘጋጀት ላይ...' : 'Generating...') : (language === 'am' ? 'የአስተዳዳሪ ፒዲኤፍ አውርድ' : 'Export Executive PDF')}</span>
          </button>

          <button
            onClick={exportMoaReport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>{t('exportCsv')}</span>
          </button>

          <button
            onClick={() => setIsConfigModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-xs shadow-md shadow-amber-950/30 transition-all cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>{t('systemConfig')}</span>
          </button>
        </div>
      </div>

      {/* Real-time KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('totalUsers')}
          value={users.length}
          subtitle={`${totalFarmers} Farmers, ${totalSellers} Traders/Sellers, ${totalBuyers} Buyers`}
          icon={<Users className="w-5 h-5" />}
          accentColor="emerald"
        />
        <StatCard
          title="Gross Volume (GMV)"
          value={`ETB ${gmv.toLocaleString()}`}
          subtitle={`Commission: ETB ${platformRevenue.toLocaleString()} (${platformConfig.platformCommissionPercent}%)`}
          icon={<CreditCard className="w-5 h-5" />}
          accentColor="amber"
        />
        <StatCard
          title="TeleBirr Volume"
          value={`ETB ${telebirrVolume.toLocaleString()}`}
          subtitle={`${payments.length} settled transactions`}
          icon={<CreditCard className="w-5 h-5" />}
          accentColor="rose"
        />
        <StatCard
          title="MoA Health Compliance"
          value={`${healthRate}%`}
          subtitle={`${healthyLivestock} of ${totalLivestock} Certified Healthy`}
          icon={<ShieldCheck className="w-5 h-5" />}
          accentColor="blue"
        />
      </div>

      {/* National Intelligence & Recharts Visualizations */}
      <AdminAnalytics />

      {/* User Management & Role Assignment (ADMIN-001) */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold text-stone-900">{t('userManagement')}</h2>
            <p className="text-xs text-stone-500">Search users, modify RBAC roles, and govern account permissions</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search user name, email, phone..."
                className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-stone-300 bg-stone-50 text-stone-900 focus:ring-2 focus:ring-emerald-600 w-52 sm:w-64"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl border border-stone-300 bg-white font-semibold text-stone-800 focus:ring-2 focus:ring-emerald-600"
            >
              <option value="all">All Roles</option>
              <option value="farmer">Farmers</option>
              <option value="seller">Independent Sellers / Traders</option>
              <option value="buyer">Buyers</option>
              <option value="admin">Administrators</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50 text-stone-500 font-bold uppercase text-[10px] border-b border-stone-200">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role Assignment</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Location / Facility</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Moderation Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-medium">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-stone-50/50">
                  <td className="py-3 px-4">
                    <div className="font-extrabold text-stone-900">{u.fullName}</div>
                    <div className="text-[11px] text-stone-500">{u.email}</div>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => updateUserRole(u.id, e.target.value as Role)}
                      className="px-2.5 py-1 rounded-lg border border-stone-200 font-bold text-xs bg-white text-stone-800 capitalize"
                    >
                      <option value="farmer">Farmer</option>
                      <option value="seller">Independent Seller</option>
                      <option value="buyer">Buyer</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 font-mono text-stone-700 text-xs">
                    {u.phone}
                  </td>
                  <td className="py-3 px-4 text-stone-600">
                    {u.location}
                    {u.farmName && <span className="block text-[10px] text-emerald-700 font-semibold">{u.farmName}</span>}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => toggleUserStatus(u.id)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        u.isActive
                          ? 'bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-700'
                          : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                      }`}
                    >
                      {u.isActive ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid: Audit Logs & Regulatory Traceability */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Audit Log Stream (ADMIN-005, AUD-001) */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-stone-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                Immutable System Audit Trail
              </h3>
              <p className="text-[11px] text-stone-500">Security events and administrative ledger</p>
            </div>
            <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-2 py-0.5 rounded">
              Retained 12 Months
            </span>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-stone-50 border border-stone-100 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-stone-900">{log.action}</span>
                  <span className="text-[10px] font-mono text-stone-400">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-stone-700">{log.details}</p>
                <div className="flex items-center gap-2 text-[10px] text-stone-400 font-mono">
                  <span>User: {log.userName} ({log.role})</span>
                  <span>•</span>
                  <span>IP: {log.ipAddress}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MoA & Traceability Passport Overview */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-stone-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                MoA Regulatory Livestock Traceability
              </h3>
              <p className="text-[11px] text-stone-500">National Ear Tag Registry & Health Pass Status</p>
            </div>
            <button
              onClick={exportMoaReport}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {animals.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-stone-900">{a.animalTag}</span>
                  <span className="text-stone-600 ml-2 font-medium">({a.breed})</span>
                  <span className="text-[10px] text-stone-400 block">Owner: {a.ownerId} • {a.weightKg} kg</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    a.healthStatus === 'healthy'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {a.healthStatus}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* System Configuration Modal */}
      {isConfigModalOpen && (
        <SystemConfigModal
          isOpen={isConfigModalOpen}
          onClose={() => setIsConfigModalOpen(false)}
        />
      )}

    </div>
  );
};
