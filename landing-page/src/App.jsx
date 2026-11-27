import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import HierarchyPage from './pages/HierarchyPage.jsx';
import BooksPage from './pages/BooksPage.jsx';
import LeaderboardPage from './pages/LeaderboardPage.jsx';
import QuotesPage from './pages/QuotesPage.jsx';
import ContactPage from './pages/ContactPage.jsx';

// Direct auto-redirect to Admin Portal Login
function LoginRedirect() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const role = params.get('role');
    const roleMap = {
      super_admin: { username: 'superadmin', password: 'admin@108' },
      temple_admin: { username: 'temple.delhi', password: 'temple@108' },
      category_admin: { username: 'bace.delhi', password: 'category@108' },
      center_incharge: { username: 'center.bace1', password: 'center@108' },
      devotee: { username: 'devotee.radhavallabh', password: 'devotee@108' }
    };

    let target = 'http://localhost:5174/login';
    if (role && roleMap[role]) {
      target += `?username=${roleMap[role].username}&password=${roleMap[role].password}&autologin=true`;
    }
    window.location.href = target;
  }, []);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center font-sans space-y-4">
      <div className="w-10 h-10 border-4 border-saffron-600 border-t-transparent rounded-full animate-spin"></div>
      <h2 className="text-lg font-bold text-stone-900 font-cinzel">Redirecting to Admin Portal Login...</h2>
      <p className="text-xs text-stone-500">Opening http://localhost:5174/login</p>
      <div className="pt-2 flex items-center justify-center gap-3">
        <a
          href="http://localhost:5174/login"
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
        >
          Open Local Admin (Port 5174)
        </a>
        <a
          href="https://sankirtan-admin.iskcon.org/login"
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all"
        >
          Open Live Admin Portal
        </a>
      </div>
    </div>
  );
}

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
        <Route path="login" element={<LoginRedirect />} />
        {/* Fallback route */}
        <Route path="*" element={<HomePage />} />
      </Route>
    </Routes>
  );
}
