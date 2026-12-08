/* 忆刻 · app shell, routes and views */
(function () {
  const Yike = (window.Yike = window.Yike || {});
  const ui = Yike.ui;
  const $ = ui.$;
  const $$ = ui.$$;
  const esc = ui.esc;
  const icon = ui.icon;
  const store = Yike.store;

  const ROUTES = { today: '今日', train: '训练', stats: '数据' };

  const viewState = { trainFilter: 'all', range: 30 };

  // ---------- theme ----------
  const THEME_COLORS = { light: '#F4F4F6', dark: '#0B0C10' };
  const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function effectiveTheme(choice) {
    if (choice === 'light' || choice === 'dark') return choice;
    return darkQuery && darkQuery.matches ? 'dark' : 'light';
  }

  function applyTheme(choice) {
    const resolved = effectiveTheme(choice);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-choice', choice);
    const meta = document.getElementById('themeColor');
    if (meta) meta.setAttribute('content', THEME_COLORS[resolved]);
    return resolved;
  }

  // ---------- version ----------
  // 唯一来源：根目录 VERSION → 构建时替换为 <meta name="yike-version"> 的内容；未构建（仍是占位）显示 dev
  function appVersion() {
    const meta = document.querySelector('meta[name="yike-version"]');
    const value = (meta && meta.getAttribute('content') || '').trim();
    if (!value || value.indexOf('__') === 0) return 'dev';
    return value;
  }

  function exerciseName(type) { return Yike.data.exercises[type].name; }

  function metricText(type, value) {
    const b = value || store.bestOf(type);
    if (!b) return '—';
    if (type === 'digit' || type === 'reverse') return (b.span || 0) + ' 位';
    if (type === 'pattern') return (b.span || 0) + ' 步';
    if (type === 'spatial') return (b.span || 0) + ' 格';
    if (type === 'words' || type === 'associates' || type === 'nback') return Math.round((b.accuracy || 0) * 100) + '%';
    if (type === 'stroop') return Math.round((b.accuracy || 0) * 100) + '%';
    if (type === 'react') return b.avgMs ? b.avgMs + ' ms' : '—';
    if (type === 'track') return (b.hits || 0) + ' 次';
    if (type === 'pairs') return (b.moves || 0) + ' 步';
    if (type === 'direction') return (b.span || 0) + ' 步';
    if (type === 'color') return (b.span || 0) + ' 色';
    if (type === 'chain') return (b.count || 0) + ' 词';
    if (type === 'tone') return (b.count || 0) + ' 音';
    if (type === 'addup') return (b.maxAdd || 0) + ' 连加';
    if (type === 'sentence') return (b.span || 0) + ' 词';
    if (type === 'position') return (b.span || 0) + ' 格';
    if (type === 'diff') return (b.diffs || 0) + ' 处';
    if (type === 'pairup') return (b.pairs || 0) + ' 对';
    if (type === 'glance') return (b.count || 0) + ' 个';
    if (type === 'dual') return (b.hits || 0) + ' 中';
    if (type === 'disturb' || type === 'colorlight' || type === 'switch') {
      const t = b.trials || 0;
      return '命中 ' + Math.round(t ? ((b.correct || 0) / t) * 100 : 0) + '%';
    }
    if (['rotate', 'gseq', 'occlude', 'sort', 'idiom', 'antonym', 'category', 'timeest', 'countest', 'rhythm'].indexOf(type) >= 0) {
      return '正确 ' + (b.correct || 0) + '/' + (b.rounds || 0);
    }
    return (b.seconds || 0) + ' 秒';
  }

  function durationText(seconds) {
    const s = Math.max(0, Math.round(Number(seconds) || 0));
    if (s < 60) return s + ' 秒';
    return Math.floor(s / 60) + ' 分 ' + (s % 60) + ' 秒';
  }

  function todayDoneMap() {
    const map = {};
    store.todaySessions().forEach((s) => { map[s.type] = true; });
    return map;
  }

  // ---------- home ----------
  function focusStrip(empty) {
    if (empty) return '';
    const f = store.focusSuggestion();
    if (!f) return '';
    return '<section class="focus-strip">' +
      '<span class="focus-mark">' + icon('i-target') + '</span>' +
      '<div class="focus-copy"><span class="mini-label">今日建议</span><strong>' + esc(f.name) + '</strong><p>' + esc(f.reason) + '</p></div>' +
      '<button class="btn btn-primary btn-sm" type="button" data-focus="' + f.type + '">' + icon('i-play') + '练 2 分钟</button>' +
    '</section>';
  }

  function moduleCard(type, doneMap) {
    const ex = Yike.data.exercises[type];
    const best = store.bestOf(type);
    const isDone = !!(doneMap && doneMap[type]);
    let foot = '<span>还没有记录</span>';
    if (best) foot = '<span>最佳 <b>' + esc(metricText(type, best)) + '</b></span>';
    if (isDone) foot = '<span class="done-flag">' + icon('i-check') + '今日已完成</span>';
    return '<button class="module" type="button" data-drill="' + type + '" style="--accent:' + ex.accent + ';--tint:' + ex.tint + '">' +
      ui.glyph(type) +
      '<span class="module-body">' +
        '<span class="module-tag">' + esc(ex.tag) + ' · ' + esc(ex.level) + '</span>' +
        '<h3>' + esc(ex.name) + '</h3>' +
        '<p>' + esc(ex.short) + '</p>' +
        '<span class="module-foot">' + foot + '<span class="module-go">' + icon('i-arrow-right') + '</span></span>' +
      '</span>' +
    '</button>';
  }

  function catHead(cid, extra) {
    const cat = Yike.data.categories[cid];
    const list = Yike.data.byCategory(cid);
    return '<div class="cat-head" style="--cat-accent:' + cat.accent + ';--cat-tint:' + cat.tint + '">' +
      '<span class="cat-dot"></span>' +
      '<div class="cat-copy"><strong>' + esc(cat.name) + '</strong><small>' + esc(cat.short) + '</small></div>' +
      '<span class="cat-count">' + list.length + ' 项' + (extra ? ' · ' + esc(extra) : '') + '</span>' +
    '</div>';
  }

  function viewToday() {
    const progress = store.dailyProgress();
    const streak = store.streak();
    const empty = store.isEmpty();
    const doneMap = todayDoneMap();
    const tip = store.tipForToday();
    const trained = store.trainedCount();

    let title = '留五分钟，<br>把注意力收回来。';
    if (empty) title = '把记忆，<br>放进 ' + Yike.data.order.length + ' 个小格子里。';
    else if (progress.complete) title = '今天的' + Yike.data.catOrder.length + ' 个练习，<br>已经走完了。';
    const heroSub = empty
      ? '忆刻是一间安静的记忆训练室。' + Yike.data.order.length + ' 种短练习分成 ' + Yike.data.catOrder.length + ' 类：' + Yike.data.catOrder.map((cid) => Yike.data.categories[cid].name).join('、') + '。每天从每类里抽一项，五分钟就够。'
      : (progress.complete ? '不是每次都要更好。你今天已经来过，剩下的交给时间。' : '不需要准备。点开始，跟着节奏做完今天的 ' + Yike.data.catOrder.length + ' 个练习，大约六分钟。');
    const primaryLabel = progress.complete ? '再走一遍' : (progress.count ? '继续今日训练' : '开始今日训练');

    const week = store.weekDays().map((d) => {
      const cls = 'wday' + (d.has ? ' has' : '') + (d.today ? ' today' : '') + (d.future ? ' future' : '');
      return '<div class="' + cls + '"><span>' + d.label + '</span><i class="wdot"></i></div>';
    }).join('');

    const blocks = Yike.data.catOrder.map((cid) => {
      const cards = Yike.data.byCategory(cid).map((t) => moduleCard(t, doneMap)).join('');
      return '<section class="cat-block">' + catHead(cid) +
        '<div class="module-grid module-grid--3">' + cards + '</div></section>';
    }).join('');

    return '<div class="view">' +
      '<div class="home-top">' +
        '<section class="hero">' +
          '<p class="hero-date">' + esc(ui.greeting() + ' · ' + ui.dateLabel()) + '</p>' +
          '<h1>' + title + '</h1>' +
          '<p class="hero-sub">' + esc(heroSub) + '</p>' +
          '<div class="hero-actions">' +
            '<button class="btn btn-light" type="button" data-daily>' + icon('i-play') + esc(primaryLabel) + '</button>' +
            '<button class="hero-ghost" type="button" data-go="train">自由练习' + icon('i-arrow-right') + '</button>' +
          '</div>' +
          '<div class="hero-meta"><span>' + icon('i-clock') + '约 6 分钟</span><span>' + icon('i-target') + '今日 ' + Yike.data.catOrder.length + ' 项</span><span>' + icon('i-grid') + '' + Yike.data.order.length + ' 种练习</span>' + (streak.count ? '<span>' + icon('i-flame') + '连续 ' + streak.count + ' 天</span>' : '') + '</div>' +
          ui.ringProgress(progress.count) +
        '</section>' +
        '<div class="side-stack">' +
          '<section class="streak-card">' +
            '<div class="streak-top"><span class="mini-label">' + icon('i-flame', 'flame') + '连续训练</span><span class="panel-cap">本周</span></div>' +
            '<div class="streak-number"><strong>' + streak.count + '</strong><span>天</span></div>' +
            '<div class="week-row">' + week + '</div>' +
            '<div class="streak-foot"><span>最佳连续 <b>' + streak.best + '</b> 天</span>' +
              (progress.complete ? '<span class="done-tag">' + icon('i-check') + '今日已完成</span>' : '<span>今日 <b>' + progress.count + ' / ' + Yike.data.catOrder.length + '</b></span>') +
            '</div>' +
          '</section>' +
          '<section class="tip-card">' +
            '<span class="mini-label">' + icon('i-sparkle') + '今日一则</span>' +
            '<p class="tip-copy">' + esc(tip.text) + '</p>' +
            '<button class="tip-link" type="button" data-open="info">为什么有效' + icon('i-arrow-right') + '</button>' +
          '</section>' +
        '</div>' +
      '</div>' +
      focusStrip(empty) +
      '<div class="section-head"><h2>' + Yike.data.order.length + ' 种练习</h2><span class="section-note">已练 ' + trained + ' / ' + Yike.data.order.length + ' · 按 ' + Yike.data.catOrder.length + ' 类能力分组</span><button class="section-link" type="button" data-go="train">进入训练页' + icon('i-arrow-right') + '</button></div>' +
      blocks +
      '<footer class="site-foot"><span class="foot-brand"><span class="brandmark">' + brandMark() + '</span>忆刻 · 记忆训练室</span><span>数据保存在这台设备上，安静，且只属于你。</span></footer>' +
    '</div>';
  }

  function brandMark() {
    return '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><g fill="currentColor"><circle cx="6.8" cy="10" r="1.5" opacity=".5"/><circle cx="16" cy="5.6" r="1.4" opacity=".3"/><circle cx="25.2" cy="9.6" r="1.5" opacity=".5"/><circle cx="10.2" cy="18.2" r="1.4" opacity=".3"/><circle cx="21.2" cy="18" r="2.1" class="mark-accent"/><circle cx="15.2" cy="26.2" r="1.5" opacity=".5"/></g><path d="M6.8 10 16 5.6l9.2 4M10.2 18.2h11M15.2 26.2l6-8.2" stroke="currentColor" stroke-width=".8" opacity=".18"/></svg>';
  }

  // ---------- train ----------
  function trainFilterChips() {
    const total = Yike.data.order.length;
    const items = [{ id: 'all', name: '全部', count: total }];
    Yike.data.catOrder.forEach((cid) => {
      items.push({ id: cid, name: Yike.data.categories[cid].name, count: Yike.data.byCategory(cid).length });
    });
    const chips = items.map((it) => {
      const on = viewState.trainFilter === it.id;
      return '<button class="chip' + (on ? ' is-on' : '') + '" type="button" data-train-filter="' + it.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(it.name) + '<span>' + it.count + '</span></button>';
    }).join('');
    return '<div class="filter-bar" role="group" aria-label="按能力筛选">' + chips +
      '<button class="chip chip--ghost" type="button" data-random>' + icon('i-shuffle') + '随机练一项</button></div>';
  }

  function recoCard() {
    const sug = store.focusSuggestion();
    if (!sug) return '';
    const ex = Yike.data.exercises[sug.type];
    return '<section class="reco-card" style="--accent:' + ex.accent + ';--tint:' + ex.tint + '">' +
      '<span class="reco-icon">' + icon(ex.icon) + '</span>' +
      '<div class="reco-copy"><span class="module-tag">今天最值得练的一项</span><h3>' + esc(ex.name) + '</h3><p>' + esc(sug.reason) + '</p></div>' +
      '<button class="btn btn-primary btn-sm reco-go" type="button" data-drill="' + sug.type + '">' + icon('i-play') + '现在练</button>' +
    '</section>';
  }

  function trainCard(type) {
    const ex = Yike.data.exercises[type];
    const best = store.bestOf(type);
    const count = store.state.sessions.filter((s) => s.type === type).length;
    return '<button class="train-card" type="button" data-drill="' + type + '" style="--accent:' + ex.accent + ';--tint:' + ex.tint + '">' +
      '<span class="train-copy">' +
        '<span class="module-tag">' + esc(ex.tag) + ' · ' + esc(ex.level) + ' · 约 ' + Math.max(1, Math.round(ex.seconds / 60)) + ' 分钟</span>' +
        '<h3>' + esc(ex.name) + '</h3>' +
        '<p>' + esc(ex.description) + '</p>' +
        '<span class="train-meta"><span class="best">' + (best ? '最佳 <b>' + esc(metricText(type, best)) + '</b>' : '还没有记录') + (count ? ' · 练过 ' + count + ' 次' : '') + '</span><span class="train-start">' + icon('i-play') + '开始</span></span>' +
      '</span>' +
      '<span class="train-visual">' + ui.glyph(type) + '</span>' +
    '</button>';
  }

  function viewTrain() {
    const progress = store.dailyProgress();
    const set = progress.set || [];
    const bars = set.map((t, i) => {
      const ex = Yike.data.exercises[t];
      return '<i class="c' + (i + 1) + (progress.done.indexOf(t) !== -1 ? ' on' : '') + '" style="--bar:' + ex.accent + '" title="' + esc(ex.name) + '"></i>';
    }).join('');
    const setNames = set.map((t) => Yike.data.exercises[t].name).join(' · ');
    const dailyLabel = progress.complete ? '再走一遍' : (progress.count ? '继续组合' : '开始组合');
    const filter = viewState.trainFilter;
    const cats = filter !== 'all' && Yike.data.categories[filter] ? [filter] : Yike.data.catOrder;
    const blocks = cats.map((cid) => {
      const cards = Yike.data.byCategory(cid).map(trainCard).join('');
      return '<section class="cat-block">' + catHead(cid) +
        '<div class="train-grid">' + cards + '</div></section>';
    }).join('');
    return '<div class="view">' +
      '<div class="page-head"><div><p class="page-date">' + esc(ui.dateLabel()) + '</p><h1>训练</h1><p class="page-sub">' + Yike.data.order.length + ' 种练习分成 ' + Yike.data.catOrder.length + ' 类能力。可以按今日组合走一遍，也可以按类别筛选，只挑一项练。</p></div><span class="head-aside">' + progress.count + ' / ' + (progress.total || 4) + ' 已完成</span></div>' +
      '<section class="daily-strip' + (progress.complete ? ' is-done' : '') + '">' +
        '<div class="ds-copy"><div class="ds-title">今日组合 <span class="tag">' + (progress.complete ? '已完成' : '约 6 分钟') + '</span></div><div class="ds-sub">' + esc(setNames) + '。每类各一项，走完会生成今天的平均分。</div><div class="ds-bars">' + bars + '</div></div>' +
        '<button class="btn btn-primary" type="button" data-daily>' + icon('i-play') + dailyLabel + '</button>' +
      '</section>' +
      '<section class="train-tools">' + trainFilterChips() + '</section>' +
      recoCard() +
      blocks +
      '<section class="principles">' +
        '<div class="principle"><span class="p-icon">' + icon('i-target') + '</span><h3>先提取，再核对</h3><p>合上答案的那几秒，才是记忆真正开始工作的时候。费力想起来，比轻松再看一遍更有价值。</p></div>' +
        '<div class="principle"><span class="p-icon">' + icon('i-refresh') + '</span><h3>短一点，常一点</h3><p>五分钟拆成两次，比一次练十分钟更容易留住。间隔会给记忆留下重新加固的机会。</p></div>' +
        '<div class="principle"><span class="p-icon">' + icon('i-shield') + '</span><h3>只和昨天的自己比</h3><p>成绩只保存在本机。这里没有排行榜，也不需要向任何人证明什么。</p></div>' +
      '</section>' +
      '<footer class="site-foot"><span class="foot-brand"><span class="brandmark">' + brandMark() + '</span>忆刻 · 记忆训练室</span><span>' + Yike.data.order.length + ' 种短练习 · 每天 ' + Yike.data.catOrder.length + ' 类各一项</span></footer>' +
    '</div>';
  }

  // ---------- stats ----------
  function radarSvg(cats) {
    const order = Yike.data.catOrder.map((cid) => ({
      key: cid,
      label: Yike.data.categories[cid].name.replace('记忆', '').replace('空间', '').replace('联想', '').replace('速度', '') || Yike.data.categories[cid].name
    }));
    const labels = Yike.data.catOrder.map((cid) => Yike.data.categories[cid].name.slice(0, 2));
    const cx = 110, cy = 110, R = 72;
    const point = (i, r) => {
      const a = -Math.PI / 2 + i * (Math.PI * 2 / Yike.data.catOrder.length);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    };
    let grids = '';
    [0.25, 0.5, 0.75, 1].forEach((lvl) => {
      const pts = order.map((_, i) => point(i, R * lvl).map((n) => n.toFixed(1)).join(',')).join(' ');
      grids += '<polygon class="radar-grid" points="' + pts + '"/>';
    });
    let axes = '';
    order.forEach((_, i) => {
      const p = point(i, R);
      axes += '<line class="radar-axis" x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>';
    });
    const vals = order.map((o) => Math.max(0, Math.min(100, Number(cats[o.key].value) || 0)));
    const hasData = vals.some((v) => v > 0);
    let shape = '';
    if (hasData) {
      const pts = vals.map((v, i) => point(i, R * v / 100).map((n) => n.toFixed(1)).join(',')).join(' ');
      shape += '<polygon class="radar-poly" points="' + pts + '"/>';
      vals.forEach((v, i) => {
        const p = point(i, R * v / 100);
        shape += '<circle class="radar-dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.7"/>';
      });
    }
    let labelHtml = '';
    order.forEach((o, i) => {
      const p = point(i, R + 22);
      labelHtml += '<text class="radar-label" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 3).toFixed(1) + '" text-anchor="middle">' + labels[i] + '</text>';
    });
    return '<svg viewBox="0 0 220 220" role="img" aria-label="' + Yike.data.catOrder.length + ' 类能力雷达图">' +
      '<defs><radialGradient id="radarFill" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="rgba(91,92,226,.42)"/><stop offset="100%" stop-color="rgba(91,92,226,.10)"/></radialGradient></defs>' +
      grids + axes + shape + labelHtml +
      (hasData ? '' : '<text class="radar-empty" x="110" y="112" text-anchor="middle">还没有足够的数据</text>') +
    '</svg>';
  }

  function lineChart(range) {
    const span = Math.max(7, Math.min(90, Number(range) || 14));
    const days = store.activity(span);
    const W = 660, H = 214, L = 30, R = 14, T = 18, B = 28;
    const iw = W - L - R, ih = H - T - B;
    const x = (i) => L + iw * (i / (days.length - 1));
    const y = (v) => T + (1 - v / 100) * ih;
    let grid = '';
    [0, 25, 50, 75, 100].forEach((v) => {
      grid += '<line class="chart-grid" x1="' + L + '" y1="' + y(v).toFixed(1) + '" x2="' + (W - R) + '" y2="' + y(v).toFixed(1) + '"/>';
      grid += '<text class="chart-axis-label" x="' + (L - 8) + '" y="' + (y(v) + 3).toFixed(1) + '" text-anchor="end">' + v + '</text>';
    });
    let xlabels = '';
    days.forEach((d, i) => {
      if (i === 0 || i === 3 || i === 6 || i === 9 || i === days.length - 1) {
        xlabels += '<text class="chart-axis-label" x="' + x(i).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(d.label) + '</text>';
      }
    });
    let path = '';
    let started = false;
    let prev = null;
    let dots = '';
    days.forEach((d, i) => {
      if (d.avg == null) { prev = null; return; }
      const px = x(i), py = y(d.avg);
      path += (prev ? ' L' : ' M') + px.toFixed(1) + ' ' + py.toFixed(1);
      prev = [px, py];
      dots += '<circle class="chart-dot' + (i === days.length - 1 ? ' is-today' : '') + '" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3"/>';
      started = true;
    });
    if (!started) {
      return '<div class="chart-wrap"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="分数走势">' + grid + xlabels +
        '<text class="chart-empty-note" x="' + (W / 2) + '" y="' + (T + ih / 2) + '" text-anchor="middle">还没有足够的记录，完成一次训练后这里会出现走势。</text></svg></div>';
    }
    return '<div class="chart-wrap"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="分数走势">' + grid + xlabels +
      '<path class="chart-line" d="' + path.trim() + '"/>' + dots + '</svg></div>';
  }

  // ---------- training calendar ----------
  const CAL_DAYS = 35;

  function daySessions(key) {
    return store.state.sessions.filter((s) => store.dateKey(s.ts) === key);
  }

  function calDayLabel(day) {
    const today = store.dateKey();
    const yesterday = store.dateKey(store.addDays(new Date(), -1));
    if (day.key === today) return '今天 · ' + (day.date.getMonth() + 1) + '月' + day.date.getDate() + '日';
    if (day.key === yesterday) return '昨天 · ' + (day.date.getMonth() + 1) + '月' + day.date.getDate() + '日';
    return (day.date.getMonth() + 1) + '月' + day.date.getDate() + '日 · 周' + '日一二三四五六'[day.date.getDay()];
  }

  function calDetailHtml(day) {
    if (!day) return '';
    if (!day.count) {
      return '<div class="cal-detail is-empty"><p class="cal-detail-date">' + esc(calDayLabel(day)) + '</p><p class="cal-detail-note">这一天没有练习。空着也是记录的一部分。</p></div>';
    }
    const list = daySessions(day.key);
    const rows = list.map((s) => {
      const ex = Yike.data.exercises[s.type];
      return '<div class="cal-detail-item"><i style="background:' + ex.accent + '"></i><span>' + esc(ex.name) + '</span><b>' + s.score + '</b></div>';
    }).join('');
    return '<div class="cal-detail">' +
      '<p class="cal-detail-date">' + esc(calDayLabel(day)) + '</p>' +
      '<div class="cal-detail-score"><strong>' + (day.avg == null ? '—' : day.avg) + '</strong><span>平均分 / 100</span></div>' +
      '<div class="cal-detail-meta"><span>' + day.count + ' 次练习</span><span>' + esc(ui.formatMinutes(day.minutes)) + '</span></div>' +
      '<div class="cal-detail-list">' + rows + '</div>' +
    '</div>';
  }

  function calendarSection() {
    const days = store.activity(CAL_DAYS);
    const todayKey = store.dateKey();
    const pad = (days[0].date.getDay() + 6) % 7;
    let cells = '';
    for (let i = 0; i < pad; i++) cells += '<span class="cal-cell is-blank" aria-hidden="true"></span>';
    days.forEach((d) => {
      const lvl = Math.min(4, d.count);
      const cls = 'cal-cell lvl-' + lvl + (d.count ? ' has' : '') + (d.key === todayKey ? ' is-today' : '');
      cells += '<button class="' + cls + '" type="button" data-cal="' + d.key + '" aria-label="' + esc(calDayLabel(d)) + '，' + d.count + ' 次练习">' + d.date.getDate() + '</button>';
    });
    const trained = days.filter((d) => d.count).length;
    const minutes = days.reduce((a, d) => a + d.minutes, 0);
    let run = 0;
    let best = 0;
    days.forEach((d) => { run = d.count ? run + 1 : 0; best = Math.max(best, run); });
    const weeks = ['一', '二', '三', '四', '五', '六', '日'].map((w) => '<span>' + w + '</span>').join('');
    const legend = [0, 1, 2, 3, 4].map((l) => '<i class="cal-swatch lvl-' + l + '"></i>').join('');
    const today = days[days.length - 1];
    const latest = days.slice().reverse().find((d) => d.count) || today;
    const lastIdx = days.slice().reverse().findIndex((d) => d.count);
    const gapDays = lastIdx === -1 ? null : lastIdx;
    const total = days.reduce((a, d) => a + d.count, 0);
    const avgMin = total ? Math.round(minutes / total) : 0;
    const note = gapDays === null
      ? '还没有开始。今天的空格，正等着被填上。'
      : (gapDays === 0 ? '今天已经来过。' : '最近一次练习在 ' + (gapDays === 1 ? '昨天' : gapDays + ' 天前') + '。') +
        (total ? ' 这 35 天里，每次平均 ' + avgMin + ' 分钟。' : '');
    return '<section class="stat-card cal-card span-12">' +
      '<div class="panel-head"><h3>训练日历</h3><span class="panel-cap">最近 ' + CAL_DAYS + ' 天</span></div>' +
      '<div class="cal-layout">' +
        '<div class="cal-main">' +
          '<div class="cal-weekdays">' + weeks + '</div>' +
          '<div class="cal-grid" id="calGrid">' + cells + '</div>' +
          '<div class="cal-legend"><span>少</span>' + legend + '<span>多</span></div>' +
        '</div>' +
        '<div class="cal-side">' +
          '<div class="cal-figures">' +
            '<div><strong>' + trained + '</strong><span>训练天数</span></div>' +
            '<div><strong>' + (minutes ? Math.round(minutes) : 0) + '</strong><span>累计分钟</span></div>' +
            '<div><strong>' + best + '</strong><span>最长连续</span></div>' +
          '</div>' +
          '<p class="cal-note">' + esc(note) + '</p>' +
          '<div id="calDetail" class="cal-detail-wrap">' + calDetailHtml(latest) + '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function viewStats() {
    const empty = store.isEmpty();
    const skills = store.skills();
    const cats = store.catSkills();
    const index = store.memoryIndex();
    const tier = ui.tierForScore(index);
    const todayS = store.todaySessions();
    const week = store.weeklySummary();
    const rangeDays = viewState.range;

    const cov = Yike.data.catOrder.map((cid) => {
      const c = cats[cid];
      const v = Math.max(0, Math.min(100, Number(c.value) || 0));
      return '<div class="cov-row" style="--cat-accent:' + c.accent + '"><span>' + esc(c.name) + '</span><span class="bar"><i style="width:' + v + '%"></i></span><b>' + v + '</b></div>';
    }).join('');

    const legend = Yike.data.catOrder.map((cid) => {
      const c = cats[cid];
      return '<div class="sig-line" style="--cat-accent:' + c.accent + '"><span><i></i>' + esc(c.name) + '</span><b>' + (Number(c.value) || 0) + '<small>/100</small></b></div>';
    }).join('');

    const skillRows = Yike.data.order.map((type) => {
      const ex = Yike.data.exercises[type];
      const s = skills[type];
      const v = Math.max(0, Math.min(100, Number(s.value) || 0));
      return '<button class="skill-row" type="button" data-skill="' + ex.id + '" style="--cat-accent:' + ex.accent + '">' +
        '<span class="skill-icon" style="--accent:' + ex.accent + ';--tint:' + ex.tint + '">' + icon(ex.icon) + '</span>' +
        '<span class="skill-name">' + esc(ex.name) + '<small>' + esc(ex.tag) + '</small></span>' +
        '<span class="skill-bar"><i style="width:' + v + '%"></i></span>' +
        '<span class="skill-value">' + (s.value ? esc(s.display) : '—') + '</span>' +
      '</button>';
    }).join('');

    const bests = Yike.data.order.map((type) => {
      const ex = Yike.data.exercises[type];
      const b = store.bestOf(type);
      return '<div class="best-row">' +
        '<span class="best-icon" style="--accent:' + ex.accent + ';--tint:' + ex.tint + '">' + icon(ex.icon) + '</span>' +
        '<span class="best-label">' + esc(ex.name) + '<small>' + esc(b ? ex.tag : '尚未开始') + '</small></span>' +
        '<span class="best-value">' + (b ? esc(metricText(type, b)) + ' <em>' + b.score + '分</em>' : '— <em>未开始</em>') + '</span>' +
      '</div>';
    }).join('');

    const since = Date.now() - rangeDays * 86400000;
    const recent = store.state.sessions.filter((s) => s.ts >= since).slice(0, 6);
    const history = recent.length ? recent.map((s) => {
      const ex = Yike.data.exercises[s.type];
      return '<div class="history-row"><span class="history-dot" style="background:' + ex.accent + '"></span>' +
        '<span class="history-main"><strong>' + esc(ex.name) + '</strong><small>' + esc(ui.relativeDay(s.ts)) + ' · ' + esc(durationText(s.duration)) + '</small></span>' +
        '<span class="history-score">' + s.score + '<small>分</small></span></div>';
    }).join('') : '<div class="empty-inline">还没有训练记录。<br>从今天五分钟开始。</div>';

    const achievements = store.achievements();
    const unlocked = achievements.filter((a) => a.unlocked).length;
    const achi = achievements.map((a) => '<div class="achievement ' + (a.unlocked ? 'unlocked' : 'locked') + '">' +
      '<span class="achi-icon">' + icon(a.unlocked ? a.icon : 'i-lock') + '</span>' +
      '<div><strong>' + esc(a.name) + '</strong><small>' + esc(a.desc) + '</small></div></div>').join('');

    return '<div class="view">' +
      '<div class="page-head"><div><p class="page-date">' + esc(ui.dateLabel()) + '</p><h1>数据</h1><p class="page-sub">这些记录只属于你。它们不用于比较，只用来看看自己最近走到了哪里。</p></div><span class="head-aside">' + store.sessionCount() + ' 次练习</span></div>' +
      '<div class="stats-grid">' +
        '<section class="stat-card index-card span-5">' +
          '<div class="panel-head"><h3>记忆指数</h3><span class="panel-cap">' + Yike.data.catOrder.length + ' 类平均</span></div>' +
          '<div class="index-value"><strong>' + index + '</strong><span class="of">/ 100</span></div>' +
          '<p class="index-caption">' + (empty ? '完成第一次训练后，这里会开始生长。' : '工作记忆 · 视觉空间 · 语言联想 · 专注速度 的平均值 · 当前 ' + tier.label) + '</p>' +
          (empty ? '<div class="index-empty">还没有任何记录。<br><button class="btn btn-light" type="button" data-daily>开始第一次练习</button></div>' : '<div class="coverage">' + cov + '</div>') +
        '</section>' +
        '<section class="stat-card signature-card span-7">' +
          '<div class="panel-head"><h3>记忆指纹</h3><span class="panel-cap">' + Yike.data.catOrder.length + ' 类能力</span></div>' +
          '<div class="sig-layout"><div class="sig-legend">' + legend + '</div><div class="sig-chart">' + radarSvg(cats) + '</div></div>' +
          '<span class="sig-foot">每一根轴是一类能力，取该类里练得最好的那一项。</span>' +
        '</section>' +
        calendarSection() +
        '<section class="stat-card chart-card span-7">' +
          '<div class="panel-head"><h3>分数走势</h3><div class="range-chips" role="group" aria-label="时间范围">' + rangeChips() + '</div></div>' +
          lineChart(rangeDays) +
          '<div class="chart-foot"><span class="legend-line"><i></i>每日平均分</span><span>本周平均 <b>' + (week.thisWeek.avg || '—') + '</b></span><span>今日 <b>' + todayS.length + '</b> 次</span></div>' +
        '</section>' +
        '<section class="stat-card span-5">' +
          '<div class="panel-head"><h3>' + Yike.data.order.length + ' 项明细</h3><span class="panel-cap">已练 ' + store.trainedCount() + ' / ' + Yike.data.order.length + '</span></div>' +
          '<div class="skill-list">' + skillRows + '</div>' +
        '</section>' +
        '<section class="stat-card bests-card span-5">' +
          '<div class="panel-head"><h3>个人最佳</h3><span class="panel-cap">保存在本机</span></div>' +
          '<div class="best-list">' + bests + '</div>' +
        '</section>' +
        '<section class="stat-card span-7">' +
          '<div class="panel-head"><h3>最近练习</h3><span class="panel-cap">共 ' + store.sessionCount() + ' 次</span></div>' +
          '<div class="history-list">' + history + '</div>' +
        '</section>' +
        '<section class="stat-card span-12">' +
          '<div class="panel-head"><h3>成就</h3><span class="panel-cap">' + unlocked + ' / ' + achievements.length + '</span></div>' +
          '<div class="achievements">' + achi + '</div>' +
        '</section>' +
      '</div>' +
      '<footer class="site-foot"><span class="foot-brand"><span class="brandmark">' + brandMark() + '</span>忆刻 · 记忆训练室</span><span>记录保存在本机 · 随时可以清空</span></footer>' +
    '</div>';
  }

  // ---------- day flow ----------
  function startDaily() {
    const progress = store.dailyProgress();
    const set = progress.set && progress.set.length ? progress.set : Yike.data.order.slice(0, 4);
    const pending = set.filter((t) => progress.done.indexOf(t) === -1);
    const queue = pending.length ? pending : set.slice();
    const base = pending.length ? progress.count : 0;
    let i = 0;
    function next() {
      if (i >= queue.length) { render(); return; }
      const type = queue[i];
      const last = i === queue.length - 1;
      Yike.games.open(type, {
        daily: { index: Math.min(3, base + i), total: set.length },
        hasNext: !last,
        nextName: last ? '' : exerciseName(queue[i + 1]),
        onNext: () => { i += 1; next(); },
        onClose: () => { render(); },
        onStats: () => { navigate('stats'); },
        onDailyComplete: () => { navigate('today'); }
      });
    }
    next();
  }

  // ---------- overlays ----------
  function openSettings() {
    const s = store.state.settings;
    const theme = s.theme || 'system';
    const seg = (value, label) => '<button class="seg-btn' + (theme === value ? ' is-on' : '') + '" type="button" data-theme-set="' + value + '" aria-pressed="' + (theme === value ? 'true' : 'false') + '">' + label + '</button>';
    const row = (key, title, desc, checked) => '<div class="setting-row"><div class="setting-copy"><strong>' + title + '</strong><small>' + desc + '</small></div>' +
      '<label class="switch"><input type="checkbox" data-setting="' + key + '"' + (checked ? ' checked' : '') + ' aria-label="' + title + '"><span></span></label></div>';
    ui.openOverlay({
      title: '设置',
      subtitle: '训练体验、外观与本地数据',
      content:
        '<div class="settings-group">' +
          '<div class="setting-row setting-row--stack"><div class="setting-copy"><strong>外观</strong><small>跟随系统，或固定浅色 / 深色。</small></div>' +
          '<div class="segmented" role="group" aria-label="外观">' + seg('system', '跟随系统') + seg('light', '浅色') + seg('dark', '深色') + '</div></div>' +
        '</div>' +
        '<div class="settings-group">' +
          row('sound', '音效', '轻音提示，可以在训练中随时关闭。', s.sound) +
          '<div class="setting-row setting-row--stack"><div class="setting-copy"><strong>音效音量</strong><small>拖动滑块调整提示音大小。</small></div>' +
          '<div class="volume-row"><input class="volume-range" type="range" min="0" max="100" step="5" value="' + Math.round((s.soundVolume == null ? 0.8 : s.soundVolume) * 100) + '" data-sound-volume aria-label="音效音量"><output class="volume-value" data-sound-value>' + Math.round((s.soundVolume == null ? 0.8 : s.soundVolume) * 100) + '%</output></div></div>' +
          row('haptics', '触感反馈', '支持的设备上，会有很轻的振动。', s.haptics) +
          row('reduceMotion', '减少动态效果', '关闭彩纸、环形和过渡动画。', s.reduceMotion) +
        '</div>' +
        '<div class="settings-group">' +
          '<button class="settings-action" type="button" data-backup-export><span>' + icon('i-download') + '导出备份</span><span class="chev">' + icon('i-chevron-right') + '</span></button>' +
          '<button class="settings-action" type="button" data-backup-import><span>' + icon('i-upload') + '从备份恢复</span><span class="chev">' + icon('i-chevron-right') + '</span></button>' +
          '<input type="file" id="backupFile" accept=".json,application/json" hidden>' +
        '</div>' +
        '<div class="settings-group">' +
          '<button class="settings-action" type="button" data-info><span>' + icon('i-book') + '训练说明</span><span class="chev">' + icon('i-chevron-right') + '</span></button>' +
          '<button class="settings-action danger" type="button" data-reset><span>' + icon('i-trash') + '清空全部记录</span><span class="chev">' + icon('i-chevron-right') + '</span></button>' +
        '</div>' +
        '<p class="settings-note">记录保存在当前浏览器。换设备或清理浏览器数据前，先导出一份备份，之后在这台或另一台设备上恢复。</p>' +
        '<div class="settings-foot"><span class="shield">' + icon('i-shield') + '只在本机</span><span>忆刻 ' + esc(appVersion()) + '</span></div>',
      onMount(el, close) {
        $$('[data-setting]', el).forEach((input) => {
          input.addEventListener('change', () => {
            const key = input.dataset.setting;
            const opts = {};
            opts[key] = input.checked;
            store.updateSettings(opts);
            if (key === 'sound') ui.sound.setEnabled(input.checked);
            if (key === 'reduceMotion') ui.toast(input.checked ? '已减少动态效果' : '已恢复动态效果');
          });
        });
        const vol = $('[data-sound-volume]', el);
        if (vol) {
          const out = $('[data-sound-value]', el);
          const sync = (commit) => {
            const v = Math.max(0, Math.min(1, Number(vol.value) / 100));
            if (out) out.textContent = Math.round(v * 100) + '%';
            vol.style.setProperty('--vol', String(Math.round(v * 100)));
            ui.sound.setVolume(v);
            if (commit) store.updateSettings({ soundVolume: v });
          };
          vol.addEventListener('input', () => sync(false));
          vol.addEventListener('change', () => { sync(true); ui.sound.tap(2); });
          sync(false);
        }
        $$('[data-theme-set]', el).forEach((btn) => {
          btn.addEventListener('click', () => {
            const choice = btn.dataset.themeSet;
            store.updateSettings({ theme: choice });
            applyTheme(choice);
            $$('[data-theme-set]', el).forEach((other) => {
              const on = other === btn;
              other.classList.toggle('is-on', on);
              other.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            ui.haptic();
          });
        });
        const exp = el.querySelector('[data-backup-export]');
        if (exp) exp.onclick = exportBackup;
        const imp = el.querySelector('[data-backup-import]');
        const file = el.querySelector('#backupFile');
        if (imp && file) {
          imp.onclick = () => file.click();
          file.addEventListener('change', () => {
            const picked = file.files && file.files[0];
            if (!picked) return;
            close();
            readBackup(picked);
          });
        }
        const info = el.querySelector('[data-info]');
        if (info) info.onclick = () => { close(); openInfo(); };
        const reset = el.querySelector('[data-reset]');
        if (reset) reset.onclick = () => { close(); confirmReset(); };
      }
    });
  }

  function exportBackup() {
    try {
      const data = store.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '忆刻-备份-' + store.dateKey() + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      ui.toast('备份已导出 · ' + data.sessions.length + ' 条记录', 'i-check');
    } catch (err) {
      ui.toast('导出失败，请再试一次');
    }
  }

  function readBackup(file) {
    if (file.size > 4 * 1024 * 1024) { ui.toast('文件太大，可能不是忆刻备份'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      let parsed = null;
      try {
        parsed = JSON.parse(text);
      } catch (err) {
        ui.toast('这不是忆刻备份：文件不是 JSON 格式', 'i-info');
        return;
      }
      const list = Array.isArray(parsed) ? parsed : (parsed && parsed.sessions);
      if (!Array.isArray(list)) { ui.toast('这不是忆刻备份：里面没有训练记录字段', 'i-info'); return; }
      if (!list.length) { ui.toast('这份备份里没有训练记录，暂时不需要恢复', 'i-info'); return; }
      const count = list.length;
      const current = store.sessionCount();
      ui.openOverlay({
        title: '从备份恢复？',
        subtitle: '备份中的记录会替换当前记录。',
        content: '<div class="backup-preview">' +
            '<div class="backup-row"><span>备份文件</span><strong>' + count + ' 条记录</strong></div>' +
            '<div class="backup-row"><span>当前设备</span><strong>' + current + ' 条记录</strong></div>' +
          '</div>' +
          '<p class="confirm-copy">恢复后，连续天数、最佳成绩与记忆指纹都会按备份重新计算。外观与音效设置保持不变。</p>' +
          '<div class="confirm-actions"><button class="btn btn-light" type="button" data-keep data-autofocus>取消</button><button class="btn btn-primary" type="button" data-restore>恢复备份</button></div>',
        onMount(el, close) {
          const keep = el.querySelector('[data-keep]');
          const go = el.querySelector('[data-restore]');
          if (keep) keep.onclick = () => { close(); render(); };
          if (go) go.onclick = () => {
            const result = store.importData(text);
            close();
            render();
            if (result.ok) ui.toast('已恢复 ' + result.count + ' 条记录', 'i-check');
            else ui.toast(result.error || '恢复失败，请检查文件');
          };
        }
      });
    };
    reader.onerror = () => ui.toast('读取文件失败');
    reader.readAsText(file);
  }

  function confirmReset() {
    ui.openOverlay({
      title: '清空全部训练记录？',
      subtitle: '这个动作无法撤回。',
      content: '<p class="confirm-copy">连续天数、个人最佳、记忆指纹与所有练习记录都会归零。设置会保留。</p>' +
        '<div class="confirm-actions"><button class="btn btn-light" type="button" data-keep data-autofocus>保留记录</button><button class="btn btn-primary danger" type="button" data-clear>清空</button></div>',
      onMount(el, close) {
        const keep = el.querySelector('[data-keep]');
        const clear = el.querySelector('[data-clear]');
        if (keep) keep.onclick = () => { close(); render(); };
        if (clear) clear.onclick = () => {
          store.resetSessions();
          close();
          render();
          ui.toast('记录已清空', 'i-check');
        };
      }
    });
  }

  function openInfo() {
    const groups = Yike.data.catOrder.map((cid) => {
      const cat = Yike.data.categories[cid];
      const items = Yike.data.byCategory(cid).map((type) => {
        const ex = Yike.data.exercises[type];
        return '<div class="info-item"><span class="info-num" style="--accent:' + ex.accent + ';--tint:' + ex.tint + '">' + icon(ex.icon) + '</span><div><h3>' + esc(ex.name) + '<small>' + esc(ex.level) + ' · 约 ' + Math.max(1, Math.round(ex.seconds / 60)) + ' 分钟</small></h3><p>' + esc(ex.intro[0] + ' ' + ex.intro[1]) + '</p></div></div>';
      }).join('');
      return '<div class="info-group"><div class="info-cat"><span class="cat-dot" style="background:' + cat.accent + '"></span>' + esc(cat.name) + '<small>' + esc(cat.short) + '</small></div>' + items + '</div>';
    }).join('');
    ui.openOverlay({
      title: '训练说明',
      subtitle: Yike.data.order.length + ' 种短练习，分成 ' + Yike.data.catOrder.length + ' 类能力。',
      content: '<div class="info-list">' + groups + '</div>' +
        '<p class="info-quote">忆刻不追求一次记住很多。它更在意你是否愿意每天回来，做一次短暂、专注的提取。分数只保存在这台设备上，用来和昨天的自己比较。</p>' +
        '<div class="settings-foot"><span class="shield">' + icon('i-shield') + '记录只在本机</span><span>约 6 分钟 / 天</span></div>'
    });
  }

  function rangeChips() {
    const opts = [[7, '近 7 天'], [30, '近 30 天'], [90, '近 90 天']];
    return opts.map((pair) => {
      const on = viewState.range === pair[0];
      return '<button class="chip chip--sm' + (on ? ' is-on' : '') + '" type="button" data-range="' + pair[0] + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + pair[1] + '</button>';
    }).join('');
  }

  function openSkillDetail(type) {
    const ex = Yike.data.exercises[type];
    if (!ex) return;
    const list = store.state.sessions.filter((s) => s.type === type).slice(0, 6);
    const best = store.bestOf(type);
    const rows = list.length ? list.map((s) =>
      '<div class="detail-row"><span>' + esc(ui.relativeDay(s.ts)) + ' · ' + esc(durationText(s.duration)) + '</span><b>' + s.score + '<small> 分</small></b></div>'
    ).join('') : '<p class="empty-inline">还没有这一项的记录。<br>练一次就会出现在这里。</p>';
    const avg = list.length ? Math.round(list.reduce((a, s) => a + s.score, 0) / list.length) : 0;
    ui.openOverlay({
      title: ex.name,
      subtitle: ex.tag + ' · ' + ex.level + ' · 约 ' + Math.max(1, Math.round(ex.seconds / 60)) + ' 分钟',
      content: '<div class="skill-detail" style="--accent:' + ex.accent + ';--tint:' + ex.tint + '">' +
        '<div class="detail-head"><span class="detail-icon">' + icon(ex.icon) + '</span><div><strong>' + (best ? '最佳 ' + esc(metricText(type, best)) : '还没有记录') + '</strong><small>' + esc(ex.description) + '</small></div></div>' +
        '<div class="detail-stats"><span>练过 <b>' + store.state.sessions.filter((s) => s.type === type).length + '</b> 次</span><span>近 6 次平均 <b>' + (avg || '—') + '</b></span></div>' +
        '<div class="detail-list">' + rows + '</div>' +
        '<button class="btn btn-primary btn-block" type="button" data-detail-start="' + type + '">' + icon('i-play') + '现在练一次</button>' +
      '</div>'
    });
  }
  // ---------- routing ----------
  let activeRoute = 'today';

  function routeFromHash() {
    const raw0 = (location.hash || '').split('?')[0].replace(/^#/, '');
    const raw = raw0.charAt(0) === '/' ? raw0.slice(1) : raw0;
    return ROUTES[raw] ? raw : '';
  }

  function currentRoute() {
    return routeFromHash() || activeRoute;
  }

  function render() {
    const route = activeRoute;
    const main = $('#main');
    if (!main) return;
    if (route === 'today') main.innerHTML = viewToday();
    else if (route === 'train') main.innerHTML = viewTrain();
    else main.innerHTML = viewStats();
    document.title = ROUTES[route] + ' · 忆刻';
    $$('[data-nav]').forEach((a) => {
      const active = a.getAttribute('data-nav') === route;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const chip = $('#topStreak');
    if (chip) chip.textContent = store.streak().count;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function announceRoute(focusMain) {
    ui.announce('已切换到' + ROUTES[activeRoute] + '页');
    if (focusMain) {
      const main = $('#main');
      if (main) { try { main.focus({ preventScroll: true }); } catch (err) { /* 老浏览器忽略 focus 参数 */ } }
    }
  }

  function navigate(route) {
    if (!ROUTES[route]) route = 'today';
    activeRoute = route;
    render();
    announceRoute(false);
    try {
      const target = '#/' + route;
      if (location.hash !== target) history.pushState({ route: route }, '', target);
    } catch (err) {
      /* 受限容器不允许改地址栏时，页面也已经切换过了 */
    }
  }

  function randomPool() {
    if (viewState.trainFilter !== 'all' && Yike.data.categories[viewState.trainFilter]) {
      return Yike.data.byCategory(viewState.trainFilter);
    }
    return Yike.data.order.slice();
  }

  function selectCalDay(key) {
    const days = store.activity(CAL_DAYS);
    const day = days.find((d) => d.key === key);
    if (!day) return;
    $$('#calGrid [data-cal]').forEach((el) => el.classList.toggle('is-selected', el.dataset.cal === key));
    const detail = $('#calDetail');
    if (detail) {
      detail.innerHTML = calDetailHtml(day);
      detail.classList.remove('is-in');
      void detail.offsetWidth;
      detail.classList.add('is-in');
    }
    ui.haptic();
  }

  // ---------- boot ----------
  function boot() {
    applyTheme(store.state.settings.theme || 'system');
    const initial = routeFromHash();
    if (initial) activeRoute = initial;
    try { history.replaceState({ route: activeRoute }, '', '#/' + activeRoute); } catch (err) { /* ignore */ }
    ui.sound.setEnabled(store.state.settings.sound);
    ui.sound.setVolume(store.state.settings.soundVolume);
    render();
    const bootEl = $('#boot');
    if (bootEl) {
      setTimeout(() => bootEl.classList.add('is-gone'), 120);
      setTimeout(() => bootEl.remove(), 560);
    }
  }

  window.addEventListener('hashchange', () => {
    const r = routeFromHash();
    if (r) activeRoute = r;
    render();
    announceRoute(true);
  });
  window.addEventListener('popstate', () => {
    const r = routeFromHash();
    if (r) activeRoute = r;
    render();
    announceRoute(true);
  });

  if (darkQuery) {
    const onScheme = () => {
      if ((store.state.settings.theme || 'system') === 'system') applyTheme('system');
    };
    if (darkQuery.addEventListener) darkQuery.addEventListener('change', onScheme);
    else if (darkQuery.addListener) darkQuery.addListener(onScheme);
  }

  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      e.preventDefault();
      navigate(nav.dataset.nav);
      return;
    }
    const filter = e.target.closest('[data-train-filter]');
    if (filter) {
      e.preventDefault();
      viewState.trainFilter = filter.dataset.trainFilter;
      render();
      return;
    }
    const range = e.target.closest('[data-range]');
    if (range) {
      e.preventDefault();
      viewState.range = Number(range.dataset.range) || 30;
      render();
      return;
    }
    const random = e.target.closest('[data-random]');
    if (random) {
      e.preventDefault();
      const pool = randomPool();
      Yike.games.open(pool[Math.floor(Math.random() * pool.length)], { onClose: render });
      return;
    }
    const skill = e.target.closest('[data-skill]');
    if (skill) {
      e.preventDefault();
      openSkillDetail(skill.dataset.skill);
      return;
    }
    const detailStart = e.target.closest('[data-detail-start]');
    if (detailStart) {
      e.preventDefault();
      const type = detailStart.dataset.detailStart;
      ui.closeOverlay();
      setTimeout(() => Yike.games.open(type, { onClose: render }), 150);
      return;
    }

    const open = e.target.closest('[data-open]');
    if (open) {
      e.preventDefault();
      if (open.getAttribute('data-open') === 'settings') openSettings();
      else openInfo();
      return;
    }
    const drill = e.target.closest('[data-drill]');
    if (drill) {
      e.preventDefault();
      Yike.games.open(drill.dataset.drill, { onClose: render });
      return;
    }
    const daily = e.target.closest('[data-daily]');
    if (daily) {
      e.preventDefault();
      startDaily();
      return;
    }
    const go = e.target.closest('[data-go]');
    if (go) {
      e.preventDefault();
      navigate(go.dataset.go);
      return;
    }
    const focus = e.target.closest('[data-focus]');
    if (focus) {
      e.preventDefault();
      Yike.games.open(focus.dataset.focus, { onClose: render });
      return;
    }
    const cell = e.target.closest('[data-cal]');
    if (cell) {
      e.preventDefault();
      selectCalDay(cell.dataset.cal);
    }
  });

  Yike.navigate = navigate;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
