import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../db';
import { Search, Plus, ExternalLink } from 'lucide-react';
import { searchRecipes } from '../services/edamam';

const RecipeList = () => {
  const [recipes, setRecipes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('local'); // 'local' or 'online'
  const [onlineRecipes, setOnlineRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch local recipes
  useEffect(() => {
    if (activeTab === 'local') {
      const fetchRecipes = async () => {
        let allRecipes = await db.recipes.toArray();
        if (searchTerm) {
          const lowerTerm = searchTerm.toLowerCase();
          allRecipes = allRecipes.filter(r =>
            r.title.toLowerCase().includes(lowerTerm) ||
            (r.tags && r.tags.some(t => t.toLowerCase().includes(lowerTerm)))
          );
        }
        setRecipes(allRecipes);
      };
      fetchRecipes();
    }
  }, [searchTerm, activeTab]);

  // Search online recipes
  useEffect(() => {
    if (activeTab === 'online' && searchTerm.length > 2) {
      const fetchOnline = async () => {
        setLoading(true);
        try {
          const results = await searchRecipes(searchTerm);
          setOnlineRecipes(results);
        } catch (error) {
          console.error("Error fetching online recipes:", error);
        } finally {
          setLoading(false);
        }
      };

      const timeoutId = setTimeout(() => {
        fetchOnline();
      }, 500); // Debounce

      return () => clearTimeout(timeoutId);
    }
  }, [searchTerm, activeTab]);

  return (
    <div className="recipe-list-container">
      <div className="search-header">
        <div className="search-bar">
          <Search className="icon" />
          <input
            type="text"
            placeholder="Search recipes or tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'local' ? 'active' : ''}`}
            onClick={() => setActiveTab('local')}
          >
            My Recipes
          </button>
          <button
            className={`tab ${activeTab === 'online' ? 'active' : ''}`}
            onClick={() => setActiveTab('online')}
          >
            Online Search
          </button>
        </div>
      </div>

      {activeTab === 'local' ? (
        <div className="recipe-grid">
          {recipes.length === 0 ? (
            <div className="empty-state">
              <p>{searchTerm ? 'No matches found.' : 'No recipes yet.'}</p>
              <Link to="/add" className="btn btn-primary">
                <Plus className="icon" /> Add Recipe
              </Link>
            </div>
          ) : (
            recipes.map(recipe => (
              <Link to={`/recipe/${recipe.id}`} key={recipe.id} className="recipe-card">
                <h3>{recipe.title}</h3>
                <div className="tags">
                  {recipe.tags?.map((tag, i) => <span key={i} className="tag">{tag}</span>)}
                </div>
                <div className="meta">
                   {recipe.ingredients?.length || 0} ingredients
                </div>
              </Link>
            ))
          )}
        </div>
      ) : (
        <div className="recipe-grid">
           {loading ? <p>Loading...</p> : onlineRecipes.length === 0 ? (
             <p>Type to search online recipes...</p>
           ) : (
             onlineRecipes.map((recipe, index) => (
               <div key={index} className="recipe-card online-card">
                 <img src={recipe.image} alt={recipe.label} className="recipe-image-thumb"/>
                 <h3>{recipe.label}</h3>
                 <p>{Math.round(recipe.calories)} kcal</p>
                 <a href={recipe.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
                   View <ExternalLink size={14} />
                 </a>
                 {/* Ideally we would have an "Import" button here */}
               </div>
             ))
           )}
        </div>
      )}
    </div>
  );
};

export default RecipeList;
