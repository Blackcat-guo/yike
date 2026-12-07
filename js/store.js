/* 忆刻 · local store + derived memory data */
(function () {
  const Yike = (window.Yike = window.Yike || {});
  const KEY = 'yike.memory.v1';
  const LIMIT = 800;

  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const round = (n) => Math.round(n);
  const DAY = 86400000;

  function defaultState() {
    return {
      version: 2,
      createdAt: Date.now(),
      sessions: [],
      settings: { sound: true, soundVolume: 0.8, haptics: true, reduceMotion: false, theme: 'system', levels: {} }
    };
  }

  function dateKey(input) {
    const d = input instanceof Date ? input : new Date(input == null ? Date.now() : input);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function parseKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }

  function addDays(date, n) {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
  }

  function startOfWeek(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const dow = (d.getDay() + 6) % 7; // Monday = 0
    d.setDate(d.getDate() - dow);
    return d;
  }

  function dayOfYear(date) {
    const start = new Date(date.getFullYear(), 0, 0);
    return Math.floor((date - start) / DAY);
  }

  const METRIC_FIELDS = {
    digit: { span: [0, 30], rounds: [0, 9], correct: [0, 9] },
    reverse: { span: [0, 30], rounds: [0, 9], correct: [0, 9] },
    pattern: { span: [0, 30], rounds: [0, 9], correct: [0, 9] },
    spatial: { span: [0, 30], rounds: [0, 9], correct: [0, 9] },
    words: { accuracy: [0, 1], targets: [0, 20], hits: [0, 30], falseAlarms: [0, 30] },
    associates: { accuracy: [0, 1], pairs: [0, 20], hits: [0, 30] },
    pairs: { moves: [0, 99], seconds: [0, 900], matched: [0, 12] },
    schulte: { seconds: [0, 900], wrong: [0, 99] },
    nback: { accuracy: [0, 1], trials: [0, 60], hits: [0, 60] },
    stroop: { accuracy: [0, 1], trials: [0, 60], hits: [0, 60], avgMs: [0, 10000] },
    react: { accuracy: [0, 1], trials: [0, 60], hits: [0, 60], avgMs: [0, 10000], falseAlarms: [0, 30] },
    track: { hits: [0, 300], misses: [0, 300], seconds: [0, 900] },
    direction: { span: [0, 30], rounds: [0, 9], correct: [0, 9] },
    color: { span: [0, 30], rounds: [0, 9], correct: [0, 9] },
    chain: { count: [0, 30], rounds: [0, 9], correct: [0, 9] },
    tone: { count: [0, 30], rounds: [0, 9], correct: [0, 9] }
  };

  function sanitizeMetric(type, raw) {
    const fields = METRIC_FIELDS[type] || {};
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(fields).forEach((k) => {
      const v = Number(raw[k]);
      if (!Number.isFinite(v)) return;
      out[k] = clamp(v, fields[k][0], fields[k][1]);
    });
    return out;
  }

  function sanitizeLevels(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(Yike.data.exercises).forEach((id) => {
      if (Yike.data.LEVEL_IDS.indexOf(raw[id]) !== -1) out[id] = raw[id];
    });
    return out;
  }

  function sanitize(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.sessions)) return defaultState();
    const s = defaultState();
    s.createdAt = Number(raw.createdAt) || Date.now();
    s.sessions = raw.sessions
      .filter((x) => x && typeof x === 'object' && Yike.data.exercises[x.type] && Number.isFinite(Number(x.ts)) && Number.isFinite(Number(x.score)))
      .slice(0, LIMIT)
      .map((x) => ({
        id: String(x.id || (x.ts + '-' + x.type + '-' + Math.random().toString(36).slice(2, 7))),
        type: x.type,
        ts: Number(x.ts),
        score: clamp(round(Number(x.score)), 0, 100),
        duration: clamp(round(Number(x.duration) || 0), 0, 900),
        metric: sanitizeMetric(x.type, x.metric)
      }))
      .sort((a, b) => b.ts - a.ts);
    const settings = raw.settings || {};
    s.settings = {
      sound: settings.sound !== false,
      soundVolume: Number.isFinite(Number(settings.soundVolume)) ? clamp(Number(settings.soundVolume), 0, 1) : 0.8,
      haptics: settings.haptics !== false,
      reduceMotion: settings.reduceMotion === true,
      theme: ['system', 'light', 'dark'].indexOf(settings.theme) !== -1 ? settings.theme : 'system',
      levels: sanitizeLevels(settings.levels)
    };
    return s;
  }

  function load() {
    try {
      const txt = localStorage.getItem(KEY);
      if (!txt) return defaultState();
      return sanitize(JSON.parse(txt));
    } catch (e) {
      return defaultState();
    }
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function sessionsOf(type) {
    return state.sessions.filter((s) => s.type === type);
  }

  // 每种练习各自的「最好一次」定义
  function better(type, a, b) {
    // a 是否优于 b
    if (!b) return true;
    if (type === 'schulte') return (a.seconds || 999) < (b.seconds || 999);
    if (type === 'pairs') return (a.moves || 99) < (b.moves || 99) || ((a.moves || 99) === (b.moves || 99) && (a.seconds || 999) < (b.seconds || 999));
    if (type === 'words' || type === 'associates' || type === 'nback') return (a.accuracy || 0) > (b.accuracy || 0) + 0.0001;
    if (type === 'react') {
      // 速度成绩：正确率不低于 0.8 且有过命中才算有效样本，有效样本之间比平均反应
      const aFast = (a.accuracy || 0) >= 0.8 && (a.avgMs || 0) > 0;
      const bFast = (b.accuracy || 0) >= 0.8 && (b.avgMs || 0) > 0;
      if (aFast && bFast) return (a.avgMs || 9999) < (b.avgMs || 9999);
      if (aFast !== bFast) return aFast;
      return (a.accuracy || 0) > (b.accuracy || 0) + 0.0001;
    }
    if (type === 'stroop') return (a.accuracy || 0) > (b.accuracy || 0) + 0.0001 || (Math.abs((a.accuracy || 0) - (b.accuracy || 0)) <= 0.0001 && (a.avgMs || 9999) < (b.avgMs || 9999));
    if (type === 'track') return (a.hits || 0) > (b.hits || 0);
    if (type === 'chain' || type === 'tone') return (a.count || 0) > (b.count || 0);
    return (a.span || 0) > (b.span || 0);
  }

  function bestOf(type) {
    const list = sessionsOf(type);
    if (!list.length) return null;
    let best = null;
    list.forEach((s) => {
      const candidate = Object.assign({}, s.metric, { score: s.score });
      if (better(type, candidate, best)) best = candidate;
    });
    return best;
  }

  function pct(v) { return Math.round(clamp(v, 0, 100)); }

  function skillOf(type) {
    const best = bestOf(type);
    if (!best) return { value: 0, display: '—', detail: '还没有记录' };
    if (type === 'digit') return { value: pct(28 + ((best.span || 0) - 4) * 12), display: best.span + ' 位', detail: '最长数字广度' };
    if (type === 'reverse') return { value: pct(26 + ((best.span || 0) - 3) * 13), display: best.span + ' 位', detail: '最长倒序广度' };
    if (type === 'pattern') return { value: pct(28 + ((best.span || 0) - 3) * 12), display: best.span + ' 步', detail: '最长序列长度' };
    if (type === 'spatial') return { value: pct(26 + ((best.span || 0) - 3) * 13), display: best.span + ' 格', detail: '一次记住的格数' };
    if (type === 'direction') return { value: pct(28 + ((best.span || 0) - 3) * 12), display: best.span + ' 步', detail: '最长方向链长度' };
    if (type === 'color') return { value: pct(28 + ((best.span || 0) - 3) * 12), display: best.span + ' 步', detail: '最长色块序列' };
    if (type === 'words') return { value: pct((best.accuracy || 0) * 100), display: Math.round((best.accuracy || 0) * 100) + '%', detail: '最高提取准确' };
    if (type === 'associates') return { value: pct((best.accuracy || 0) * 100), display: Math.round((best.accuracy || 0) * 100) + '%', detail: '词对配对准确' };
    if (type === 'nback') return { value: pct((best.accuracy || 0) * 100), display: Math.round((best.accuracy || 0) * 100) + '%', detail: '流转判断正确率' };
    if (type === 'chain') return { value: pct(26 + ((best.count || 0) - 3) * 13), display: best.count + ' 词', detail: '最长词链长度' };
    if (type === 'tone') return { value: pct(26 + ((best.count || 0) - 3) * 13), display: best.count + ' 音', detail: '最长音链长度' };
    if (type === 'pairs') return { value: pct(100 - Math.max(0, (best.moves || 0) - 6) * 4 - Math.max(0, (best.seconds || 0) - 35) * 0.35), display: (best.moves || 0) + ' 步', detail: '最少配对步数' };
    if (type === 'stroop') return { value: pct((best.accuracy || 0) * 100), display: Math.round((best.accuracy || 0) * 100) + '%', detail: '色彩冲突准确率' };
    if (type === 'react') {
      const ms = best.avgMs || 0;
      const acc = best.accuracy || 0;
      if (!ms) return { value: 0, display: '—', detail: '还没有有效的速度记录' };
      const speed = clamp(100 - Math.max(0, ms - 250) / 6, 0, 100);
      return { value: pct(speed * (0.55 + 0.45 * acc)), display: ms + ' ms', detail: '平均反应 · 正确率 ' + Math.round(acc * 100) + '%' };
    }
    if (type === 'track') return { value: pct(((best.hits || 0) / 22) * 100), display: (best.hits || 0) + ' 次', detail: '30 秒命中次数' };
    return { value: pct(100 - Math.max(0, (best.seconds || 0) - 25) * 2.2), display: (best.seconds || 0) + ' 秒', detail: '最快完成时间' };
  }

  function catValue(cid) {
    const list = Yike.data.byCategory(cid).map((t) => skillOf(t)).filter((s) => s.value > 0);
    if (!list.length) return 0;
    return round(list.reduce((a, s) => a + s.value, 0) / list.length);
  }

  function catSkills() {
    const out = {};
    Yike.data.catOrder.forEach((cid) => {
      const cat = Yike.data.categories[cid];
      out[cid] = { value: catValue(cid), name: cat.name, accent: cat.accent, tint: cat.tint, short: cat.short };
    });
    return out;
  }

  function skills() {
    const out = {};
    Yike.data.order.forEach((t) => { out[t] = skillOf(t); });
    return out;
  }

  function memoryIndex() {
    const cats = catSkills();
    const vals = Yike.data.catOrder.map((c) => cats[c].value).filter((v) => v > 0);
    if (!vals.length) return 0;
    return round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }

  function trainedCount() {
    return Yike.data.order.filter((t) => sessionsOf(t).length).length;
  }

  function todaySessions() {
    const t = dateKey();
    return state.sessions.filter((s) => dateKey(s.ts) === t);
  }

  function dailyProgress() {
    const set = Yike.data.dailySet();
    const today = todaySessions();
    const done = set.filter((type) => today.some((s) => s.type === type));
    return { set, done, count: done.length, total: set.length, complete: done.length >= set.length };
  }

  function uniqueDays() {
    return [...new Set(state.sessions.map((s) => dateKey(s.ts)))].sort();
  }

  function streak() {
    const days = uniqueDays();
    if (!days.length) return { count: 0, best: 0, last: null };
    let best = 1;
    let run = 1;
    for (let i = 1; i < days.length; i++) {
      const diff = Math.round((parseKey(days[i]) - parseKey(days[i - 1])) / DAY);
      if (diff === 1) run += 1;
      else run = 1;
      best = Math.max(best, run);
    }
    const today = dateKey();
    const yesterday = dateKey(addDays(new Date(), -1));
    const last = days[days.length - 1];
    let count = 0;
    if (last === today || last === yesterday) {
      count = 1;
      for (let i = days.length - 1; i > 0; i--) {
        const diff = Math.round((parseKey(days[i]) - parseKey(days[i - 1])) / DAY);
        if (diff === 1) count += 1;
        else break;
      }
    }
    return { count, best: Math.max(best, count), last };
  }

  function weekDays() {
    const start = startOfWeek(new Date());
    const today = dateKey();
    const hasDays = uniqueDays();
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      const key = dateKey(d);
      return {
        key,
        label: '一二三四五六日'[i],
        date: d.getDate(),
        has: hasDays.includes(key),
        today: key === today,
        future: d > new Date()
      };
    });
  }

  function activity(days) {
    const list = [];
    const today = new Date();
    const byDay = {};
    state.sessions.forEach((s) => {
      const k = dateKey(s.ts);
      byDay[k] = byDay[k] || [];
      byDay[k].push(s);
    });
    for (let i = days - 1; i >= 0; i--) {
      const d = addDays(today, -i);
      const key = dateKey(d);
      const ss = byDay[key] || [];
      const duration = ss.reduce((a, s) => a + (s.duration || 0), 0);
      const avg = ss.length ? round(ss.reduce((a, s) => a + s.score, 0) / ss.length) : null;
      list.push({ key, date: d, count: ss.length, minutes: duration / 60, avg, label: (d.getMonth() + 1) + '/' + d.getDate() });
    }
    return list;
  }

  function trend(days) { return activity(days); }

  function summaryRange(fromDaysAgo, toDaysAgo) {
    const all = activity(fromDaysAgo + 1);
    const slice = all.slice(0, all.length - toDaysAgo);
    const sessions = slice.reduce((a, d) => a + d.count, 0);
    const scored = slice.filter((d) => d.avg != null);
    const avg = scored.length ? round(scored.reduce((a, d) => a + d.avg, 0) / scored.length) : 0;
    const minutes = slice.reduce((a, d) => a + d.minutes, 0);
    return { sessions, avg, minutes };
  }

  function weeklySummary() {
    return { thisWeek: summaryRange(6, 0), lastWeek: summaryRange(13, 7) };
  }

  function totalMinutes() {
    return state.sessions.reduce((a, s) => a + (s.duration || 0), 0) / 60;
  }

  function achievements() {
    const a = {};
    const st = streak();
    const dailyDone = (() => {
      const map = {};
      state.sessions.forEach((s) => {
        const k = dateKey(s.ts);
        map[k] = map[k] || new Set();
        map[k].add(s.type);
      });
      return Object.keys(map).some((k) => {
        const set = Yike.data.dailySet(parseKey(k));
        return set.every((t) => map[k].has(t));
      });
    })();
    a.first = state.sessions.length >= 1;
    a.daily = dailyDone;
    a.streak3 = st.best >= 3;
    a.streak7 = st.best >= 7;
    a.digit8 = (bestOf('digit')?.span || 0) >= 8;
    a.reverse6 = (bestOf('reverse')?.span || 0) >= 6;
    a.pattern7 = (bestOf('pattern')?.span || 0) >= 7;
    a.spatial6 = (bestOf('spatial')?.span || 0) >= 6;
    a.words100 = (bestOf('words')?.accuracy || 0) >= 0.999;
    a.assoc100 = (bestOf('associates')?.accuracy || 0) >= 0.999;
    a.pairs12 = (bestOf('pairs')?.moves || 99) <= 12;
    a.schulte35 = !!bestOf('schulte') && (bestOf('schulte').seconds || 999) <= 35;
    a.nback90 = (bestOf('nback')?.accuracy || 0) >= 0.9;
    a.all12 = trainedCount() >= Yike.data.order.length;
    a.stroop90 = (bestOf('stroop')?.accuracy || 0) >= 0.9;
    a.reactFast = !!bestOf('react') && (bestOf('react').avgMs || 9999) <= 400 && (bestOf('react').accuracy || 0) >= 0.8;
    a.track20 = (bestOf('track')?.hits || 0) >= 20;
    a.sessions20 = state.sessions.length >= 20;
    a.streak14 = st.best >= 14;
    const hardTypes = new Set();
    const levelsSeen = new Set();
    state.sessions.forEach((s) => {
      if (s.level === 'hard') hardTypes.add(s.type);
      if (s.level) levelsSeen.add(s.level);
    });
    const hardOf = (type) => state.sessions.filter((s) => s.type === type && s.level === 'hard');
    a.hardFirst = hardTypes.size >= 1;
    a.hardFive = hardTypes.size >= 5;
    a.levelBroad = levelsSeen.size >= 3;
    a.dir7 = (bestOf('direction')?.span || 0) >= 7;
    a.col7 = (bestOf('color')?.span || 0) >= 7;
    a.chain6 = (bestOf('chain')?.count || 0) >= 6;
    a.tone6 = (bestOf('tone')?.count || 0) >= 6;
    a.newFour = ['direction', 'color', 'chain', 'tone'].every((t) => sessionsOf(t).length > 0);
    a.hardStroop = hardOf('stroop').some((s) => (s.metric.accuracy || 0) >= 0.9);
    a.hardReact = hardOf('react').some((s) => (s.metric.accuracy || 0) >= 0.8 && (s.metric.avgMs || 0) <= 400);
    return Yike.data.achievementDefs.map((d) => ({ ...d, unlocked: !!a[d.id] }));
  }

  function tipForToday() {
    const tips = Yike.data.tips;
    return tips[dayOfYear(new Date()) % tips.length];
  }

  function record(result) {
    const type = result.type;
    if (!Yike.data.exercises[type]) throw new Error('Unknown exercise');
    const before = bestOf(type);
    const metric = sanitizeMetric(type, result.metric);
    const score = clamp(round(Number(result.score) || 0), 0, 100);
    const level = Yike.data.levelOf(type, result.level);
    const isBest = better(type, Object.assign({}, metric, { score }), before);
    const session = {
      id: uid(),
      type,
      ts: Date.now(),
      score,
      duration: clamp(round(Number(result.duration) || 0), 0, 900),
      level,
      metric
    };
    state.sessions.unshift(session);
    state.sessions = state.sessions.slice(0, LIMIT);
    save();
    return { session, isBest, before };
  }

  function updateSettings(patch) {
    state.settings = { ...state.settings, ...patch };
    save();
    return state.settings;
  }

  function resetSessions() {
    state.sessions = [];
    save();
  }

  function isEmpty() { return state.sessions.length === 0; }
  function sessionCount() { return state.sessions.length; }
  function recent(n) { return state.sessions.slice(0, n || 6); }

  function focusSuggestion() {
    const table = skills();
    const untrained = Yike.data.order.filter((t) => !sessionsOf(t).length);
    if (untrained.length) {
      const type = untrained[0];
      return { type, name: Yike.data.exercises[type].name, reason: '这一项还没有记录。' + Yike.data.order.length + ' 种练习各碰一个记忆环节，先把空白填上一格。', weak: true };
    }
    let lowest = Yike.data.order[0];
    Yike.data.order.forEach((t) => { if ((table[t].value || 0) < (table[lowest].value || 0)) lowest = t; });
    const info = table[lowest];
    return {
      type: lowest,
      name: Yike.data.exercises[lowest].name,
      reason: '' + Yike.data.order.length + ' 项里眼下最弱的一项 · ' + info.detail + ' ' + info.display,
      weak: true
    };
  }

  function exportData() {
    return {
      app: 'yike',
      version: 2,
      exportedAt: new Date().toISOString(),
      createdAt: state.createdAt,
      settings: Object.assign({}, state.settings),
      sessions: state.sessions.slice()
    };
  }

  function importData(raw) {
    let parsed = null;
    try { parsed = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return { ok: false, error: '这个文件不是有效的备份内容。' }; }
    let list = null;
    if (Array.isArray(parsed)) list = parsed;
    else if (parsed && Array.isArray(parsed.sessions)) list = parsed.sessions;
    if (!list) return { ok: false, error: '文件里没有找到训练记录。' };
    const incoming = sanitize({ sessions: list, createdAt: parsed.createdAt, settings: state.settings });
    if (!incoming.sessions.length) return { ok: false, error: '没有找到可用的训练记录。' };
    state.sessions = incoming.sessions.slice(0, LIMIT);
    if (parsed.createdAt) state.createdAt = Number(parsed.createdAt) || state.createdAt;
    save();
    return { ok: true, count: state.sessions.length };
  }

  Yike.store = {
    dateKey, parseKey, addDays, startOfWeek,
    get state() { return state; },
    save, skills, skillOf, bestOf, catSkills, catValue, memoryIndex, trainedCount,
    todaySessions, dailyProgress, uniqueDays, streak, weekDays, activity, trend,
    weeklySummary, totalMinutes, achievements, tipForToday, record, updateSettings,
    resetSessions, focusSuggestion, exportData, importData, isEmpty, sessionCount, recent, clamp
  };
})();
