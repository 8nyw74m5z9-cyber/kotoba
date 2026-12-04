// Opakování s rozestupy (zjednodušené SM-2). Známky: 0 Znovu, 1 Těžké, 2 Dobré, 3 Snadné.
const DAY = 86400000;

export function today() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function schedule(prev, grade) {
  const s = prev ? { ...prev } : { ease: 2.5, ivl: 0, reps: 0, due: 0, lapses: 0 };
  if (grade === 0) {
    s.reps = 0;
    s.lapses++;
    s.ease = Math.max(1.3, s.ease - 0.2);
    s.ivl = 0;
    s.due = Date.now();
    return s;
  }
  if (s.reps === 0) s.ivl = [0, 1, 1, 3][grade];
  else if (s.reps === 1) s.ivl = [0, 2, 3, 6][grade];
  else {
    const f = [0, 1.2, s.ease, s.ease * 1.3][grade];
    s.ivl = Math.max(s.ivl + 1, Math.round(s.ivl * f));
  }
  if (grade === 1) s.ease = Math.max(1.3, s.ease - 0.15);
  if (grade === 3) s.ease += 0.15;
  s.reps++;
  s.due = today() + s.ivl * DAY;
  return s;
}

export function intervalLabel(prev, grade) {
  if (grade === 0) return 'hned';
  const d = schedule(prev, grade).ivl;
  if (d < 30) return d + ' d';
  if (d < 365) return Math.round(d / 30) + ' měs';
  return (d / 365).toFixed(1).replace('.', ',') + ' r';
}

export function isDue(s) {
  return s && s.reps > 0 && s.due <= today();
}
