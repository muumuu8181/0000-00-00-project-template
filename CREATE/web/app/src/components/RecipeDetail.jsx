import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../db';
import { getNutrition } from '../services/edamam';
import { ShoppingCart, ArrowLeft, Edit, Trash, Calculator } from 'lucide-react';

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [nutrition, setNutrition] = useState(null);
  const [loadingNutrition, setLoadingNutrition] = useState(false);

  useEffect(() => {
    if (id) {
        db.recipes.get(Number(id)).then(found => {
            if (found) {
                setRecipe(found);
            } else {
                console.error("Recipe not found");
                navigate('/');
            }
        });
    }
  }, [id, navigate]);

  const handleCalculateNutrition = async () => {
    if (!recipe) return;
    setLoadingNutrition(true);
    try {
      const data = await getNutrition(recipe.ingredients);
      setNutrition(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingNutrition(false);
    }
  };

  const handleAddToShoppingList = async () => {
    if (!recipe) return;
    try {
        await db.shoppingList.bulkAdd(
          recipe.ingredients.map(ing => ({ name: ing, checked: false }))
        );
        alert("Ingredients added to shopping list!");
    } catch (e) {
        console.error("Error adding to shopping list", e);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      await db.recipes.delete(Number(id));
      navigate('/');
    }
  };

  if (!recipe) return <div className="loading">Loading...</div>;

  return (
    <div className="recipe-detail-container">
      <div className="detail-header">
        <button onClick={() => navigate(-1)} className="btn btn-icon">
          <ArrowLeft />
        </button>
        <h2>{recipe.title}</h2>
        <div className="actions">
          <Link to={`/edit/${id}`} className="btn btn-icon">
            <Edit />
          </Link>
          <button onClick={handleDelete} className="btn btn-icon btn-danger">
            <Trash />
          </button>
        </div>
      </div>

      <div className="detail-content">
        <div className="section ingredients">
          <h3>Ingredients</h3>
          <ul>
            {recipe.ingredients.map((ing, i) => <li key={i}>{ing}</li>)}
          </ul>
          <button onClick={handleAddToShoppingList} className="btn btn-secondary">
            <ShoppingCart className="icon" /> Add to Shopping List
          </button>
        </div>

        <div className="section instructions">
          <h3>Instructions</h3>
          <p style={{whiteSpace: 'pre-wrap'}}>{recipe.instructions}</p>
        </div>

        <div className="section nutrition">
          <h3>Nutrition</h3>
          {!nutrition ? (
            <button onClick={handleCalculateNutrition} disabled={loadingNutrition} className="btn btn-primary">
              <Calculator className="icon" /> {loadingNutrition ? 'Calculating...' : 'Calculate Nutrition'}
            </button>
          ) : (
            <div className="nutrition-card">
              <p><strong>Calories:</strong> {Math.round(nutrition.calories)}</p>
              <ul>
                {nutrition.totalNutrients && Object.entries(nutrition.totalNutrients).map(([key, nut]) => (
                  <li key={key}>{nut.label}: {Math.round(nut.quantity)}{nut.unit}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeDetail;
