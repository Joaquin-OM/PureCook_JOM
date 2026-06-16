import { ChangeEvent, useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Camera, Cloud, ArrowRight, BookOpen, PlusCircle, Bookmark, Loader2, Settings, Palette, Type, Globe } from 'lucide-react';
import { getRecipes } from '../lib/store';
import { Recipe } from '../lib/schema';
import { parseRecipeFromTextOrUrl, parseRecipeFromImage } from '../lib/gemini';
import { saveRecipe } from '../lib/store';
import { cn } from '../lib/utils';
import { useSettings } from '../lib/SettingsContext';

export default function Dashboard() {
  const { theme, typography, language, setTheme, setTypography, setLanguage, t } = useSettings();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [inputUrl, setInputUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureStatus, setCaptureStatus] = useState<string>('idle');
  const [billingError, setBillingError] = useState(false);
  const [activeTab, setActiveTab] = useState<'capture' | 'library' | 'settings'>('capture');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadRecipes();
  }, []);

  async function loadRecipes() {
    const data = await getRecipes();
    setRecipes(data.sort((a, b) => b.lastModified - a.lastModified));
  }

  const filteredRecipes = recipes.filter(r => 
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    r.ingredients.some(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  async function handleCapture() {
    if (!inputUrl) return;
    setIsCapturing(true);
    setCaptureStatus(t('reading_site'));
    
    // Simulate progressive states while the real API call runs
    const prog1 = setTimeout(() => setCaptureStatus(t('extracting')), 1500);
    const prog2 = setTimeout(() => setCaptureStatus(t('preparing')), 3500);

    try {
      const parsed = await parseRecipeFromTextOrUrl(inputUrl);
      clearTimeout(prog1);
      clearTimeout(prog2);
      setCaptureStatus(t('ready'));
      const newRecipe: Recipe = {
        ...parsed,
        id: crypto.randomUUID(),
        lastModified: Date.now()
      };
      await saveRecipe(newRecipe);
      navigate(`/recipe/${newRecipe.id}`);
    } catch (e: any) {
      console.error(e);
      if (e.message === 'BILLING_EXHAUSTED') {
        setBillingError(true);
      } else {
        alert(t('error_parsing'));
      }
    } finally {
      clearTimeout(prog1);
      clearTimeout(prog2);
      setIsCapturing(false);
      setCaptureStatus('idle');
      setInputUrl('');
    }
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsCapturing(true);
    setCaptureStatus(t('processing_img'));
    
    const prog1 = setTimeout(() => setCaptureStatus(t('recognizing_text')), 1500);
    const prog2 = setTimeout(() => setCaptureStatus(t('structuring')), 3500);

    try {
      const base64data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const [meta, data] = base64data.split(',');
      const mimeMatch = meta.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
      const mimeType = mimeMatch ? mimeMatch[1] : file.type;

      const parsed = await parseRecipeFromImage(data, mimeType);
      const newRecipe: Recipe = {
        ...parsed,
        id: crypto.randomUUID(),
        lastModified: Date.now()
      };
      await saveRecipe(newRecipe);
      navigate(`/recipe/${newRecipe.id}`);
    } catch (e: any) {
      console.error(e);
      if (e.message === 'BILLING_EXHAUSTED') {
        setBillingError(true);
      } else {
        alert(t('error_image'));
      }
    } finally {
      clearTimeout(prog1);
      clearTimeout(prog2);
      setIsCapturing(false);
      setCaptureStatus('idle');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  // To properly handle finally in FileReader:
  useEffect(() => {
    if (!isCapturing) {
      setCaptureStatus('idle');
    }
  }, [isCapturing]);

  return (
    <div className="bg-white text-neutral-900 font-sans h-[100dvh] overflow-hidden flex flex-col">
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-sm border-b border-neutral-100 flex justify-center items-center px-4 py-4">
        <h1 className="text-xl font-medium tracking-tight text-neutral-900">PureCook</h1>
      </nav>

      <main className="flex-grow pt-20 pb-[100px] px-4 w-full mx-auto max-w-[600px] flex flex-col overflow-y-auto scrollbar-hide">
        {activeTab === 'library' && (
          <div className="flex flex-col flex-grow animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col gap-2 mt-4 mb-6">
              <h2 className="text-2xl font-semibold tracking-tight">{t('library')}</h2>
              <div className="flex items-center gap-1.5 text-neutral-400">
                <Cloud className="w-3.5 h-3.5" />
                <span className="text-[10px] uppercase tracking-widest font-semibold text-neutral-500">{t('saved_locally')}</span>
              </div>
            </div>

            <div className="relative group w-full mb-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                <input 
                  className="w-full bg-neutral-100 text-neutral-900 border-none rounded-2xl pl-12 pr-4 py-4 text-lg focus:ring-1 focus:ring-neutral-300 outline-none placeholder:text-neutral-500 shadow-sm" 
                  placeholder={t('search_placeholder')} 
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col flex-grow">
              {searchQuery && (
                <div className="flex items-center justify-between px-1 mb-4">
                  <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">{t('results')}</span>
                  <span className="text-[10px] font-bold text-neutral-900">{filteredRecipes.length} {t('found')}</span>
                </div>
              )}
              
              <div className="flex flex-col gap-3 pb-8">
                {filteredRecipes.length === 0 ? (
                  <div className="py-20 text-center flex flex-col items-center gap-4">
                    <div className="w-12 h-12 bg-neutral-50 rounded-full flex items-center justify-center">
                      <Bookmark className="w-6 h-6 text-neutral-200" />
                    </div>
                    <p className="text-neutral-400 text-sm max-w-[200px]">
                      {searchQuery ? t('no_results') : t('no_recipes')}
                    </p>
                  </div>
                ) : (
                  filteredRecipes.map(recipe => (
                    <div 
                      key={recipe.id}
                      onClick={() => navigate(`/recipe/${recipe.id}`)}
                      className="p-5 bg-neutral-50 hover:bg-neutral-100 active:scale-[0.98] rounded-2xl cursor-pointer transition-all group flex flex-col gap-2 border border-transparent hover:border-neutral-200"
                    >
                      <div className="text-lg font-medium text-neutral-900">{recipe.title}</div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">
                          {new Date(recipe.lastModified).toLocaleDateString()}
                        </span>
                        <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-900 transform group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'capture' && (
          <div className="flex flex-col flex-grow justify-center gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <section className="flex flex-col gap-8 relative w-full">
              <div className="flex flex-col text-center items-center">
                <div className="w-16 h-16 bg-neutral-900 rounded-2xl flex items-center justify-center mb-6 shadow-xl">
                  <PlusCircle className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-semibold text-neutral-900 mb-2">{t('smart_capture')}</h2>
                <p className="text-sm text-neutral-500 max-w-[40ch]">{t('capture_desc')}</p>
              </div>
              
              <div className="flex flex-col gap-4 mt-4 w-full">
                <div className="w-full relative">
                  <label className="text-[10px] uppercase tracking-widest text-neutral-400 font-semibold absolute -top-5 left-1">{t('link_or_text')}</label>
                  <input 
                    value={inputUrl}
                    onChange={e => setInputUrl(e.target.value)}
                    disabled={isCapturing}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-4 text-sm focus:ring-1 focus:ring-neutral-300 outline-none placeholder:text-neutral-400" 
                    placeholder={t('link_placeholder')} 
                    type="text"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3 w-full mt-2">
                  <button 
                    onClick={handleCapture}
                    disabled={isCapturing || !inputUrl}
                    className="bg-neutral-900 text-white rounded-xl text-sm font-semibold hover:bg-neutral-800 transition-all px-6 py-4 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isCapturing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="animate-pulse">{captureStatus}</span>
                      </>
                    ) : (
                      t('send')
                    )}
                  </button>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isCapturing}
                    className="bg-white border-2 border-neutral-100 text-neutral-900 rounded-xl text-sm font-semibold hover:bg-neutral-50 transition-all px-6 py-4 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Camera className="w-4 h-4 text-neutral-500" />
                    {t('camera')}
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'settings' && (
          <section className="pt-4 flex flex-col flex-grow animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col gap-2 mb-6">
              <h2 className="text-2xl font-semibold tracking-tight">{t('settings')}</h2>
            </div>
            
            <div className="flex flex-col gap-6">
              {/* Theme Settings */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-neutral-400">
                  <Palette className="w-4 h-4" />
                  {t('themes')}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'light', label: 'Light', color: '#ffffff', border: '#e5e5e5' },
                    { id: 'dark', label: 'Dark', color: '#121212', border: '#333333' },
                    { id: 'sepia', label: 'Sepia', color: '#fdf6e3', border: '#e3dabc' },
                    { id: 'matcha', label: 'Matcha', color: '#f4f6f0', border: '#d3dbcd' }
                  ].map((tOpt) => (
                    <button
                      key={tOpt.id}
                      onClick={() => setTheme(tOpt.id as any)}
                      className={cn(
                        "flex items-center gap-2 p-3 rounded-xl border-2 transition-all",
                        theme === tOpt.id ? "border-neutral-900 bg-neutral-50" : "border-neutral-100 bg-white hover:border-neutral-200"
                      )}
                    >
                      <div className="w-5 h-5 rounded-full border shadow-inner" style={{ backgroundColor: tOpt.color, borderColor: tOpt.border }} />
                      <span className="font-medium text-sm text-neutral-900">{tOpt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Typography Settings */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-neutral-400">
                  <Type className="w-4 h-4" />
                  {t('typography')}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'sans', label: 'Sans', font: 'font-sans' },
                    { id: 'serif', label: 'Serif', font: 'font-serif' },
                    { id: 'mono', label: 'Mono', font: 'font-mono' }
                  ].map((fontOpt) => (
                    <button
                      key={fontOpt.id}
                      onClick={() => setTypography(fontOpt.id as any)}
                      className={cn(
                        "p-3 rounded-xl border-2 transition-all text-center",
                        typography === fontOpt.id ? "border-neutral-900 bg-neutral-50 text-neutral-900" : "border-neutral-100 bg-white text-neutral-500 hover:border-neutral-200"
                      )}
                    >
                      <span className={cn("text-lg", fontOpt.font)}>Aa</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Language Settings */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-neutral-400">
                  <Globe className="w-4 h-4" />
                  {t('language')}
                </div>
                <div className="flex gap-2">
                  {[
                    { id: 'es', label: 'Español' },
                    { id: 'en', label: 'English' }
                  ].map((langOpt) => (
                    <button
                      key={langOpt.id}
                      onClick={() => setLanguage(langOpt.id as any)}
                      className={cn(
                        "flex-1 py-3 px-4 rounded-xl border-2 font-medium transition-all text-sm",
                        language === langOpt.id ? "border-neutral-900 bg-neutral-50 text-neutral-900" : "border-neutral-100 bg-white text-neutral-500 hover:border-neutral-200"
                      )}
                    >
                      {langOpt.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </section>
        )}
      </main>

      {/* Billing Error Modal */}
      {billingError && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-[400px] w-full shadow-2xl flex flex-col items-center text-center gap-6 animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
              <Cloud className="w-8 h-8 text-red-500" />
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-xl font-semibold text-neutral-900">{t('billing_error_title')}</h3>
              <p className="text-sm text-neutral-500 leading-relaxed">
                {t('billing_error_message')}
              </p>
            </div>
            <div className="flex flex-col w-full gap-3">
              <a 
                href="https://ai.studio/projects" 
                target="_blank" 
                rel="noreferrer"
                className="w-full bg-neutral-900 text-white rounded-xl py-4 text-sm font-semibold hover:bg-neutral-800 transition-all text-center"
              >
                {t('billing_action')}
              </a>
              <button 
                onClick={() => setBillingError(false)}
                className="w-full bg-neutral-100 text-neutral-600 rounded-xl py-4 text-sm font-semibold hover:bg-neutral-200 transition-all"
              >
                {t('back')}
              </button>
            </div>
          </div>
        </div>
      )}

      <input 
        type="file" 
        accept="image/*" 
        capture="environment"
        ref={fileInputRef} 
        onChange={handleImageUpload} 
        className="hidden" 
      />

      <nav className="fixed bottom-0 left-0 w-full h-20 grid grid-cols-3 z-50 bg-white border-t border-neutral-100 pb-safe">
        <button 
          onClick={() => setActiveTab('library')}
          className={cn("flex flex-col items-center justify-center h-full w-full transition-all", activeTab === 'library' ? "text-neutral-900 bg-neutral-50/50" : "text-neutral-400 hover:text-neutral-700")}
        >
          <Bookmark className={cn("w-6 h-6 mb-1 transition-transform", activeTab === 'library' && "scale-110")} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">{t('library')}</span>
        </button>
        <button 
          onClick={() => setActiveTab('capture')}
          className={cn("flex flex-col items-center justify-center h-full w-full transition-all", activeTab === 'capture' ? "text-neutral-900 bg-neutral-50/50" : "text-neutral-400 hover:text-neutral-700")}
        >
          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center mb-1 transition-all", activeTab === 'capture' ? "bg-neutral-900 text-white shadow-md scale-110" : "bg-neutral-100 text-neutral-400")}>
            <PlusCircle className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-tighter">{t('capture')}</span>
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={cn("flex flex-col items-center justify-center h-full w-full transition-all", activeTab === 'settings' ? "text-neutral-900 bg-neutral-50/50" : "text-neutral-400 hover:text-neutral-700")}
        >
          <Settings className={cn("w-6 h-6 mb-1 transition-transform", activeTab === 'settings' && "scale-110")} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">{t('settings')}</span>
        </button>
      </nav>
    </div>
  );
}
