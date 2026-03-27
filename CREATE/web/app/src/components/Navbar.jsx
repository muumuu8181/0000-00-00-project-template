import React from 'react';
import { Link } from 'react-router-dom';
import { Home, PlusCircle, ShoppingCart, Timer } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <Home className="icon" /> Recipe Manager
        </Link>
        <div className="navbar-links">
          <Link to="/add" className="nav-link">
            <PlusCircle className="icon" /> Add
          </Link>
          <Link to="/shopping-list" className="nav-link">
            <ShoppingCart className="icon" /> List
          </Link>
          <Link to="/timer" className="nav-link">
            <Timer className="icon" /> Timer
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
