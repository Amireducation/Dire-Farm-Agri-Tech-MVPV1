import React, { useState } from 'react';
import { DireFarmsLogo, LogoVariant } from './DireFarmsLogo';
import {
  X,
  Copy,
  Check,
  Award,
  Sparkles,
  Palette,
  Type,
  ShieldCheck,
  Layers,
  HeartHandshake,
  Compass,
  Cpu,
  Sprout,
  ExternalLink,
} from 'lucide-react';

interface BrandGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BrandGuidelinesModal: React.FC<BrandGuidelinesModalProps> = ({ isOpen, onClose }) => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [activeLogoTab, setActiveLogoTab] = useState<LogoVariant>('master');

  if (!isOpen) return null;

  const copyToClipboard = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 2000);
  };

  const colorPalette = [
    {
      name: 'Earth Brown',
      nameAm: 'የምድር ቡናማ',
      role: 'Heritage, Soil, Livestock Foundation',
      hex: '#451A03',
      textDark: false,
      cmyk: 'C:40 M:75 Y:90 K:70',
      rgb: 'RGB: 69, 26, 3',
    },
    {
      name: 'Harvest Gold',
      nameAm: 'የአዝመራ ወርቃማ',
      role: 'Highland Sunshine, Prosperity, Energy',
      hex: '#D97706',
      textDark: false,
      cmyk: 'C:10 M:55 Y:100 K:5',
      rgb: 'RGB: 217, 119, 6',
    },
    {
      name: 'Harvest Green',
      nameAm: 'ለምለም አረንጓዴ',
      role: 'Agriculture, Pasture, Organic Growth',
      hex: '#16A34A',
      textDark: false,
      cmyk: 'C:80 M:15 Y:100 K:5',
      rgb: 'RGB: 22, 163, 74',
    },
    {
      name: 'Digitan Green',
      nameAm: 'ዲጂታል አረንጓዴ',
      role: 'Agri-Tech Innovation & TeleBirr H5 Ecosystem',
      hex: '#059669',
      textDark: false,
      cmyk: 'C:85 M:20 Y:75 K:5',
      rgb: 'RGB: 5, 150, 105',
    },
    {
      name: 'Digital Teal',
      nameAm: 'ጥልቅ ቴል',
      role: 'Technical Depth, Cloud Architecture',
      hex: '#064E3B',
      textDark: false,
      cmyk: 'C:90 M:40 Y:75 K:55',
      rgb: 'RGB: 6, 78, 59',
    },
    {
      name: 'Warm Stone Canvas',
      nameAm: 'ሞቅ ያለ ድንጋይ ነጭ',
      role: 'Parchment Background, High Contrast UI',
      hex: '#F9F8F6',
      textDark: true,
      cmyk: 'C:2 M:2 Y:4 K:0',
      rgb: 'RGB: 249, 248, 246',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl text-stone-100 overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-stone-800 bg-stone-900/90 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <DireFarmsLogo variant="master" size="sm" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white font-display">
                  DIRE FARMS PLC
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Brand Identity System 2026
                </span>
              </div>
              <p className="text-xs text-stone-400 font-subheading">
                Official Brand Guidelines, Color Governance & Typographic Standards
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-8">
          
          {/* Brand Essence Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-amber-950/40 via-stone-850 to-stone-900 border border-amber-500/30 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-2">
                <Compass className="w-4 h-4" />
                <span>Vision</span>
              </div>
              <p className="text-base font-extrabold text-white leading-snug">
                Bridging Heritage & Innovation in Livestock
              </p>
              <p className="text-xs text-amber-200/70 mt-2">
                ባህላዊ የከብት እርባታን ከዘመናዊ የዲጂታል ቴክኖሎጂ ጋር ማስተሳሰር
              </p>
            </div>

            <div className="bg-gradient-to-br from-emerald-950/40 via-stone-850 to-stone-900 border border-emerald-500/30 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider mb-2">
                <Sprout className="w-4 h-4" />
                <span>Mission</span>
              </div>
              <p className="text-base font-extrabold text-white leading-snug">
                Empowering Sustainable Livestock Solutions
              </p>
              <p className="text-xs text-emerald-200/70 mt-2">
                ዘላቂና አትራፊ የሆነ የቁም እንስሳት እርባታና ግብይት መፍትሄዎችን መገንባት
              </p>
            </div>

            <div className="bg-gradient-to-br from-stone-800 via-stone-850 to-stone-900 border border-stone-700 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center gap-2 text-stone-300 font-bold text-xs uppercase tracking-wider mb-2">
                <HeartHandshake className="w-4 h-4 text-amber-400" />
                <span>Core Values</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {['Integrity', 'Innovation', 'Sustainability', 'Growth', 'Community'].map((val) => (
                  <span
                    key={val}
                    className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-stone-700/80 text-stone-200 border border-stone-600"
                  >
                    {val}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-amber-400 font-bold uppercase tracking-widest mt-3 font-subheading">
                HERITAGE • TECHNOLOGY • GROWTH
              </p>
            </div>
          </div>

          {/* Logo System Showcase */}
          <div className="bg-stone-850 border border-stone-800 rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
                  <Cpu className="w-4 h-4 text-emerald-400" />
                  <span>Logo System & Symbolism</span>
                </h3>
                <p className="text-xs text-stone-400">
                  Circular emblem combining bull heritage, circuit trace telemetry, and the agricultural leaf arc.
                </p>
              </div>
              
              {/* Variant switcher */}
              <div className="flex bg-stone-900 border border-stone-700 rounded-xl p-1 text-xs">
                {(['master', 'heritage', 'technology', 'white'] as LogoVariant[]).map((v) => (
                  <button
                    key={v}
                    onClick={() => setActiveLogoTab(v)}
                    className={`px-3 py-1.5 rounded-lg capitalize font-bold transition-all ${
                      activeLogoTab === v
                        ? 'bg-amber-500 text-stone-950 shadow-sm'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Logo Preview Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-6 rounded-xl bg-stone-900 border border-stone-800 flex flex-col items-center justify-center text-center">
                <DireFarmsLogo variant={activeLogoTab} size="xl" />
                <span className="text-xs font-bold text-stone-300 mt-4 capitalize font-display">
                  {activeLogoTab} Emblem
                </span>
                <span className="text-[11px] text-stone-500">Standalone Mark</span>
              </div>

              <div className="p-6 rounded-xl bg-stone-900 border border-stone-800 flex flex-col items-center justify-center text-center">
                <DireFarmsLogo
                  variant={activeLogoTab === 'white' ? 'white' : activeLogoTab}
                  size="lg"
                  withText
                  showTagline
                />
                <span className="text-xs font-bold text-stone-300 mt-4 font-display">
                  Full Brand Lockup
                </span>
                <span className="text-[11px] text-stone-500">Master Horizontal Lockup</span>
              </div>

              <div className="p-6 rounded-xl bg-[#F9F8F6] border border-stone-200 flex flex-col items-center justify-center text-center text-stone-900">
                <DireFarmsLogo
                  variant={activeLogoTab === 'white' ? 'master' : activeLogoTab}
                  size="lg"
                  withText
                  showTagline
                />
                <span className="text-xs font-bold text-stone-800 mt-4 font-display">
                  Light Canvas Application
                </span>
                <span className="text-[11px] text-stone-500">High Contrast Usage</span>
              </div>
            </div>
          </div>

          {/* Color Palette Grid */}
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-3 font-display">
              <Palette className="w-4 h-4 text-amber-400" />
              <span>Official 2026 Color Palette</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {colorPalette.map((c) => (
                <div
                  key={c.name}
                  className="bg-stone-850 border border-stone-800 rounded-xl p-4 flex flex-col justify-between hover:border-stone-700 transition-colors"
                >
                  <div>
                    <div
                      className="w-full h-14 rounded-lg mb-3 shadow-inner flex items-end justify-end p-2 border border-white/10"
                      style={{ backgroundColor: c.hex }}
                    >
                      <button
                        onClick={() => copyToClipboard(c.hex)}
                        className="px-2 py-1 rounded bg-black/50 hover:bg-black/80 backdrop-blur-xs text-white text-[11px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        title="Copy Hex"
                      >
                        {copiedHex === c.hex ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-stone-300" />
                            <span>{c.hex}</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">{c.name}</h4>
                      <span className="text-[11px] text-stone-400">{c.nameAm}</span>
                    </div>
                    <p className="text-xs text-stone-400 mt-1">{c.role}</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-stone-800 flex items-center justify-between text-[10px] font-mono text-stone-400">
                    <span>{c.rgb}</span>
                    <span>{c.cmyk}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Typography System */}
          <div className="bg-stone-850 border border-stone-800 rounded-2xl p-5">
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-4 font-display">
              <Type className="w-4 h-4 text-emerald-400" />
              <span>Typography Hierarchy</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-stone-900 border border-stone-800">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  Headlines & Display
                </span>
                <p className="text-lg font-extrabold text-white font-display">
                  Montserrat Bold / 800
                </p>
                <p className="text-xs text-stone-400 mt-2">
                  Used for brand titles, major headers, hero metrics, and section banners.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-stone-900 border border-stone-800">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                  Taglines & Subheadings
                </span>
                <p className="text-lg font-semibold text-white font-subheading">
                  Poppins Medium / Regular
                </p>
                <p className="text-xs text-stone-400 mt-2">
                  Used for brand slogans, badges, navigation menus, and form labels.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-stone-900 border border-stone-800">
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider block mb-1">
                  Body & Dense UI Tables
                </span>
                <p className="text-lg font-normal text-white font-sans">
                  Inter / Plus Jakarta Sans
                </p>
                <p className="text-xs text-stone-400 mt-2">
                  Used for data grids, body descriptions, transaction logs, and animal health records.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-stone-800 bg-stone-900 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Dire Farms PLC • Ministry of Agriculture Proclamation 1321 Compliance</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs transition-colors cursor-pointer"
          >
            Close Guidelines
          </button>
        </div>

      </div>
    </div>
  );
};
