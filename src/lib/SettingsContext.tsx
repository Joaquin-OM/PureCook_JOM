import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'sepia' | 'matcha';
type Typography = 'sans' | 'serif' | 'mono';
type Language = 'es' | 'en';

interface SettingsState {
  theme: Theme;
  typography: Typography;
  language: Language;
}

interface SettingsContextType extends SettingsState {
  setTheme: (theme: Theme) => void;
  setTypography: (typography: Typography) => void;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

const defaultSettings: SettingsState = {
  theme: 'light',
  typography: 'sans',
  language: 'es',
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
  es: {
    library: 'Biblioteca',
    capture: 'Captura',
    settings: 'Ajustes',
    search: 'Buscar',
    search_placeholder: 'Buscar en tus recetas...',
    saved_locally: 'GUARDADO LOCALMENTE',
    results: 'RESULTADOS',
    found: 'ENCONTRADAS',
    no_results: 'No hay resultados para tu búsqueda.',
    no_recipes: 'Aún no tienes recetas guardadas.',
    smart_capture: 'Captura Inteligente',
    capture_desc: 'Extrae recetas de cualquier enlace, bloque de texto o captura una foto del papel.',
    send: 'ENVIAR',
    camera: 'CÁMARA',
    link_or_text: 'ENLACE O TEXTO',
    link_placeholder: 'https://... o pega el texto aquí',
    themes: 'Temas',
    typography: 'Tipografía',
    language: 'Idioma',
    overview: 'Resumen',
    ingredients: 'Ingredientes',
    instructions: 'Procedimiento',
    back: 'Atrás',
    prep_time: 'TIEMPO DE PREPARACIÓN',
    servings: 'PORCIONES',
    view_recipe: 'Ver Receta',
    view_ingredients: 'Ver Ingredientes',
    auto_conversion: 'CONVERSIÓN AUTOMÁTICA',
    from_cups: 'DE (TAZAS / VOLUMEN)',
    to_grams: 'A (GRAMOS / PESO APROX.)',
    base_ingredients: 'INGREDIENTES BASE',
    continue_prep: 'Continuar a Preparación',
    start_cooking: 'EMPEZAR COCINADO (MODO FOCO)',
    step: 'PASO',
    of: 'DE',
    view_step: 'VER PASO',
    finish: 'FINALIZAR',
    reading_site: 'Leyendo sitio web...',
    extracting: 'Extrayendo ingredientes...',
    preparing: 'Preparando receta...',
    processing_img: 'Procesando imagen...',
    recognizing_text: 'Reconociendo texto...',
    structuring: 'Estructurando formato...',
    ready: '¡Listo!',
    exit_focus: 'Salir del modo foco',
    active_commands: 'COMANDOS ACTIVOS',
    prep: 'Preparación',
    prev: 'ANTERIOR',
    next: 'SIGUIENTE',
    pause: 'PAUSAR',
    start: 'INICIAR',
    solids: 'sólidos',
    liquids: 'líquidos',
    loading: 'Cargando receta...',
    procedure: 'Procedimiento',
    billing_error_title: 'Créditos insuficientes',
    billing_error_message: 'Tus créditos de prepago se han agotado. Por favor, gestiona tu facturación en AI Studio.',
    billing_action: 'Gestionar Facturación',
    error_parsing: 'Error al analizar la receta del texto/enlace.',
    error_image: 'Error al extraer la receta de la imagen.',
  },
  en: {
    library: 'Library',
    capture: 'Capture',
    settings: 'Settings',
    search: 'Search',
    search_placeholder: 'Search your recipes...',
    saved_locally: 'SAVED LOCALLY',
    results: 'RESULTS',
    found: 'FOUND',
    no_results: 'No results found for your search.',
    no_recipes: 'You do not have any saved recipes yet.',
    smart_capture: 'Smart Capture',
    capture_desc: 'Extract recipes from any link, text block or take a photo of a recipe.',
    send: 'SEND',
    camera: 'CAMERA',
    link_or_text: 'LINK OR TEXT',
    link_placeholder: 'https://... or paste text here',
    themes: 'Themes',
    typography: 'Typography',
    language: 'Language',
    overview: 'Overview',
    ingredients: 'Ingredients',
    instructions: 'Instructions',
    back: 'Back',
    prep_time: 'PREP TIME',
    servings: 'SERVINGS',
    view_recipe: 'View Recipe',
    view_ingredients: 'View Ingredients',
    auto_conversion: 'AUTO CONVERSION',
    from_cups: 'FROM (CUPS / VOLUME)',
    to_grams: 'TO (GRAMS / EST. WEIGHT)',
    base_ingredients: 'BASE INGREDIENTS',
    continue_prep: 'Continue to Preparation',
    start_cooking: 'START COOKING (FOCUS MODE)',
    step: 'STEP',
    of: 'OF',
    view_step: 'VIEW STEP',
    finish: 'FINISH',
    reading_site: 'Reading website...',
    extracting: 'Extracting ingredients...',
    preparing: 'Preparing recipe...',
    processing_img: 'Processing image...',
    recognizing_text: 'Recognizing text...',
    structuring: 'Structuring format...',
    ready: 'Ready!',
    exit_focus: 'Exit Focus Mode',
    active_commands: 'ACTIVE COMMANDS',
    prep: 'Preparation',
    prev: 'PREVIOUS',
    next: 'NEXT',
    pause: 'PAUSE',
    start: 'START',
    solids: 'solids',
    liquids: 'liquids',
    loading: 'Loading recipe...',
    procedure: 'Procedure',
    billing_error_title: 'Insufficient credits',
    billing_error_message: 'Your prepayment credits are depleted. Please manage your billing in AI Studio.',
    billing_action: 'Manage Billing',
    error_parsing: 'Error parsing recipe from input.',
    error_image: 'Error extracting recipe from image.',
  }
};

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    return (localStorage.getItem('purecook_theme') as Theme) || 'light';
  });
  const [typography, setTypographyState] = useState<Typography>(() => {
    return (localStorage.getItem('purecook_typography') as Typography) || 'sans';
  });
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('purecook_language') as Language) || 'es';
  });

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem('purecook_theme', t);
  };

  const setTypography = (t: Typography) => {
    setTypographyState(t);
    localStorage.setItem('purecook_typography', t);
  };

  const setLanguage = (l: Language) => {
    setLanguageState(l);
    localStorage.setItem('purecook_language', l);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-typography', typography);
  }, [theme, typography]);

  const t = (key: string) => {
    return translations[language]?.[key] || key;
  };

  return (
    <SettingsContext.Provider value={{ theme, typography, language, setTheme, setTypography, setLanguage, t }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
