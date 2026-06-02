import { useState } from 'react';
import { getTodayStr, saveEntry, getEntry, formatDate } from '../utils/storage';
import { analyzeEntry, scoreBadge, scoreLabel } from '../utils/scoring';

const DEFAULT_ACTUALS = {
  calls: '', dmReached: '', meaningfulConversations: '',
  emails: '', linkedin: '', followUps: '',
  meetingsRequested: '', meetingsBooked: '',
  opportunitiesCreated: '', pipelineGenerated: '',
};

export default function DailyCheckOut({ onDone }) {
  const today = getTodayStr();
  const existing = getEntry(today);
  const [actuals, setActuals] = useState(existing?.actuals || DEFAULT_ACTUALS);
  const [analysis, setAnalysis] = useState(existing?.analysis || null);
  const [saved, setSaved] = useState(false);

  function setActual(key, val) {
    setActuals(prev => ({ ...prev, [key]: val }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const num = {};
    for (const [k, v] of Object.entries(actuals)) {
      num[k] = parseFloat(v) || 0;
    }
    const targets = existing?.targets || {};
    const result = analyzeEntry(num, targets);
    saveEntry(today, { actuals: num, analysis: result, checkOutTime: new Date().toISOString() });
    setAnalysis(result);
    setSaved(true);
  }

  const inputNum = (label, key) => (
    <div>
      <label>
        {label}
        {existing?.targets?.[key] > 0 && (
          <span className="ml-1 text-gray-500">/ {existing.targets[key]} target</span>
        )}
      </label>
      <input
        type="number"
        min="0"
        placeholder="0"
        value={actuals[key]}
        onChange={e => setActual(key, e.target.value)}
      />
    </div>
  );

  if (saved && analysis) {
    const { scores, bottlenecks, wins, misses, tomorrowActions } = analysis;
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">EOD Review</h1>
          <p className="text-gray-400 text-sm mt-1">{formatDate(today)}</p>
        </div>

        {/* Scores */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Activity Score', value: scores.activity },
            { label: 'Execution Score', value: scores.execution },
            { label: 'Pipeline Score', value: scores.pipeline },
          ].map(({ label, value }) => (
            <div key={label} className={`border rounded-xl p-4 text-center ${scoreBadge(value)}`}>
              <div className="text-3xl font-bold">{value}</div>
              <div className="text-xs font-semibold mt-1 uppercase tracking-wider opacity-80">{scoreLabel(value)}</div>
              <div className="text-xs mt-1 opacity-60">{label}</div>
            </div>
          ))}
        </div>

        {/* Bottlenecks */}
        {bottlenecks.length > 0 && (
          <div className="bg-red-900/20 border border-red-800 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-red-400 uppercase tracking-wider mb-3">Bottleneck Analysis</h2>
            <ul className="space-y-2">
              {bottlenecks.map((b, i) => (
                <li key={i} className="flex gap-2 text-sm text-red-200">
                  <span className="text-red-500 mt-0.5 shrink-0">▲</span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Wins */}
          <div className="bg-green-900/20 border border-green-800 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-green-400 uppercase tracking-wider mb-3">Wins</h2>
            {wins.length > 0 ? (
              <ul className="space-y-1.5">
                {wins.map((w, i) => (
                  <li key={i} className="flex gap-2 text-sm text-green-200">
                    <span className="text-green-500">✓</span> {w}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No wins logged today.</p>
            )}
          </div>

          {/* Misses */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Misses</h2>
            {misses.length > 0 ? (
              <ul className="space-y-1.5">
                {misses.map((m, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-300">
                    <span className="text-red-400">✗</span> {m}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">All targets hit.</p>
            )}
          </div>
        </div>

        {/* Tomorrow */}
        <div className="bg-indigo-900/20 border border-indigo-800 rounded-xl p-4">
          <h2 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-3">Tomorrow's Priority Actions</h2>
          <ol className="space-y-1.5 list-decimal list-inside">
            {tomorrowActions.map((a, i) => (
              <li key={i} className="text-sm text-indigo-200">{a}</li>
            ))}
          </ol>
        </div>

        <button
          onClick={onDone}
          className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">EOD Review</h1>
        <p className="text-gray-400 text-sm mt-1">{formatDate(today)} — Log your actual numbers</p>
      </div>

      {!existing?.checkInTime && (
        <div className="mb-4 px-4 py-3 bg-yellow-900/30 border border-yellow-700 rounded-lg text-yellow-300 text-sm">
          No morning check-in found for today. Scores will be calculated against default benchmarks.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Outreach Activity</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {inputNum('Calls Made', 'calls')}
            {inputNum('DMs Reached', 'dmReached')}
            {inputNum('Meaningful Conversations', 'meaningfulConversations')}
            {inputNum('Emails Sent', 'emails')}
            {inputNum('LinkedIn Messages', 'linkedin')}
            {inputNum('Follow Ups Completed', 'followUps')}
          </div>
        </section>

        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Pipeline Results</h2>
          <div className="grid grid-cols-2 gap-4">
            {inputNum('Meetings Requested', 'meetingsRequested')}
            {inputNum('Meetings Booked', 'meetingsBooked')}
            {inputNum('Opportunities Created', 'opportunitiesCreated')}
            {inputNum('Pipeline Generated (£)', 'pipelineGenerated')}
          </div>
        </section>

        <button
          type="submit"
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors"
        >
          Generate Analysis
        </button>
      </form>
    </div>
  );
}
