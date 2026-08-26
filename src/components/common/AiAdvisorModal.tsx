import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Animal } from '../../types';
import {
  Sparkles,
  X,
  Stethoscope,
  Utensils,
  TrendingUp,
  Send,
  Loader2,
  Copy,
  Check,
  ShieldAlert,
  Bot,
  Tag,
  Info,
} from 'lucide-react';

interface AiAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedAnimal?: Animal | null;
  defaultMode?: 'health_vet' | 'feed_nutrition' | 'market_pricing';
}

export const AiAdvisorModal: React.FC<AiAdvisorModalProps> = ({
  isOpen,
  onClose,
  preselectedAnimal,
  defaultMode = 'health_vet',
}) => {
  const { animals, language, t } = useApp();

  const [mode, setMode] = useState<'health_vet' | 'feed_nutrition' | 'market_pricing'>(defaultMode);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(preselectedAnimal?.id || '');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [conversation, setConversation] = useState<
    Array<{
      role: 'user' | 'ai';
      text: string;
      mode: string;
      timestamp: string;
      source?: string;
    }>
  >([]);

  if (!isOpen) return null;

  const currentAnimal = animals.find((a) => a.id === selectedAnimalId) || preselectedAnimal;

  const quickPrompts = {
    health_vet: [
      language === 'am'
        ? 'የLumpy Skin Disease (LSD) ምልክቶች እና የክትባት ጊዜ ምንድን ነው?'
        : 'What are the symptoms and vaccination protocol for Lumpy Skin Disease (LSD)?',
      language === 'am'
        ? 'በከብቶች ላይ የሚከሰት ትኩሳት እና የምግብ ማቆም የመጀመሪያ እርምጃ'
        : 'First-aid protocol for sudden bovine fever and appetite loss in Ethiopia',
      language === 'am'
        ? 'በኢትዮጵያ ግብርና ሚኒስቴር የታዘዙ ዓመታዊ የከብት ክትባቶች ዝርዝር'
        : 'Mandatory annual Ethiopian Ministry of Agriculture livestock vaccinations',
    ],
    feed_nutrition: [
      language === 'am'
        ? 'የጤፍ ጭድ እና የኑግ ፋጉሎን በመጠቀም ምርጥ የሰንጋ ማደለቢያ ቀመር'
        : 'Formulate an optimal beef fattening ration using Teff straw and Noug cake',
      language === 'am'
        ? 'ለበጎች እና ፍየሎች በቀን የሚያስፈልግ የደረቅ መኖ እና የፕሮቲን መጠን'
        : 'Daily crude protein and dry matter requirement for Dorper / Menz sheep',
      language === 'am'
        ? 'የመኖ መለወጥ ምጣኔን (FCR) ወደ 5.5:1 ለማውረድ የሚረዱ ዘዴዎች'
        : 'Techniques to optimize Feed Conversion Ratio (FCR) below 6.0 in dry season',
    ],
    market_pricing: [
      language === 'am'
        ? 'የ 360 ኪ.ግ ቦረና ሰንጋ የአሁኑ የገበያ ዋጋ በቴሌብር ስንት ነው?'
        : 'What is the fair market valuation for a 360kg Boran steer on TeleBirr?',
      language === 'am'
        ? 'የበዓል ወቅት (ፋሲካ/ገና/አረፋ) የእንስሳት ዋጋ ጭማሪ ትንበያ'
        : 'Seasonal livestock price index forecast for upcoming holiday markets',
      language === 'am'
        ? 'የመንዝ እና የዶርፐር በጎች የኪ.ግ የቀጥታ ክብደት ዋጋ ልዩነት'
        : 'Live-weight price per kg comparison: Menz vs Dorper sheep in Addis/Bishoftu',
    ],
  };

  const handleSendPrompt = async (textToSend?: string) => {
    const messageText = textToSend || prompt;
    if (!messageText.trim() || loading) return;

    const userEntry = {
      role: 'user' as const,
      text: messageText,
      mode,
      timestamp: new Date().toLocaleTimeString(),
    };

    setConversation((prev) => [...prev, userEntry]);
    setPrompt('');
    setLoading(true);

    try {
      const payload = {
        mode,
        prompt: messageText,
        language,
        contextData: currentAnimal
          ? {
              animalTag: currentAnimal.animalTag,
              species: currentAnimal.species,
              breed: currentAnimal.breed,
              weightKg: currentAnimal.weightKg,
              healthStatus: currentAnimal.healthStatus,
            }
          : undefined,
      };

      const res = await fetch('/api/ai/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      setConversation((prev) => [
        ...prev,
        {
          role: 'ai',
          text: data.reply || 'No recommendation received.',
          mode,
          timestamp: new Date().toLocaleTimeString(),
          source: data.source || 'Dire Farms AI Advisor',
        },
      ]);
    } catch (err: any) {
      setConversation((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `Error connecting to advisory engine: ${err.message}`,
          mode,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyResponse = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-stone-900 via-stone-850 to-emerald-950 p-5 sm:p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-stone-950 flex items-center justify-center font-black shadow-md shadow-amber-950/40">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg tracking-tight">
                  {language === 'am'
                    ? 'Dire Farms AI የእንስሳትና እርሻ አማካሪ'
                    : 'Dire Farms AI Livestock & Agri-Advisor'}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Gemini 2.5 / 3.7
                </span>
              </div>
              <p className="text-xs text-stone-300">
                {language === 'am'
                  ? 'በኢትዮጵያ ግብርና ሚኒስቴር መስፈርቶች እና በእንስሳት ጤና ሳይንስ የተመሰረተ'
                  : 'Grounded in Ethiopian MoA standards, localized rations & veterinary science'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 p-3 bg-stone-50 border-b border-stone-200 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setMode('health_vet')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              mode === 'health_vet'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            <span>{language === 'am' ? 'የእንስሳት ጤና እና ክትባት' : 'Veterinary & Diagnostics'}</span>
          </button>

          <button
            onClick={() => setMode('feed_nutrition')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              mode === 'feed_nutrition'
                ? 'bg-amber-600 text-stone-950 font-black shadow-xs'
                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>{language === 'am' ? 'የመኖ ቀመር እና አመጋገብ' : 'Feed & Nutrition Optimizer'}</span>
          </button>

          <button
            onClick={() => setMode('market_pricing')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              mode === 'market_pricing'
                ? 'bg-sky-800 text-white shadow-xs'
                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>{language === 'am' ? 'የቀጥታ ክብደት ዋጋ ትንበያ' : 'Market Live-Weight Pricing'}</span>
          </button>
        </div>

        {/* Optional Animal Context Link */}
        {animals.length > 0 && (
          <div className="px-5 py-2.5 bg-amber-50/50 border-b border-amber-100 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-stone-700">
              <Tag className="w-3.5 h-3.5 text-amber-700" />
              <span className="font-semibold">
                {language === 'am' ? 'የተመረጠ እንስሳ (Context):' : 'Linked Animal Record:'}
              </span>
            </div>
            <select
              value={selectedAnimalId}
              onChange={(e) => setSelectedAnimalId(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-amber-300 bg-white font-mono text-xs font-bold text-stone-900 focus:ring-2 focus:ring-amber-500"
            >
              <option value="">-- No specific animal (General query) --</option>
              {animals.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.animalTag} ({a.breed} • {a.weightKg}kg • {a.healthStatus})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Chat / Recommendation Stream */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[50vh]">
          {conversation.length === 0 ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-2">
                <div className="flex items-center gap-2 text-stone-900 font-extrabold text-sm">
                  <Bot className="w-4 h-4 text-emerald-700" />
                  <span>
                    {language === 'am'
                      ? 'እንዴት ልርዳዎት? የሚከተሉትን ፈጣን ጥያቄዎች ይጠቀሙ፦'
                      : 'How can I assist your livestock operations today? Choose a prompt below:'}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500">
                  {language === 'am'
                    ? 'ስለ በሽታ ምርመራ፣ ስለ ጤፍ ጭድ እና የኑግ ፋጉሎ መኖ አዘገጃጀት ወይም ስለ የቀጥታ ክብደት የቴሌብር ዋጋ ይጠይቁ።'
                    : 'Ask about clinical diagnostics, local Ethiopian feeds (Teff straw, Noug cake), or live-weight valuation.'}
                </p>
              </div>

              {/* Quick Prompt Chips */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                  {language === 'am' ? 'የተመረጡ ፈጣን ጥያቄዎች' : 'Suggested Quick Inquiries'}
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {quickPrompts[mode].map((qp, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendPrompt(qp)}
                      className="text-left p-3 rounded-xl bg-stone-50 hover:bg-amber-50/70 border border-stone-200 hover:border-amber-300 text-xs font-semibold text-stone-800 transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <span>{qp}</span>
                      <Sparkles className="w-3.5 h-3.5 text-stone-400 group-hover:text-amber-600 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            conversation.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 text-xs ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'ai' && (
                  <div className="w-8 h-8 rounded-xl bg-emerald-900 text-white flex items-center justify-center font-bold shrink-0 mt-1 shadow-xs">
                    <Bot className="w-4 h-4 text-emerald-300" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-4 space-y-2 shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-[#451A03] text-white'
                      : 'bg-stone-50 border border-stone-200 text-stone-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-1.5 text-[10px] opacity-75 font-mono">
                    <span>{msg.role === 'user' ? 'You' : msg.source || 'Dire Farms Advisor'}</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div className="whitespace-pre-wrap leading-relaxed text-xs">
                    {msg.text}
                  </div>

                  {msg.role === 'ai' && (
                    <div className="pt-2 flex items-center justify-between border-t border-stone-200 text-[10px] text-stone-500">
                      <span className="flex items-center gap-1">
                        <Info className="w-3 h-3 text-emerald-600" />
                        Always verify with a licensed DVM for severe symptoms.
                      </span>
                      <button
                        onClick={() => copyResponse(msg.text)}
                        className="flex items-center gap-1 text-stone-600 hover:text-stone-900 font-bold cursor-pointer"
                      >
                        {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-2 p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
              <span>Analyzing with Gemini Livestock Intelligence...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-stone-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendPrompt();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                mode === 'health_vet'
                  ? language === 'am'
                    ? 'ስለ በሽታ ምልክቶች ወይም ክትባት ይጠይቁ...'
                    : 'Describe animal symptoms, vaccination status...'
                  : mode === 'feed_nutrition'
                  ? language === 'am'
                    ? 'ስለ መኖ ዓይነት ወይም ማደለቢያ ቀመር ይጠይቁ...'
                    : 'Ask about feeding ratios, Teff straw, Noug cake...'
                  : language === 'am'
                  ? 'ስለ የቀጥታ ክብደት ዋጋ ወይም የገበያ ትንበያ ይጠይቁ...'
                  : 'Ask about price per kg, holiday market trends...'
              }
              className="flex-1 px-4 py-3 rounded-2xl border border-stone-300 bg-stone-50 text-stone-900 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all"
            />

            <button
              type="submit"
              disabled={!prompt.trim() || loading}
              className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-black text-xs sm:text-sm shadow-md shadow-amber-950/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">{language === 'am' ? 'ጠይቅ' : 'Ask'}</span>
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
