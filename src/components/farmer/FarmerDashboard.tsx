import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AnimalRegisterModal } from './AnimalRegisterModal';
import { AnimalDetailModal } from './AnimalDetailModal';
import { BreedingLogModal } from './BreedingLogModal';
import { VaccineScheduleModal } from './VaccineScheduleModal';
import { FarmerAnalytics } from './FarmerAnalytics';
import { StatCard } from '../common/StatCard';
import { Animal, BreedingRecord, VaccineScheduleItem } from '../../types';
import { exportFarmerReportPDF } from '../../utils/pdfExport';
import {
  Wheat,
  Tag,
  Syringe,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  Plus,
  FileDown,
  Heart,
  ShieldAlert,
  ShieldCheck,
  Award,
  Sparkles,
} from 'lucide-react';

interface FarmerDashboardProps {
  onNavigate: (tab: string) => void;
  onListForSale: (animal: Animal) => void;
}

export const FarmerDashboard: React.FC<FarmerDashboardProps> = ({ onNavigate, onListForSale }) => {
  const {
    animals,
    healthRecords,
    breedingRecords,
    vaccineSchedules,
    orders,
    listings,
    payments,
    currentUser,
    t,
    currentRole,
    language,
    addToast,
  } = useApp();

  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // Quick action modals
  const [breedingAnimal, setBreedingAnimal] = useState<Animal | null>(null);
  const [vaccineScheduleItem, setVaccineScheduleItem] = useState<VaccineScheduleItem | null>(null);

  // Filter for current farmer if not admin
  const userAnimals = currentRole === 'admin' ? animals : animals.filter((a) => a.ownerId === currentUser.id);

  const cattleCount = userAnimals.filter((a) => a.species === 'cattle').length;
  const dairyCount = userAnimals.filter((a) => a.species === 'dairy').length;
  const goatCount = userAnimals.filter((a) => a.species === 'goat').length;
  const sheepCount = userAnimals.filter((a) => a.species === 'sheep').length;

  const healthyCount = userAnimals.filter((a) => a.healthStatus === 'healthy').length;
  const treatmentCount = userAnimals.filter((a) => a.healthStatus === 'treatment').length;
  const quarantineCount = userAnimals.filter((a) => a.healthStatus === 'quarantine').length;

  const pendingOrders = orders.filter((o) => o.sellerId === currentUser.id && o.status === 'pending');
  const activeListings = listings.filter((l) => l.sellerId === currentUser.id && l.status === 'active');

  // Health alerts
  const alertAnimals = userAnimals.filter((a) => a.healthStatus !== 'healthy');

  // Active Gestations / Pregnancies
  const activePregnancies = breedingRecords.filter(
    (b) => b.pregnancyCheckStatus === 'confirmed_pregnant'
  );

  // Upcoming scheduled vaccines
  const upcomingVaccines = vaccineSchedules
    .filter((v) => v.status === 'scheduled' || v.status === 'overdue')
    .slice(0, 4);

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-stone-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-emerald-800/40">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {currentUser.farmName || 'Awash Valley Cattle Ranch'}
            </span>
            <span className="text-xs text-stone-400">• {currentUser.location}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {t('navDashboard')} — {currentUser.fullName}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl">
            Live livestock biometrics, artificial insemination cycles, veterinary compliance, and instant marketplace trading.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setIsExportingPdf(true);
              try {
                exportFarmerReportPDF({
                  farmer: currentUser,
                  animals: userAnimals,
                  orders,
                  payments,
                });
                addToast({
                  type: 'success',
                  title: language === 'am' ? 'ፒዲኤፍ ሪፖርት ተዘጋጅቷል' : 'PDF Report Generated',
                  message: language === 'am' ? 'የእርሻዎ ኦፊሴላዊ የፋይናንስ እና የእንስሳት ሪፖርት በተሳካ ሁኔታ ወርዷል።' : 'Official Farmer Operational & Financial PDF dossier downloaded successfully.',
                });
              } catch (err) {
                console.error(err);
                addToast({
                  type: 'error',
                  title: 'Export Failed',
                  message: 'Could not render PDF document. Please try again.',
                });
              } finally {
                setIsExportingPdf(false);
              }
            }}
            disabled={isExportingPdf}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 backdrop-blur-sm transition-all cursor-pointer shrink-0 disabled:opacity-50"
            title="Export Operational & Financial PDF"
          >
            <FileDown className="w-4 h-4 text-emerald-400" />
            <span>{isExportingPdf ? (language === 'am' ? 'በማዘጋጀት ላይ...' : 'Generating...') : (language === 'am' ? 'ፒዲኤፍ ሪፖርት አውርድ' : 'Export PDF Report')}</span>
          </button>

          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs sm:text-sm shadow-lg shadow-emerald-950/40 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t('registerAnimal')}</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('registeredLivestock')}
          value={userAnimals.length}
          subtitle={`${cattleCount} Cattle, ${dairyCount} Dairy, ${sheepCount} Sheep, ${goatCount} Goat`}
          icon={<Tag className="w-5 h-5" />}
          accentColor="emerald"
        />
        <StatCard
          title="Health Certified"
          value={`${Math.round((healthyCount / (userAnimals.length || 1)) * 100)}%`}
          subtitle={`${healthyCount} Healthy, ${treatmentCount} In Treatment, ${quarantineCount} Quarantine`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentColor="blue"
        />
        <StatCard
          title="Active Gestations"
          value={activePregnancies.length}
          subtitle={`${activePregnancies.length} Confirmed pregnant dams`}
          icon={<Heart className="w-5 h-5" />}
          accentColor="pink"
        />
        <StatCard
          title="Pending Orders"
          value={pendingOrders.length}
          subtitle="Action required for buyer confirmation"
          icon={<Clock className="w-5 h-5" />}
          accentColor={pendingOrders.length > 0 ? 'rose' : 'stone'}
        />
      </div>

      {/* Advanced Recharts Interactive Analytics Panel */}
      <FarmerAnalytics onNavigate={onNavigate} />

      {/* Gestation & Scheduled Vaccine Boosters Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Gestation / Calving Watch Tracker */}
        <div className="bg-white dark:bg-stone-900 rounded-3xl p-5 sm:p-6 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-400 flex items-center justify-center">
                <Heart className="w-5 h-5 fill-pink-500/30 text-pink-600" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-stone-900 dark:text-white">
                  {language === 'am' ? 'የእርግዝና እና የመውለጃ ጊዜ ክትትል' : 'Gestation & Calving Watch'}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {activePregnancies.length} Active maternal pregnancies monitored
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('livestock')}
              className="text-xs font-bold text-pink-700 dark:text-pink-400 hover:underline flex items-center gap-1"
            >
              <span>{t('viewDetails')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {activePregnancies.length > 0 ? (
            <div className="space-y-3">
              {activePregnancies.slice(0, 3).map((preg) => {
                const start = new Date(preg.inseminationDate).getTime();
                const end = new Date(preg.expectedDueDate || '').getTime();
                const current = new Date().getTime();
                const total = Math.max(1, end - start);
                const elapsed = Math.max(0, current - start);
                const pct = Math.min(100, Math.round((elapsed / total) * 100));
                const daysLeft = Math.max(0, Math.round((end - current) / (1000 * 3600 * 24)));

                return (
                  <div
                    key={preg.id}
                    className="p-3.5 rounded-2xl bg-pink-50/50 dark:bg-pink-950/20 border border-pink-100 dark:border-pink-900/40 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-extrabold text-stone-900 dark:text-white">
                          {preg.damTag}
                        </span>
                        <span className="text-stone-500 dark:text-stone-400">
                          (Sire: {preg.sireTag})
                        </span>
                      </div>
                      <span className="font-extrabold text-pink-700 dark:text-pink-400">
                        {daysLeft} Days to Due Date
                      </span>
                    </div>

                    <div className="w-full bg-pink-200 dark:bg-pink-900/50 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-pink-600 h-2 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                      <span>Inseminated: {preg.inseminationDate}</span>
                      <span>Expected: {preg.expectedDueDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 text-center rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-dashed border-stone-200 dark:border-stone-800 text-stone-500 text-xs">
              No active pregnancy cycles recorded. Use the livestock dossier to log artificial insemination.
            </div>
          )}
        </div>

        {/* Scheduled Vaccine Boosters */}
        <div className="bg-white dark:bg-stone-900 rounded-3xl p-5 sm:p-6 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 flex items-center justify-center">
                <Syringe className="w-5 h-5 text-sky-600" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-stone-900 dark:text-white">
                  {language === 'am' ? 'ቀጣይ የክትባት ቀጠሮዎች' : 'Upcoming Immunization Schedule'}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  National biosecurity disease prevention schedule
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('livestock')}
              className="text-xs font-bold text-sky-700 dark:text-sky-400 hover:underline flex items-center gap-1"
            >
              <span>{t('viewDetails')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcomingVaccines.length > 0 ? (
            <div className="space-y-2.5">
              {upcomingVaccines.map((vax) => (
                <div
                  key={vax.id}
                  className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-stone-900 dark:text-white">
                        {vax.animalTag}
                      </span>
                      <span className="font-bold text-sky-700 dark:text-sky-400">
                        {vax.diseaseName}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                      Target Date: <strong>{vax.scheduledDate}</strong> ({vax.vaccineName})
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      const matchAnimal = userAnimals.find((a) => a.id === vax.animalId) || userAnimals[0];
                      setSelectedAnimal(matchAnimal);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-xs transition-colors shrink-0"
                  >
                    Administer
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-dashed border-stone-200 dark:border-stone-800 text-stone-500 text-xs">
              All scheduled vaccinations are up to date!
            </div>
          )}
        </div>

      </div>

      {/* Grid: Health Alerts + Species Inventory Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Livestock Health & Action Radar */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Health Attention / Quarantine Box */}
          {alertAnimals.length > 0 && (
            <div className="p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-400" />
                <h3 className="font-extrabold text-amber-900 dark:text-amber-300 text-sm">
                  Veterinary Attention & Isolation Required ({alertAnimals.length} Animals)
                </h3>
              </div>
              <div className="space-y-2">
                {alertAnimals.map((animal) => (
                  <div
                    key={animal.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-stone-900 border border-amber-200/80 dark:border-amber-800 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-stone-900 dark:text-white">{animal.animalTag}</span>
                        <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase ${
                          animal.healthStatus === 'quarantine' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {animal.healthStatus}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">{animal.notes || 'Under clinical observation'}</p>
                    </div>
                    <button
                      onClick={() => setSelectedAnimal(animal)}
                      className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors"
                    >
                      Update Health
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Livestock Overview Table */}
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-extrabold text-stone-900 dark:text-white">Recent Herd Additions</h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">Live RFID & Tagged inventory</p>
              </div>
              <button
                onClick={() => onNavigate('livestock')}
                className="text-xs font-bold text-emerald-800 dark:text-emerald-400 hover:text-emerald-700 flex items-center gap-1"
              >
                <span>View Full Herd</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-100 dark:border-stone-800 text-stone-400 font-bold uppercase text-[10px]">
                    <th className="pb-2">Tag ID</th>
                    <th className="pb-2">Species & Breed</th>
                    <th className="pb-2">Weight</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {userAnimals.slice(0, 5).map((animal) => (
                    <tr key={animal.id} className="hover:bg-stone-50/50 dark:hover:bg-stone-800/40">
                      <td className="py-2.5 font-mono font-bold text-stone-900 dark:text-white">
                        {animal.animalTag}
                      </td>
                      <td className="py-2.5">
                        <span className="font-semibold text-stone-800 dark:text-stone-200">{animal.breed}</span>
                        <span className="block text-[10px] text-stone-400 capitalize">{animal.species}</span>
                      </td>
                      <td className="py-2.5 font-extrabold text-stone-900 dark:text-white">
                        {animal.weightKg} kg
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            animal.healthStatus === 'healthy'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                              : animal.healthStatus === 'quarantine'
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                              : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {animal.healthStatus}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => setSelectedAnimal(animal)}
                          className="px-2.5 py-1 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 font-bold text-[11px] transition-colors"
                        >
                          Dossier
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right Col: Marketplace & Incoming Orders */}
        <div className="space-y-6">
          
          {/* Pending Orders Box */}
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-extrabold text-stone-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                Incoming Buyer Orders
              </h3>
              <span className="text-xs font-bold text-stone-400">{pendingOrders.length} pending</span>
            </div>

            {pendingOrders.length === 0 ? (
              <p className="text-xs text-stone-500 py-4 text-center">No pending orders waiting for confirmation.</p>
            ) : (
              <div className="space-y-3">
                {pendingOrders.map((order) => (
                  <div key={order.id} className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-stone-900 dark:text-white">{order.orderNumber}</span>
                      <span className="font-extrabold text-emerald-700 dark:text-emerald-400">ETB {order.totalAmount.toLocaleString()}</span>
                    </div>
                    <p className="text-[11px] text-stone-600 dark:text-stone-300">
                      Buyer: <strong>{order.buyerName}</strong> ({order.buyerPhone})
                    </p>
                    <p className="text-[10px] text-stone-500 dark:text-stone-400">
                      Animal: {order.animalTag} ({order.breed})
                    </p>
                    <button
                      onClick={() => onNavigate('orders')}
                      className="w-full mt-2 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs text-center transition-colors"
                    >
                      Confirm Order
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Marketplace Listing Promotion */}
          <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent rounded-3xl border border-amber-300 dark:border-amber-800 p-5 sm:p-6">
            <h4 className="font-extrabold text-stone-900 dark:text-white text-sm mb-1">Sell Directly to Verified Buyers</h4>
            <p className="text-xs text-stone-600 dark:text-stone-400 mb-3 leading-relaxed">
              List certified healthy livestock on the national marketplace with guaranteed TeleBirr instant payout.
            </p>
            <button
              onClick={() => onNavigate('marketplace')}
              className="w-full py-2.5 px-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-xs transition-colors"
            >
              Go to Marketplace
            </button>
          </div>

        </div>

      </div>

      {/* Modals */}
      {isRegisterModalOpen && (
        <AnimalRegisterModal
          isOpen={isRegisterModalOpen}
          onClose={() => setIsRegisterModalOpen(false)}
        />
      )}

      {selectedAnimal && (
        <AnimalDetailModal
          animal={selectedAnimal}
          isOpen={!!selectedAnimal}
          onClose={() => setSelectedAnimal(null)}
          onListForSale={onListForSale}
        />
      )}

    </div>
  );
};
