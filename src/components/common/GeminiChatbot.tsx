import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal } from '../../types';
import {
  Bot,
  Sparkles,
  X,
  Send,
  Loader2,
  Copy,
  Check,
  Stethoscope,
  TrendingUp,
  Utensils,
  ShieldCheck,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronDown,
  Tag,
  Mic,
  MicOff,
  Info,
  Cpu,
  Zap,
  Brain,
  MessageSquare,
} from 'lucide-react';

export type GeminiModelId = 'gemini-3.5-flash' | 'gemini-3.1-pro-preview' | 'gemini-3.1-flash-lite';

export type PersonaId = 'veterinarian' | 'market_advisor' | 'nutritionist' | 'moa_officer' | 'general';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  modelUsed?: string;
  persona?: PersonaId;
}

interface GeminiChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  initialAnimalContext?: Animal | null;
  initialPersona?: PersonaId;
}

export const GeminiChatbot: React.FC<GeminiChatbotProps> = ({
  isOpen,
  onClose,
  initialAnimalContext,
  initialPersona = 'general',
}) => {
  const { animals, language, t, currentUser } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [selectedPersona, setSelectedPersona] = useState<PersonaId>(initialPersona);
  const [selectedModel, setSelectedModel] = useState<GeminiModelId>('gemini-3.5-flash');
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(initialAnimalContext?.id || '');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Sync initial props
  useEffect(() => {
    if (initialAnimalContext) {
      setSelectedAnimalId(initialAnimalContext.id);
    }
    if (initialPersona) {
      setSelectedPersona(initialPersona);
    }
  }, [initialAnimalContext, initialPersona]);

  // Scroll to bottom whenever messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  const personas = [
    {
      id: 'general' as PersonaId,
      name: language === 'am' ? 'Dire Farms AI ረዳት' : 'Dire Farms AI Assistant',
      title: language === 'am' ? 'የእርሻና ገበያ አጠቃላይ ረዳት' : 'General Farm & Agri-Tech Guide',
      icon: Bot,
      color: 'bg-emerald-800 text-white',
      badgeColor: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
    },
    {
      id: 'veterinarian' as PersonaId,
      name: language === 'am' ? 'ዶ/ር ከበደ (የእንስሳት ሐኪም)' : 'Dr. Kebede (Chief Vet)',
      title: language === 'am' ? 'የእንስሳት ጤና እና ክትባት ኤፒዲሚዮሎጂስት' : 'Veterinary Epidemiologist & Diagnostics',
      icon: Stethoscope,
      color: 'bg-rose-700 text-white',
      badgeColor: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800',
    },
    {
      id: 'market_advisor' as PersonaId,
      name: language === 'am' ? 'አበበች (የገበያ ኢኮኖሚስት)' : 'Abebech (Market Economist)',
      title: language === 'am' ? 'የቀጥታ ክብደትና የስጋ ምርት ዋጋ ትንበያ' : 'Live-Weight Valuation & Carcass Yields',
      icon: TrendingUp,
      color: 'bg-amber-600 text-stone-950',
      badgeColor: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    },
    {
      id: 'nutritionist' as PersonaId,
      name: language === 'am' ? 'ፍቅሩ (የመኖ ባለሙያ)' : 'Fikru (Nutritionist)',
      title: language === 'am' ? 'የጤፍ ጭድ እና ኑግ ፋጉሎ መኖ ቀመር' : 'Indigenous Feed Rations & FCR Optimizer',
      icon: Utensils,
      color: 'bg-amber-800 text-white',
      badgeColor: 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    },
    {
      id: 'moa_officer' as PersonaId,
      name: language === 'am' ? 'የግብርና ሚኒስቴር ተቆጣጣሪ' : 'MoA Compliance Officer',
      title: language === 'am' ? 'አዋጅ 1321 እና የLITS የጆሮ ቁጥር ፈቃድ' : 'National LITS Ear Tag & Transit Permits',
      icon: ShieldCheck,
      color: 'bg-sky-800 text-white',
      badgeColor: 'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800',
    },
  ];

  const currentPersona = personas.find((p) => p.id === selectedPersona) || personas[0];
  const currentAnimal = animals.find((a) => a.id === selectedAnimalId);

  // Quick Starter Prompts based on Persona
  const starterPrompts: Record<PersonaId, string[]> = {
    general: [
      language === 'am'
        ? 'በDire Farms መድረክ ላይ እንስሳትን እንዴት በቴሌብር እሸጣለሁ?'
        : 'How do I list livestock on Dire Farms with TeleBirr escrow protection?',
      language === 'am'
        ? 'የLITS ዲጂታል የጆሮ ቁጥር መመዝገቢያ ቅደም ተከተል ምንድነው?'
        : 'What is the step-by-step procedure for LITS digital ear tag registration?',
      language === 'am'
        ? 'የከብት ማደለቢያ ወጪዎችን እና የተጣራ ትርፍ እንዴት መመዝገብ እችላለሁ?'
        : 'How do I log feeding costs and compute net profit margin per steer?',
    ],
    veterinarian: [
      language === 'am'
        ? 'የLumpy Skin Disease (LSD) እና የFoot & Mouth (FMD) ክትባት መርሃ-ግብር'
        : 'Protocol for Lumpy Skin Disease (LSD) and Foot & Mouth Disease (FMD) vaccination in Ethiopia',
      language === 'am'
        ? 'በከብት ላይ የሚታይ ድንገተኛ ትኩሳት፣ የቆዳ እብጠት እና የምግብ ማቆም የመጀመሪያ እርዳታ'
        : 'Clinical first-aid for sudden fever, skin nodules, and inappetence in Boran cattle',
      language === 'am'
        ? 'የመድሃኒት መቆያ ጊዜ (Withdrawal Period) ለገበያ ከመቅረቡ በፊት'
        : 'Drug withdrawal periods before slaughter or milk dispatch under MoA regulations',
    ],
    market_advisor: [
      language === 'am'
        ? 'የ 380 ኪ.ግ ቦረና ሰንጋ የአሁኑ የገበያ ዋጋ እና የሬሳ ስጋ ግምት (Carcass Yield)'
        : 'Live-weight valuation & 54% dressed carcass yield estimate for a 380kg Boran steer',
      language === 'am'
        ? 'የመንዝ እና የዶርፐር በጎች የቀጥታ ክብደት ዋጋ ልዩነት በኪ.ግ'
        : 'Live price per kg comparison: Menz vs Dorper sheep in Addis Ababa & Bishoftu',
      language === 'am'
        ? 'በበዓላት ወቅት (ፋሲካ/አረፋ) የሚጠበቀው የከብት ዋጋ ጭማሪ ትንበያ'
        : 'Seasonal price index forecast for upcoming holiday livestock markets in Ethiopia',
    ],
    nutritionist: [
      language === 'am'
        ? 'የጤፍ ጭድ፣ የኑግ ፋጉሎ እና የስንዴ ብራን በመጠቀም በቀን 1.0 ኪ.ግ ማደለቢያ ቀመር'
        : 'Formulate an intensive beef fattening ration using Teff straw, Noug cake & Wheat bran',
      language === 'am'
        ? 'የመኖ መለወጥ ምጣኔን (FCR) ወደ 5.5:1 ለማውረድ የሚረዱ ዘዴዎች'
        : 'How to optimize Feed Conversion Ratio (FCR) below 6.0:1 during dry season',
      language === 'am'
        ? 'ለወተት ላሞች በቀን የሚያስፈልግ የተመጣጠነ መኖ እና የውሃ መጠን'
        : 'Daily crude protein, energy, and clean water requirements for high-yield dairy cows',
    ],
    moa_officer: [
      language === 'am'
        ? 'በአዋጅ ቁጥር 1321 መሰረት የእንስሳት ዝውውር ፈቃድ (Movement Permit) ለማውጣት'
        : 'Requirements for Veterinary Livestock Movement Permits under Proclamation No. 1321',
      language === 'am'
        ? 'የመቆጣጠሪያ ኬላ (Checkpoint) ምርመራ እና የኳራንቲን ህጎች'
        : 'Inter-regional transit corridor inspection rules & sanitary quarantine guidelines',
      language === 'am'
        ? 'የዲጂታል የጆሮ ቁጥር (Ear Tag) በኤክስፖርት ገበያ ላይ ያለው ጥቅም'
        : 'Export market traceability compliance using national LITS 15-digit RFID tags',
    ],
  };

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = (textOverride || inputText).trim();
    if (!textToSend || isLoading) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputText('');
    setIsLoading(true);

    try {
      // Build conversation payload for backend multi-turn Gemini API
      const conversationHistory = newMessages.map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        text: m.text,
      }));

      const payload = {
        messages: conversationHistory,
        personaId: selectedPersona,
        model: selectedModel,
        language,
        contextData: currentAnimal
          ? {
              animalTag: currentAnimal.animalTag,
              species: currentAnimal.species,
              breed: currentAnimal.breed,
              weightKg: currentAnimal.weightKg,
              healthStatus: currentAnimal.healthStatus,
              ownerName: currentUser.fullName,
            }
          : undefined,
      };

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to receive AI response');
      }

      const aiMessage: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: 'model',
        text: data.reply || 'No response generated.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.modelUsed || selectedModel,
        persona: selectedPersona,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err: any) {
      console.error('Gemini Chat error:', err);
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now()}-err`,
        role: 'model',
        text: `⚠️ Error connecting to Gemini intelligence: ${err.message || 'Service unavailable'}. Please try again.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: selectedModel,
        persona: selectedPersona,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetChat = () => {
    setMessages([]);
  };

  // Speech Recognition (Web Speech API if available)
  const toggleSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser environment.');
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'am' ? 'am-ET' : 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      if (!isListening) {
        setIsListening(true);
        recognition.start();

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setIsListening(false);
        };

        recognition.onerror = () => {
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };
      } else {
        setIsListening(false);
        recognition.stop();
      }
    } catch (err) {
      console.warn('Speech recognition error:', err);
      setIsListening(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-stone-950/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div
        className={`bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 ${
          isExpanded
            ? 'w-full h-[95vh] max-w-5xl'
            : 'w-full max-w-3xl h-[88vh] max-h-[820px]'
        }`}
      >
        {/* Chatbot Top Header */}
        <div className="bg-gradient-to-r from-stone-900 via-stone-850 to-emerald-950 p-4 sm:p-5 text-white flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black shadow-md ${currentPersona.color}`}
            >
              <currentPersona.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-sm sm:text-base text-white">
                  {currentPersona.name}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400/20 text-amber-300 border border-amber-400/30 font-mono">
                  {selectedModel}
                </span>
              </div>
              <p className="text-xs text-stone-300 line-clamp-1">{currentPersona.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleResetChat}
                title="Reset Conversation History"
                className="p-2 rounded-xl text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              title={isExpanded ? 'Minimize' : 'Expand full screen'}
              className="p-2 rounded-xl text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer hidden sm:block"
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Controls Bar: Persona Switcher & Model Selector */}
        <div className="bg-stone-50 dark:bg-stone-850 p-2.5 sm:p-3 border-b border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-xs shrink-0">
          
          {/* Persona Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
            {personas.map((p) => {
              const Icon = p.icon;
              const isSelected = selectedPersona === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPersona(p.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? `${p.color} shadow-xs scale-102`
                      : 'bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-750'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{p.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Model Selector Pill Dropdown */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <div className="flex items-center gap-1 bg-white dark:bg-stone-800 px-2.5 py-1 rounded-xl border border-stone-200 dark:border-stone-700">
              <Cpu className="w-3.5 h-3.5 text-amber-500" />
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value as GeminiModelId)}
                className="bg-transparent text-[11px] font-bold text-stone-800 dark:text-stone-200 focus:outline-none cursor-pointer"
              >
                <option value="gemini-3.5-flash">Gemini 3.5 Flash (General)</option>
                <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Complex Reasoning)</option>
                <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite (Fast)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Optional Animal Context Pill */}
        {animals.length > 0 && (
          <div className="px-4 py-2 bg-amber-50/70 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900/40 flex items-center justify-between text-xs shrink-0">
            <div className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
              <Tag className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span className="font-semibold text-[11px]">
                {language === 'am' ? 'የእንስሳ መረጃ አገናኝ:' : 'Context Animal:'}
              </span>
            </div>
            <select
              value={selectedAnimalId}
              onChange={(e) => setSelectedAnimalId(e.target.value)}
              className="px-2.5 py-0.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-stone-800 font-mono text-[11px] font-bold text-stone-900 dark:text-white focus:ring-1 focus:ring-amber-500"
            >
              <option value="">-- {language === 'am' ? 'አጠቃላይ ጥያቄ (ያለ እንስሳ)' : 'General (No specific animal)'} --</option>
              {animals.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.animalTag} ({a.species} • {a.breed} • {a.weightKg}kg)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Scrollable Conversation Thread */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-stone-50/50 dark:bg-stone-950/40">
          {messages.length === 0 ? (
            <div className="space-y-4 max-w-xl mx-auto py-4">
              
              {/* Persona Greeting Card */}
              <div className="p-5 rounded-3xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 shadow-sm text-center space-y-3">
                <div
                  className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center font-black shadow-md ${currentPersona.color}`}
                >
                  <currentPersona.icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-stone-900 dark:text-white">
                    {currentPersona.name}
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    {currentPersona.title}
                  </p>
                </div>
                <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed bg-stone-50 dark:bg-stone-850 p-3 rounded-2xl border border-stone-100 dark:border-stone-750">
                  {selectedPersona === 'veterinarian'
                    ? language === 'am'
                      ? 'ሰላም! እኔ ዶ/ር ከበደ ነኝ። ስለ እንስሳት ጤና፣ የክትባት ጊዜ፣ የLSD/FMD ምልክቶች እና መድሃኒቶች ይጠይቁኝ።'
                      : 'Hello! I am Dr. Kebede. Ask me about disease symptoms, mandatory Ethiopian vaccination schedules, biosecurity, or quarantine protocols.'
                    : selectedPersona === 'market_advisor'
                    ? language === 'am'
                      ? 'ሰላም! እኔ አበበች ነኝ። ስለ የቀጥታ ክብደት ዋጋ፣ የስጋ ምርት (Carcass Yield) እና የቴሌብር ክፍያ ይጠይቁኝ።'
                      : 'Greetings! I am Abebech. Ask me about live-weight price per kg, 54% dressed carcass yield estimations, or market trends.'
                    : selectedPersona === 'nutritionist'
                    ? language === 'am'
                      ? 'ሰላም! እኔ ፍቅሩ ነኝ። የጤፍ ጭድ፣ የኑግ ፋጉሎ እና የስንዴ ብራን በመጠቀም ውጤታማ የማደለቢያ ቀመር አዘጋጅላችኋለሁ።'
                      : 'Welcome! I am Fikru. I formulate high-performance Ethiopian livestock rations using Teff straw, Noug cake, and Wheat bran.'
                    : selectedPersona === 'moa_officer'
                    ? language === 'am'
                      ? 'ሰላም! የግብርና ሚኒስቴር አዋጅ 1321፣ የLITS የጆሮ ቁጥር እና የዝውውር ፈቃድ መመሪያዎችን አስረዳዎታለሁ።'
                      : 'Official greetings. I provide guidance on Proclamation 1321, LITS 15-digit ear tag compliance, and veterinary movement permits.'
                    : language === 'am'
                    ? 'እንኳን ወደ Dire Farms AI መጡ። የእንስሳት እርሻዎን እና ግብይትዎን ለማሳለጥ ዝግጁ ነኝ።'
                    : 'Welcome to Dire Farms AI Assistant. How can I assist your livestock management and marketplace operations today?'}
                </p>
              </div>

              {/* Suggested Quick Starter Prompts */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 block px-1">
                  {language === 'am' ? 'የተመረጡ ፈጣን ጥያቄዎች' : 'Suggested Starter Inquiries'}
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {starterPrompts[selectedPersona].map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(prompt)}
                      className="text-left p-3.5 rounded-2xl bg-white dark:bg-stone-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 border border-stone-200 dark:border-stone-700 hover:border-amber-300 dark:hover:border-amber-700 text-xs font-semibold text-stone-800 dark:text-stone-200 transition-all cursor-pointer flex items-center justify-between group shadow-xs"
                    >
                      <span className="line-clamp-2">{prompt}</span>
                      <Sparkles className="w-4 h-4 text-stone-400 group-hover:text-amber-500 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 text-xs sm:text-sm ${
                    isUser ? 'justify-end' : 'justify-start'
                  } animate-in fade-in duration-150`}
                >
                  {!isUser && (
                    <div
                      className={`w-8 h-8 rounded-2xl flex items-center justify-center font-bold shrink-0 mt-1 shadow-xs ${currentPersona.color}`}
                    >
                      <currentPersona.icon className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[78%] rounded-3xl p-4 sm:p-5 space-y-2 shadow-xs ${
                      isUser
                        ? 'bg-emerald-800 text-white rounded-tr-xs'
                        : 'bg-white dark:bg-stone-850 border border-stone-200 dark:border-stone-750 text-stone-900 dark:text-stone-100 rounded-tl-xs'
                    }`}
                  >
                    {/* Message Header info */}
                    <div className="flex items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-1.5 text-[10px] font-mono opacity-80">
                      <span className="font-bold">
                        {isUser ? 'You' : currentPersona.name}
                      </span>
                      <span className="text-[10px]">{msg.timestamp}</span>
                    </div>

                    {/* Message Content */}
                    <div className="whitespace-pre-wrap leading-relaxed text-xs sm:text-sm font-normal">
                      {msg.text}
                    </div>

                    {/* AI Message Footer info & Copy Action */}
                    {!isUser && (
                      <div className="pt-2 flex items-center justify-between border-t border-stone-100 dark:border-stone-800 text-[10px] text-stone-500 dark:text-stone-400">
                        <div className="flex items-center gap-1.5 font-mono text-[10px]">
                          <span className="px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 font-bold">
                            {msg.modelUsed || selectedModel}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="flex items-center gap-1 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white font-bold transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-3 text-xs items-center justify-start animate-in fade-in duration-100">
              <div
                className={`w-8 h-8 rounded-2xl flex items-center justify-center font-bold shrink-0 shadow-xs ${currentPersona.color}`}
              >
                <currentPersona.icon className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-3xl bg-white dark:bg-stone-850 border border-stone-200 dark:border-stone-750 text-stone-600 dark:text-stone-400 flex items-center gap-2.5 shadow-xs">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600 dark:text-emerald-400" />
                <span className="font-semibold text-xs">
                  {language === 'am'
                    ? 'በGemini AI በመተንተን ላይ...'
                    : `Thinking with ${selectedModel}...`}
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleSpeechRecognition}
              title={isListening ? 'Stop listening' : 'Voice input (Speech to text)'}
              className={`p-3 rounded-2xl transition-all cursor-pointer ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                selectedPersona === 'veterinarian'
                  ? language === 'am'
                    ? 'ስለ እንስሳት በሽታ፣ ክትባት ወይም መድሃኒት ይጠይቁ...'
                    : 'Describe clinical symptoms, vaccination questions...'
                  : selectedPersona === 'market_advisor'
                  ? language === 'am'
                    ? 'ስለ የቀጥታ ክብደት ዋጋ፣ የቴሌብር ክፍያ ወይም የገበያ ትንበያ...'
                    : 'Ask about live weight prices, carcass dressing %...'
                  : selectedPersona === 'nutritionist'
                  ? language === 'am'
                    ? 'ስለ ጤፍ ጭድ፣ ኑግ ፋጉሎ ወይም የማደለቢያ ቀመር...'
                    : 'Ask about Teff straw, Noug cake feed rations...'
                  : language === 'am'
                  ? 'በማንኛውም የእርሻና ገበያ ጉዳይ ላይ ይጠይቁ...'
                  : 'Ask anything about herd records, marketplace, or feed...'
              }
              className="flex-1 px-4 py-3 rounded-2xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 focus:bg-white dark:focus:bg-stone-850 focus:outline-none transition-all"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-stone-950 font-black text-xs sm:text-sm shadow-md shadow-amber-950/20 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">{language === 'am' ? 'ላክ' : 'Send'}</span>
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
