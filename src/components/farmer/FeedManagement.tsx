import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FeedLogModal } from './FeedLogModal';
import { LeastCostFeedFormulator } from './LeastCostFeedFormulator';
import { StatCard } from '../common/StatCard';
import {
  Utensils,
  Plus,
  Calendar,
  DollarSign,
  Scale,
  Trash2,
  Filter,
  BarChart3,
  TrendingUp,
  Award,
  Sparkles,
  Calculator,
  ListFilter,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const FeedManagement: React.FC = () => {
  const { feedRecords, deleteFeedRecord, animals, currentUser, currentRole, language } = useApp();
  const [feedMode, setFeedMode] = useState<'formulation' | 'logs'>('formulation');
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [selectedFeedType, setSelectedFeedType] = useState<string>('all');
  const [selectedAnimalFilter, setSelectedAnimalFilter] = useState<string>('all');

  // Filter records
  const filteredRecords = feedRecords.filter((r) => {
    if (selectedFeedType !== 'all' && r.feedType !== selectedFeedType) return false;
    if (selectedAnimalFilter !== 'all' && r.animalId !== selectedAnimalFilter) return false;
    return true;
  });

  // KPI calculations
  const totalFeedKg = filteredRecords.reduce((sum, r) => sum + r.quantityKg, 0);
  const totalCostEtb = filteredRecords.reduce((sum, r) => sum + r.costEtb, 0);
  const avgCostPerKg = totalFeedKg > 0 ? (totalCostEtb / totalFeedKg).toFixed(1) : '0';

  // Group by feed type for pie chart
  const feedTypeTotals = feedRecords.reduce((acc, r) => {
    acc[r.feedType] = (acc[r.feedType] || 0) + r.quantityKg;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(feedTypeTotals).map(([name, value]) => ({
    name: name.replace('_', ' ').toUpperCase(),
    value: Math.round(Number(value)),
  }));

  const PIE_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  // Daily aggregate for bar chart
  const dailyFeedData = feedRecords.slice(0, 10).map((r) => ({
    date: r.date.slice(5),
    tag: r.animalTag || 'Herd',
    quantity: r.quantityKg,
    cost: r.costEtb,
  }));

  return (
    <div className="space-y-6">
      {/* Top Module Switcher */}
      <div className="flex items-center justify-between bg-stone-100 dark:bg-stone-850 p-1.5 rounded-2xl border border-stone-200 dark:border-stone-750 max-w-xl">
        <button
          onClick={() => setFeedMode('formulation')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
            feedMode === 'formulation'
              ? 'bg-amber-500 text-stone-950 shadow-md font-black'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>{language === 'am' ? 'የመኖ ወጪ ቀመር & ትርፋማነት' : 'Least-Cost Formulator & Profitability'}</span>
        </button>

        <button
          onClick={() => setFeedMode('logs')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
            feedMode === 'logs'
              ? 'bg-amber-500 text-stone-950 shadow-md font-black'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
          }`}
        >
          <ListFilter className="w-4 h-4" />
          <span>{language === 'am' ? 'ዕለታዊ የአመጋገብ መዝገብ' : 'Daily Consumption Logs & FCR'}</span>
        </button>
      </div>

      {feedMode === 'formulation' ? (
        <LeastCostFeedFormulator />
      ) : (
        <>
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-amber-950 via-stone-900 to-stone-900 rounded-3xl p-6 sm:p-8 text-white border border-amber-900/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              {language === 'am' ? 'የእንስሳት መኖ አስተዳደር' : 'Livestock Nutrition & Feed Management'}
            </span>
            <span className="text-xs text-stone-400">• MoA Ration Standards</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {language === 'am' ? 'የመኖ እና አመጋገብ ቁጥጥር' : 'Feed Consumption & Nutrition Tracking'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl">
            Monitor daily feed consumption, calculate Feed Conversion Ratio (FCR), track feed expenditures, and ensure optimal livestock growth.
          </p>
        </div>

        <button
          onClick={() => setIsLogModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-amber-950/40 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'am' ? '+ አዲስ መኖ መዝግብ' : '+ Log Feed Consumption'}</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={language === 'am' ? 'ጠቅላላ መኖ (ኪ.ግ)' : 'Total Feed Consumed'}
          value={`${totalFeedKg.toLocaleString()} kg`}
          subtitle="Cumulative logged intake"
          icon={<Scale className="w-5 h-5" />}
          accentColor="amber"
        />
        <StatCard
          title={language === 'am' ? 'ጠቅላላ የመኖ ወጪ' : 'Feed Expenditure'}
          value={`ETB ${totalCostEtb.toLocaleString()}`}
          subtitle={`Avg: ETB ${avgCostPerKg}/kg`}
          icon={<DollarSign className="w-5 h-5" />}
          accentColor="emerald"
        />
        <StatCard
          title={language === 'am' ? 'የተመዘገቡ የእንስሳት መኖዎች' : 'Active Feed Records'}
          value={filteredRecords.length}
          subtitle="Ration log entries"
          icon={<Utensils className="w-5 h-5" />}
          accentColor="blue"
        />
        <StatCard
          title={language === 'am' ? 'የአመጋገብ ብቃት (FCR)' : 'Feed Conversion Ratio'}
          value="5.8 : 1"
          subtitle="Optimal beef/dairy benchmark"
          icon={<TrendingUp className="w-5 h-5" />}
          accentColor="purple"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Daily Feed Quantity & Cost Chart */}
        <div className="lg:col-span-2 bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-stone-100 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-400" />
                <span>{language === 'am' ? 'ዕለታዊ የመኖ መጠን እና ወጪ' : 'Daily Feed Intake & Cost (ETB)'}</span>
              </h3>
              <p className="text-xs text-stone-400">Trend over recent feeding sessions</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyFeedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#292524" vertical={false} />
                <XAxis dataKey="date" stroke="#78716c" fontSize={11} />
                <YAxis stroke="#78716c" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', borderColor: '#292524', borderRadius: '1rem', color: '#f5f5f4' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="quantity" name="Quantity (kg)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" name="Cost (ETB)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Feed Composition Pie Chart */}
        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-stone-100 flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{language === 'am' ? 'የመኖ ውህድ ድርሻ' : 'Feed Composition Mix'}</span>
            </h3>
            <p className="text-xs text-stone-400">Distribution by feed classification</p>
          </div>

          <div className="h-52 w-full flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', borderColor: '#292524', borderRadius: '1rem', color: '#f5f5f4' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-stone-800 text-[11px]">
            {pieData.slice(0, 4).map((p, idx) => (
              <div key={p.name} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[idx] }} />
                <span className="text-stone-300 truncate">{p.name}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Feed Consumption Table */}
      <div className="bg-stone-900 border border-stone-800 rounded-3xl overflow-hidden shadow-xl">
        
        {/* Controls */}
        <div className="p-5 border-b border-stone-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-stone-900/60">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-stone-200">
              {language === 'am' ? 'የመኖ መዝገቦች ዝርዝር' : 'Feed Consumption Log'}
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-stone-800 text-stone-400">
              {filteredRecords.length} records
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedFeedType}
              onChange={(e) => setSelectedFeedType(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-stone-950 border border-stone-800 text-xs text-stone-300 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Feed Types (ሁሉንም)</option>
              <option value="concentrate">Concentrate (ማጎሪያ)</option>
              <option value="alfalfa">Alfalfa (አልፋልፋ)</option>
              <option value="teff_straw">Teff Straw (የጤፍ ጭድ)</option>
              <option value="cottonseed_cake">Cottonseed Cake (ፋጉሎ)</option>
              <option value="silage">Silage (ሳይሌጅ)</option>
              <option value="mineral_block">Mineral Block (የጨው ማላሻ)</option>
            </select>

            <select
              value={selectedAnimalFilter}
              onChange={(e) => setSelectedAnimalFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-stone-950 border border-stone-800 text-xs text-stone-300 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Animals (ሁሉም እንስሳት)</option>
              {animals.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.animalTag} ({a.species})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-300">
            <thead className="bg-stone-950/70 text-stone-400 uppercase font-mono text-[10px] tracking-wider border-b border-stone-800">
              <tr>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Target Livestock</th>
                <th className="px-5 py-3.5">Feed Type</th>
                <th className="px-5 py-3.5">Quantity (kg)</th>
                <th className="px-5 py-3.5">Cost (ETB)</th>
                <th className="px-5 py-3.5">Administered By</th>
                <th className="px-5 py-3.5">Notes</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 font-sans">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-stone-500">
                    No feed consumption records match the selected filter. Click "+ Log Feed Consumption" to add one.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-stone-800/40 transition-colors">
                    <td className="px-5 py-3 font-medium text-stone-200 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-stone-400" />
                      <span>{record.date}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="px-2 py-0.5 rounded-md font-mono bg-stone-800 text-stone-200 border border-stone-700">
                        {record.animalTag || 'Herd Batch'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-semibold text-amber-300">
                        {language === 'am' && record.feedTypeAm ? record.feedTypeAm : record.feedType.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono font-bold text-stone-100">
                      {record.quantityKg} kg
                    </td>
                    <td className="px-5 py-3 font-mono font-bold text-emerald-400">
                      ETB {record.costEtb.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-stone-300">
                      {record.fedBy}
                    </td>
                    <td className="px-5 py-3 text-stone-400 max-w-xs truncate">
                      {record.notes || '—'}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => deleteFeedRecord(record.id)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-red-400 hover:bg-stone-800 transition-colors"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
        </>
      )}

      <FeedLogModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
      />

    </div>
  );
};
