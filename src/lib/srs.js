/* Spaced repetition (Leitner boxes 1-8 with FSRS-lite adaptive stability & difficulty,
 * active-recall gating, leech detection, and personal memory notes).
 * Item keys: k:<kana>   w:<surface>|<reading>   j:<kanji>   g:<grammar id>
 */
(function () {
  const JT = (window.JT = window.JT || {});
  const DAY = 86400000;
  const HOUR = 3600000;
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120, 240];
  const ACTIVE_MODES = new Set(['type', 'listen', 'write']);
  const STAGES = [
    { id: 's1', name: 'Learning', boxes: [1, 2], color: '#e7a13c' },
    { id: 's2', name: 'Familiar', boxes: [3, 4], color: '#64a7d6' },
    { id: 's3', name: 'Strong', boxes: [5, 6], color: '#3fb27f' },
    { id: 's4', name: 'Mastered', boxes: [7, 8], color: '#8a5cc7' }
  ];

  const db = () => JT.state.srs;
  const now = () => Date.now();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dueAfter = box => now() + Math.max(INTERVALS[box] * DAY - 4 * HOUR, 10 * 60000);
  const dueDays = days => now() + Math.max(days * DAY - 4 * HOUR, 10 * 60000);

  function add(key, opts = {}) {
    const s = db();
    if (s[key]) return false;
    const box = opts.box || 1;
    s[key] = { b: box, d: opts.due != null ? opts.due : dueAfter(box), n: 0, c: 0, a: now() };
    return true;
  }

  // meta: { grade?: 'again'|'hard'|'good'|'easy', mode?, hinted?, close?, ms? }
  function grade(key, ok, meta = {}) {
    const r = db()[key];
    if (!r) return;
    r.n++;
    r.t = now();   // last review — when syncing, the most recent review of an item wins
    const baseS = r.s || INTERVALS[r.b] || 1;
    let df = r.df != null ? r.df : 5;
    let q = meta.grade;
    if (!q) {
      if (!ok) q = 'again';
      else if (meta.hinted || meta.close || (meta.ms && meta.ms > 10000)) q = 'hard';
      else q = 'good';
    }
    const isPass = q !== 'again';
    if (isPass && meta.mode && ACTIVE_MODES.has(meta.mode)) r.prod = (r.prod || 0) + 1;

    if (isPass) {
      r.c++;
      const step = q === 'easy' ? 2 : q === 'hard' ? 1 : 1;
      let nextBox = Math.min(8, r.b + step);
      // Active Recall Gate: when mode is provided, words need at least 1 active pass before advancing past Box 4.
      if (meta.mode && key.startsWith('w:') && r.b === 4 && !r.prod && nextBox > 4) {
        nextBox = 4;
      }
      r.b = nextBox;
      if (q === 'hard') {
        df = clamp(df + 0.6, 1, 10);
        const s = clamp(baseS * Math.max(1.1, 1.35 - (df - 5) * 0.05), 1, 240);
        r.s = Math.round(s * 10) / 10;
        // If gated at Box 4, schedule sooner so the learner sees it in an active mode soon.
        r.d = meta.mode ? dueDays(Math.min(s, INTERVALS[r.b])) : dueAfter(r.b);
      } else if (q === 'easy') {
        df = clamp(df - 0.8, 1, 10);
        const s = clamp(baseS * Math.max(1.8, 2.4 - (df - 5) * 0.08), INTERVALS[r.b], 365);
        r.s = Math.round(s * 10) / 10;
        r.d = meta.mode ? dueDays(s) : dueAfter(r.b);
      } else {
        df = clamp(df - 0.15, 1, 10);
        const s = clamp(INTERVALS[r.b] * (1 + (5 - df) * 0.04), 1, 300);
        r.s = Math.round(s * 10) / 10;
        r.d = dueAfter(r.b);
      }
      r.df = Math.round(df * 10) / 10;
    } else {
      r.l = (r.l || 0) + 1;
      r.b = Math.max(1, r.b - 2);
      df = clamp(df + 1.0, 1, 10);
      r.df = Math.round(df * 10) / 10;
      r.s = Math.max(1, Math.round(baseS * 0.4 * 10) / 10);
      r.d = now() + 10 * 60000;
    }
  }

  // Re-adjust the interval of the just-graded item when the user clicks Hard / Easy in the feedback bar.
  function overrideGrade(key, q, prev) {
    const r = db()[key];
    if (!r || !prev) return;
    Object.assign(r, prev);
    grade(key, q !== 'again', { grade: q, mode: prev._mode });
  }

  const has = key => !!db()[key];
  const box = key => (db()[key] ? db()[key].b : 0);
  const stageOf = b => STAGES.find(s => s.boxes.includes(b)) || null;
  const getNote = key => (db()[key] && db()[key].note) || '';
  function setNote(key, text) {
    if (!db()[key]) add(key, { box: 1 });
    const clean = String(text || '').trim().slice(0, 300);
    if (clean) db()[key].note = clean;
    else delete db()[key].note;
    db()[key].nt = now();
    JT.Store && JT.Store.save();
  }

  function leeches(min = 4) {
    return Object.entries(db())
      .filter(([, r]) => (r.l || 0) >= min)
      .sort((a, b) => (b[1].l || 0) - (a[1].l || 0) || a[1].b - b[1].b)
      .map(([k]) => k);
  }

  function due(filter) {
    const t = now();
    return Object.entries(db())
      .filter(([k, r]) => r.d <= t && (!filter || filter(k)))
      .sort((a, b) => a[1].d - b[1].d)
      .map(([k]) => k);
  }

  function counts(prefix) {
    const out = { total: 0, s1: 0, s2: 0, s3: 0, s4: 0 };
    for (const [k, r] of Object.entries(db())) {
      if (prefix && !k.startsWith(prefix)) continue;
      out.total++;
      const st = stageOf(r.b);
      if (st) out[st.id]++;
    }
    return out;
  }

  function nextDue() {
    let min = Infinity;
    for (const r of Object.values(db())) if (r.d < min) min = r.d;
    return min;
  }

  function weakest(n, filter) {
    return Object.entries(db())
      .filter(([k]) => !filter || filter(k))
      .sort((a, b) => a[1].b - b[1].b || (b[1].l || 0) - (a[1].l || 0))
      .slice(0, n)
      .map(([k]) => k);
  }

  JT.SRS = { add, grade, overrideGrade, has, box, due, counts, nextDue, weakest, leeches, getNote, setNote, stageOf, STAGES, INTERVALS, DAY };
})();
