import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import HierarchyPage from './pages/HierarchyPage.jsx';
import BooksPage from './pages/BooksPage.jsx';
import LeaderboardPage from './pages/LeaderboardPage.jsx';
import QuotesPage from './pages/QuotesPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ContactPage from './pages/ContactPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="hierarchy" element={<HierarchyPage />} />
        <Route path="books" element={<BooksPage />} />
        <Route path="leaderboard" element={<LeaderboardPage />} />
        <Route path="quotes" element={<QuotesPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="login" element={<LoginPage />} />
        {/* Fallback route */}
        <Route path="*" element={<HomePage />} />
      </Route>
    </Routes>
  );
}
