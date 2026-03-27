import Dexie from 'dexie';

export const db = new Dexie('RecipeManagerDB');

db.version(1).stores({
  recipes: '++id, title, *ingredients, *tags', // Primary key and indexed props
  shoppingList: '++id, name, checked'
});
