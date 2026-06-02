import { getEntry, getTodayStr, getLastNEntries, formatDate } from '../utils/storage';
import { scoreBadge, scoreLabel, scoreColor } from '../utils/scoring';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid, Legend,
} from 'recharts';

export default function Dashboard({ onNavigate, views }) {
  const today = getTodayStr();
  const todayEntry = getEntry(today);
  const recent = getLastNEntries(14);

  const hasCheckIn = !!todayEntry?.checkInTime;
  const hasCheckOut = !!todayEntry?.checkOutTime;
  const scores = todayEntry?.analysis?.scores;

  const chartData = recent
    .filter(e => e.actuals)
    .map(e => ({
      date: formatDate(e.date).split(',')[0],
      calls: e.actuals?.calls || 0,
      emails: e.actuals?.emails || 0,
      linkedin: e.actuals?.linkedin || 0,
      meetings: e.actuals?.meetingsBooked || 0,
      activity: e.analysis?.scores?.activity || 0,
      execution: e.analysis?.scores?.execution || 0,
      pipeline: e.analysis?.scores?.pipeline || 0,
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">{formatDate(today)}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onNavigate(views.CHECKIN)}
            className="px-4 py-2 text-sm bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-gray-300"
          >
            Morning Check-In
          </button>
          <button
            onClick={() => onNavigate(views.CHECKOUT)}
            className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white font-medium"
          >
            EOD Review
          </button>
        </div>
      </div>

      {/* Status banner */}
      {!hasCheckIn && (
        <div
          onClick={() => onNavigate(views.CHECKIN)}
          className="cursor-pointer bg-indigo-900/30 border border-indigo-700 rounded-xl px-5 py-4 flex items-center justify-between hover:bg-indigo-900/50 transition"
        >
          <div>
            <p className="text-indigo-300 font-semibold text-sm">No morning check-in yet</p>
            <p className="text-indigo-400/70 text-xs mt-0.5">Set your targets before you start prospecting.</p>
          </div>
          <span className="text-indigo-400 text-lg">→</span>
        </div>
      )}

      {hasCheckIn && !hasCheckOut && (
        <div
          onClick={() => onNavigate(views.CHECKOUT)}
          className="cursor-pointer bg-yellow-900/20 border border-yellow-700 rounded-xl px-5 py-4 flex items-center justify-between hover:bg-yellow-900/40 transition"
        >
          <div>
            <p className="text-yellow-300 font-semibold text-sm">End-of-day review pending</p>
            <p className="text-yellow-400/70 text-xs mt-0.5">Log your actuals to generate your scores.</p>
          </div>
          <span className="text-yellow-400 text-lg">→</span>
        </div>
      )}

      {/* Today's targets */}
      {hasCheckIn && todayEntry.targets && (
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Today's Targets</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {[
              { label: 'Calls', key: 'calls' },
              { label: 'Emails', key: 'emails' },
              { label: 'LinkedIn', key: 'linkedin' },
              { label: 'Follow Ups', key: 'followUps' },
              { label: 'Mtg Requested', key: 'meetingsRequested' },
              { label: 'Opportunities', key: 'opportunitiesCreated' },
              { label: 'Pipeline £', key: 'pipelineGenerated' },
            ].map(({ label, key }) => (
              <div key={key} className="bg-gray-800/60 rounded-lg p-3">
                <div className="text-xs text-gray-500 mb-1">{label}</div>
                <div className="text-lg font-bold text-white">
                  {key === 'pipelineGenerated'
                    ? `£${(todayEntry.targets[key] || 0).toLocaleString()}`
                    : todayEntry.targets[key] || 0}
                </div>
                {hasCheckOut && todayEntry.actuals && (
                  <div className={`text-xs mt-1 font-medium ${
                    (todayEntry.actuals[key] || 0) >= (todayEntry.targets[key] || 0)
                      ? 'text-green-400'
                      : 'text-red-400'
                  }`}>
                    {key === 'pipelineGenerated'
                      ? `£${(todayEntry.actuals[key] || 0).toLocaleString()} actual`
                      : `${todayEntry.actuals[key] || 0} actual`}
                  </div>
                )}
              </div>
            ))}
          </div>
          {todayEntry.topAccounts && (
            <div className="mt-4 pt-4 border-t border-gray-800">
              <p className="text-xs text-gray-500 mb-1">Top accounts today</p>
              <p className="text-sm text-gray-300">{todayEntry.topAccounts}</p>
            </div>
          )}
          {todayEntry.nonNeg && (
            <div className="mt-3">
              <p className="text-xs text-gray-500 mb-1">Non-negotiable</p>
              <p className="text-sm text-indigo-300 font-medium">{todayEntry.nonNeg}</p>
            </div>
          )}
        </section>
      )}

      {/* Today's scores */}
      {scores && (
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Today's Scores</h2>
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
        </section>
      )}

      {/* Bottlenecks */}
      {todayEntry?.analysis?.bottlenecks?.length > 0 && (
        <section className="bg-red-900/20 border border-red-800 rounded-xl p-4">
          <h2 className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-3">Active Bottlenecks</h2>
          <ul className="space-y-1.5">
            {todayEntry.analysis.bottlenecks.map((b, i) => (
              <li key={i} className="text-sm text-red-200 flex gap-2">
                <span className="text-red-500 shrink-0 mt-0.5">▲</span>
                {b}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Activity trend chart */}
      {chartData.length > 1 && (
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Activity Trend — Last {chartData.length} Days</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                labelStyle={{ color: '#d1d5db' }}
                itemStyle={{ color: '#9ca3af' }}
              />
              <Legend wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
              <Line type="monotone" dataKey="calls" stroke="#6366f1" strokeWidth={2} dot={false} name="Calls" />
              <Line type="monotone" dataKey="emails" stroke="#22d3ee" strokeWidth={2} dot={false} name="Emails" />
              <Line type="monotone" dataKey="meetings" stroke="#4ade80" strokeWidth={2} dot={false} name="Meetings Booked" />
            </LineChart>
          </ResponsiveContainer>
        </section>
      )}

      {/* Score trend chart */}
      {chartData.length > 1 && (
        <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Score Trend</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                labelStyle={{ color: '#d1d5db' }}
                itemStyle={{ color: '#9ca3af' }}
              />
              <Legend wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
              <Bar dataKey="activity" fill="#6366f1" name="Activity" radius={[2, 2, 0, 0]} />
              <Bar dataKey="execution" fill="#22d3ee" name="Execution" radius={[2, 2, 0, 0]} />
              <Bar dataKey="pipeline" fill="#4ade80" name="Pipeline" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
      )}

      {/* No data state */}
      {chartData.length === 0 && !hasCheckIn && (
        <div className="text-center py-16 text-gray-600">
          <p className="text-lg font-medium text-gray-500">No data yet</p>
          <p className="text-sm mt-1">Complete your first morning check-in to start tracking.</p>
        </div>
      )}
    </div>
  );
}
