import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { exportFarmerReportPDF } from '../../utils/pdfExport';
import {
  TrendingUp,
  Scale,
  Utensils,
  DollarSign,
  PieChart as PieIcon,
  Activity,
  Layers,
  Sparkles,
  Award,
  FileDown,
} from 'lucide-react';

interface FarmerAnalyticsProps {
  onNavigate?: (tab: string) => void;
}

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export const FarmerAnalytics: React.FC<FarmerAnalyticsProps> = ({ onNavigate }) => {
  const { animals, weightRecords, feedRecords, orders, payments, currentUser, currentRole, language, addToast } = useApp();

  const userAnimals = currentRole === 'admin' ? animals : animals.filter((a) => a.ownerId === currentUser.id);
  const userAnimalIds = useMemo(() => new Set(userAnimals.map((a) => a.id)), [userAnimals]);

  // Active animal filter for growth trends
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>('all');
  const [chartMetric, setChartMetric] = useState<'growth' | 'feed' | 'revenue'>('growth');
  const [isExporting, setIsExporting] = useState(false);

  // 1. Livestock Growth Trends Calculation
  const growthTrendData = useMemo(() => {
    if (selectedAnimalId !== 'all') {
      const records = weightRecords
        .filter((w) => w.animalId === selectedAnimalId)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      return records.map((r) => ({
        date: r.date,
        weightKg: r.weightKg,
        notes: r.notes,
      }));
    }

    // Combined multi-animal timeline for user's herd
    // Group weight records by date across top animals
    const relevantWeights = weightRecords.filter((w) => userAnimalIds.has(w.animalId));
    
    // Sort dates
    const dateMap = new Map<string, { date: string; [tag: string]: any }>();
    
    relevantWeights.forEach((w) => {
      const animal = userAnimals.find((a) => a.id === w.animalId);
      const tag = animal?.animalTag || w.animalId;
      const existing = dateMap.get(w.date) || { date: w.date };
      existing[tag] = w.weightKg;
      dateMap.set(w.date, existing);
    });

    return Array.from(dateMap.values()).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [selectedAnimalId, weightRecords, userAnimalIds, userAnimals]);

  // Distinct animal tags for line chart keys
  const animalTags = useMemo(() => {
    return userAnimals.map((a) => a.animalTag);
  }, [userAnimals]);

  // 2. Feed Consumption Rate by Feed Type & Date
  const feedConsumptionData = useMemo(() => {
    const relevantFeeds = currentRole === 'admin'
      ? feedRecords
      : feedRecords.filter((f) => userAnimalIds.has(f.animalId) || f.fedBy === currentUser.fullName);

    // Group by Date
    const feedByDate: Record<string, { date: string; quantityKg: number; costEtb: number }> = {};
    relevantFeeds.forEach((f) => {
      const d = f.date;
      if (!feedByDate[d]) {
        feedByDate[d] = { date: d.slice(5), quantityKg: 0, costEtb: 0 };
      }
      feedByDate[d].quantityKg += f.quantityKg;
      feedByDate[d].costEtb += f.costEtb;
    });

    return Object.values(feedByDate).sort((a, b) => a.date.localeCompare(b.date));
  }, [feedRecords, userAnimalIds, currentUser, currentRole]);

  // Feed type distribution for Pie Chart
  const feedTypeDistribution = useMemo(() => {
    const relevantFeeds = currentRole === 'admin'
      ? feedRecords
      : feedRecords.filter((f) => userAnimalIds.has(f.animalId) || f.fedBy === currentUser.fullName);

    const counts: Record<string, number> = {};
    relevantFeeds.forEach((f) => {
      const label = f.feedTypeAm && language === 'am' ? f.feedTypeAm : f.feedType.replace('_', ' ').toUpperCase();
      counts[label] = (counts[label] || 0) + f.quantityKg;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value: Math.round(value * 10) / 10,
    }));
  }, [feedRecords, userAnimalIds, currentUser, currentRole, language]);

  // 3. Sales Revenue Distribution by Species & Status
  const salesRevenueBySpecies = useMemo(() => {
    const userOrders = currentRole === 'admin'
      ? orders
      : orders.filter((o) => o.sellerId === currentUser.id);

    const speciesRevenue: Record<string, number> = { cattle: 0, goat: 0, sheep: 0 };
    userOrders.forEach((o) => {
      if (o.status !== 'cancelled') {
        speciesRevenue[o.species] = (speciesRevenue[o.species] || 0) + o.totalAmount;
      }
    });

    return Object.entries(speciesRevenue).map(([species, amount]) => ({
      name: species.charAt(0).toUpperCase() + species.slice(1),
      revenue: amount,
    }));
  }, [orders, currentUser, currentRole]);

  // Total sales revenue
  const totalRevenue = useMemo(() => {
    return salesRevenueBySpecies.reduce((acc, curr) => acc + curr.revenue, 0);
  }, [salesRevenueBySpecies]);

  // Total feed cost
  const totalFeedCost = useMemo(() => {
    return feedRecords
      .filter((f) => currentRole === 'admin' || userAnimalIds.has(f.animalId))
      .reduce((sum, f) => sum + f.costEtb, 0);
  }, [feedRecords, userAnimalIds, currentRole]);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 sm:p-7 space-y-6">
      
      {/* Header with Visual Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-800 border border-emerald-500/20">
              {language === 'am' ? 'የእርሻ ትንታኔ ሞተር' : 'FARM PERFORMANCE METRICS'}
            </span>
            <span className="text-xs text-stone-400">• Recharts Dynamic Visualizer</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-950 font-display flex items-center gap-2">
            <Activity className="w-6 h-6 text-emerald-700" />
            {language === 'am' ? 'የእንስሳት እድገት፣ መኖ እና የገቢ ስርጭት ትንታኔ' : 'Livestock Growth, Feed & Revenue Analytics'}
          </h2>
          <p className="text-xs text-stone-500 max-w-2xl mt-0.5">
            Real-time biometric weight velocity curves, feed efficiency ratios (FCR), and sales revenue breakdowns.
          </p>
        </div>

        {/* Metric Selector Buttons & Export */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-stone-100 dark:bg-stone-800 p-1 rounded-2xl border border-stone-200 dark:border-stone-700">
            <button
              onClick={() => setChartMetric('growth')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                chartMetric === 'growth'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'የክብደት እድገት' : 'Growth Trends'}</span>
            </button>
            <button
              onClick={() => setChartMetric('feed')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                chartMetric === 'feed'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'የመኖ ፍጆታ' : 'Feed Intake'}</span>
            </button>
            <button
              onClick={() => setChartMetric('revenue')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                chartMetric === 'revenue'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'የሽያጭ ገቢ' : 'Sales Revenue'}</span>
            </button>
          </div>

          {/* Export PDF Button */}
          <button
            onClick={() => {
              setIsExporting(true);
              try {
                exportFarmerReportPDF({
                  farmer: currentUser,
                  animals: userAnimals,
                  orders,
                  payments,
                });
                addToast({
                  type: 'success',
                  title: language === 'am' ? 'ፒዲኤፍ ሪፖርት ተዘጋጅቷል' : 'PDF Export Complete',
                  message: language === 'am' ? 'የእርሻዎ ትንታኔ እና የፋይናንስ ሪፖርት በተሳካ ሁኔታ ወርዷል።' : 'Farmer analytics and financial report downloaded successfully.',
                });
              } catch (err) {
                console.error(err);
                addToast({
                  type: 'error',
                  title: 'Export Failed',
                  message: 'Could not export analytics PDF document.',
                });
              } finally {
                setIsExporting(false);
              }
            }}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
            title="Download PDF record"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>{isExporting ? (language === 'am' ? 'በማዘጋጀት ላይ...' : 'Exporting...') : (language === 'am' ? 'ፒዲኤፍ አውርድ' : 'Export PDF')}</span>
          </button>
        </div>
      </div>

      {/* Metric 1: Livestock Weight Growth Trend Curve */}
      {chartMetric === 'growth' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
            <div>
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Scale className="w-4 h-4 text-emerald-700" />
                <span>{language === 'am' ? 'የእንስሳት ክብደት መጨመሪያ ታሪክ (ኪ.ግ)' : 'Livestock Biometric Weight Gain Trajectory (kg)'}</span>
              </h3>
              <p className="text-xs text-stone-500">
                Track Average Daily Gain (ADG) and quarantine-to-market weight progression
              </p>
            </div>

            {/* Animal Selector */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-stone-600 whitespace-nowrap">Filter Tag:</label>
              <select
                value={selectedAnimalId}
                onChange={(e) => setSelectedAnimalId(e.target.value)}
                className="p-2 rounded-xl border border-stone-300 bg-white text-xs font-bold text-stone-900 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">Entire Herd ({userAnimals.length} Animals)</option>
                {userAnimals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.animalTag} ({a.breed} - {a.weightKg}kg)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-stone-950 p-5 rounded-2xl border border-stone-800 text-white shadow-inner">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {selectedAnimalId !== 'all' ? (
                  <AreaChart data={growthTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="date" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#94a3b8" unit=" kg" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                      formatter={(value: any) => [`${value} kg`, 'Live Weight']}
                    />
                    <Area
                      type="monotone"
                      dataKey="weightKg"
                      stroke="#10b981"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#weightGradient)"
                    />
                  </AreaChart>
                ) : (
                  <LineChart data={growthTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="date" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#94a3b8" unit=" kg" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    {animalTags.slice(0, 4).map((tag, idx) => (
                      <Line
                        key={tag}
                        type="monotone"
                        dataKey={tag}
                        name={tag}
                        stroke={COLORS[idx % COLORS.length]}
                        strokeWidth={3}
                        dot={{ r: 4, strokeWidth: 2, fill: '#0f172a' }}
                        activeDot={{ r: 6 }}
                        connectNulls
                      />
                    ))}
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-stone-800 text-xs text-stone-300">
              <div className="p-2.5 rounded-xl bg-stone-900/80">
                <span className="text-[10px] text-stone-400 block uppercase">Herd Avg Weight</span>
                <span className="text-base font-black text-emerald-400 font-mono">
                  {userAnimals.length > 0
                    ? Math.round(userAnimals.reduce((s, a) => s + a.weightKg, 0) / userAnimals.length)
                    : 0}{' '}
                  kg
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-900/80">
                <span className="text-[10px] text-stone-400 block uppercase">Fattened Benchmark</span>
                <span className="text-base font-black text-amber-400 font-mono">+1.2 kg / day</span>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-900/80">
                <span className="text-[10px] text-stone-400 block uppercase">Target Market Grade</span>
                <span className="text-base font-black text-cyan-400 font-mono">MoA Grade A1</span>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-900/80">
                <span className="text-[10px] text-stone-400 block uppercase">Heaviest Animal</span>
                <span className="text-base font-black text-white font-mono">
                  {Math.max(...userAnimals.map((a) => a.weightKg), 0)} kg
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Metric 2: Feed Consumption Rate & Type Distribution */}
      {chartMetric === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Daily Consumption & Cost Bar Chart */}
          <div className="lg:col-span-7 bg-stone-950 p-5 rounded-2xl border border-stone-800 text-white shadow-inner space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
                <Utensils className="w-4 h-4 text-amber-400" />
                <span>Daily Feed Intake (kg) vs Cost (ETB)</span>
              </h3>
              <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                Daily Rations
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={feedConsumptionData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" stroke="#f59e0b" unit="kg" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" stroke="#3b82f6" unit="ETB" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar yAxisId="left" dataKey="quantityKg" name="Intake (kg)" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  <Bar yAxisId="right" dataKey="costEtb" name="Cost (ETB)" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-800 text-xs text-stone-400">
              <span>Total Logged Feed Cost: <strong className="text-white font-mono">ETB {totalFeedCost.toLocaleString()}</strong></span>
              <span className="text-emerald-400">Feed Conversion Ratio: 5.8:1</span>
            </div>
          </div>

          {/* Feed Type Distribution Donut */}
          <div className="lg:col-span-5 bg-stone-50 p-5 rounded-2xl border border-stone-200 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-amber-600" />
                <span>Ration Composition Breakdown</span>
              </h3>
              <p className="text-xs text-stone-500">Forage vs Concentrates vs Mineral Blocks</p>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={feedTypeDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {feedTypeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any) => [`${value} kg`, 'Quantity']}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 bg-white rounded-xl border border-stone-200 text-[11px] text-stone-600 space-y-1">
              <div className="flex justify-between font-bold text-stone-800">
                <span>Dominant Feed Source:</span>
                <span className="text-amber-700">Alfalfa & Concentrates</span>
              </div>
              <p className="text-stone-500">Meets Ethiopian Livestock Ministry nutritional requirements for beef steers.</p>
            </div>
          </div>

        </div>
      )}

      {/* Metric 3: Sales Revenue Distribution by Species & Channel */}
      {chartMetric === 'revenue' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Revenue Distribution Bar Chart */}
          <div className="lg:col-span-7 bg-stone-950 p-5 rounded-2xl border border-stone-800 text-white shadow-inner space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Gross Marketplace Revenue by Species</span>
              </h3>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                TeleBirr Settled
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesRevenueBySpecies} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} tickFormatter={(v) => `ETB ${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any) => [`ETB ${Number(value).toLocaleString()}`, 'Revenue']}
                  />
                  <Bar dataKey="revenue" name="Revenue (ETB)" radius={[8, 8, 0, 0]}>
                    {salesRevenueBySpecies.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-800 text-xs text-stone-400">
              <span>Total Sales Volume: <strong className="text-emerald-400 font-mono">ETB {totalRevenue.toLocaleString()}</strong></span>
              <span className="text-stone-300">Cattle constitutes highest turnover</span>
            </div>
          </div>

          {/* Revenue Breakdown Donut & Financial Health */}
          <div className="lg:col-span-5 bg-stone-50 p-5 rounded-2xl border border-stone-200 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-blue-600" />
                <span>Species Revenue Contribution</span>
              </h3>
              <p className="text-xs text-stone-500">Direct sales share across cattle, goat, and sheep</p>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={salesRevenueBySpecies}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="revenue"
                  >
                    {salesRevenueBySpecies.map((entry, index) => (
                      <Cell key={`cell-rev-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any) => [`ETB ${Number(value).toLocaleString()}`, 'Share']}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-emerald-950 space-y-1">
              <div className="flex items-center gap-1 font-bold text-emerald-900">
                <Award className="w-3.5 h-3.5 text-emerald-700" />
                <span>Instant TeleBirr Payout Certified</span>
              </div>
              <p className="text-emerald-800">
                Escrow guarantees instant disbursement to producer wallet within seconds of buyer delivery sign-off.
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
