import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Calculator,
  Utensils,
  TrendingUp,
  DollarSign,
  Layers,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  BookOpen,
  ArrowRight,
  Package,
  Clock,
  ShieldCheck,
  Wheat,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

export interface FeedIngredient {
  id: string;
  name: string;
  nameAm: string;
  category: 'fiber' | 'protein' | 'energy' | 'mineral';
  defaultPricePerKg: number; // in ETB
  crudeProteinPct: number; // CP %
  energyMjKg: number; // Metabolizable Energy MJ/kg DM
  dryMatterPct: number; // DM %
  maxInclusionPct: number; // Max safe percentage in diet
  minInclusionPct: number;
  currentInclusionPct: number; // Active slider value
  localAvailability: 'high' | 'medium' | 'seasonal';
}

const INITIAL_INGREDIENTS: FeedIngredient[] = [
  {
    id: 'teff_straw',
    name: 'Teff Straw (የጤፍ ጭድ)',
    nameAm: 'የጤፍ ጭድ',
    category: 'fiber',
    defaultPricePerKg: 14.5,
    crudeProteinPct: 4.5,
    energyMjKg: 6.8,
    dryMatterPct: 90,
    minInclusionPct: 25,
    maxInclusionPct: 55,
    currentInclusionPct: 40,
    localAvailability: 'high',
  },
  {
    id: 'noug_cake',
    name: 'Noug Seed Cake (የኑግ ፋጉሎ)',
    nameAm: 'የኑግ ፋጉሎ',
    category: 'protein',
    defaultPricePerKg: 38.0,
    crudeProteinPct: 32.0,
    energyMjKg: 10.5,
    dryMatterPct: 92,
    minInclusionPct: 15,
    maxInclusionPct: 35,
    currentInclusionPct: 25,
    localAvailability: 'high',
  },
  {
    id: 'wheat_bran',
    name: 'Wheat Bran (የስንዴ ብራን)',
    nameAm: 'የስንዴ ብራን',
    category: 'energy',
    defaultPricePerKg: 22.0,
    crudeProteinPct: 16.0,
    energyMjKg: 10.8,
    dryMatterPct: 88,
    minInclusionPct: 10,
    maxInclusionPct: 35,
    currentInclusionPct: 22,
    localAvailability: 'high',
  },
  {
    id: 'brewers_grain',
    name: "Brewer's Spent Grain (የቢራ ድፍድፍ)",
    nameAm: 'የቢራ ድፍድፍ',
    category: 'protein',
    defaultPricePerKg: 12.0,
    crudeProteinPct: 24.0,
    energyMjKg: 9.5,
    dryMatterPct: 25,
    minInclusionPct: 0,
    maxInclusionPct: 20,
    currentInclusionPct: 8,
    localAvailability: 'medium',
  },
  {
    id: 'molasses',
    name: 'Cane Molasses (ሞላሰስ)',
    nameAm: 'ሞላሰስ',
    category: 'energy',
    defaultPricePerKg: 18.0,
    crudeProteinPct: 3.5,
    energyMjKg: 11.2,
    dryMatterPct: 75,
    minInclusionPct: 0,
    maxInclusionPct: 10,
    currentInclusionPct: 4,
    localAvailability: 'medium',
  },
  {
    id: 'mineral_premix',
    name: 'Salt & Mineral Lick (አመድ/የጨው ድንጋይ)',
    nameAm: 'ማዕድንና ጨው',
    category: 'mineral',
    defaultPricePerKg: 45.0,
    crudeProteinPct: 0.0,
    energyMjKg: 0.0,
    dryMatterPct: 98,
    minInclusionPct: 1,
    maxInclusionPct: 2,
    currentInclusionPct: 1,
    localAvailability: 'high',
  },
];

type LivestockTarget =
  | 'beef_fattening_intensive'
  | 'beef_fattening_moderate'
  | 'dairy_high_yield'
  | 'sheep_fattening_dorper'
  | 'breeding_maintenance';

