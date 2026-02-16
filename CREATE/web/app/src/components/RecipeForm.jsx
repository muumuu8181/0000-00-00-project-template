import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../db';
import { Save, ArrowLeft } from 'lucide-react';

const RecipeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [instructions, setInstructions] = useState('');
  const [tagsText, setTagsText] = useState('');

  useEffect(() => {
    if (id) {
      db.recipes.get(Number(id)).then(recipe => {
        if (recipe) {
          setTitle(recipe.title);
          setIngredientsText(recipe.ingredients.join('\n'));
          setInstructions(recipe.instructions || '');
          setTagsText(recipe.tags ? recipe.tags.join(', ') : '');
        }
      });
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ingredients = ingredientsText.split('\n').filter(line => line.trim() !== '');
    const tags = tagsText.split(',').map(tag => tag.trim()).filter(tag => tag !== '');

    const recipeData = {
      title,
      ingredients,
      instructions,
      tags
    };

    if (id) {
      await db.recipes.update(Number(id), recipeData);
    } else {
      await db.recipes.add(recipeData);
    }
    navigate('/');
  };

  return (
    <div className="recipe-form-container">
      <button onClick={() => navigate(-1)} className="btn btn-secondary">
        <ArrowLeft className="icon" /> Back
      </button>
      <h2>{id ? 'Edit Recipe' : 'New Recipe'}</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Ingredients (one per line)</label>
          <textarea
            rows="5"
            value={ingredientsText}
            onChange={e => setIngredientsText(e.target.value)}
            placeholder="1 cup rice&#10;200g chicken"
            required
          />
        </div>
        <div className="form-group">
          <label>Instructions</label>
          <textarea
            rows="5"
            value={instructions}
            onChange={e => setInstructions(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label>Tags (comma separated)</label>
          <input
            type="text"
            value={tagsText}
            onChange={e => setTagsText(e.target.value)}
            placeholder="dinner, healthy, quick"
          />
        </div>
        <button type="submit" className="btn btn-primary">
          <Save className="icon" /> Save Recipe
        </button>
      </form>
    </div>
  );
};

export default RecipeForm;
