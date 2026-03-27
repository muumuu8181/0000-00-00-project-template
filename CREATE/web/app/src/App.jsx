import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import RecipeList from './components/RecipeList';
import RecipeForm from './components/RecipeForm';
import RecipeDetail from './components/RecipeDetail';
import ShoppingList from './components/ShoppingList';
import Timer from './components/Timer';

function App() {
  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<RecipeList />} />
          <Route path="/add" element={<RecipeForm />} />
          <Route path="/recipe/:id" element={<RecipeDetail />} />
          <Route path="/edit/:id" element={<RecipeForm />} />
          <Route path="/shopping-list" element={<ShoppingList />} />
          <Route path="/timer" element={<Timer />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
