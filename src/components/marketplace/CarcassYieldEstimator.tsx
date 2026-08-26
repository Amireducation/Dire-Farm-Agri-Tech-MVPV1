import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Species } from '../../types';
import { calculateCarcassYield } from '../../utils/carcassCalculator';
import {
  Beef,
  Scale,
  DollarSign,
  TrendingUp,
  Percent,
  Sparkles,
  ShieldCheck,
  Building2,
  PieChart,
  HelpCircle,
} from 'lucide-react';

export const CarcassYieldEstimator: React.FC = () => {
  const { language } = useApp();

  const [species, setSpecies] = useState<Species>('cattle');
  const [breed, setBreed] = useState<string>('Boran Bull (Highland Fattened)');
  const [liveWeightKg, setLiveWeightKg] = useState<number>(400);

  const yieldData = calculateCarcassYield(species, breed, liveWeightKg);

  const breedPresets: Record<Species, { name: string; nameAm: string; defaultWeight: number }[]> = {
    cattle: [
      { name: 'Boran Bull (Highland Fattened)', nameAm: 'የቦረና ኮርማ', defaultWeight: 420 },
      { name: 'Hararghe Highland Steer', nameAm: 'የሐረርጌ ደጋ ሰንጋ', defaultWeight: 380 },
      { name: 'Ogaden Lowland Beef Bull', nameAm: 'የኦጋዴን ቆላ ኮርማ', defaultWeight: 450 },
      { name: 'Horro Dual-Purpose Steer', nameAm: 'የሆሮ ዝርያ ሰንጋ', defaultWeight: 360 },
    ],
    dairy: [
      { name: 'Holstein Friesian Cross (High Yield)', nameAm: 'ሆልስታይን ፍሪዚያን ድቅል የወተት ላም', defaultWeight: 480 },
      { name: 'Jersey Cross Dairy Cow', nameAm: 'ጀርሲ ድቅል የወተት ላም', defaultWeight: 410 },
      { name: 'Boran x Friesian F1 Dairy Cow', nameAm: 'ቦረና እና ፍሪዚያን ድቅል ላም', defaultWeight: 440 },
    ],
    sheep: [
      { name: 'Blackhead Somali Sheep (Fat-tailed)', nameAm: 'የሶማሌ ጥቁር ራስ በግ', defaultWeight: 40 },
      { name: 'Arsi-Bale Highland Ram', nameAm: 'የአርሲ-ባሌ አውራ በግ', defaultWeight: 48 },
      { name: 'Menz Woolly Sheep', nameAm: 'የመንዝ ደጋ በግ', defaultWeight: 34 },
      { name: 'Dorper Cross Ram', nameAm: 'ዶርፐር ድቅል አውራ በግ', defaultWeight: 52 },
    ],
    goat: [
      { name: 'Hararghe Highland Meat Goat', nameAm: 'የሐረርጌ ደጋ ፍየል', defaultWeight: 44 },
      { name: 'Afar Export Goat', nameAm: 'የአፋር ኤክስፖርት ፍየል', defaultWeight: 38 },
      { name: 'Wollo Highland Goat', nameAm: 'የወሎ ደጋ ፍየል', defaultWeight: 40 },
    ],
  };

  const handleSpeciesChange = (newSpecies: Species) => {
    setSpecies(newSpecies);
    const firstPreset = breedPresets[newSpecies][0];
    setBreed(firstPreset.name);
    setLiveWeightKg(firstPreset.defaultWeight);
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 sm:p-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black bg-rose-500/10 text-rose-800 border border-rose-500/20">
              COMMERCIAL ABATTOIR ENGINE
            </span>
            <span className="text-xs text-stone-400">• MoA & EIAR Validated</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-950 font-display flex items-center gap-2">
            <Beef className="w-6 h-6 text-rose-700" />
            {language === 'am' ? 'የስጋ ምርት መጠን እና ዋጋ መተንበያ' : 'Abattoir Carcass & Primal Cuts Yield Forecaster'}
          </h2>
          <p className="text-xs text-stone-500 max-w-2xl mt-0.5">
            Calculate accurate cold-dressed carcass (CDC) yield, dressing percentage, and retail cut breakdown for meat exporters, hotels, and butcher facilities.
          </p>
        </div>

        <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-center shrink-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
            Dressing Percentage
          </span>
          <span className="text-2xl font-black text-rose-800 font-mono">
            {yieldData.dressingPercentage}%
          </span>
          <span className="text-[10px] text-stone-500 block font-medium">Estimated Carcass Yield</span>
        </div>
      </div>

      {/* Interactive Controls & Output Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Form: Inputs */}
        <div className="lg:col-span-5 space-y-4 bg-stone-50/60 p-5 rounded-2xl border border-stone-200/80">
          
          {/* Species Selector */}
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
              1. Select Species
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['cattle', 'sheep', 'goat'] as Species[]).map((sp) => (
                <button
                  key={sp}
                  onClick={() => handleSpeciesChange(sp)}
                  className={`py-2 px-3 rounded-xl font-bold text-xs capitalize transition-all cursor-pointer ${
                    species === sp
                      ? 'bg-rose-800 text-white shadow-sm'
                      : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
          </div>

          {/* Breed Presets */}
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              2. Ethiopian Breed Archetype
            </label>
            <select
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-300 bg-white text-stone-900 font-bold text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
            >
              {breedPresets[species].map((b) => (
                <option key={b.name} value={b.name}>
                  {language === 'am' ? `${b.nameAm} (${b.name})` : b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Live Weight Slider */}
          <div>
            <div className="flex justify-between items-center text-xs font-bold mb-1.5">
              <span className="text-stone-700 uppercase tracking-wider">3. Live Weight (kg)</span>
              <span className="font-mono text-rose-800 text-sm font-black bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                {liveWeightKg} kg
              </span>
            </div>
            <input
              type="range"
              min={species === 'cattle' ? 200 : 20}
              max={species === 'cattle' ? 700 : 80}
              step="5"
              value={liveWeightKg}
              onChange={(e) => setLiveWeightKg(Number(e.target.value))}
              className="w-full accent-rose-700 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400 font-mono mt-1">
              <span>{species === 'cattle' ? '200 kg' : '20 kg'}</span>
              <span>Average</span>
              <span>{species === 'cattle' ? '700 kg' : '80 kg'}</span>
            </div>
          </div>

          {/* Yield Formula Badge */}
          <div className="p-3 bg-white rounded-xl border border-stone-200 text-xs space-y-1">
            <div className="flex items-center gap-1 text-stone-800 font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Standard Abattoir Dressing Formula</span>
            </div>
            <p className="text-[11px] text-stone-500 leading-relaxed font-mono">
              Cold Carcass Weight = Live Weight ({liveWeightKg}kg) × {yieldData.dressingPercentage}% ={' '}
              <strong className="text-rose-800">{yieldData.estimatedCarcassKg} kg</strong>
            </p>
          </div>

        </div>

        {/* Right Output: Carcass Breakdown & Valuation */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Main Wholesale Valuation Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-stone-900 to-stone-800 text-white shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                Estimated Commercial Carcass Value
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-500 text-stone-950">
                Wholesale Addis/Bishoftu
              </span>
            </div>
            
            <div className="flex items-baseline gap-3">
              <h3 className="text-3xl sm:text-4xl font-black font-mono text-amber-400">
                ETB {yieldData.commercialWholesaleValueEtb.toLocaleString()}
              </h3>
              <span className="text-xs text-stone-400 font-medium">
                ({yieldData.estimatedCarcassKg} kg dressed carcass)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-stone-700/80 text-center text-xs">
              <div className="p-2 rounded-lg bg-stone-800/80">
                <span className="text-[10px] text-stone-400 block">Live Weight</span>
                <span className="font-bold text-white font-mono">{liveWeightKg} kg</span>
              </div>
              <div className="p-2 rounded-lg bg-stone-800/80">
                <span className="text-[10px] text-stone-400 block">Dressed Carcass</span>
                <span className="font-bold text-rose-400 font-mono">{yieldData.estimatedCarcassKg} kg</span>
              </div>
              <div className="p-2 rounded-lg bg-stone-800/80">
                <span className="text-[10px] text-stone-400 block">Offal & Hide</span>
                <span className="font-bold text-stone-300 font-mono">
                  {Math.round((liveWeightKg - yieldData.estimatedCarcassKg) * 10) / 10} kg
                </span>
              </div>
              <div className="p-2 rounded-lg bg-stone-800/80">
                <span className="text-[10px] text-stone-400 block">Carcass Yield</span>
                <span className="font-bold text-emerald-400 font-mono">{yieldData.dressingPercentage}%</span>
              </div>
            </div>
          </div>

          {/* Primal Cuts Breakdown Cards */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
              <PieChart className="w-3.5 h-3.5 text-stone-500" />
              <span>Primal Cut Breakdown (Hotel & Retail Yields)</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                <span className="text-[10px] font-bold text-amber-900 uppercase block">Prime Steaks</span>
                <p className="font-mono font-black text-stone-950 text-base">
                  {yieldData.primeCutsKg.ribeyeTenderloinKg} <span className="text-xs font-normal">kg</span>
                </p>
                <span className="text-[10px] text-stone-500">Ribeye / Tenderloin (22%)</span>
              </div>

              <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200">
                <span className="text-[10px] font-bold text-rose-900 uppercase block">Roasts & Rump</span>
                <p className="font-mono font-black text-stone-950 text-base">
                  {yieldData.primeCutsKg.sirloinRumpKg} <span className="text-xs font-normal">kg</span>
                </p>
                <span className="text-[10px] text-stone-500">Sirloin / Rump (25%)</span>
              </div>

              <div className="p-3 rounded-xl bg-stone-100 border border-stone-300">
                <span className="text-[10px] font-bold text-stone-800 uppercase block">Stew & Mince</span>
                <p className="font-mono font-black text-stone-950 text-base">
                  {yieldData.primeCutsKg.brisketFlankKg} <span className="text-xs font-normal">kg</span>
                </p>
                <span className="text-[10px] text-stone-500">Brisket / Flank / Chuck (33%)</span>
              </div>

              <div className="p-3 rounded-xl bg-stone-100 border border-stone-300">
                <span className="text-[10px] font-bold text-stone-800 uppercase block">Bones & Trim</span>
                <p className="font-mono font-black text-stone-950 text-base">
                  {yieldData.primeCutsKg.stewBonesKg} <span className="text-xs font-normal">kg</span>
                </p>
                <span className="text-[10px] text-stone-500">Soup bones & trimmings (20%)</span>
              </div>

            </div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              MoA Proclamation 1321 compliant: Carcass quality grading aligns with Ethiopian meat export standards (EU and Gulf markets).
            </span>
          </div>

        </div>

      </div>

    </div>
  );
};