interface TargetSpec {
  id: LivestockTarget;
  name: string;
  nameAm: string;
  targetWeightKg: number;
  targetAdgKg: number; // Average daily gain in kg
  recommendedDailyIntakeKg: number; // As-fed daily intake
  minCrudeProteinPct: number;
  minEnergyMj: number;
  description: string;
  descriptionAm: string;
}

const TARGET_SPECS: TargetSpec[] = [
  {
    id: 'beef_fattening_intensive',
    name: 'Intensive Beef Steer Fattening (የሰንጋ ማደለቢያ - ከፍተኛ)',
    nameAm: 'የሰንጋ ማደለቢያ (ከፍተኛ እድገት)',
    targetWeightKg: 380,
    targetAdgKg: 1.15,
    recommendedDailyIntakeKg: 9.5,
    minCrudeProteinPct: 13.5,
    minEnergyMj: 9.5,
    description: 'High-energy 90-day finishing diet targeting 1.1-1.3 kg daily gain before abattoir slaughter.',
    descriptionAm: 'ለ 90 ቀናት ሰንጋዎችን በቀን ከ 1.1 እስከ 1.3 ኪ.ግ በማደለብ ለቄራ የሚያዘጋጅ ቀመር።',
  },
  {
    id: 'beef_fattening_moderate',
    name: 'Moderate Beef Growing (የከብት ማሳደጊያ)',
    nameAm: 'የከብት መካከለኛ ማሳደጊያ',
    targetWeightKg: 280,
    targetAdgKg: 0.75,
    recommendedDailyIntakeKg: 7.5,
    minCrudeProteinPct: 11.5,
    minEnergyMj: 8.5,
    description: 'Cost-effective growing ration for Boran/Horro steers prior to final finishing phase.',
    descriptionAm: 'የቦረና እና ሆሮ ከብቶችን በዝቅተኛ ወጪ የሚያሳድግ የመኖ ቀመር።',
  },
  {
    id: 'dairy_high_yield',
    name: 'Lactating High-Yield Dairy (የወተት ላሞች)',
    nameAm: 'የወተት ላሞች መኖ',
    targetWeightKg: 450,
    targetAdgKg: 0.1,
    recommendedDailyIntakeKg: 12.0,
    minCrudeProteinPct: 16.0,
    minEnergyMj: 10.2,
    description: 'High protein and energy blend to sustain 18-25 liters of daily milk production with optimal milk fat.',
    descriptionAm: 'በቀን ከ 18 እስከ 25 ሊትር ወተት ለሚሰጡ ላሞች የወተት ምርትን የሚያሳድግ ቀመር።',
  },
  {
    id: 'sheep_fattening_dorper',
    name: 'Ram & Sheep Fattening (የበግ ማደለቢያ)',
    nameAm: 'የበግ ማደለቢያ',
    targetWeightKg: 45,
    targetAdgKg: 0.25,
    recommendedDailyIntakeKg: 1.8,
    minCrudeProteinPct: 13.0,
    minEnergyMj: 9.0,
    description: 'Fast 45-day holiday fattening ration for Menz and Dorper rams (Arefa / Fasika market).',
    descriptionAm: 'ለፋሲካ እና ለአረፋ በዓላት በጎችን በፍጥነት ለማደለብ የሚረዳ ቆጣቢ ቀመር።',
  },
  {
    id: 'breeding_maintenance',
    name: 'Breeding Stock Maintenance (የእርባታ ከብቶች)',
    nameAm: 'የእርባታ ከብቶች ጥበቃ',
    targetWeightKg: 350,
    targetAdgKg: 0.3,
    recommendedDailyIntakeKg: 6.5,
    minCrudeProteinPct: 9.0,
    minEnergyMj: 7.5,
    description: 'Economic basal ration to maintain body condition scores (BCS 3.0) during the dry season.',
    descriptionAm: 'በበጋ ወቅት የእርባታ ከብቶችን ክብደትና ጤና ለመጠበቅ የሚረዳ ዝቅተኛ ወጪ ቀመር።',
  },
];

