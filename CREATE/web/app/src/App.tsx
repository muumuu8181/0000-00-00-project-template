import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DeckList } from './features/DeckList';
import { DeckDetail } from './features/DeckDetail';
import { StudySession } from './features/StudySession';
import { StatsView } from './features/StatsView';
import { DataManagement } from './features/DataManagement';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<DeckList />} />
          <Route path="deck/:deckId" element={<DeckDetail />} />
          <Route path="study/:deckId" element={<StudySession />} />
          <Route path="stats" element={<StatsView />} />
          <Route path="data" element={<DataManagement />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
