import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Species, HealthStatus } from '../../types';
import {
  X,
  Upload,
  Download,
  Copy,
  Plus,
  Trash2,
  CheckCircle2,
  ShoppingBag,
  Sparkles,
  FileSpreadsheet,
  Layers,
  HelpCircle,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

interface ImportRow {
  id: string; // unique internal key for React
  animalTag: string;
  species: Species;
  breed: string;
  breedAm?: string;
  birthDate: string;
  gender: 'male' | 'female';
  weightKg: number;
  sellingPrice: number;
  healthStatus: HealthStatus;
  listForSale: boolean;
  notes?: string;
}

interface ImportLivestockModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_SAMPLE_ROWS: ImportRow[] = [
  {
    id: 'row-1',
    animalTag: 'ET-DIR-2026-101',
    species: 'cattle',
    breed: 'Boran Cattle',
    breedAm: 'የቦረና ዝርያ ከብት',
    birthDate: '2024-03-15',
    gender: 'male',
    weightKg: 420,
    sellingPrice: 68000,
    healthStatus: 'healthy',
    listForSale: true,
    notes: 'Premium Boran breed, vaccinated and dewormed',
  },
  {
    id: 'row-2',
    animalTag: 'ET-DIR-2026-102',
    species: 'cattle',
    breed: 'Arsi Cross Cattle',
    breedAm: 'የአርሲ ዝርያ ከብት',
    birthDate: '2024-06-20',
    gender: 'female',
    weightKg: 340,
    sellingPrice: 55000,
    healthStatus: 'healthy',
    listForSale: true,
    notes: 'Heifer with high milk yield lineage',
  },
  {
    id: 'row-3',
    animalTag: 'ET-DIR-2026-103',
    species: 'sheep',
    breed: 'Blackhead Ogaden Sheep',
    breedAm: 'የኦጋዴን ጥቁር ራስ በግ',
    birthDate: '2025-01-10',
    gender: 'male',
    weightKg: 45,
    sellingPrice: 8500,
    healthStatus: 'healthy',
    listForSale: true,
    notes: 'Prime export grade ram for Holiday market',
  },
  {
    id: 'row-4',
    animalTag: 'ET-DIR-2026-104',
    species: 'goat',
    breed: 'Boer Cross Goat',
    breedAm: 'የቦየር ዝርያ ፍየል',
    birthDate: '2025-02-01',
    gender: 'female',
    weightKg: 38,
    sellingPrice: 6800,
    healthStatus: 'healthy',
    listForSale: true,
    notes: 'Pasture raised in Bishoftu zone',
  },
];

const PRESETS = [
  {
    name: 'Boran Cattle Herd (4x)',
    nameAm: 'የቦረና ከብቶች (4)',
    species: 'cattle' as Species,
    rows: [
      {
        id: 'p-1',
        animalTag: 'ET-BOR-2026-01',
        species: 'cattle' as Species,
        breed: 'Boran Bull',
        breedAm: 'የቦረና ኮርማ',
        birthDate: '2023-11-15',
        gender: 'male' as const,
        weightKg: 480,
        sellingPrice: 82000,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
      {
        id: 'p-2',
        animalTag: 'ET-BOR-2026-02',
        species: 'cattle' as Species,
        breed: 'Boran Steer',
        breedAm: 'የቦረና ሰንጋ',
        birthDate: '2024-02-10',
        gender: 'male' as const,
        weightKg: 430,
        sellingPrice: 72000,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
      {
        id: 'p-3',
        animalTag: 'ET-BOR-2026-03',
        species: 'cattle' as Species,
        breed: 'Boran Heifer',
        breedAm: 'የቦረና ጊደር',
        birthDate: '2024-05-01',
        gender: 'female' as const,
        weightKg: 350,
        sellingPrice: 58000,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
      {
        id: 'p-4',
        animalTag: 'ET-BOR-2026-04',
        species: 'cattle' as Species,
        breed: 'Boran Cow',
        breedAm: 'የቦረና ላም',
        birthDate: '2023-08-20',
        gender: 'female' as const,
        weightKg: 390,
        sellingPrice: 64000,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
    ],
  },
  {
    name: 'Ogaden Export Sheep Flock (4x)',
    nameAm: 'የኦጋዴን በጎች (4)',
    species: 'sheep' as Species,
    rows: [
      {
        id: 'p-5',
        animalTag: 'ET-OGD-2026-11',
        species: 'sheep' as Species,
        breed: 'Blackhead Ogaden Ram',
        breedAm: 'የኦጋዴን ጥቁር ራስ አውራ በግ',
        birthDate: '2024-10-12',
        gender: 'male' as const,
        weightKg: 48,
        sellingPrice: 9200,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
      {
        id: 'p-6',
        animalTag: 'ET-OGD-2026-12',
        species: 'sheep' as Species,
        breed: 'Blackhead Ogaden Ram',
        breedAm: 'የኦጋዴን ጥቁር ራስ አውራ በግ',
        birthDate: '2024-11-05',
        gender: 'male' as const,
        weightKg: 44,
        sellingPrice: 8400,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
      {
        id: 'p-7',
        animalTag: 'ET-OGD-2026-13',
        species: 'sheep' as Species,
        breed: 'Menz Highland Sheep',
        breedAm: 'የመንዝ ዝርያ በግ',
        birthDate: '2025-01-15',
        gender: 'male' as const,
        weightKg: 38,
        sellingPrice: 7000,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
      {
        id: 'p-8',
        animalTag: 'ET-OGD-2026-14',
        species: 'sheep' as Species,
        breed: 'Blackhead Ogaden Ewe',
        breedAm: 'የኦጋዴን አንስታይ በግ',
        birthDate: '2024-09-20',
        gender: 'female' as const,
        weightKg: 40,
        sellingPrice: 7500,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
    ],
  },
  {
    name: 'Mixed Meat & Breeding Batch (4x)',
    nameAm: 'ቅይጥ የቀንድ ከብትና ፍየል (4)',
    species: 'cattle' as Species,
    rows: [
      {
        id: 'p-9',
        animalTag: 'ET-MIX-2026-01',
        species: 'cattle' as Species,
        breed: 'Fogera Dairy Cow',
        breedAm: 'የፎገራ ዝርያ የወተት ላም',
        birthDate: '2023-06-15',
        gender: 'female' as const,
        weightKg: 410,
        sellingPrice: 75000,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
      {
        id: 'p-10',
        animalTag: 'ET-MIX-2026-02',
        species: 'goat' as Species,
        breed: 'Hararghe Highland Goat',
        breedAm: 'የሐረርጌ ደጋ ፍየል',
        birthDate: '2024-12-01',
        gender: 'male' as const,
        weightKg: 36,
        sellingPrice: 6500,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
      {
        id: 'p-11',
        animalTag: 'ET-MIX-2026-03',
        species: 'goat' as Species,
        breed: 'Afar Goat',
        breedAm: 'የአፋር ዝርያ ፍየል',
        birthDate: '2025-01-20',
        gender: 'male' as const,
        weightKg: 32,
        sellingPrice: 5800,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
      {
        id: 'p-12',
        animalTag: 'ET-MIX-2026-04',
        species: 'cattle' as Species,
        breed: 'Horro Beef Steer',
        breedAm: 'የሆሮ ዝርያ ሰንጋ',
        birthDate: '2024-01-10',
        gender: 'male' as const,
        weightKg: 460,
        sellingPrice: 78000,
        healthStatus: 'healthy' as HealthStatus,
        listForSale: true,
      },
    ],
  },
];

export const ImportLivestockModal: React.FC<ImportLivestockModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { bulkImportAnimals, language, t, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'grid' | 'paste' | 'upload'>('grid');
  const [rows, setRows] = useState<ImportRow[]>(DEFAULT_SAMPLE_ROWS);
  const [pasteText, setPasteText] = useState('');
  const [masterListForSale, setMasterListForSale] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Auto-detect species from breed name
  const detectSpecies = (breed: string): Species => {
    const b = breed.toLowerCase();
    if (b.includes('sheep') || b.includes('ram') || b.includes('ewe') || b.includes('ogaden') || b.includes('menz') || b.includes('በግ')) {
      return 'sheep';
    }
    if (b.includes('goat') || b.includes('buck') || b.includes('doe') || b.includes('boer') || b.includes('afar') || b.includes('ፍየል')) {
      return 'goat';
    }
    return 'cattle';
  };

  // Add empty row
  const handleAddRow = () => {
    const newIdx = rows.length + 1;
    const randomTag = `ET-DIR-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newRow: ImportRow = {
      id: `row-${Date.now()}-${newIdx}`,
      animalTag: randomTag,
      species: 'cattle',
      breed: 'Boran Cattle',
      breedAm: 'የቦረና ዝርያ ከብት',
      birthDate: '2024-01-01',
      gender: 'male',
      weightKg: 380,
      sellingPrice: 60000,
      healthStatus: 'healthy',
      listForSale: masterListForSale,
      notes: 'Imported batch',
    };
    setRows([...rows, newRow]);
  };

  // Remove row
  const handleRemoveRow = (id: string) => {
    if (rows.length <= 1) {
      showToast('You must have at least one animal row', 'error');
      return;
    }
    setRows(rows.filter((r) => r.id !== id));
  };

  // Update specific cell in row
  const handleUpdateCell = (id: string, field: keyof ImportRow, value: any) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, [field]: value };
        if (field === 'breed' && typeof value === 'string') {
          updated.species = detectSpecies(value);
        }
        return updated;
      })
    );
  };

  // Toggle master "list for sale"
  const handleToggleMasterList = (checked: boolean) => {
    setMasterListForSale(checked);
    setRows((prev) => prev.map((r) => ({ ...r, listForSale: checked })));
  };

  // Auto-generate official ear tags
  const handleAutoGenerateTags = () => {
    const prefix = 'ET-DIR-2026-';
    const startNum = Math.floor(100 + Math.random() * 800);
    setRows((prev) =>
      prev.map((r, i) => ({
        ...r,
        animalTag: `${prefix}${startNum + i}`,
      }))
    );
    showToast('Auto-generated ear tag numbers for all rows', 'info');
  };

  // Auto-calculate suggested selling prices based on species & weight
  const handleAutoCalculatePrices = () => {
    setRows((prev) =>
      prev.map((r) => {
        let pricePerKg = 160;
        if (r.species === 'sheep') pricePerKg = 185;
        if (r.species === 'goat') pricePerKg = 175;
        const calculatedPrice = Math.round((r.weightKg * pricePerKg) / 500) * 500;
        return {
          ...r,
          sellingPrice: Math.max(5000, calculatedPrice),
        };
      })
    );
    showToast('Recalculated realistic market prices based on livestock weight', 'success');
  };

  // Load preset herd
  const handleLoadPreset = (preset: typeof PRESETS[0]) => {
    const newRows: ImportRow[] = preset.rows.map((p, idx) => ({
      ...p,
      id: `preset-${Date.now()}-${idx}`,
      notes: `${preset.name} import batch`,
    }));
    setRows(newRows);
    showToast(`Loaded ${preset.name}!`, 'success');
  };

  // Download CSV template
  const handleDownloadCsvTemplate = () => {
    const csvContent =
      'animalTag,breed,birthDate,weightKg,sellingPrice,gender,healthStatus,listForSale,notes\n' +
      'ET-DIR-2026-201,Boran Cattle,2024-04-15,430,70000,male,healthy,true,Vaccinated Boran Bull\n' +
      'ET-DIR-2026-202,Blackhead Ogaden Sheep,2024-11-20,44,8500,male,healthy,true,Export grade Ram\n' +
      'ET-DIR-2026-203,Boer Goat,2025-01-10,36,6500,female,healthy,true,Pasture raised doe\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'DireFarms_Livestock_Import_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Downloaded CSV template file', 'success');
  };

  // Copy template data to clipboard
  const handleCopyTemplateData = () => {
    const templateText =
      'animalTag\tbreed\tbirthDate\tweightKg\tsellingPrice\tgender\tlistForSale\n' +
      'ET-DIR-2026-301\tBoran Cattle\t2024-03-10\t420\t68000\tmale\ttrue\n' +
      'ET-DIR-2026-302\tArsi Cattle\t2024-05-15\t350\t56000\tfemale\ttrue\n' +
      'ET-DIR-2026-303\tBlackhead Ogaden Sheep\t2024-12-01\t42\t8200\tmale\ttrue\n';

    navigator.clipboard.writeText(templateText);
    showToast('Template copied to clipboard (ready to paste into Excel/Sheets)', 'success');
  };

  // Parse raw text / CSV
  const parseRawText = (raw: string) => {
    setParseError(null);
    if (!raw.trim()) {
      setParseError('Please enter or paste CSV text');
      return;
    }

    try {
      const lines = raw
        .trim()
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0);

      if (lines.length === 0) {
        setParseError('No data found in pasted text');
        return;
      }

      // Check if line 0 is a header
      const firstLine = lines[0].toLowerCase();
      const hasHeader =
        firstLine.includes('tag') ||
        firstLine.includes('breed') ||
        firstLine.includes('weight') ||
        firstLine.includes('price');

      const dataLines = hasHeader ? lines.slice(1) : lines;

      if (dataLines.length === 0) {
        setParseError('No animal rows found under header');
        return;
      }

      const parsedRows: ImportRow[] = dataLines.map((line, idx) => {
        // Support comma or tab separated
        const separator = line.includes('\t') ? '\t' : ',';
        const cols = line.split(separator).map((c) => c.trim().replace(/^["']|["']$/g, ''));

        const tag = cols[0] || `ET-DIR-2026-${Math.floor(100 + Math.random() * 900)}`;
        const breed = cols[1] || 'Boran Cattle';
        const birthDate = cols[2] && cols[2].length >= 8 ? cols[2] : '2024-01-01';
        const weightKg = Number(cols[3]) || 350;
        const sellingPrice = Number(cols[4]) || 55000;
        const gender: 'male' | 'female' =
          cols[5] && cols[5].toLowerCase().startsWith('f') ? 'female' : 'male';
        const listForSale = cols[6] ? cols[6].toLowerCase() === 'true' || cols[6] === '1' : true;

        const species = detectSpecies(breed);

        return {
          id: `parsed-${Date.now()}-${idx}`,
          animalTag: tag,
          species,
          breed,
          birthDate,
          gender,
          weightKg,
          sellingPrice,
          healthStatus: 'healthy',
          listForSale,
          notes: 'Imported from text/CSV',
        };
      });

      setRows(parsedRows);
      setActiveTab('grid');
      showToast(`Successfully parsed ${parsedRows.length} animal records!`, 'success');
    } catch (err: any) {
      setParseError(`Parse error: ${err?.message || 'Invalid format'}`);
    }
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        parseRawText(content);
      }
    };
    reader.readAsText(file);
  };

  // Execute bulk import
  const handleExecuteImport = async () => {
    // Validate rows
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r.animalTag.trim()) {
        showToast(`Row #${i + 1} is missing an Ear Tag / ID`, 'error');
        return;
      }
      if (!r.breed.trim()) {
        showToast(`Row #${i + 1} (${r.animalTag}) is missing a breed`, 'error');
        return;
      }
      if (r.weightKg <= 0) {
        showToast(`Row #${i + 1} (${r.animalTag}) must have a weight greater than 0`, 'error');
        return;
      }
    }

    try {
      setIsSubmitting(true);

      const itemsToImport = rows.map((r) => {
        // Choose appropriate Ethiopian livestock image
        let imageUrl =
          'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80';
        if (r.species === 'sheep') {
          imageUrl =
            'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80';
        } else if (r.species === 'goat') {
          imageUrl =
            'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80';
        }

        return {
          animalData: {
            animalTag: r.animalTag.trim().toUpperCase(),
            species: r.species,
            breed: r.breed.trim(),
            breedAm: r.breedAm || r.breed,
            birthDate: r.birthDate || '2024-01-01',
            gender: r.gender,
            weightKg: Number(r.weightKg),
            healthStatus: r.healthStatus,
            notes: r.notes || 'Imported via simplified bulk template',
            notesAm: 'በቀላል ቴምፕሌት የተመዘገበ',
            sellingPrice: Number(r.sellingPrice),
            imageUrl,
            isListedForSale: r.listForSale,
          },
          listForSale: r.listForSale,
          sellingPrice: Number(r.sellingPrice),
        };
      });

      bulkImportAnimals(itemsToImport);
      onClose();
    } catch (err) {
      console.error('Import error', err);
      showToast('Failed to import livestock batch', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // KPIs
  const totalCount = rows.length;
  const listForSaleCount = rows.filter((r) => r.listForSale).length;
  const totalMarketValue = rows
    .filter((r) => r.listForSale)
    .reduce((sum, r) => sum + (Number(r.sellingPrice) || 0), 0);
  const avgWeight =
    totalCount > 0 ? Math.round(rows.reduce((sum, r) => sum + (Number(r.weightKg) || 0), 0) / totalCount) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden text-stone-100 my-auto flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between bg-stone-900/90 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-stone-100">
                  {language === 'am' ? 'የእንስሳት ጅምላ ማስመጫ እና ሽያጭ' : 'Bulk Import Livestock & 1-Click Sell'}
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase tracking-wider border border-emerald-500/30">
                  Template Engine
                </span>
              </div>
              <p className="text-xs text-stone-400">
                {language === 'am'
                  ? 'የእንስሳትን መለያ፣ ዝርያ፣ የልደት ቀን፣ ክብደት እና የመሸጫ ዋጋ በአንድ ላይ መዝግበው ወዲያውኑ ለገበያ ያቅርቡ'
                  : 'Bulk-add livestock with ID, breed, birth date, weight, and selling price — auto-list to marketplace in 1 click'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Sub-header */}
        <div className="px-6 py-3 border-b border-stone-800 bg-stone-950/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
          
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-stone-900 p-1 rounded-xl border border-stone-800">
            <button
              onClick={() => setActiveTab('grid')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'grid'
                  ? 'bg-emerald-500 text-stone-950 shadow-xs'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>{language === 'am' ? 'የሰንጠረዥ አርታዒ' : 'Interactive Grid'}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-stone-950/40 text-[10px]">
                  {rows.length}
                </span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab('paste')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'paste'
                  ? 'bg-emerald-500 text-stone-950 shadow-xs'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Copy className="w-3.5 h-3.5" />
                <span>{language === 'am' ? 'ጽሁፍ ለጥፍ (CSV)' : 'Paste CSV / Text'}</span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab('upload')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'upload'
                  ? 'bg-emerald-500 text-stone-950 shadow-xs'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{language === 'am' ? 'ፋይል ጫን' : 'Upload File'}</span>
              </span>
            </button>
          </div>

          {/* Quick Preset Badges */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-stone-500 font-mono hidden md:inline">
              Presets:
            </span>
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleLoadPreset(p)}
                className="px-2.5 py-1 rounded-lg bg-stone-800/80 hover:bg-stone-700 border border-stone-700/80 text-[11px] font-semibold text-stone-300 transition-colors cursor-pointer"
                title={`Load ${p.name}`}
              >
                ⚡ {language === 'am' ? p.nameAm : p.name.split(' (')[0]}
              </button>
            ))}
          </div>

          {/* Template Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadCsvTemplate}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold transition-colors cursor-pointer"
              title="Download CSV Template"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">{language === 'am' ? 'ቴምፕሌት አውርድ' : 'Template .CSV'}</span>
            </button>

            <button
              onClick={handleCopyTemplateData}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold transition-colors cursor-pointer"
              title="Copy Template Data"
            >
              <Copy className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">{language === 'am' ? 'ኮፒ' : 'Copy Format'}</span>
            </button>
          </div>

        </div>

        {/* KPI Banner */}
        <div className="px-6 py-3 bg-stone-900 border-b border-stone-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="p-2.5 rounded-xl bg-stone-950/80 border border-stone-800 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider block">
                Total Animals
              </span>
              <span className="text-base font-extrabold text-stone-100">{totalCount} Heads</span>
            </div>
            <span className="text-xs text-stone-400 font-mono">avg {avgWeight} kg</span>
          </div>

          <div className="p-2.5 rounded-xl bg-stone-950/80 border border-stone-800 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider block">
                List on Marketplace
              </span>
              <span className="text-base font-extrabold text-emerald-400 flex items-center gap-1">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{listForSaleCount} of {totalCount}</span>
              </span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold">
              1-Click Active
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-stone-950/80 border border-stone-800 sm:col-span-2 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider block">
                Total Marketplace Listing Valuation
              </span>
              <span className="text-base font-extrabold text-amber-400 font-mono">
                {totalMarketValue.toLocaleString()} ETB
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleAutoCalculatePrices}
                className="text-[11px] px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 font-semibold transition-colors cursor-pointer"
                title="Recalculate realistic market prices"
              >
                ⚡ Auto-Price
              </button>
              <button
                onClick={handleAutoGenerateTags}
                className="text-[11px] px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 font-semibold transition-colors cursor-pointer"
                title="Auto generate ear tag IDs"
              >
                🏷️ Auto-Tags
              </button>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* TAB 1: INTERACTIVE GRID */}
          {activeTab === 'grid' && (
            <div className="space-y-4">
              
              {/* Master List Switch & Actions Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-stone-950 border border-stone-800">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={masterListForSale}
                    onChange={(e) => handleToggleMasterList(e.target.checked)}
                    className="w-4 h-4 rounded-md border-stone-700 text-emerald-500 focus:ring-emerald-500 bg-stone-900 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-stone-200">
                      {language === 'am' ? 'ሁሉንም እንስሳት ወዲያውኑ ለገበያ አቅርብ (1-ጠቅታ)' : '⚡ List All Animals on Digital Marketplace by Default'}
                    </span>
                    <p className="text-[11px] text-stone-400">
                      Creates active live listings at the specified selling prices immediately upon import.
                    </p>
                  </div>
                </label>

                <button
                  onClick={handleAddRow}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all cursor-pointer ml-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'am' ? '+ ረድፍ ጨምር' : '+ Add Animal Row'}</span>
                </button>
              </div>

              {/* Table Container */}
              <div className="overflow-x-auto border border-stone-800 rounded-2xl shadow-inner bg-stone-950">
                <table className="w-full text-left text-xs text-stone-300 border-collapse">
                  <thead>
                    <tr className="bg-stone-900/90 text-stone-400 font-mono text-[11px] uppercase tracking-wider border-b border-stone-800">
                      <th className="py-3 px-3 w-10 text-center">#</th>
                      <th className="py-3 px-3 min-w-[140px]">
                        Ear Tag / ID <span className="text-rose-400">*</span>
                      </th>
                      <th className="py-3 px-3 min-w-[160px]">
                        Breed <span className="text-rose-400">*</span>
                      </th>
                      <th className="py-3 px-3 min-w-[100px]">Species</th>
                      <th className="py-3 px-3 min-w-[130px]">
                        Birth Date <span className="text-rose-400">*</span>
                      </th>
                      <th className="py-3 px-3 min-w-[90px]">Gender</th>
                      <th className="py-3 px-3 min-w-[110px]">
                        Weight (kg) <span className="text-rose-400">*</span>
                      </th>
                      <th className="py-3 px-3 min-w-[130px]">
                        Selling Price (ETB)
                      </th>
                      <th className="py-3 px-3 min-w-[110px] text-center">
                        List for Sale?
                      </th>
                      <th className="py-3 px-2 w-10 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800/70">
                    {rows.map((row, idx) => (
                      <tr
                        key={row.id}
                        className={`hover:bg-stone-900/50 transition-colors ${
                          row.listForSale ? 'bg-emerald-950/10' : ''
                        }`}
                      >
                        {/* Index */}
                        <td className="py-2.5 px-3 text-center text-stone-500 font-mono">
                          {idx + 1}
                        </td>

                        {/* ID / Tag */}
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            value={row.animalTag}
                            onChange={(e) => handleUpdateCell(row.id, 'animalTag', e.target.value)}
                            placeholder="e.g. ET-DIR-2026-101"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700/80 text-stone-100 font-mono text-xs focus:outline-none focus:border-emerald-500 uppercase"
                          />
                        </td>

                        {/* Breed */}
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            value={row.breed}
                            onChange={(e) => handleUpdateCell(row.id, 'breed', e.target.value)}
                            placeholder="e.g. Boran Cattle"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700/80 text-stone-100 text-xs focus:outline-none focus:border-emerald-500"
                          />
                        </td>

                        {/* Species Select */}
                        <td className="py-2 px-3">
                          <select
                            value={row.species}
                            onChange={(e) => handleUpdateCell(row.id, 'species', e.target.value as Species)}
                            className="w-full px-2 py-1.5 rounded-lg bg-stone-900 border border-stone-700/80 text-stone-200 text-xs focus:outline-none focus:border-emerald-500 capitalize"
                          >
                            <option value="cattle">Cattle (ከብት)</option>
                            <option value="sheep">Sheep (በግ)</option>
                            <option value="goat">Goat (ፍየል)</option>
                          </select>
                        </td>

                        {/* Birth Date */}
                        <td className="py-2 px-3">
                          <input
                            type="date"
                            required
                            value={row.birthDate}
                            onChange={(e) => handleUpdateCell(row.id, 'birthDate', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700/80 text-stone-200 text-xs focus:outline-none focus:border-emerald-500 font-mono"
                          />
                        </td>

                        {/* Gender */}
                        <td className="py-2 px-3">
                          <select
                            value={row.gender}
                            onChange={(e) => handleUpdateCell(row.id, 'gender', e.target.value as 'male' | 'female')}
                            className="w-full px-2 py-1.5 rounded-lg bg-stone-900 border border-stone-700/80 text-stone-200 text-xs focus:outline-none focus:border-emerald-500 capitalize"
                          >
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                          </select>
                        </td>

                        {/* Current Weight */}
                        <td className="py-2 px-3">
                          <div className="relative">
                            <input
                              type="number"
                              required
                              min="1"
                              value={row.weightKg || ''}
                              onChange={(e) => handleUpdateCell(row.id, 'weightKg', Number(e.target.value))}
                              placeholder="420"
                              className="w-full pl-2.5 pr-7 py-1.5 rounded-lg bg-stone-900 border border-stone-700/80 text-stone-100 font-mono text-xs focus:outline-none focus:border-emerald-500"
                            />
                            <span className="absolute right-2 top-2 text-[10px] text-stone-500 font-mono">
                              kg
                            </span>
                          </div>
                        </td>

                        {/* Selling Price */}
                        <td className="py-2 px-3">
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              step="500"
                              value={row.sellingPrice || ''}
                              onChange={(e) => handleUpdateCell(row.id, 'sellingPrice', Number(e.target.value))}
                              placeholder="65000"
                              className="w-full pl-2.5 pr-8 py-1.5 rounded-lg bg-stone-900 border border-stone-700/80 text-amber-300 font-mono text-xs focus:outline-none focus:border-emerald-500 font-semibold"
                            />
                            <span className="absolute right-2 top-2 text-[10px] text-stone-500 font-mono">
                              ETB
                            </span>
                          </div>
                        </td>

                        {/* List for Sale Checkbox */}
                        <td className="py-2 px-3 text-center">
                          <label className="inline-flex items-center justify-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={row.listForSale}
                              onChange={(e) => handleUpdateCell(row.id, 'listForSale', e.target.checked)}
                              className="w-4 h-4 rounded-md border-stone-700 text-emerald-500 focus:ring-emerald-500 bg-stone-900 cursor-pointer"
                            />
                          </label>
                        </td>

                        {/* Delete Row */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(row.id)}
                            className="p-1.5 rounded-lg text-stone-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                            title="Delete row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-xs text-stone-400 pt-1">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Template fields: ID, Breed, Birth Date, Weight, Selling Price</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleAddRow}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-bold underline cursor-pointer"
                >
                  + Add another animal
                </button>
              </div>

            </div>
          )}

          {/* TAB 2: PASTE CSV / TEXT */}
          {activeTab === 'paste' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-stone-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Copy className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Paste Comma-Separated or Tab-Separated Livestock Data</span>
                  </h3>
                  <button
                    onClick={handleCopyTemplateData}
                    className="text-[11px] text-emerald-400 hover:underline"
                  >
                    Copy sample text to clipboard
                  </button>
                </div>
                <p className="text-xs text-stone-400">
                  Format expected: <code className="text-amber-300 font-mono text-[11px]">ID, Breed, BirthDate, WeightKg, SellingPrice, Gender, ListForSale</code>
                </p>
                <p className="text-xs text-stone-500">
                  Tip: You can select and copy multiple columns directly from Microsoft Excel or Google Sheets, then paste them below!
                </p>
              </div>

              {parseError && (
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{parseError}</span>
                </div>
              )}

              <div>
                <textarea
                  rows={8}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={`ET-DIR-2026-501, Boran Cattle, 2024-03-15, 430, 72000, male, true\nET-DIR-2026-502, Arsi Cattle, 2024-06-20, 360, 58000, female, true\nET-DIR-2026-503, Blackhead Ogaden Sheep, 2024-11-10, 46, 9000, male, true`}
                  className="w-full p-4 rounded-2xl bg-stone-950 border border-stone-800 text-stone-100 font-mono text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPasteText(
                      'ET-DIR-2026-801, Boran Cattle, 2024-04-10, 440, 75000, male, true\n' +
                      'ET-DIR-2026-802, Fogera Dairy Cow, 2023-09-12, 390, 68000, female, true\n' +
                      'ET-DIR-2026-803, Blackhead Ogaden Sheep, 2024-12-05, 48, 9500, male, true\n' +
                      'ET-DIR-2026-804, Hararghe Highland Goat, 2025-01-22, 38, 6800, male, true'
                    );
                  }}
                  className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold"
                >
                  Load Sample Paste Text
                </button>
                <button
                  type="button"
                  onClick={() => parseRawText(pasteText)}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-extrabold shadow-md shadow-emerald-950/30"
                >
                  Parse & Load to Grid
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: FILE UPLOAD */}
          {activeTab === 'upload' && (
            <div className="space-y-5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.txt,.json"
                onChange={handleFileUpload}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-stone-700 hover:border-emerald-500/80 rounded-3xl p-10 text-center bg-stone-950/50 hover:bg-stone-950 transition-all cursor-pointer group"
              >
                <div className="w-14 h-14 rounded-2xl bg-stone-900 border border-stone-800 text-emerald-400 group-hover:scale-105 group-hover:bg-emerald-500/20 flex items-center justify-center mx-auto mb-4 transition-all">
                  <Upload className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-bold text-stone-200 mb-1">
                  Upload CSV, TSV, or Text Spreadsheet File
                </h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto mb-4">
                  Drag and drop your livestock export spreadsheet or click to browse files on your device (.csv, .tsv, .txt)
                </p>
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 text-stone-950 text-xs font-extrabold shadow-md shadow-emerald-950/40">
                  <Upload className="w-4 h-4" />
                  <span>Choose File from Computer</span>
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="text-xs font-bold text-stone-200">
                      Need the standard column format?
                    </div>
                    <div className="text-[11px] text-stone-400">
                      Download the official Dire Farms pre-formatted CSV template.
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadCsvTemplate}
                  className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Download .CSV</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer / Action CTA */}
        <div className="px-6 py-4 border-t border-stone-800 bg-stone-900/90 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          
          <div className="flex items-center gap-2 text-xs text-stone-400 w-full sm:w-auto justify-between sm:justify-start">
            <span>
              Ready to import <strong className="text-stone-100">{rows.length}</strong> livestock
            </span>
            {listForSaleCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                ⚡ {listForSaleCount} auto-listed for sale
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              {t('cancel')}
            </button>

            <button
              type="button"
              disabled={isSubmitting || rows.length === 0}
              onClick={handleExecuteImport}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-extrabold shadow-lg shadow-emerald-950/40 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <span>Importing records...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {language === 'am'
                      ? `${rows.length} እንስሳትን አስመጣ${listForSaleCount > 0 ? ` እና ${listForSaleCount} ለገበያ አቅርብ` : ''}`
                      : `Import ${rows.length} Animals${listForSaleCount > 0 ? ` & 1-Click List on Market` : ''}`}
                  </span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
