import { useState } from 'react';
import { getTodayStr, saveEntry, getEntry, formatDate } from '../utils/storage';

const DEFAULT_TARGETS = {
  calls: '', emails: '', linkedin: '', followUps: '',
  meetingsRequested: '', opportunitiesCreated: '', pipelineGenerated: '',
};

export default function DailyCheckIn({ onDone }) {
  const today = getTodayStr();
  const existing = getEntry(today);
  const [targets, setTargets] = useState(existing?.targets || DEFAULT_TARGETS);
  const [topAccounts, setTopAccounts] = useState(existing?.topAccounts || '');
  const [biggestRisk, setBiggestRisk] = useState(existing?.biggestRisk || '');
  const [nonNeg, setNonNeg] = useState(existing?.nonNeg || '');
  const [saved, setSaved] = useState(false);

  function setTarget(key, val) {
    setTargets(prev => ({ ...prev, [key]: val }));
  }

  function handleSave(e) {
    e.preventDefault();
    const numTargets = {};
    for (const [k, v] of Object.entries(targets)) {
      numTargets[k] = parseFloat(v) || 0;
    }
    saveEntry(today, { targets: numTargets, topAccounts, biggestRisk, nonNeg, checkInTime: new Date().toISOString() });
    setSaved(true);
    setTimeout(onDone, 800);
  }

  const inputNum = (label, key, placeholder = '0') => (
    <div>
      <label>{label}</label>
      <input
        type="number"
        min="0"
        placeholder={placeholder}
        value={targets[key]}
        onChange={e => setTarget(key, e.target.value)}
      />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Morning Check-In</h1>
        <p className="text-gray-400 text-sm mt-1">{formatDate(today)} — Set your targets before you start</p>
      </div>

      {existing?.checkInTime && (
        <div className="mb-4 px-4 py-3 bg-yellow-900/30 border border-yellow-700 rounded-lg text-yellow-300 text-sm">
          You already checked in today. Updating will overwrite previous targets.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Activity Targets</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {inputNum('Calls', 'calls')}
            {inputNum('Emails', 'emails')}
            {inputNum('LinkedIn Messages', 'linkedin')}
            {inputNum('Follow Ups', 'followUps')}
            {inputNum('Meetings to Request', 'meetingsRequested')}
            {inputNum('Opportunities Target', 'opportunitiesCreated', '1')}
            {inputNum('Pipeline Target (£)', 'pipelineGenerated', '5000')}
          </div>
        </section>

        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-2">Daily Briefing</h2>

          <div>
            <label>Top accounts pursuing today</label>
            <textarea
              rows={2}
              placeholder="e.g. Accenture (warm follow-up), Deloitte (cold outreach), KPMG (DM identified)"
              value={topAccounts}
              onChange={e => setTopAccounts(e.target.value)}
            />
          </div>

          <div>
            <label>Biggest risk to hitting target today</label>
            <input
              type="text"
              placeholder="e.g. Back-to-back calls, no updated list for sector X"
              value={biggestRisk}
              onChange={e => setBiggestRisk(e.target.value)}
            />
          </div>

          <div>
            <label>One non-negotiable today</label>
            <input
              type="text"
              placeholder="e.g. Book a meeting with TechCorp DM"
              value={nonNeg}
              onChange={e => setNonNeg(e.target.value)}
            />
          </div>
        </section>

        <button
          type="submit"
          disabled={saved}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-green-700 text-white font-semibold rounded-lg transition-colors"
        >
          {saved ? '✓ Saved — heading to dashboard' : 'Start the Day'}
        </button>
      </form>
    </div>
  );
}
