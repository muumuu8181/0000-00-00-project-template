// Mock Service for Edamam API
// In a real application, you would sign up for an API key at https://www.edamam.com/
// and replace the mock responses with fetch calls.

const APP_ID = 'YOUR_APP_ID'; // Replace with env variable
const APP_KEY = 'YOUR_APP_KEY'; // Replace with env variable

export const searchRecipes = async (query) => {
  console.log(`Searching for recipes with query: ${query}`);

  // Mock delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Mock response
  return [
    {
      uri: 'http://www.edamam.com/ontologies/edamam.owl#recipe_123',
      label: 'Sample Recipe: ' + query,
      image: 'https://placehold.co/200x200?text=Recipe',
      source: 'Edamam Mock',
      url: '#',
      yield: 4,
      calories: 1200,
      ingredientLines: [
        '1 cup rice',
        '200g chicken',
        'salt and pepper'
      ],
      ingredients: [
        { text: '1 cup rice', weight: 200 },
        { text: '200g chicken', weight: 200 }
      ]
    },
    {
      uri: 'http://www.edamam.com/ontologies/edamam.owl#recipe_456',
      label: 'Spicy ' + query,
      image: 'https://placehold.co/200x200?text=Spicy',
      source: 'Edamam Mock',
      url: '#',
      yield: 2,
      calories: 800,
      ingredientLines: [
        'Spices',
        'Vegetables',
        'Tofu'
      ],
      ingredients: [
        { text: 'Spices', weight: 10 },
        { text: 'Vegetables', weight: 300 }
      ]
    }
  ];
};

export const getNutrition = async (ingredients) => {
  console.log('Calculating nutrition for:', ingredients);

  // Mock delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Simple mock calculation based on string length or random
  const calories = ingredients.reduce((acc, ing) => acc + (ing.length * 10), 0);

  return {
    calories: calories,
    totalNutrients: {
      PROCNT: { label: 'Protein', quantity: calories / 10, unit: 'g' },
      FAT: { label: 'Fat', quantity: calories / 20, unit: 'g' },
      CHOCDF: { label: 'Carbs', quantity: calories / 5, unit: 'g' }
    }
  };
};
