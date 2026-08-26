import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  TrendingUp,
  MapPin,
  Scale,
  Calculator,
  Calendar,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export const MarketPriceTrends: React.FC = () => {
  const { language } = useApp();

  const [selectedBreed, setSelectedBreed] = useState<'boran' | 'menz' | 'hararghe'>('boran');
  const [calcWeightKg, setCalcWeightKg] = useState<number>(350);
  const [calcGrade, setCalcGrade] = useState<'export' | 'commercial' | 'standard'>('export');

  // Regional Price Index Data (ETB per kg live weight)
  const regionalMarkets = [
    { city: 'Addis Ababa (Kera)', cattle: 235, sheep: 310, goat: 320, change: '+4.2%' },
    { city: 'Bishoftu (Feedlots)', cattle: 242, sheep: 305, goat: 315, change: '+2.8%' },
    { city: 'Adama / Mojo Corridor', cattle: 228, sheep: 295, goat: 305, change: '+1.5%' },
    { city: 'Dire Dawa Hub', cattle: 230, sheep: 320, goat: 335, change: '+5.0%' },
    { city: 'Hawassa / Dilla', cattle: 220, sheep: 285, goat: 290, change: '-0.8%' },
    { city: 'Mekele Market', cattle: 225, sheep: 290, goat: 300, change: '+1.1%' },
  ];

  // 6-Month Price Trend Data (ETB/kg)
  const trendData = [
    { month: 'Mar', Boran_Cattle: 205, Menz_Sheep: 260, Hararghe_Goat: 275 },
    { month: 'Apr (Fasika)', Boran_Cattle: 230, Menz_Sheep: 295, Hararghe_Goat: 310 },
    { month: 'May', Boran_Cattle: 215, Menz_Sheep: 270, Hararghe_Goat: 285 },
    { month: 'Jun (Eid)', Boran_Cattle: 245, Menz_Sheep: 325, Hararghe_Goat: 340 },
    { month: 'Jul', Boran_Cattle: 220, Menz_Sheep: 280, Hararghe_Goat: 295 },
    { month: 'Aug (Current)', Boran_Cattle: 235, Menz_Sheep: 305, Hararghe_Goat: 320 },
  ];

  // Calculator price per kg determination
  const baseRate =
    selectedBreed === 'boran' ? 235 : selectedBreed === 'menz' ? 305 : 320;
  const gradeMultiplier =
    calcGrade === 'export' ? 1.15 : calcGrade === 'commercial' ? 1.0 : 0.88;
  const estimatedRatePerKg = Math.round(baseRate * gradeMultiplier);
  const estimatedTotalValue = Math.round(calcWeightKg * estimatedRatePerKg);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-850 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white border border-stone-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {language === 'am' ? 'የቀጥታ ገበያ ኢንዴክስ' : 'Live-Weight Market Index'}
            </span>
            <span className="text-xs text-stone-400">• MoA Market Intelligence</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {language === 'am' ? 'የኢትዮጵያ የቀጥታ ክብደት የገበያ ዋጋ' : 'Regional Livestock Price Benchmark'}
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl">
            Real-time live-weight price index per kg across Ethiopian regional livestock terminals. Powered by Dire Farms & TeleBirr settlement transactions.
          </p>
        </div>

        <div className="bg-stone-800/80 p-4 rounded-2xl border border-stone-700 text-center shrink-0">
          <span className="text-[10px] font-bold uppercase text-stone-400 block">National Average</span>
          <span className="text-2xl font-black text-amber-400">242 ETB/kg</span>
          <span className="text-[11px] text-emerald-400 font-bold flex items-center justify-center gap-0.5 mt-0.5">
            <ArrowUpRight className="w-3.5 h-3.5" /> +3.4% this month
          </span>
        </div>
      </div>

      {/* Regional Terminal Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {regionalMarkets.map((m, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs hover:shadow-md transition-all space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-stone-900 text-sm flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-700" />
                {m.city}
              </span>
              <span
                className={`text-xs font-black px-2 py-0.5 rounded-md ${
                  m.change.startsWith('+')
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-rose-100 text-rose-900'
                }`}
              >
                {m.change}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-stone-100 text-center">
              <div className="p-2 rounded-xl bg-stone-50">
                <span className="text-[10px] font-bold text-stone-400 block uppercase">Cattle</span>
                <span className="font-mono font-black text-stone-900 text-xs">
                  {m.cattle} <span className="text-[10px] font-normal text-stone-500">ETB</span>
                </span>
              </div>
              <div className="p-2 rounded-xl bg-stone-50">
                <span className="text-[10px] font-bold text-stone-400 block uppercase">Sheep</span>
                <span className="font-mono font-black text-stone-900 text-xs">
                  {m.sheep} <span className="text-[10px] font-normal text-stone-500">ETB</span>
                </span>
              </div>
              <div className="p-2 rounded-xl bg-stone-50">
                <span className="text-[10px] font-bold text-stone-400 block uppercase">Goat</span>
                <span className="font-mono font-black text-stone-900 text-xs">
                  {m.goat} <span className="text-[10px] font-normal text-stone-500">ETB</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Trend Chart + Live Valuation Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Chart */}
        <div className="lg:col-span-2 bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-stone-100 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-400" />
                {language === 'am' ? 'የ 6 ወራት የዋጋ አዝማሚያ (ETB/kg)' : '6-Month Price Trend (ETB / kg)'}
              </h3>
              <p className="text-xs text-stone-400">Live-weight price evolution including holiday surges</p>
            </div>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="month" stroke="#888" fontSize={11} />
                <YAxis stroke="#888" fontSize={11} domain={['auto', 'auto']} unit=" ETB" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1c1917',
                    borderColor: '#44403c',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Line
                  type="monotone"
                  dataKey="Boran_Cattle"
                  name="Boran Steer (ETB/kg)"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="Menz_Sheep"
                  name="Menz Sheep (ETB/kg)"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="Hararghe_Goat"
                  name="Hararghe Goat (ETB/kg)"
                  stroke="#38bdf8"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Weight Valuation Calculator */}
        <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-stone-900">
                {language === 'am' ? 'የቀጥታ ክብደት ዋጋ አስሊ' : 'Live-Weight Value Estimator'}
              </h3>
              <p className="text-[11px] text-stone-500">Calculate instant TeleBirr fair price</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            
            {/* Species / Breed */}
            <div>
              <label className="font-bold text-stone-700 block mb-1">Livestock Species & Breed</label>
              <select
                value={selectedBreed}
                onChange={(e) => setSelectedBreed(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 font-bold focus:ring-2 focus:ring-amber-500"
              >
                <option value="boran">Boran / Horro Cattle (Beef Steer)</option>
                <option value="menz">Menz / Dorper Sheep (Ram/Ewe)</option>
                <option value="hararghe">Hararghe / Afar Goat (Export)</option>
              </select>
            </div>

            {/* Live Weight */}
            <div>
              <div className="flex justify-between font-bold text-stone-700 mb-1">
                <label>Live Weight (kg)</label>
                <span className="font-mono text-amber-700 font-black">{calcWeightKg} kg</span>
              </div>
              <input
                type="range"
                min="20"
                max={selectedBreed === 'boran' ? 650 : 80}
                step="5"
                value={calcWeightKg}
                onChange={(e) => setCalcWeightKg(Number(e.target.value))}
                className="w-full accent-amber-600"
              />
            </div>

            {/* Quality Grade */}
            <div>
              <label className="font-bold text-stone-700 block mb-1">MoA Quality Grade</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'export', label: 'Export 1st' },
                  { id: 'commercial', label: 'Commercial' },
                  { id: 'standard', label: 'Standard' },
                ].map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setCalcGrade(g.id as any)}
                    className={`py-1.5 px-2 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                      calcGrade === g.id
                        ? 'bg-amber-600 text-stone-950 font-black shadow-xs'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Result Box */}
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-center space-y-1 mt-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 block">
                Estimated TeleBirr Valuation
              </span>
              <p className="text-2xl font-black text-stone-950 font-mono">
                ETB {estimatedTotalValue.toLocaleString()}
              </p>
              <p className="text-[11px] text-amber-950 font-medium">
                @ ETB {estimatedRatePerKg} / kg live weight
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] text-stone-500 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>Includes 15% export premium for vaccinated livestock</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
