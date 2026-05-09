export interface Recipe {
  id: string;
  title: string;
  sourceUrl?: string;
  prepTimeMinutes?: number;
  activeTimeMinutes?: number;
  totalTimeMinutes?: number;
  servings: number;
  ingredients: Ingredient[];
  instructions: InstructionStep[];
  lastModified: number;
  isFavorite?: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
  originalString: string;
}

export interface InstructionStep {
  id: string;
  stepNumber: number;
  title?: string;
  description: string;
  timerMinutes?: number;
}
