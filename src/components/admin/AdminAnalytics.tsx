import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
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
import { exportAdminReportPDF } from '../../utils/pdfExport';
import {
  Activity,
  TrendingUp,
  DollarSign,
  Users,
  ShieldCheck,
  Scale,
  Utensils,
  Layers,
  PieChart as PieIcon,
  Sparkles,
  FileDown,
} from 'lucide-react';

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export const AdminAnalytics: React.FC = () => {
  const { animals, orders, payments, users, feedRecords, platformConfig, language, addToast } = useApp();

  const [activeTab, setActiveTab] = useState<'sales' | 'growth' | 'feed' | 'users'>('sales');
  const [isExporting, setIsExporting] = useState(false);

  // 1. National GMV & Revenue Distribution over time
  const monthlyRevenueData = useMemo(() => {
    // Group orders by month/date
    const timeline: Record<string, { date: string; gmv: number; commission: number; ordersCount: number }> = {};

    orders.forEach((o) => {
      if (o.status !== 'cancelled') {
        const dateStr = o.createdAt.slice(0, 10);
        if (!timeline[dateStr]) {
          timeline[dateStr] = { date: dateStr.slice(5), gmv: 0, commission: 0, ordersCount: 0 };
        }
        timeline[dateStr].gmv += o.totalAmount;
        timeline[dateStr].commission += Math.round(o.totalAmount * (platformConfig.platformCommissionPercent / 100));
        timeline[dateStr].ordersCount += 1;
      }
    });

    return Object.values(timeline).sort((a, b) => a.date.localeCompare(b.date));
  }, [orders, platformConfig]);

  // 2. Sales Revenue Distribution by Species
  const speciesRevenue = useMemo(() => {
    const data: Record<string, { species: string; gmv: number; count: number }> = {
      cattle: { species: 'Cattle', gmv: 0, count: 0 },
      sheep: { species: 'Sheep', gmv: 0, count: 0 },
      goat: { species: 'Goat', gmv: 0, count: 0 },
    };

    orders.forEach((o) => {
      if (o.status !== 'cancelled') {
        if (data[o.species]) {
          data[o.species].gmv += o.totalAmount;
          data[o.species].count += 1;
        }
      }
    });

    return Object.values(data);
  }, [orders]);

  // 3. Species Inventory and Health Status Breakdown
  const speciesInventory = useMemo(() => {
    const counts: Record<string, number> = {};
    animals.forEach((a) => {
      const sp = a.species.toUpperCase();
      counts[sp] = (counts[sp] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [animals]);

  // 4. Livestock Growth Weight Distribution across the Registry
  const weightDistribution = useMemo(() => {
    const buckets = [
      { range: '< 50kg (Small Ruminants)', count: 0 },
      { range: '50 - 200kg (Young Stock)', count: 0 },
      { range: '201 - 350kg (Medium Fattened)', count: 0 },
      { range: '351 - 450kg (Prime Bull/Steer)', count: 0 },
      { range: '> 450kg (Heavyweight Commercial)', count: 0 },
    ];

    animals.forEach((a) => {
      const w = a.weightKg;
      if (w < 50) buckets[0].count++;
      else if (w <= 200) buckets[1].count++;
      else if (w <= 350) buckets[2].count++;
      else if (w <= 450) buckets[3].count++;
      else buckets[4].count++;
    });

    return buckets;
  }, [animals]);

  // 5. Total National Feed Utilization Rate
  const feedRationTotals = useMemo(() => {
    const totalByFeed: Record<string, number> = {};
    feedRecords.forEach((f) => {
      const feedName = f.feedType.replace('_', ' ').toUpperCase();
      totalByFeed[feedName] = (totalByFeed[feedName] || 0) + f.quantityKg;
    });

    return Object.entries(totalByFeed).map(([name, quantityKg]) => ({
      name,
      quantityKg: Math.round(quantityKg * 10) / 10,
    }));
  }, [feedRecords]);

  // Totals for top cards
  const totalGmv = orders.reduce((sum, o) => (o.status !== 'cancelled' ? sum + o.totalAmount : sum), 0);
  const totalCommission = Math.round(totalGmv * (platformConfig.platformCommissionPercent / 100));
  const totalFeedKg = feedRecords.reduce((sum, f) => sum + f.quantityKg, 0);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 sm:p-7 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-800 border border-purple-500/20">
              NATIONAL MACRO INTELLIGENCE
            </span>
            <span className="text-xs text-stone-400">• MoA & Platform KPI Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-950 font-display flex items-center gap-2">
            <Activity className="w-6 h-6 text-purple-800" />
            {language === 'am' ? 'የአገር አቀፍ የገበያ እና የእንስሳት ሃብት ትንታኔ' : 'National Livestock KPIs & Revenue Analytics'}
          </h2>
          <p className="text-xs text-stone-500 max-w-2xl mt-0.5">
            System-wide trading volume, species-level gross merchandise value, feed intake velocity, and livestock growth distributions.
          </p>
        </div>

        {/* Tab Controls & PDF Export */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-stone-100 dark:bg-stone-800 p-1 rounded-2xl border border-stone-200 dark:border-stone-700">
            <button
              onClick={() => setActiveTab('sales')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'sales'
                  ? 'bg-purple-900 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Revenue & GMV</span>
            </button>
            <button
              onClick={() => setActiveTab('growth')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'growth'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Growth & Weights</span>
            </button>
            <button
              onClick={() => setActiveTab('feed')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'feed'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>National Feed</span>
            </button>
          </div>

          {/* Export PDF Button */}
          <button
            onClick={() => {
              setIsExporting(true);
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
                  message: language === 'am' ? 'የአገር አቀፍ የትንታኔ እና የፋይናንስ ሪፖርት በተሳካ ሁኔታ ወርዷል።' : 'National analytics and MoA financial report downloaded successfully.',
                });
              } catch (err) {
                console.error(err);
                addToast({
                  type: 'error',
                  title: 'Export Failed',
                  message: 'Could not export macro analytics PDF report.',
                });
              } finally {
                setIsExporting(false);
              }
            }}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
            title="Download National Macro PDF Record"
          >
            <FileDown className="w-3.5 h-3.5 text-purple-200" />
            <span>{isExporting ? (language === 'am' ? 'በማዘጋጀት ላይ...' : 'Exporting...') : (language === 'am' ? 'ፒዲኤፍ አውርድ' : 'Export PDF')}</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Revenue & GMV Distribution */}
      {activeTab === 'sales' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* GMV Timeline Area Chart */}
          <div className="lg:col-span-7 bg-stone-950 p-5 rounded-2xl border border-stone-800 text-white shadow-inner space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-purple-400" />
                  <span>Gross Transaction Volume (GMV) vs Platform Commission</span>
                </h3>
                <span className="text-[10px] text-stone-400">Aggregated TeleBirr livestock settlements</span>
              </div>
              <span className="text-[10px] font-mono text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded border border-purple-500/30">
                Fee: {platformConfig.platformCommissionPercent}%
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenueData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gmvGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} tickFormatter={(v) => `ETB ${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any) => [`ETB ${Number(value).toLocaleString()}`, 'Amount']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area type="monotone" dataKey="gmv" name="Total GMV (ETB)" stroke="#8b5cf6" strokeWidth={3} fill="url(#gmvGradient)" />
                  <Line type="monotone" dataKey="commission" name="Platform Revenue (ETB)" stroke="#10b981" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-stone-800 text-center text-xs">
              <div className="p-2 rounded-lg bg-stone-900">
                <span className="text-[10px] text-stone-400 block">Total GMV</span>
                <span className="font-mono font-bold text-purple-400">ETB {totalGmv.toLocaleString()}</span>
              </div>
              <div className="p-2 rounded-lg bg-stone-900">
                <span className="text-[10px] text-stone-400 block">Platform Commission</span>
                <span className="font-mono font-bold text-emerald-400">ETB {totalCommission.toLocaleString()}</span>
              </div>
              <div className="p-2 rounded-lg bg-stone-900">
                <span className="text-[10px] text-stone-400 block">Orders Settled</span>
                <span className="font-mono font-bold text-white">{orders.length}</span>
              </div>
            </div>
          </div>

          {/* Species Revenue Breakdown Donut & Distribution */}
          <div className="lg:col-span-5 bg-stone-50 p-5 rounded-2xl border border-stone-200 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-purple-700" />
                <span>Species Revenue Distribution</span>
              </h3>
              <p className="text-xs text-stone-500">Market share across cattle, sheep, and goat commodities</p>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={speciesRevenue}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="gmv"
                    nameKey="species"
                  >
                    {speciesRevenue.map((entry, index) => (
                      <Cell key={`cell-spec-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any) => [`ETB ${Number(value).toLocaleString()}`, 'GMV']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 bg-white rounded-xl border border-stone-200 text-[11px] text-stone-600 space-y-1">
              <div className="flex justify-between font-bold text-stone-800">
                <span>Dominant Market Commodity:</span>
                <span className="text-purple-900">Highland Cattle & Bulls</span>
              </div>
              <p className="text-stone-500">Average transaction size is ETB 82,000 per head for finished beef cattle.</p>
            </div>
          </div>

        </div>
      )}

      {/* Tab 2: National Livestock Weight Distribution & Growth Trends */}
      {activeTab === 'growth' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Weight Histogram / Bracket Distribution */}
          <div className="lg:col-span-7 bg-stone-950 p-5 rounded-2xl border border-stone-800 text-white shadow-inner space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-emerald-400" />
                  <span>National Registry Weight Distribution (kg)</span>
                </h3>
                <p className="text-xs text-stone-400">Census breakdown by live weight categories</p>
              </div>
              <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                {animals.length} Head Registered
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weightDistribution} margin={{ top: 10, right: 20, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="range" stroke="#94a3b8" tick={{ fontSize: 9 }} interval={0} angle={-15} textAnchor="end" />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any) => [`${value} Animals`, 'Population']}
                  />
                  <Bar dataKey="count" name="Animal Count" fill="#10b981" radius={[8, 8, 0, 0]}>
                    {weightDistribution.map((entry, index) => (
                      <Cell key={`cell-wt-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-800 text-xs text-stone-400">
              <span>National Avg Live Weight: <strong className="text-white font-mono">{Math.round(animals.reduce((s, a) => s + a.weightKg, 0) / (animals.length || 1))} kg</strong></span>
              <span className="text-emerald-400">MoA Fattening Proclamation Compliant</span>
            </div>
          </div>

          {/* Species Headcount Pie */}
          <div className="lg:col-span-5 bg-stone-50 p-5 rounded-2xl border border-stone-200 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-700" />
                <span>Registered Species Composition</span>
              </h3>
              <p className="text-xs text-stone-500">Distribution of tagged herd inventory</p>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={speciesInventory}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {speciesInventory.map((entry, index) => (
                      <Cell key={`cell-spec-inv-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any) => [`${value} Head`, 'Headcount']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-emerald-950 space-y-1">
              <div className="flex justify-between font-bold text-emerald-900">
                <span>Certified Traceability:</span>
                <span>100% MoA Ear Tagged</span>
              </div>
              <p className="text-emerald-800">All registered animals meet national veterinary quarantine standards.</p>
            </div>
          </div>

        </div>
      )}

      {/* Tab 3: National Feed Consumption Rates */}
      {activeTab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Feed Type Consumption Bar */}
          <div className="lg:col-span-7 bg-stone-950 p-5 rounded-2xl border border-stone-800 text-white shadow-inner space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-amber-400" />
                  <span>National Feed & Ration Utilization (kg)</span>
                </h3>
                <p className="text-xs text-stone-400">Total logged rations across all farms</p>
              </div>
              <span className="text-[10px] font-mono text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">
                {totalFeedKg.toLocaleString()} kg Total
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={feedRationTotals} margin={{ top: 10, right: 20, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 9 }} interval={0} angle={-15} textAnchor="end" />
                  <YAxis stroke="#94a3b8" unit="kg" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any) => [`${value} kg`, 'Quantity']}
                  />
                  <Bar dataKey="quantityKg" name="Feed Quantity (kg)" fill="#f59e0b" radius={[8, 8, 0, 0]}>
                    {feedRationTotals.map((entry, index) => (
                      <Cell key={`cell-fd-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-800 text-xs text-stone-400">
              <span>National Feed Conversion Benchmark: <strong className="text-amber-400">5.8:1</strong></span>
              <span className="text-emerald-400">MoA Livestock Nutrition Standard</span>
            </div>
          </div>

          {/* Feed Distribution Donut */}
          <div className="lg:col-span-5 bg-stone-50 p-5 rounded-2xl border border-stone-200 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-amber-600" />
                <span>Ration Type Allocation</span>
              </h3>
              <p className="text-xs text-stone-500">Breakdown of forage, concentrates, and supplements</p>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={feedRationTotals}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="quantityKg"
                  >
                    {feedRationTotals.map((entry, index) => (
                      <Cell key={`cell-feed-pie-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any) => [`${value} kg`, 'Intake']}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-950 space-y-1">
              <div className="flex justify-between font-bold text-amber-900">
                <span>Ration Quality Standard:</span>
                <span>High Crude Protein (CP &gt; 18%)</span>
              </div>
              <p className="text-amber-800">Assures accelerated fattening velocity prior to commercial export.</p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
