import { get, set, del, keys } from 'idb-keyval';
import { Recipe } from './schema';

const STORE_KEY = 'purecook_recipes';

export async function saveRecipe(recipe: Recipe): Promise<void> {
  const current = await getRecipes();
  const existing = current.findIndex(r => r.id === recipe.id);
  if (existing >= 0) {
    current[existing] = recipe;
  } else {
    current.push(recipe);
  }
  await set(STORE_KEY, current);
}

export async function getRecipes(): Promise<Recipe[]> {
  const recipes = await get<Recipe[]>(STORE_KEY);
  return recipes || [];
}

export async function getRecipe(id: string): Promise<Recipe | undefined> {
  const recipes = await getRecipes();
  return recipes.find(r => r.id === id);
}

export async function deleteRecipe(id: string): Promise<void> {
  const current = await getRecipes();
  const filtered = current.filter(r => r.id !== id);
  await set(STORE_KEY, filtered);
}
