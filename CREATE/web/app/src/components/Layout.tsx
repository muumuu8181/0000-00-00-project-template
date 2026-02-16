import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Layers, BarChart2, Database, BookOpen } from 'lucide-react';
import clsx from 'clsx';

export const Layout: React.FC = () => {
  const navItems = [
    { to: '/', icon: Layers, label: 'デッキ' },
    { to: '/stats', icon: BarChart2, label: '統計' },
    { to: '/data', icon: Database, label: 'データ' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-900 font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
            <BookOpen className="w-6 h-6" />
            FlashCard
          </h1>
        </div>
      </header>

      <main className="flex-grow p-4 max-w-2xl mx-auto w-full pb-20">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-20">
        <div className="max-w-2xl mx-auto flex justify-around">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center justify-center py-2 px-4 w-full text-xs font-medium transition-colors',
                  isActive ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-900'
                )
              }
            >
              <Icon className="w-6 h-6 mb-1" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};
