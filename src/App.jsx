import { useState } from 'react';
import Dashboard from './components/Dashboard';
import DailyCheckIn from './components/DailyCheckIn';
import DailyCheckOut from './components/DailyCheckOut';
import WeeklyReview from './components/WeeklyReview';

const VIEWS = { DASHBOARD: 'dashboard', CHECKIN: 'checkin', CHECKOUT: 'checkout', WEEKLY: 'weekly' };

export default function App() {
  const [view, setView] = useState(VIEWS.DASHBOARD);

  const navBtn = (target, label) => (
    <button
      onClick={() => setView(target)}
      className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
        view === target
          ? 'bg-indigo-600 text-white'
          : 'text-gray-400 hover:text-white hover:bg-gray-800'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
          <span className="font-bold tracking-tight text-white text-base">SalesDash</span>
          <span className="text-xs text-gray-500 font-medium uppercase tracking-wider ml-1">B2B BD Tracker</span>
        </div>
        <nav className="flex gap-1">
          {navBtn(VIEWS.DASHBOARD, 'Dashboard')}
          {navBtn(VIEWS.CHECKIN, 'Morning')}
          {navBtn(VIEWS.CHECKOUT, 'EOD Review')}
          {navBtn(VIEWS.WEEKLY, 'Weekly')}
        </nav>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">
        {view === VIEWS.DASHBOARD && <Dashboard onNavigate={setView} views={VIEWS} />}
        {view === VIEWS.CHECKIN && <DailyCheckIn onDone={() => setView(VIEWS.DASHBOARD)} />}
        {view === VIEWS.CHECKOUT && <DailyCheckOut onDone={() => setView(VIEWS.DASHBOARD)} />}
        {view === VIEWS.WEEKLY && <WeeklyReview />}
      </main>
    </div>
  );
}