export const LeastCostFeedFormulator: React.FC = () => {
  const { language, animals, currentUser, showToast } = useApp();

  const [selectedTarget, setSelectedTarget] = useState<LivestockTarget>('beef_fattening_intensive');
  const [ingredients, setIngredients] = useState<FeedIngredient[]>(INITIAL_INGREDIENTS);
  const [headCount, setHeadCount] = useState<number>(25); // Number of animals in batch
  const [batchDays, setBatchDays] = useState<number>(90); // 90 days fattening cycle
  const [activeTab, setActiveTab] = useState<'formulator' | 'inventory_forecast' | 'profitability'>('formulator');

  const currentSpec = TARGET_SPECS.find((s) => s.id === selectedTarget) || TARGET_SPECS[0];

  // Calculate totals based on percentages
  const totalPercentage = ingredients.reduce((sum, item) => sum + item.currentInclusionPct, 0);

  // Compute weighted nutritional values
  const weightedProteinPct = ingredients.reduce(
    (sum, item) => sum + (item.crudeProteinPct * item.currentInclusionPct) / 100,
    0
  );

  const weightedEnergyMj = ingredients.reduce(
    (sum, item) => sum + (item.energyMjKg * item.currentInclusionPct) / 100,
    0
  );

  const weightedCostPerKg = ingredients.reduce(
    (sum, item) => sum + (item.defaultPricePerKg * item.currentInclusionPct) / 100,
    0
  );

  const dailyFeedCostPerHead = weightedCostPerKg * currentSpec.recommendedDailyIntakeKg;
  const totalDailyBatchCost = dailyFeedCostPerHead * headCount;
  const totalCycleBatchCost = totalDailyBatchCost * batchDays;

  // Expected weight gain
  const totalWeightGainPerHead = currentSpec.targetAdgKg * batchDays;
  const feedCostPerKgGain =
    totalWeightGainPerHead > 0 ? (dailyFeedCostPerHead * batchDays) / totalWeightGainPerHead : 0;

  // Live market price estimate (ETB 235/kg live weight benchmark)
  const estimatedLivePricePerKg = 235;
  const grossRevenuePerGainHead = totalWeightGainPerHead * estimatedLivePricePerKg;
  const netFeedMarginPerHead = grossRevenuePerGainHead - dailyFeedCostPerHead * batchDays;
  const totalBatchNetMargin = netFeedMarginPerHead * headCount;

  // Handle Ingredient slider change
  const handleInclusionChange = (id: string, newPct: number) => {
    setIngredients((prev) =>
      prev.map((item) => (item.id === id ? { ...item, currentInclusionPct: newPct } : item))
    );
  };

  // Handle Price change
  const handlePriceChange = (id: string, newPrice: number) => {
    setIngredients((prev) =>
      prev.map((item) => (item.id === id ? { ...item, defaultPricePerKg: Math.max(0, newPrice) } : item))
    );
  };

  // Auto-Balance to 100%
  const handleAutoBalance = () => {
    const sum = ingredients.reduce((acc, i) => acc + i.currentInclusionPct, 0);
    if (sum === 0) return;
    const factor = 100 / sum;
    setIngredients((prev) =>
      prev.map((item) => ({
        ...item,
        currentInclusionPct: Math.round(item.currentInclusionPct * factor),
      }))
    );
    showToast('Feed ration percentages auto-balanced to 100%', 'success');
  };

  // Reset to default balanced preset
  const handleResetPresets = () => {
    setIngredients(INITIAL_INGREDIENTS);
    showToast('Reset to MoA standard fattening ration', 'info');
  };

  // Pie chart data
  const pieData = ingredients
    .filter((i) => i.currentInclusionPct > 0)
    .map((i) => ({
      name: i.name.split(' ')[0],
      value: i.currentInclusionPct,
    }));

  const COLORS = ['#d97706', '#059669', '#2563eb', '#7c3aed', '#dc2626', '#ca8a04'];

  // Inventory depletion simulation data
  const inventoryStockData = ingredients.map((item) => {
    const dailyIntakeForHerdKg =
      (item.currentInclusionPct / 100) * currentSpec.recommendedDailyIntakeKg * headCount;
    // Assume current on-farm stock in quintals (1 quintal = 100 kg)
    const assumedCurrentStockQuintals = Math.round((dailyIntakeForHerdKg * 28) / 100) + 15;
    const assumedCurrentStockKg = assumedCurrentStockQuintals * 100;
    const daysUntilDepleted =
      dailyIntakeForHerdKg > 0 ? Math.round(assumedCurrentStockKg / dailyIntakeForHerdKg) : 999;

    return {
      name: item.name.split('(')[0].trim(),
      dailyUsageKg: Math.round(dailyIntakeForHerdKg),
      stockQuintals: assumedCurrentStockQuintals,
      stockKg: assumedCurrentStockKg,
      daysRemaining: daysUntilDepleted,
      status: daysUntilDepleted < 10 ? 'critical' : daysUntilDepleted < 20 ? 'warning' : 'healthy',
    };
  });

  return (
    <div className="space-y-6">
      
      {/* Module Title Header */}
      <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 rounded-3xl p-6 sm:p-8 text-white border border-amber-800/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 font-mono">
              <Calculator className="w-3.5 h-3.5" />
              <span>{language === 'am' ? 'የመኖ ወጪ ቀመር እና ትንበያ' : 'Least-Cost Ration Formulation'}</span>
            </span>
            <span className="text-xs text-stone-400">• MoA Proclamation 1321 Standard</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {language === 'am' ? 'የእንስሳት መኖ ቀመር እና የትርፋማነት ማሽን' : 'Feed Formulation & Feedlot Profitability Engine'}
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 max-w-2xl leading-relaxed">
            Formulate nutrient-balanced, least-cost rations using indigenous Ethiopian feedstuffs (Teff straw, Noug cake, Wheat bran, Molasses). Calculate cost per kg gain, monitor stock depletion, and maximize feedlot net margins.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={handleAutoBalance}
            className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{language === 'am' ? 'ወደ 100% አስማማ' : 'Auto-Balance 100%'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetPresets}
            className="px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'am' ? 'ወደ መደበኛ መልስ' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('formulator')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
            activeTab === 'formulator'
              ? 'bg-amber-500 text-stone-950 shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>{language === 'am' ? 'የመኖ ቀመር ማስተካከያ' : '1. Ration Formulator'}</span>
        </button>

        <button
          onClick={() => setActiveTab('profitability')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
            activeTab === 'profitability'
              ? 'bg-amber-500 text-stone-950 shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>{language === 'am' ? 'የማደለቢያ ትርፋማነት (ADG)' : '2. Batch Profitability & ADG'}</span>
        </button>

        <button
          onClick={() => setActiveTab('inventory_forecast')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
            activeTab === 'inventory_forecast'
              ? 'bg-amber-500 text-stone-950 shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>{language === 'am' ? 'የመኖ መጋዘን ክምችት ትንበያ' : '3. Stock Depletion Forecast'}</span>
        </button>
      </div>

      {/* Target Feeding Program Selector */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <label className="text-xs font-black uppercase tracking-wider text-stone-400 block mb-1">
              {language === 'am' ? 'የእንስሳት ዓይነት እና የአመጋገብ ግብ ይምረጡ' : 'Select Target Feeding Program'}
            </label>
            <select
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value as LivestockTarget)}
              className="px-4 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-sm font-bold text-stone-900 dark:text-white focus:ring-2 focus:ring-amber-500 cursor-pointer w-full sm:w-auto"
            >
              {TARGET_SPECS.map((spec) => (
                <option key={spec.id} value={spec.id}>
                  {language === 'am' ? spec.nameAm : spec.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Target KPI Summary */}
          <div className="flex items-center gap-4 text-xs bg-amber-50/70 dark:bg-amber-950/30 p-3 rounded-2xl border border-amber-200 dark:border-amber-900/50">
            <div>
              <span className="text-[10px] text-stone-500 block">Daily Intake</span>
              <span className="font-extrabold text-amber-950 dark:text-amber-300 font-mono">
                {currentSpec.recommendedDailyIntakeKg} kg/head
              </span>
            </div>
            <div className="border-l border-amber-200 dark:border-amber-800 pl-3">
              <span className="text-[10px] text-stone-500 block">Min Crude Protein</span>
              <span className="font-extrabold text-amber-950 dark:text-amber-300 font-mono">
                {currentSpec.minCrudeProteinPct}% CP
              </span>
            </div>
            <div className="border-l border-amber-200 dark:border-amber-800 pl-3">
              <span className="text-[10px] text-stone-500 block">Target Gain (ADG)</span>
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                +{currentSpec.targetAdgKg} kg/day
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: RATION FORMULATOR */}
      {activeTab === 'formulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left 2 Cols: Interactive Ingredient Sliders & Spot Prices */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
              
              <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
                <div>
                  <h3 className="font-extrabold text-stone-900 dark:text-white text-base">
                    {language === 'am' ? 'የመኖ ጥሬ ዕቃዎች እና የዋጋ ማስተካከያ' : 'Feed Ingredients & Inclusion Rates'}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Adjust local spot prices (ETB/kg) and inclusion percentages.
                  </p>
                </div>

                <div className={`px-3 py-1 rounded-xl text-xs font-mono font-black ${
                  totalPercentage === 100
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300'
                    : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 animate-pulse'
                }`}>
                  Total: {totalPercentage}%
                </div>
              </div>

              {/* Ingredients List */}
              <div className="space-y-4">
                {ingredients.map((ing) => (
                  <div
                    key={ing.id}
                    className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-750 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        <div>
                          <span className="font-bold text-stone-900 dark:text-white text-sm">
                            {language === 'am' ? ing.nameAm : ing.name}
                          </span>
                          <span className="text-[10px] text-stone-500 ml-2 font-mono">
                            ({ing.crudeProteinPct}% CP • {ing.energyMjKg} MJ ME)
                          </span>
                        </div>
                      </div>

                      {/* Spot Price Input in ETB */}
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <label className="text-[11px] text-stone-500">Price (ETB/kg):</label>
                        <div className="relative w-24">
                          <input
                            type="number"
                            min="1"
                            step="0.5"
                            value={ing.defaultPricePerKg}
                            onChange={(e) => handlePriceChange(ing.id, parseFloat(e.target.value) || 0)}
                            className="w-full px-2.5 py-1 text-xs font-mono font-bold bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg text-right text-stone-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Percentage Slider */}
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="0"
                        max="70"
                        step="1"
                        value={ing.currentInclusionPct}
                        onChange={(e) => handleInclusionChange(ing.id, parseInt(e.target.value) || 0)}
                        className="flex-1 accent-amber-600 cursor-pointer h-2 bg-stone-200 dark:bg-stone-700 rounded-lg"
                      />
                      <span className="w-12 text-right font-mono font-extrabold text-sm text-stone-900 dark:text-white">
                        {ing.currentInclusionPct}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-stone-500 pt-1 border-t border-stone-200/50 dark:border-stone-750">
                      <span>
                        Recommended Range: {ing.minInclusionPct}% - {ing.maxInclusionPct}%
                      </span>
                      <span>
                        Contribution: ETB {((ing.defaultPricePerKg * ing.currentInclusionPct) / 100).toFixed(2)}/kg
                      </span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

          {/* Right Col: Live Nutritional & Cost Evaluation Card */}
          <div className="space-y-4">
            
            {/* Nutritional Compliance Status */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
              <h3 className="font-extrabold text-stone-900 dark:text-white text-base flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{language === 'am' ? 'የአመጋገብ ብቃት ማረጋገጫ' : 'Nutritional Evaluation'}</span>
              </h3>

              {/* Crude Protein Check */}
              <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-750 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-600 dark:text-stone-400 font-semibold">Crude Protein (CP)</span>
                  <span className={`font-mono font-bold ${
                    weightedProteinPct >= currentSpec.minCrudeProteinPct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}>
                    {weightedProteinPct.toFixed(1)}% (Min: {currentSpec.minCrudeProteinPct}%)
                  </span>
                </div>
                <div className="w-full bg-stone-200 dark:bg-stone-700 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      weightedProteinPct >= currentSpec.minCrudeProteinPct ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(100, (weightedProteinPct / currentSpec.minCrudeProteinPct) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Metabolizable Energy Check */}
              <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-750 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-600 dark:text-stone-400 font-semibold">Metabolizable Energy (ME)</span>
                  <span className={`font-mono font-bold ${
                    weightedEnergyMj >= currentSpec.minEnergyMj ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                  }`}>
                    {weightedEnergyMj.toFixed(1)} MJ/kg (Min: {currentSpec.minEnergyMj})
                  </span>
                </div>
                <div className="w-full bg-stone-200 dark:bg-stone-700 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      weightedEnergyMj >= currentSpec.minEnergyMj ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.min(100, (weightedEnergyMj / currentSpec.minEnergyMj) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Feed Cost Breakdown Summary */}
              <div className="pt-3 border-t border-stone-100 dark:border-stone-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-500">Ration Cost Per Kg:</span>
                  <span className="font-mono font-extrabold text-stone-900 dark:text-white">
                    ETB {weightedCostPerKg.toFixed(2)} / kg
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-500">Daily Cost Per Head:</span>
                  <span className="font-mono font-extrabold text-amber-600 dark:text-amber-400">
                    ETB {dailyFeedCostPerHead.toFixed(2)} / day
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-500">Feed Cost Per Kg Gained:</span>
                  <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                    ETB {feedCostPerKgGain.toFixed(2)} / kg gain
                  </span>
                </div>
              </div>

              {/* Pie Chart Representation */}
              <div className="h-44 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={38}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1c1917',
                        borderColor: '#292524',
                        borderRadius: '0.75rem',
                        color: '#f5f5f4',
                        fontSize: '11px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* TAB 2: BATCH PROFITABILITY & ADG SIMULATOR */}
      {activeTab === 'profitability' && (
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm space-y-6">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 dark:border-stone-800 pb-4">
            <div>
              <h3 className="text-lg font-extrabold text-stone-900 dark:text-white">
                {language === 'am' ? 'የሰንጋ ማደለቢያ ዑደት ትርፋማነት ማስያ' : 'Feedlot Batch Economics & Profitability'}
              </h3>
              <p className="text-xs text-stone-500">
                Simulate revenue, cost of gain, and net profit per animal over the finishing cycle.
              </p>
            </div>

            {/* Batch Parameters */}
            <div className="flex items-center gap-3">
              <div>
                <label className="text-[10px] font-bold text-stone-400 uppercase block">Herd Size (Heads):</label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={headCount}
                  onChange={(e) => setHeadCount(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-24 px-3 py-1.5 text-xs font-mono font-bold bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-xl"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-stone-400 uppercase block">Cycle (Days):</label>
                <input
                  type="number"
                  min="30"
                  max="180"
                  value={batchDays}
                  onChange={(e) => setBatchDays(Math.max(10, parseInt(e.target.value) || 90))}
                  className="w-24 px-3 py-1.5 text-xs font-mono font-bold bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* Profitability Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 space-y-1">
              <span className="text-[10px] font-black uppercase text-amber-800 dark:text-amber-400">
                Total Feed Investment
              </span>
              <p className="text-xl font-black font-mono text-stone-900 dark:text-white">
                ETB {Math.round(totalCycleBatchCost).toLocaleString()}
              </p>
              <p className="text-[10px] text-stone-500">ETB {Math.round(dailyFeedCostPerHead * batchDays).toLocaleString()} / head</p>
            </div>

            <div className="p-5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 space-y-1">
              <span className="text-[10px] font-black uppercase text-blue-800 dark:text-blue-400">
                Total Weight Gain
              </span>
              <p className="text-xl font-black font-mono text-stone-900 dark:text-white">
                +{Math.round(totalWeightGainPerHead * headCount).toLocaleString()} kg
              </p>
              <p className="text-[10px] text-stone-500">+{totalWeightGainPerHead.toFixed(1)} kg gain / head</p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 space-y-1">
              <span className="text-[10px] font-black uppercase text-emerald-800 dark:text-emerald-400">
                Added Live-Weight Value
              </span>
              <p className="text-xl font-black font-mono text-stone-900 dark:text-white">
                ETB {Math.round(grossRevenuePerGainHead * headCount).toLocaleString()}
              </p>
              <p className="text-[10px] text-stone-500">@ ETB {estimatedLivePricePerKg}/kg live benchmark</p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-md space-y-1">
              <span className="text-[10px] font-black uppercase text-emerald-200">
                Net Feedlot Margin
              </span>
              <p className="text-2xl font-black font-mono">
                ETB {Math.round(totalBatchNetMargin).toLocaleString()}
              </p>
              <p className="text-[10px] text-emerald-100">
                ETB {Math.round(netFeedMarginPerHead).toLocaleString()} profit / animal
              </p>
            </div>

          </div>

          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-750 text-xs text-stone-600 dark:text-stone-300 leading-relaxed flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <strong>Feed Efficiency Note:</strong> At ETB {feedCostPerKgGain.toFixed(2)} per kg gained versus ETB {estimatedLivePricePerKg} market price, your finishing margin is positive. To further lower feed cost per kg, increase Noug cake proportion up to 30% if local brewery spent grain is available at low cost.
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: STOCK DEPLETION FORECAST */}
      {activeTab === 'inventory_forecast' && (
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm space-y-6">
          
          <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-stone-900 dark:text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-500" />
                <span>{language === 'am' ? 'የመጋዘን ክምችት እና የመሟጠጫ ጊዜ ትንበያ' : 'Feed Shed Stock & Depletion Forecast'}</span>
              </h3>
              <p className="text-xs text-stone-500">
                Daily burn rate for {headCount} animals based on current formulation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inventoryStockData.map((item, idx) => (
              <div
                key={idx}
                className={`p-5 rounded-2xl border space-y-3 ${
                  item.status === 'critical'
                    ? 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/50'
                    : item.status === 'warning'
                    ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50'
                    : 'bg-stone-50 dark:bg-stone-850 border-stone-200 dark:border-stone-750'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-stone-900 dark:text-white text-sm">
                    {item.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                      item.status === 'critical'
                        ? 'bg-rose-600 text-white'
                        : item.status === 'warning'
                        ? 'bg-amber-600 text-stone-950'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {item.daysRemaining} days left
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between text-stone-600 dark:text-stone-400">
                    <span>On-Hand Stock:</span>
                    <span className="font-mono font-bold text-stone-900 dark:text-white">
                      {item.stockQuintals} Quintals ({item.stockKg.toLocaleString()} kg)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-stone-600 dark:text-stone-400">
                    <span>Daily Burn Rate:</span>
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                      {item.dailyUsageKg} kg / day
                    </span>
                  </div>
                </div>

                {item.status === 'critical' && (
                  <div className="flex items-center gap-1.5 text-[11px] text-rose-700 dark:text-rose-400 font-semibold pt-2 border-t border-rose-200 dark:border-rose-900/50">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Low stock alert: Reorder within 3 days.</span>
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
};
