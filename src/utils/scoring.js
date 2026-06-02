export function calcActivityScore(actuals, targets) {
  const t = targets || {};
  const a = actuals || {};
  const metrics = [
    { key: 'calls', weight: 30 },
    { key: 'emails', weight: 25 },
    { key: 'linkedin', weight: 25 },
    { key: 'followUps', weight: 20 },
  ];
  let score = 0;
  for (const { key, weight } of metrics) {
    const target = t[key] > 0 ? t[key] : null;
    if (!target) continue;
    score += Math.min((a[key] || 0) / target, 1) * weight;
  }
  return Math.round(score);
}

export function calcExecutionScore(actuals) {
  const a = actuals || {};
  const calls = a.calls || 0;
  const dmReached = a.dmReached || 0;
  const convos = a.meaningfulConversations || 0;
  const requested = a.meetingsRequested || 0;
  const booked = a.meetingsBooked || 0;

  // Benchmarks: contact 15%, convo 40%, meeting 40%
  const contactRate = calls > 0 ? Math.min((dmReached / calls) / 0.15, 1) * 30 : 0;
  const convoRate = dmReached > 0 ? Math.min((convos / dmReached) / 0.40, 1) * 30 : 0;
  const meetingRate = requested > 0 ? Math.min((booked / requested) / 0.40, 1) * 40 : 0;

  return Math.round(contactRate + convoRate + meetingRate);
}

export function calcPipelineScore(actuals, targets) {
  const a = actuals || {};
  const t = targets || {};
  const oppTarget = t.opportunitiesCreated > 0 ? t.opportunitiesCreated : 1;
  const pipeTarget = t.pipelineGenerated > 0 ? t.pipelineGenerated : 5000;

  const oppScore = Math.min((a.opportunitiesCreated || 0) / oppTarget, 1) * 50;
  const pipeScore = Math.min((a.pipelineGenerated || 0) / pipeTarget, 1) * 50;

  return Math.round(oppScore + pipeScore);
}

export function analyzeEntry(actuals, targets) {
  const a = actuals || {};
  const t = targets || {};
  const activityScore = calcActivityScore(a, t);
  const executionScore = calcExecutionScore(a);
  const pipelineScore = calcPipelineScore(a, t);

  const bottlenecks = [];
  const wins = [];
  const misses = [];
  const tomorrowActions = [];

  // Bottleneck logic
  if (activityScore < 60) {
    bottlenecks.push('Activity volume below threshold. This is an effort problem — increase outreach volume.');
    tomorrowActions.push('Front-load calls in the first 2 hours of the day.');
  }

  if (activityScore >= 70 && executionScore < 50) {
    bottlenecks.push('High activity, low execution. This is a messaging/targeting problem — review your opener and value proposition.');
    tomorrowActions.push('Review and rewrite your cold call opener. Test a new hook.');
  }

  if ((a.meetingsBooked || 0) > 0 && pipelineScore < 40) {
    bottlenecks.push('Meetings are being booked but not converting to opportunities. Tighten qualification — are you speaking to the right people?');
    tomorrowActions.push('Run BANT/MEDDIC on your open meetings before they happen.');
  }

  const contactRate = a.calls > 0 ? a.dmReached / a.calls : 0;
  if (a.calls > 10 && contactRate < 0.08) {
    bottlenecks.push(`DM contact rate is ${Math.round(contactRate * 100)}% — critically low. Audit your call list quality and call timing.`);
    tomorrowActions.push('Refresh call list. Prioritise direct dials. Call before 9am or after 4pm.');
  }

  // Wins
  if ((a.meetingsBooked || 0) > 0) wins.push(`${a.meetingsBooked} meeting(s) booked`);
  if ((a.opportunitiesCreated || 0) > 0) wins.push(`${a.opportunitiesCreated} opportunity/opportunities created`);
  if (activityScore >= 80) wins.push('Activity target hit — strong execution on volume');
  if (executionScore >= 75) wins.push('Above-benchmark conversion rates today');

  // Misses
  const metrics = [
    { label: 'calls', targetKey: 'calls' },
    { label: 'emails', targetKey: 'emails' },
    { label: 'LinkedIn messages', targetKey: 'linkedin' },
    { label: 'follow-ups', targetKey: 'followUps' },
  ];
  for (const { label, targetKey } of metrics) {
    const gap = (t[targetKey] || 0) - (a[targetKey] || 0);
    if (gap > 0) misses.push(`${gap} ${label} short of target`);
  }
  if (!(a.meetingsBooked > 0) && (t.meetingsRequested > 0)) {
    misses.push('No meetings booked today');
  }

  // Default tomorrow action
  if (tomorrowActions.length === 0) {
    tomorrowActions.push('Maintain activity levels. Focus on follow-up with warm prospects.');
  }
  if ((a.followUps || 0) < (t.followUps || 0)) {
    tomorrowActions.push(`Clear ${(t.followUps || 0) - (a.followUps || 0)} outstanding follow-ups first thing.`);
  }

  return {
    scores: { activity: activityScore, execution: executionScore, pipeline: pipelineScore },
    bottlenecks,
    wins,
    misses,
    tomorrowActions,
  };
}

export function scoreColor(score) {
  if (score >= 80) return '#4ade80';
  if (score >= 60) return '#facc15';
  return '#f87171';
}

export function scoreBadge(score) {
  if (score >= 80) return 'bg-green-900/40 text-green-400 border-green-700';
  if (score >= 60) return 'bg-yellow-900/40 text-yellow-400 border-yellow-700';
  return 'bg-red-900/40 text-red-400 border-red-700';
}

export function scoreLabel(score) {
  if (score >= 80) return 'Strong';
  if (score >= 60) return 'Moderate';
  if (score >= 40) return 'Weak';
  return 'Critical';
}
