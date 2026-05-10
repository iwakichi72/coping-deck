import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { LibraryPage } from './pages/LibraryPage';
import { CardDetailPage } from './pages/CardDetailPage';
import { UseCardPage } from './pages/UseCardPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { UsageLogPage } from './pages/UsageLogPage';
import { ArenaPage } from './pages/ArenaPage';
import { DexPage } from './pages/DexPage';
import { BattlePage } from './pages/BattlePage';
import { bootstrapApplication } from './storage/appBootstrap';

function BottomNav() {
  const baseClass =
    'flex flex-col items-center gap-1 text-xs font-medium transition-colors py-2 flex-1';
  const activeClass = 'text-zinc-100';
  const inactiveClass = 'text-zinc-600 hover:text-zinc-400';

  return (
    <nav className="fixed bottom-0 inset-x-0 bg-zinc-950/95 backdrop-blur border-t border-zinc-800 z-50">
      <div className="max-w-lg mx-auto flex items-stretch">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}
        >
          <span className="text-lg">🏠</span>
          ホーム
        </NavLink>
        <NavLink
          to="/library"
          className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}
        >
          <span className="text-lg">📚</span>
          ライブラリ
        </NavLink>
        <NavLink
          to="/generator"
          className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}
        >
          <span className="text-lg">✨</span>
          生成
        </NavLink>
        <NavLink
          to="/log"
          className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}
        >
          <span className="text-lg">📋</span>
          ログ
        </NavLink>
        <NavLink
          to="/arena"
          className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}
        >
          <span className="text-lg">⚔️</span>
          アリーナ
        </NavLink>
      </div>
    </nav>
  );
}

export default function App() {
  bootstrapApplication();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/card/:id" element={<CardDetailPage />} />
        <Route path="/card/:id/use" element={<UseCardPage />} />
        <Route path="/generator" element={<GeneratorPage />} />
        <Route path="/log" element={<UsageLogPage />} />
        <Route path="/arena" element={<ArenaPage />} />
        <Route path="/arena/dex" element={<DexPage />} />
        <Route path="/arena/battle/:scenarioId" element={<BattlePage />} />
      </Routes>
      <BottomNav />
    </BrowserRouter>
  );
}
