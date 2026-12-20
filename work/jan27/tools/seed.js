// Builds a realistic 6-week demo diary for "Joanne", 46, and writes it as localStorage entries.
// Today is left empty so a live check-in can be recorded.
function iso(d) { return d.toISOString().slice(0, 10); }
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

module.exports = function seed(today = new Date('2026-12-20T09:00:00Z')) {
  const r = rnd(4721);
  const logs = [];
  // period started 34 days ago (5 days), and 6 days ago (4 days, heavier) : irregular cycle
  const periodDays = { 34: 'Medium', 33: 'Heavy', 32: 'Medium', 31: 'Light', 30: 'Light', 6: 'Heavy', 5: 'Heavy', 4: 'Medium', 3: 'Light' };
  const wineDays = new Set([40, 37, 33, 30, 26, 23, 19, 16, 12, 9, 5, 2]);
  for (let ago = 42; ago >= 1; ago--) {
    if ([38, 27, 15].includes(ago)) continue; // missed days, like a real person
    const d = new Date(today); d.setUTCDate(d.getUTCDate() - ago);
    const premenstrual = (ago >= 35 && ago <= 39) || (ago >= 7 && ago <= 11);
    const wine = wineDays.has(ago);
    const sym = [];
    const add = (name, sev) => sym.push({ name, severity: Math.max(0, Math.min(2, sev)) });
    // fatigue most days
    if (r() < 0.86) add('Fatigue', r() < 0.45 || premenstrual ? 2 : 1);
    if (r() < 0.62 || wine) add('Sleep Disruption', wine ? 2 : (r() < 0.4 ? 2 : 1));
    if (wine || r() < 0.22) add('Night Sweats', wine ? 2 : 1);
    if (premenstrual || r() < 0.3) add('Irritability', premenstrual ? 2 : 1);
    if (r() < 0.35) add('Brain Fog', r() < 0.3 ? 2 : 1);
    if (r() < 0.25) add('Hot Flashes', 1);
    if (r() < 0.4) add('Joint Pain', 1);
    if (premenstrual && r() < 0.6) add('Anxiety', 1);
    if (r() < 0.12) add('Headache', 1);
    const trig = [];
    if (wine) trig.push('Alcohol');
    if (r() < 0.55) trig.push('Caffeine');
    if (r() < 0.4 || premenstrual) trig.push('Stress');
    if (sym.find(s => s.name === 'Sleep Disruption' && s.severity === 2)) trig.push('Poor Sleep');
    if (periodDays[ago]) trig.push('Period');
    const sevSum = sym.reduce((a, s) => a + s.severity, 0);
    const mood = Math.max(2, Math.min(8, Math.round(7 - sevSum / 2.2 + (r() - 0.5) * 2)));
    const energy = Math.max(1, Math.min(8, Math.round(6.5 - sevSum / 2 + (r() - 0.5) * 2)));
    const notesPool = ['', '', '', 'Woke at 3am again.', 'Snapped at work over nothing.', 'Forgot a colleague\u2019s name mid-sentence.', 'Shoulder ached all day.', 'Better day. Walked at lunch.', ''];
    logs.push({ date: iso(d), symptoms: sym, triggers: [...new Set(trig)], mood, energy, notes: notesPool[Math.floor(r() * notesPool.length)], periodFlow: periodDays[ago] || 'No' });
  }
  const gp = new Date(today); gp.setUTCDate(gp.getUTCDate() + 9);
  return {
    userProfile: { name: 'Joanne', dob: '1980-03-14', stage: 'peri', onHRT: false },
    dailyLogs: logs,
    medications: [{ id: 'm1', name: 'Vitamin D', dose: '1000 IU', type: 'Supplement', startDate: iso(new Date(today.getTime() - 50 * 864e5)), reminderTime: '08:00', colorTag: 'sage' }],
    medicationLogs: logs.map(l => ({ date: l.date, medicationId: 'm1', taken: true, timestamp: l.date + 'T08:05:00.000Z' })),
    gpAppointment: { date: iso(gp) },
    hasOnboarded: 'true',
  };
};
