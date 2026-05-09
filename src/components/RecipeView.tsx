import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Cloud, Scale, Calculator, FileText, ArrowLeft, ArrowRight, RefreshCcw, BookOpen, Check } from 'lucide-react';
import { getRecipe } from '../lib/store';
import { Recipe } from '../lib/schema';
import { cn } from '../lib/utils';
import { useSettings } from '../lib/SettingsContext';

export default function RecipeView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useSettings();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(new Set());
  const [cupsValue, setCupsValue] = useState<number | string>(1);
  const [scaleFactor, setScaleFactor] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'overview' | 'ingredients' | 'instructions'>('overview');

  useEffect(() => {
    if (id) {
      getRecipe(id).then(data => {
        if (data) setRecipe(data);
      });
    }
  }, [id]);

  if (!recipe) {
    return <div className="p-8 text-neutral-500">{t('loading')}</div>;
  }

  const toggleIngredient = (ingId: string) => {
    const next = new Set(checkedIngredients);
    if (next.has(ingId)) next.delete(ingId);
    else next.add(ingId);
    setCheckedIngredients(next);
  };

  const formatTime = (minutes: number | undefined) => {
    if (!minutes) return '-';
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m > 0 ? ` ${m}m` : ''}`;
  };

  return (
    <div className="bg-white text-neutral-900 font-sans antialiased h-[100dvh] overflow-hidden flex flex-col scrollbar-hide">
      <header className="bg-white/80 backdrop-blur-sm w-full sticky top-0 border-b border-neutral-100 flex flex-col z-40">
        <div className="flex items-center justify-between px-4 py-4 w-full">
          <div 
            className="text-lg font-medium tracking-tight text-neutral-900 cursor-pointer flex items-center gap-2 hover:opacity-60 transition-opacity"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="w-5 h-5" />
            {t('back')}
          </div>
        </div>
        <div className="flex px-4 overflow-x-auto scrollbar-hide gap-6 pt-1">
          <button 
            onClick={() => setViewMode('overview')}
            className={cn("pb-3 text-sm font-semibold transition-colors border-b-2 whitespace-nowrap", viewMode === 'overview' ? "border-neutral-900 text-neutral-900" : "border-transparent text-neutral-400 hover:text-neutral-700")}
          >
            {t('overview')}
          </button>
          <button 
            onClick={() => setViewMode('ingredients')}
            className={cn("pb-3 text-sm font-semibold transition-colors border-b-2 whitespace-nowrap", viewMode === 'ingredients' ? "border-neutral-900 text-neutral-900" : "border-transparent text-neutral-400 hover:text-neutral-700")}
          >
            {t('ingredients')}
          </button>
          <button 
            onClick={() => setViewMode('instructions')}
            className={cn("pb-3 text-sm font-semibold transition-colors border-b-2 whitespace-nowrap", viewMode === 'instructions' ? "border-neutral-900 text-neutral-900" : "border-transparent text-neutral-400 hover:text-neutral-700")}
          >
            {t('instructions')}
          </button>
        </div>
      </header>

      <main className="max-w-[600px] mx-auto px-4 pt-8 w-full flex-grow flex flex-col overflow-y-auto scrollbar-hide">
        {viewMode === 'overview' && (
          <div className="flex flex-col flex-grow animate-in fade-in slide-in-from-bottom-4 duration-500 text-center items-center py-8">
            <section className="mb-12">
              <h1 className="text-4xl font-semibold tracking-tight text-neutral-900 mb-8 leading-tight">
                {recipe.title}
              </h1>
              
              <div className="flex justify-center items-center gap-10 py-8 border-y border-neutral-100 mb-12 w-full">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold mb-2">{t('prep_time')}</span>
                  <span className="text-2xl font-medium text-neutral-900">{formatTime(recipe.totalTimeMinutes)}</span>
                </div>
                <div className="w-px h-10 bg-neutral-100"></div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold mb-2">{t('servings')}</span>
                  <span className="text-2xl font-medium text-neutral-900">{recipe.servings || '-'}</span>
                </div>
              </div>

              <div className="flex flex-col gap-4 w-full">
                <button 
                  onClick={() => setViewMode('instructions')}
                  className="w-full bg-neutral-900 text-white rounded-2xl py-6 font-semibold text-lg hover:bg-neutral-800 active:scale-[0.98] transition-all shadow-lg flex items-center justify-center gap-3"
                >
                  {t('view_recipe')}
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setViewMode('ingredients')}
                  className="w-full bg-white border-2 border-neutral-100 text-neutral-900 rounded-2xl py-6 font-semibold text-lg hover:bg-neutral-50 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                >
                  {t('view_ingredients')}
                </button>
              </div>
            </section>
          </div>
        )}

        {viewMode === 'ingredients' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300 pb-16">
            <div className="mb-8 border-b border-neutral-100 pb-6">
              <h2 className="text-2xl font-semibold">{t('ingredients')}</h2>
            </div>
            
            <div className="flex flex-col gap-10">
              <aside className="flex flex-col gap-8">
                <div className="border border-neutral-100 rounded-2xl p-5 bg-neutral-50">
                  <div className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold border-b border-neutral-200 pb-3 mb-4 flex justify-between items-center">
                    {t('auto_conversion')}
                    <RefreshCcw className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[10px] uppercase tracking-widest text-neutral-500 font-medium">{t('from_cups')}</label>
                    <input 
                      className="w-full bg-white border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-neutral-200 outline-none mt-1 mb-3" 
                      type="number" 
                      min="0"
                      step="0.1"
                      value={cupsValue}
                      onChange={e => setCupsValue(e.target.value)}
                    />
                    <label className="text-[10px] uppercase tracking-widest text-neutral-500 font-medium mt-2">{t('to_grams')}</label>
                    <input 
                      className="w-full bg-white border border-neutral-200 rounded-lg px-3 py-2 text-sm text-neutral-900 focus:ring-1 focus:ring-neutral-200 outline-none mt-1 mb-2" 
                      readOnly 
                      type="text" 
                      value={`${Number(cupsValue) * 120}g (${t('solids')})`}
                    />
                     <input 
                      className="w-full bg-white border border-neutral-200 rounded-lg px-3 py-2 text-sm text-neutral-900 focus:ring-1 focus:ring-neutral-200 outline-none mt-1 mb-2" 
                      readOnly 
                      type="text" 
                      value={`${Number(cupsValue) * 240}g (${t('liquids')})`}
                    />
                  </div>
                </div>

                <div>
                  <div className="border-b border-neutral-100 pb-4 mb-4 flex flex-col gap-3">
                    <h2 className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold">
                      {t('base_ingredients')}
                    </h2>
                    <div className="flex bg-neutral-100 rounded-lg overflow-hidden w-full max-w-[200px]">
                      <button onClick={() => setScaleFactor(0.5)} className={cn("flex-1 py-1.5 text-xs font-medium transition-colors", scaleFactor === 0.5 ? "bg-neutral-900 text-white" : "text-neutral-600")}>½</button>
                      <button onClick={() => setScaleFactor(1)} className={cn("flex-1 py-1.5 text-xs font-medium transition-colors", scaleFactor === 1 ? "bg-neutral-900 text-white" : "text-neutral-600")}>1x</button>
                      <button onClick={() => setScaleFactor(2)} className={cn("flex-1 py-1.5 text-xs font-medium transition-colors", scaleFactor === 2 ? "bg-neutral-900 text-white" : "text-neutral-600")}>2x</button>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    {recipe.ingredients.map(ing => (
                      <label key={ing.id} className="flex items-start gap-4 py-4 border-b border-neutral-50 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          checked={checkedIngredients.has(ing.id)}
                          onChange={() => toggleIngredient(ing.id)}
                          className="peer w-5 h-5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900 mt-0.5 cursor-pointer accent-neutral-900"
                        />
                        <span className="peer-checked:line-through peer-checked:text-neutral-400 text-sm text-neutral-700 transition-colors">
                          {ing.amount && ing.amount > 0 ? (ing.amount * scaleFactor).toString().replace(/[\\.]0+$/, '') : ''} {ing.unit} {ing.name}
                          <br/>
                          <span className="text-xs opacity-50 mt-1 block">{ing.originalString}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
            <button 
              onClick={() => setViewMode('instructions')}
              className="mt-12 w-full bg-neutral-900 text-white rounded-2xl py-5 font-semibold flex items-center justify-center gap-2"
            >
              {t('continue_prep')}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {viewMode === 'instructions' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300 pb-16">
            <div className="border-b border-neutral-100 pb-4 mb-6 flex flex-col gap-4">
              <h2 className="text-2xl font-semibold">{t('procedure')}</h2>
              <button 
                onClick={() => navigate(`/recipe/${recipe.id}/focus/1`)}
                className="w-full bg-neutral-900 text-white hover:bg-neutral-800 rounded-xl px-4 py-4 flex items-center justify-center font-bold transition-all shadow-md"
              >
                {t('start_cooking')}
              </button>
            </div>

            <div className="flex flex-col gap-8">
              {recipe.instructions.map((step, idx) => (
                <div key={step.id} className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl text-neutral-200 font-mono flex-shrink-0 leading-none">
                      {(step.stepNumber).toString().padStart(2, '0')}
                    </span>
                    <button 
                      onClick={() => navigate(`/recipe/${recipe.id}/focus/${step.stepNumber}`)}
                      className="border border-neutral-100 text-neutral-400 text-[10px] font-bold rounded-lg px-3 py-1.5 hover:bg-neutral-50 hover:text-neutral-900 transition-colors"
                    >
                      {t('view_step')}
                    </button>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {step.title && <h3 className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold">{step.title}</h3>}
                    <p className="text-lg text-neutral-800 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
