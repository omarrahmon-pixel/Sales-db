import { getWeekEntries, getLastNEntries, formatDate } from '../utils/storage';
import { scoreBadge, scoreLabel } from '../utils/scoring';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, Legend,
} from 'recharts';

function pct(num, den) {
  if (!den || den === 0) return '—';
  return `${Math.round((num / den) * 100)}%`;
}

function sum(entries, key) {
  return entries.reduce((acc, e) => acc + (e.actuals?.[key] || 0), 0);
}

export default function WeeklyReview() {
  const weekEntries = getWeekEntries().filter(e => e.actuals);
  const last4Weeks = getLastNEntries(28).filter(e => e.actuals);

  const totals = {
    calls: sum(weekEntries, 'calls'),
    dmReached: sum(weekEntries, 'dmReached'),
    meaningfulConversations: sum(weekEntries, 'meaningfulConversations'),
    emails: sum(weekEntries, 'emails'),
    linkedin: sum(weekEntries, 'linkedin'),
    followUps: sum(weekEntries, 'followUps'),
    meetingsRequested: sum(weekEntries, 'meetingsRequested'),
    meetingsBooked: sum(weekEntries, 'meetingsBooked'),
    opportunitiesCreated: sum(weekEntries, 'opportunitiesCreated'),
    pipelineGenerated: sum(weekEntries, 'pipelineGenerated'),
  };

  const avgScores = weekEntries.length > 0 ? {
    activity: Math.round(weekEntries.reduce((a, e) => a + (e.analysis?.scores?.activity || 0), 0) / weekEntries.length),
    execution: Math.round(weekEntries.reduce((a, e) => a + (e.analysis?.scores?.execution || 0), 0) / weekEntries.length),
    pipeline: Math.round(weekEntries.reduce((a, e) => a + (e.analysis?.scores?.pipeline || 0), 0) / weekEntries.length),
  } : null;

  const chartData = weekEntries.map(e => ({
    date: formatDate(e.date).split(',')[0],
    calls: e.actuals?.calls || 0,
    emails: e.actuals?.emails || 0,
    linkedin: e.actuals?.linkedin || 0,
    meetings: e.actuals?.meetingsBooked || 0,
  }));

  const conversionData = [
    { label: 'Call → DM', num: totals.dmReached, den: totals.calls },
    { label: 'DM → Convo', num: totals.meaningfulConversations, den: totals.dmReached },
    { label: 'Convo → Mtg Req', num: totals.meetingsRequested, den: totals.meaningfulConversations },
    { label: 'Req → Booked', num: totals.meetingsBooked, den: totals.meetingsRequested },
    { label: 'Mtg → Opp', num: totals.opportunitiesCreated, den: totals.meetingsBooked },
  ];

  // Channel comparison: emails vs linkedin vs calls (meetings generated perspective)
  const channelInsight = () => {
    if (totals.emails === 0 && totals.linkedin === 0) return null;
    if (totals.linkedin > totals.emails * 1.5) {
      return 'LinkedIn is your highest-volume outreach channel this week. Ensure you\'re personalising messages.';
    }
    if (totals.emails > totals.linkedin * 1.5) {
      return 'Email is your dominant channel. Test increasing LinkedIn volume for additional pipeline coverage.';
    }
    return 'Channel mix is balanced. Continue monitoring conversion per channel.';
  };

  // Accounts needing follow-up
  const accountsFromWeek = weekEntries
    .map(e => e.topAccounts)
    .filter(Boolean)
    .join(' | ');

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Weekly Review</h1>
        <p className="text-gray-400 text-sm mt-1">Current week — {weekEntries.length} days logged</p>
      </div>

      {weekEntries.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg font-medium">No EOD reviews logged this week</p>
          <p className="text-gray-600 text-sm mt-1">Complete daily check-outs to generate the weekly review.</p>
        </div>
      )}

      {weekEntries.length > 0 && (
        <>
          {/* Average scores */}
          {avgScores && (
            <section>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Weekly Average Scores</h2>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Activity', value: avgScores.activity },
                  { label: 'Execution', value: avgScores.execution },
                  { label: 'Pipeline', value: avgScores.pipeline },
                ].map(({ label, value }) => (
                  <div key={label} className={`border rounded-xl p-4 text-center ${scoreBadge(value)}`}>
                    <div className="text-3xl font-bold">{value}</div>
                    <div className="text-xs font-semibold mt-1 uppercase tracking-wider opacity-80">{scoreLabel(value)}</div>
                    <div className="text-xs mt-1 opacity-60">Avg {label}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Total activity */}
          <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Total Activity This Week</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Calls', value: totals.calls },
                { label: 'DMs Reached', value: totals.dmReached },
                { label: 'Conversations', value: totals.meaningfulConversations },
                { label: 'Emails', value: totals.emails },
                { label: 'LinkedIn', value: totals.linkedin },
                { label: 'Follow Ups', value: totals.followUps },
                { label: 'Mtg Requested', value: totals.meetingsRequested },
                { label: 'Mtg Booked', value: totals.meetingsBooked },
                { label: 'Opportunities', value: totals.opportunitiesCreated },
                { label: 'Pipeline £', value: `£${totals.pipelineGenerated.toLocaleString()}` },
              ].map(({ label, value }) => (
                <div key={label} className="bg-gray-800/60 rounded-lg p-3">
                  <div className="text-xs text-gray-500 mb-1">{label}</div>
                  <div className="text-xl font-bold text-white">{value}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Conversion funnel */}
          <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Conversion Funnel</h2>
            <div className="space-y-3">
              {conversionData.map(({ label, num, den }) => {
                const rate = den > 0 ? (num / den) * 100 : 0;
                const barColor = rate >= 20 ? 'bg-green-500' : rate >= 10 ? 'bg-yellow-500' : 'bg-red-500';
                return (
                  <div key={label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-400">{label}</span>
                      <span className="font-mono text-gray-300">{pct(num, den)} ({num}/{den || 0})</span>
                    </div>
                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor} transition-all`}
                        style={{ width: `${Math.min(rate, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Channel insight */}
          {channelInsight() && (
            <section className="bg-indigo-900/20 border border-indigo-800 rounded-xl p-4">
              <h2 className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2">Channel Analysis</h2>
              <p className="text-sm text-indigo-200">{channelInsight()}</p>
            </section>
          )}

          {/* Daily bar chart */}
          {chartData.length > 1 && (
            <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Daily Breakdown</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                    labelStyle={{ color: '#d1d5db' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
                  <Bar dataKey="calls" fill="#6366f1" name="Calls" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="emails" fill="#22d3ee" name="Emails" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="meetings" fill="#4ade80" name="Meetings" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </section>
          )}

          {/* Recommendations */}
          <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Recommended Adjustments for Next Week</h2>
            <ul className="space-y-2">
              {avgScores?.activity < 60 && (
                <li className="flex gap-2 text-sm text-yellow-200">
                  <span className="text-yellow-500 shrink-0">→</span>
                  Activity average is below 60. Increase daily call and email volume by 20%.
                </li>
              )}
              {avgScores?.activity >= 70 && avgScores?.execution < 50 && (
                <li className="flex gap-2 text-sm text-yellow-200">
                  <span className="text-yellow-500 shrink-0">→</span>
                  High activity, low execution. Rewrite your outreach messaging. A/B test new openers next week.
                </li>
              )}
              {totals.meetingsBooked > 0 && totals.opportunitiesCreated === 0 && (
                <li className="flex gap-2 text-sm text-yellow-200">
                  <span className="text-yellow-500 shrink-0">→</span>
                  Meetings are happening but no opportunities created. Improve discovery questions and qualification criteria.
                </li>
              )}
              {totals.followUps < totals.calls * 0.1 && (
                <li className="flex gap-2 text-sm text-yellow-200">
                  <span className="text-yellow-500 shrink-0">→</span>
                  Follow-up rate is low relative to call volume. Build a follow-up sequence — most deals close on touch 4+.
                </li>
              )}
              {avgScores?.activity >= 70 && avgScores?.execution >= 60 && avgScores?.pipeline >= 60 && (
                <li className="flex gap-2 text-sm text-green-200">
                  <span className="text-green-500 shrink-0">✓</span>
                  Strong week across all dimensions. Maintain cadence and focus on deal progression next week.
                </li>
              )}
              {!avgScores && (
                <li className="text-sm text-gray-500">Not enough data to generate recommendations.</li>
              )}
            </ul>
          </section>

          {/* Accounts needing follow-up */}
          {accountsFromWeek && (
            <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Accounts Active This Week</h2>
              <p className="text-sm text-gray-300 leading-relaxed">{accountsFromWeek}</p>
              <p className="text-xs text-gray-500 mt-2">Review these accounts — ensure no warm conversations have gone cold.</p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
