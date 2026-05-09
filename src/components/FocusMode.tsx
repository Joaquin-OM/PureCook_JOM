import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { X, Mic, ArrowLeft, ArrowRight, Play, Square, Cloud } from 'lucide-react';
import { getRecipe } from '../lib/store';
import { Recipe, InstructionStep } from '../lib/schema';
import { useSettings } from '../lib/SettingsContext';

export default function FocusMode() {
  const { id, step } = useParams<{ id: string, step: string }>();
  const navigate = useNavigate();
  const { t } = useSettings();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  
  const stepIndex = parseInt(step || '1') - 1;

  useEffect(() => {
    let wakeLock: any = null;

    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLock = await (navigator as any).wakeLock.request('screen');
        }
      } catch (err) {
        console.error('Wake Lock error:', err);
      }
    };

    requestWakeLock();

    const handleVisibilityChange = () => {
      if (wakeLock !== null && document.visibilityState === 'visible') {
        requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (wakeLock !== null) {
        wakeLock.release().catch(console.error);
      }
    };
  }, []);

  useEffect(() => {
    if (id) {
      getRecipe(id).then(data => {
        if (data) setRecipe(data);
      });
    }
  }, [id]);

  if (!recipe) {
    return <div className="p-8 h-[100dvh] w-screen bg-white flex items-center justify-center text-neutral-500">{t('loading')}</div>;
  }

  const currentStep = recipe.instructions[stepIndex];
  const totalSteps = recipe.instructions.length;

  if (!currentStep) {
    navigate(`/recipe/${id}`);
    return null;
  }

  const hasNext = stepIndex < totalSteps - 1;
  const hasPrev = stepIndex > 0;

  const navigateStep = (dir: number) => {
    const nextIdx = stepIndex + dir;
    if (nextIdx >= 0 && nextIdx < totalSteps) {
      navigate(`/recipe/${id}/focus/${nextIdx + 1}`);
    }
  };

  return (
    <div className="bg-neutral-900 text-white h-[100dvh] w-screen flex flex-col font-sans selection:bg-white selection:text-neutral-900 overflow-hidden">
      <header className="flex justify-between items-center px-4 md:px-8 py-6 w-full shrink-0 border-b border-neutral-800 z-10 bg-neutral-900">
        <button 
          onClick={() => navigate(`/recipe/${id}`)}
          className="text-neutral-400 hover:text-white flex items-center gap-2 transition-colors"
        >
          <X className="w-5 h-5" />
          <span className="text-sm font-medium">{t('exit_focus')}</span>
        </button>
        <div className="flex items-center gap-6 hidden md:flex">
          <div className="flex items-center gap-2 text-neutral-400">
            <Mic className="w-4 h-4" />
            <span className="text-[10px] uppercase tracking-widest font-semibold">{t('active_commands')}</span>
          </div>
        </div>
      </header>

      <main className="flex-grow overflow-y-auto scrollbar-hide px-4 md:px-12 w-full max-w-[1200px] mx-auto py-12 flex flex-col items-center">
        <div className="w-full max-w-[60ch] flex flex-col items-start my-auto">
          <div className="w-full border-b border-neutral-800 pb-4 mb-6 flex justify-between items-end gap-2">
            <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">{t('step')} {currentStep.stepNumber} {t('of')} {totalSteps}</span>
            <span className="text-base text-white font-medium">{currentStep.title || t('prep')}</span>
          </div>

          <div className="text-2xl leading-relaxed text-white font-medium text-left w-full mb-8">
            {currentStep.description}
          </div>

          {currentStep.timerMinutes && currentStep.timerMinutes > 0 ? (
            <Timer seconds={currentStep.timerMinutes * 60} />
          ) : null}
        </div>
      </main>

      <footer className="w-full grid grid-cols-2 border-t border-neutral-800 shrink-0 h-24 bg-neutral-900 pb-safe">
        {hasPrev ? (
          <button 
            onClick={() => navigateStep(-1)}
            className="border-r border-neutral-800 hover:bg-neutral-800 text-neutral-400 flex items-center justify-start px-4 group transition-colors"
          >
            <ArrowLeft className="mr-3 w-5 h-5 group-hover:text-white" />
            <span className="text-[10px] uppercase tracking-widest font-bold group-hover:text-white">{t('prev')}</span>
          </button>
        ) : (
          <div className="border-r border-neutral-800"></div>
        )}

        {hasNext ? (
          <button 
            onClick={() => navigateStep(1)}
            className="hover:bg-neutral-800 text-neutral-400 flex items-center justify-end px-4 group transition-colors"
          >
            <span className="text-[10px] uppercase tracking-widest font-bold group-hover:text-white flex-grow text-right">{t('next')}</span>
            <ArrowRight className="ml-3 w-5 h-5 group-hover:text-white" />
          </button>
        ) : (
          <button 
            onClick={() => navigate(`/recipe/${id}`)}
            className="bg-white text-neutral-900 hover:bg-neutral-100 flex items-center justify-end px-4 group transition-colors"
          >
            <span className="text-[10px] uppercase tracking-widest font-bold flex-grow text-right">{t('finish')}</span>
            <Cloud className="ml-3 w-5 h-5" />
          </button>
        )}
      </footer>
    </div>
  );
}

function Timer({ seconds }: { seconds: number }) {
  const { t } = useSettings();
  const [timeLeft, setTimeLeft] = useState(seconds);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setTimeLeft(seconds);
    setIsRunning(false);
  }, [seconds]);

  useEffect(() => {
    if (!isRunning) return;
    if (timeLeft <= 0) {
      setIsRunning(false);
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const toggleTimer = () => setIsRunning(!isRunning);

  const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const secs = (timeLeft % 60).toString().padStart(2, '0');
  
  const progress = ((seconds - timeLeft) / seconds) * 100;
  // Circumference of r=94 is ~590.6 -> 591
  const dashOffset = 591 - (591 * progress) / 100;

  return (
    <div className="w-full flex justify-center py-4">
      <button 
        onClick={toggleTimer}
        className="relative group flex items-center justify-center w-56 h-56 md:w-64 md:h-64 rounded-full bg-neutral-800 hover:bg-neutral-700 transition-colors"
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10 transition-colors">
          <span className="text-6xl md:text-[80px] font-mono leading-none mb-1">{mins}:{secs}</span>
          <div className="flex items-center gap-2 text-neutral-400">
            {isRunning ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            <span className="text-[10px] uppercase tracking-widest font-bold">{isRunning ? t('pause') : t('start')}</span>
          </div>
        </div>
        
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle 
            className="text-neutral-700 transition-colors" 
            cx="50%" 
            cy="50%" 
            fill="transparent" 
            r="48%" 
            stroke="currentColor" 
            strokeWidth="4"
          ></circle>
          <circle 
            className="text-white transition-all duration-1000 ease-linear" 
            cx="50%" 
            cy="50%" 
            fill="transparent" 
            r="48%" 
            stroke="currentColor" 
            strokeDasharray="591" 
            strokeDashoffset={dashOffset} 
            strokeWidth="4"
          ></circle>
        </svg>
      </button>
    </div>
  );
}
