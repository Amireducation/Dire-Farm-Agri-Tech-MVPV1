import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../common/StatCard';
import { exportAdminReportPDF } from '../../utils/pdfExport';
import {
  FileText,
  Download,
  ShieldCheck,
  Award,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Search,
  Filter,
  Truck,
  Activity,
  History,
  Building,
  FileDown,
} from 'lucide-react';

export const MoaReportsView: React.FC = () => {
  const { animals, healthRecords, auditLogs, orders, payments, users, platformConfig, language, addToast, t } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('all');
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // Metrics
  const totalAnimals = animals.length;
  const vaccinatedAnimals = animals.filter((a) => {
    return healthRecords.some((h) => h.animalId === a.id && h.treatmentType === 'vaccination');
  }).length;
  const vaccinationRate = totalAnimals > 0 ? Math.round((vaccinatedAnimals / totalAnimals) * 100) : 0;
  const quarantineCount = animals.filter((a) => a.healthStatus === 'quarantine').length;
  const activeTransits = orders.filter((o) => o.status === 'in_transit').length;

  const filteredAnimals = animals.filter((a) => {
    if (speciesFilter !== 'all' && a.species !== speciesFilter) return false;
    if (
      searchTerm &&
      !a.animalTag.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !a.breed.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleExportMoaCsv = () => {
    window.location.href = '/api/reports/moa-compliance';
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-stone-900 to-stone-900 rounded-3xl p-6 sm:p-8 text-white border border-emerald-900/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {language === 'am' ? 'የግብርና ሚኒስቴር ተገዢነት' : 'MoA Proclamation 1321 Compliance'}
            </span>
            <span className="text-xs text-stone-400">• National LITS Registry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {language === 'am'
              ? 'የእንስሳት መከታተያ እና ህጋዊነት ማዕከል'
              : 'Livestock Traceability & Regulatory Center'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl">
            Official Ministry of Agriculture reporting station. Monitor digital ear tags, national vaccination coverage, biosecurity quarantines, and generate regulatory export dossiers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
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
                  title: language === 'am' ? 'የMoA ፒዲኤፍ ሪፖርት ተዘጋጅቷል' : 'MoA PDF Dossier Downloaded',
                  message: language === 'am' ? 'የግብርና ሚኒስቴር ህጋዊ የቁም እንስሳት ሪፖርት ወርዷል።' : 'National MoA regulatory & traceability PDF report generated.',
                });
              } catch (err) {
                console.error(err);
                addToast({
                  type: 'error',
                  title: 'Export Failed',
                  message: 'Could not generate MoA PDF dossier.',
                });
              } finally {
                setIsExportingPdf(false);
              }
            }}
            disabled={isExportingPdf}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-purple-950/40 transition-all cursor-pointer disabled:opacity-50"
            title="Download National PDF Dossier"
          >
            <FileDown className="w-4 h-4 text-purple-200" />
            <span>{isExportingPdf ? (language === 'am' ? 'በማዘጋጀት ላይ...' : 'Generating...') : (language === 'am' ? 'የMoA ፒዲኤፍ አውርድ' : 'Export MoA PDF')}</span>
          </button>

          <button
            onClick={handleExportMoaCsv}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-950/40 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{language === 'am' ? 'የMoA ሪፖርት አውርድ (CSV)' : 'Export MoA CSV'}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={language === 'am' ? 'የተመዘገበ መንጋ' : 'Registered Herd'}
          value={totalAnimals}
          subtitle="Digital LITS Ear Tags"
          icon={<Award className="w-5 h-5" />}
          accentColor="emerald"
        />
        <StatCard
          title={language === 'am' ? 'የክትባት ሽፋን' : 'Vaccination Rate'}
          value={`${vaccinationRate}%`}
          subtitle={`${vaccinatedAnimals} of ${totalAnimals} fully verified`}
          icon={<ShieldCheck className="w-5 h-5" />}
          accentColor="blue"
        />
        <StatCard
          title={language === 'am' ? 'የለይቶ ማቆያ (Quarantine)' : 'Active Biosecurity'}
          value={quarantineCount}
          subtitle={quarantineCount > 0 ? 'Requires attention' : 'Clean perimeter'}
          icon={<AlertTriangle className="w-5 h-5" />}
          accentColor={quarantineCount > 0 ? 'red' : 'emerald'}
        />
        <StatCard
          title={language === 'am' ? 'በትራንዚት ላይ ያለ' : 'Livestock In-Transit'}
          value={activeTransits}
          subtitle="Active movement permits"
          icon={<Truck className="w-5 h-5" />}
          accentColor="purple"
        />
      </div>

      {/* National Herd Traceability Registry */}
      <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-stone-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
              {language === 'am' ? 'ብሔራዊ የእንስሳት ፓስፖርት መዝገብ' : 'National Digital Animal Passport Register'}
            </h3>
            <p className="text-xs text-stone-500">
              Traceability index cross-referenced against Ethiopian Veterinary Directorate standards
            </p>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search tag, breed..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-stone-300 text-xs text-stone-900 bg-stone-50 focus:bg-white"
              />
            </div>

            <select
              value={speciesFilter}
              onChange={(e) => setSpeciesFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-stone-300 text-xs font-bold text-stone-900 bg-stone-50"
            >
              <option value="all">All Species</option>
              <option value="cattle">Cattle</option>
              <option value="sheep">Sheep</option>
              <option value="goat">Goat</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-stone-500 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">LITS Ear Tag ID</th>
                <th className="py-3 px-4">Species & Breed</th>
                <th className="py-3 px-4">Live Weight</th>
                <th className="py-3 px-4">Health & Bio-Status</th>
                <th className="py-3 px-4">Vaccinations Logged</th>
                <th className="py-3 px-4">Market Clearance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-medium">
              {filteredAnimals.map((animal) => {
                const logs = healthRecords.filter((h) => h.animalId === animal.id);
                const hasVax = logs.some((h) => h.treatmentType === 'vaccination');

                return (
                  <tr key={animal.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-black text-stone-950">
                      {animal.animalTag}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-stone-900">{animal.breed}</span>
                      <span className="block text-[11px] text-stone-500 capitalize">{animal.species}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-stone-800">
                      {animal.weightKg} kg
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          animal.healthStatus === 'healthy'
                            ? 'bg-emerald-100 text-emerald-900'
                            : animal.healthStatus === 'quarantine'
                            ? 'bg-rose-100 text-rose-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {animal.healthStatus === 'healthy' && <CheckCircle2 className="w-3 h-3" />}
                        {animal.healthStatus === 'quarantine' && <AlertTriangle className="w-3 h-3" />}
                        <span className="capitalize">{t(animal.healthStatus)}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {hasVax ? (
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {logs.length} Recorded
                        </span>
                      ) : (
                        <span className="text-amber-700 font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> Pending Booster
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {animal.isListedForSale ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-100 text-amber-950 border border-amber-300">
                          Listed for Sale
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-stone-100 text-stone-600">
                          Farm Herd
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log Stream */}
      <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-base text-stone-900 flex items-center gap-2">
            <History className="w-5 h-5 text-stone-700" />
            {language === 'am' ? 'የህጋዊ እርምጃዎች እና ለውጦች ማህደር' : 'Traceability Audit Trail & Action Log'}
          </h3>
          <span className="text-xs text-stone-500 font-mono">Immutable System Records</span>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto">
          {auditLogs.slice(0, 15).map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-100 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-stone-900">{log.action.replace(/_/g, ' ')}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-stone-200 text-stone-700 rounded">
                    {log.module}
                  </span>
                </div>
                <p className="text-stone-600 text-[11px]">{log.details}</p>
              </div>
              <span className="text-[10px] text-stone-400 font-mono shrink-0">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
