/* 忆刻 · nine short memory drills */
(function () {
  const Yike = (window.Yike = window.Yike || {});
  const ui = Yike.ui;
  const $ = ui.$;
  const $$ = ui.$$;
  const esc = ui.esc;
  const icon = ui.icon;

  let current = null;

  // 舞台级反馈：命中/失误时给整个练习区一个轻微的整体回馈
  function stageFlash(kind) {
    const body = document.getElementById('drillBody');
    if (!body) return;
    const cls = kind === 'good' ? 'is-flash-good' : 'is-flash-bad';
    body.classList.remove('is-flash-good', 'is-flash-bad');
    // 强制重排，保证连续两次同向反馈也能重放动画
    void body.offsetWidth;
    body.classList.add(cls);
    setTimeout(() => body.classList.remove(cls), 520);
  }
  if (ui && ui.sound) {
    const rawCorrect = ui.sound.correct;
    const rawWrong = ui.sound.wrong;
    if (typeof rawCorrect === 'function') {
      ui.sound.correct = function () { stageFlash('good'); return rawCorrect.apply(ui.sound, arguments); };
    }
    if (typeof rawWrong === 'function') {
      ui.sound.wrong = function () { stageFlash('bad'); return rawWrong.apply(ui.sound, arguments); };
    }
  }

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function sample(list, n) { return shuffle(list).slice(0, n); }
  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec));
    if (sec < 60) return sec + ' 秒';
    return Math.floor(sec / 60) + ' 分 ' + (sec % 60) + ' 秒';
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function clockText(sec) { return Math.floor(sec / 60) + ':' + pad2(sec % 60); }
  function pct(v) { return Math.round(v * 100) + '%'; }

  function makeCtl() {
    const timers = new Set();
    const intervals = new Set();
    return {
      timeout(fn, ms) {
        const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
        timers.add(id);
        return id;
      },
      interval(fn, ms) {
        const id = setInterval(fn, ms);
        intervals.add(id);
        return id;
      },
      dispose() {
        timers.forEach((id) => clearTimeout(id));
        intervals.forEach((id) => clearInterval(id));
        timers.clear(); intervals.clear();
      }
    };
  }

  function clearKeyHandler() {
    if (current && current.keyHandler) {
      document.removeEventListener('keydown', current.keyHandler);
      current.keyHandler = null;
    }
  }
  function setKeyHandler(fn) {
    clearKeyHandler();
    if (fn && current) {
      current.keyHandler = fn;
      document.addEventListener('keydown', fn);
    }
  }

  function updateSoundButton() {
    const btn = $('#drillSound');
    if (!btn) return;
    const on = Yike.store.state.settings.sound;
    btn.setAttribute('aria-label', on ? '关闭音效' : '打开音效');
    btn.setAttribute('aria-pressed', on ? 'false' : 'true');
    const use = btn.querySelector('use');
    if (use) use.setAttribute('href', on ? '#i-sound' : '#i-mute');
  }

  function setHeader(roundText, pctValue) {
    const r = $('#drillRound'); if (r) r.textContent = roundText || '';
    const p = $('#drillProgress'); if (p) p.style.width = Math.max(0, Math.min(100, pctValue || 0)) + '%';
  }

  function bestLine(type) {
    const best = Yike.store.bestOf(type);
    if (!best) return '';
    const skill = Yike.store.skillOf(type);
    return '个人最佳 · ' + skill.display;
  }

  function renderIntro() {
    const type = current.type;
    const ex = Yike.data.exercises[type];
    const cat = Yike.data.categories[ex.cat];
    const bl = bestLine(type);
    setHeader('', 0);
    const lvl = Yike.data.levelOf(type, Yike.store.state.settings.levels[type]);
    current.level = lvl;
    const steps = ex.intro.map((s, i) => '<li><i>' + (i + 1) + '</i><span>' + esc(s) + '</span></li>').join('');
    const levelBtns = Yike.data.LEVEL_IDS.map((id) =>
      '<button class="seg-btn' + (id === lvl ? ' is-on' : '') + '" type="button" data-level="' + id + '" aria-pressed="' + (id === lvl) + '">' + esc(Yike.data.levels[id].name) + '</button>'
    ).join('');
    $('#drillBody').innerHTML =
      '<div class="game-intro" style="--accent:' + ex.accent + ';--tint:' + ex.tint + '">' +
        '<div class="intro-glyph">' + ui.glyph(type) + '</div>' +
        '<div class="intro-tags"><span class="intro-tag">' + esc(ex.tag) + '</span></div>' +
        '<h2>' + esc(ex.name) + '</h2>' +
        '<p class="intro-copy">' + esc(ex.description) + '</p>' +
        '<ul class="intro-steps">' + steps + '</ul>' +
        '<div class="intro-levels">' +
          '<span class="intro-levels-label">难度</span>' +
          '<div class="segmented" role="group" aria-label="难度选择">' + levelBtns + '</div>' +
          '<p class="intro-level-desc">' + esc(Yike.data.levels[lvl].desc) + '</p>' +
        '</div>' +
        '<div class="game-actions"><button class="btn btn-primary" type="button" id="startBtn">' + icon('i-play') + '开始训练</button></div>' +
        '<p class="game-note">' + (bl ? esc(bl) + ' · ' : '') + '约 ' + Math.round(ex.seconds / 60 * 10) / 10 + ' 分钟 · 属于「' + esc(cat.name) + '」 · 成绩只保存在本机</p>' +
      '</div>';
    current.phase = 'intro';
    $$('.seg-btn[data-level]').forEach((chip) => {
      chip.onclick = () => {
        const id = chip.dataset.level;
        current.level = id;
        const next = Object.assign({}, Yike.store.state.settings.levels);
        next[type] = id;
        Yike.store.updateSettings({ levels: next });
        $$('.seg-btn[data-level]').forEach((c) => {
          const on = c === chip;
          c.classList.toggle('is-on', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        const desc = $('.intro-level-desc');
        if (desc) desc.textContent = Yike.data.levels[id].desc;
        ui.sound.tap(1);
      };
    });
    const btn = $('#startBtn');
    if (btn) btn.onclick = () => startGame(type);
    if (btn) setTimeout(() => btn.focus(), 60);
  }

  function startGame(type) {
    const startedEx = Yike.data.exercises[type];
    current.phase = 'playing';
    current.startedAt = Date.now();
    if (current.ctl) current.ctl.dispose();
    current.ctl = makeCtl();
    clearKeyHandler();
    setHeader('准备', 0);
    if (startedEx) ui.announce(startedEx.name + ' 开始训练');
    ui.sound.start();
    if (type === 'digit') startDigit('forward');
    else if (type === 'reverse') startDigit('reverse');
    else if (type === 'direction') startDirection();
    else if (type === 'tone') startTone();
    else if (type === 'pattern') startPattern();
    else if (type === 'spatial') startSpatial();
    else if (type === 'color') startColor();
    else if (type === 'pairs') startPairs();
    else if (type === 'words') startWords();
    else if (type === 'associates') startAssociates();
    else if (type === 'chain') startChain();
    else if (type === 'schulte') startSchulte();
    else if (type === 'nback') startNback();
    else if (type === 'stroop') startStroop();
    else if (type === 'react') startReact();
    else if (type === 'track') startTrack();
    else if (type === 'addup') startAddup();
    else if (type === 'sentence') startSentence();
    else if (type === 'position') startPosition();
    else if (type === 'rotate') startRotate();
    else if (type === 'diff') startDiff();
    else if (type === 'gseq') startGseq();
    else if (type === 'occlude') startOcclude();
    else if (type === 'sort') startSort();
    else if (type === 'idiom') startIdiom();
    else if (type === 'antonym') startAntonym();
    else if (type === 'category') startCategory();
    else if (type === 'pairup') startPairup();
    else if (type === 'dual') startDual();
    else if (type === 'disturb') startDisturb();
    else if (type === 'rhythm') startRhythm();
    else if (type === 'colorlight') startColorlight();
    else if (type === 'glance') startGlance();
    else if (type === 'switch') startSwitch();
    else if (type === 'timeest') startTimeest();
    else if (type === 'countest') startCountest();
  }

  // ---------------- digit / reverse ----------------
  function startDigit(mode) {
    const ctl = current.ctl;
    const isReverse = mode === 'reverse';
    const type = isReverse ? 'reverse' : 'digit';
    const diff = Yike.data.diffOf(type, current.level);
    const rounds = diff.rounds || 5;
    const perMs = diff.perMs || 720;
    let span = diff.start || (isReverse ? 3 : 4), round = 0, correct = 0, bestSpan = 0;

    function finish() {
      const base = isReverse ? 2 : 3;
      const score = Math.max(0, Math.min(100, Math.round(Math.max(0, bestSpan - base) / 7 * 80 + (correct / rounds) * 20)));
      finishGame(type, {
        score,
        metric: { span: bestSpan, rounds, correct },
        details: [
          { label: '最长跨度', value: bestSpan ? bestSpan + ' 位' : '未完成' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }

    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', ((round - 1) / rounds) * 100);
      const seq = [];
      for (let i = 0; i < span; i++) {
        let d = Math.floor(Math.random() * 10);
        while (i >= 2 && d === seq[i - 1] && d === seq[i - 2]) d = Math.floor(Math.random() * 10);
        seq.push(d);
      }
      showSequence(seq);
    }

    function showSequence(seq) {
      $('#drillBody').innerHTML =
        '<div class="digit-stage">' +
          '<p class="stage-status">' + (isReverse ? '记住这串数字，稍后倒着输入' : '记住这串数字') + '</p>' +
          '<p class="stage-sub" id="digitSub">' + seq.length + ' 位 · 逐个出现</p>' +
          '<div class="digit-display" aria-live="polite"><span class="digit-countdown">准备</span></div>' +
        '</div>';
      const disp = $('.digit-display');
      const sub = $('#digitSub');
      let i = 0;
      function step() {
        if (i >= seq.length) {
          disp.innerHTML = '<span class="digit-countdown">·</span>';
          ctl.timeout(() => inputStage(seq), 420);
          return;
        }
        disp.innerHTML = '<span class="digit-char">' + seq[i] + '</span>';
        sub.textContent = '第 ' + (i + 1) + ' 位 / 共 ' + seq.length + ' 位';
        ui.sound.tap(i);
        i += 1;
        ctl.timeout(step, perMs);
      }
      ctl.timeout(step, 650);
    }

    function inputStage(seq) {
      const answer = isReverse ? seq.slice().reverse() : seq;
      let input = '';
      $('#drillBody').innerHTML =
        '<div class="digit-stage">' +
          '<p class="stage-status">' + (isReverse ? '倒着输入，最后出现的写在最前' : '按原来的顺序输入') + '</p>' +
          '<p class="stage-sub">' + span + ' 位 · 也可以用键盘数字</p>' +
          '<div class="digit-slots" id="digitSlots" style="grid-template-columns:repeat(' + span + ',1fr)"></div>' +
          '<div class="keypad">' +
            [1,2,3,4,5,6,7,8,9].map((n) => '<button class="key" type="button" data-key="' + n + '">' + n + '</button>').join('') +
            '<span class="key is-blank"></span>' +
            '<button class="key" type="button" data-key="0">0</button>' +
            '<button class="key" type="button" data-key="del" aria-label="删除一位">' + icon('i-backspace') + '</button>' +
          '</div>' +
          '<div class="digit-feedback" id="digitFeedback"></div>' +
          '<button class="btn btn-primary key-submit" type="button" id="digitSubmit" disabled>确认</button>' +
        '</div>';
      const slots = $('#digitSlots');
      const feedback = $('#digitFeedback');
      const submit = $('#digitSubmit');
      function paint() {
        let h = '';
        for (let k = 0; k < span; k++) {
          const cls = k < input.length ? 'digit-slot filled' : (k === input.length ? 'digit-slot active' : 'digit-slot');
          h += '<div class="' + cls + '">' + (k < input.length ? input[k] : '') + '</div>';
        }
        slots.innerHTML = h;
        submit.disabled = input.length !== span;
      }
      function press(key) {
        if (current.phase !== 'playing') return;
        if (key === 'del') input = input.slice(0, -1);
        else if (input.length < span) input += key;
        paint();
      }
      $$('.key[data-key]').forEach((b) => b.addEventListener('click', () => press(b.dataset.key)));
      function check() {
        if (input.length !== span) return;
        clearKeyHandler();
        submit.disabled = true;
        if (input === answer.join('')) {
          correct += 1;
          bestSpan = Math.max(bestSpan, span);
          feedback.className = 'digit-feedback good';
          feedback.textContent = '正确。下一轮会多一位。';
          ui.sound.correct();
          ui.haptic(10);
          span += 1;
          ctl.timeout(nextRound, 950);
        } else {
          feedback.className = 'digit-feedback bad';
          feedback.textContent = '正确顺序是 ' + answer.join(' ') + '。这一轮不扣分，继续。';
          ui.sound.wrong();
          ui.haptic([20, 40, 20]);
          ctl.timeout(nextRound, 1800);
        }
      }
      submit.onclick = check;
      setKeyHandler((e) => {
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); press(e.key); }
        else if (e.key === 'Backspace') { e.preventDefault(); press('del'); }
        else if (e.key === 'Enter') { e.preventDefault(); check(); }
      });
      paint();
    }

    nextRound();
  }

  // ---------------- pattern ----------------
  function startPattern() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('pattern', current.level);
    const rounds = diff.rounds || 5;
    const perMs = diff.perMs || 760;
    let span = diff.start || 3, round = 0, correct = 0, bestSpan = 0;

    function finish() {
      const score = Math.max(0, Math.min(100, Math.round(Math.max(0, bestSpan - 2) / 7 * 80 + (correct / rounds) * 20)));
      finishGame('pattern', {
        score,
        metric: { span: bestSpan, rounds, correct },
        details: [
          { label: '最长序列', value: bestSpan ? bestSpan + ' 步' : '未完成' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }

    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', ((round - 1) / rounds) * 100);
      const seq = [];
      for (let i = 0; i < span; i++) {
        let c = Math.floor(Math.random() * 9);
        while (i > 0 && c === seq[i - 1]) c = Math.floor(Math.random() * 9);
        seq.push(c);
      }
      playSequence(seq);
    }

    function playSequence(seq) {
      let dots = '';
      for (let i = 0; i < seq.length; i++) dots += '<i></i>';
      $('#drillBody').innerHTML =
        '<div class="pattern-stage">' +
          '<p class="stage-status">看光点依次亮起</p>' +
          '<p class="stage-sub">' + seq.length + ' 步 · 记住位置和顺序</p>' +
          '<div class="pattern-grid">' + Array.from({ length: 9 }, (_, i) => '<button class="ptile" type="button" data-cell="' + i + '" aria-label="方块 ' + (i + 1) + '" disabled></button>').join('') + '</div>' +
          '<div class="pattern-dots" id="patDots">' + dots + '</div>' +
        '</div>';
      const tiles = $$('.ptile');
      let accepting = false;
      let input = [];
      const dotEls = $$('#patDots i');

      seq.forEach((cell, i) => {
        ctl.timeout(() => {
          tiles[cell].classList.add('lit');
          ui.sound.tap(i);
          ctl.timeout(() => tiles[cell].classList.remove('lit'), 520);
        }, 600 + i * perMs);
      });

      ctl.timeout(() => {
        tiles.forEach((t) => { t.disabled = false; });
        accepting = true;
        const st = $('.stage-status'); if (st) st.textContent = '轮到你了，按顺序点亮';
        const sub = $('.stage-sub'); if (sub) sub.textContent = '共 ' + seq.length + ' 步';
      }, 600 + seq.length * perMs + 200);

      tiles.forEach((tile) => {
        tile.addEventListener('click', () => {
          if (!accepting || current.phase !== 'playing') return;
          const cell = Number(tile.dataset.cell);
          if (cell === seq[input.length]) {
            input.push(cell);
            tile.classList.add('lit');
            ui.sound.tap(input.length - 1);
            ui.haptic(6);
            if (dotEls[input.length - 1]) dotEls[input.length - 1].classList.add('on');
            ctl.timeout(() => tile.classList.remove('lit'), 260);
            if (input.length === seq.length) {
              accepting = false;
              correct += 1;
              bestSpan = Math.max(bestSpan, span);
              span += 1;
              const st = $('.stage-status'); if (st) st.textContent = '很好。下一轮会多一步。';
              ui.sound.correct();
              ctl.timeout(nextRound, 950);
            }
          } else {
            accepting = false;
            tile.classList.add('miss');
            ui.sound.wrong();
            ui.haptic([20, 40, 20]);
            const st = $('.stage-status'); if (st) st.textContent = '顺序断了，看看完整的序列。';
            ctl.timeout(() => {
              tile.classList.remove('miss');
              flash(seq, 0, () => ctl.timeout(nextRound, 300));
            }, 520);
          }
        });
      });

      function flash(list, idx, done) {
        if (idx >= list.length) return done();
        const t = tiles[list[idx]];
        t.classList.add('lit');
        ui.sound.tap(idx);
        ctl.timeout(() => {
          t.classList.remove('lit');
          ctl.timeout(() => flash(list, idx + 1, done), 150);
        }, 360);
      }
    }

    nextRound();
  }

  // ---------------- spatial ----------------
  function startSpatial() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('spatial', current.level);
    const rounds = diff.rounds || 5;
    let span = diff.start || 3, round = 0, correct = 0, bestSpan = 0;
    const SIZE = 16;

    function finish() {
      const score = Math.max(0, Math.min(100, Math.round(Math.max(0, bestSpan - 2) / 6 * 80 + (correct / rounds) * 20)));
      finishGame('spatial', {
        score,
        metric: { span: bestSpan, rounds, correct },
        details: [
          { label: '最多记下', value: bestSpan ? bestSpan + ' 格' : '未完成' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }

    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', ((round - 1) / rounds) * 100);
      const cells = sample(Array.from({ length: SIZE }, (_, i) => i), span);
      showFlash(cells);
    }

    function showFlash(cells) {
      $('#drillBody').innerHTML =
        '<div class="spatial-stage">' +
          '<p class="stage-status">记住亮起的格子</p>' +
          '<p class="stage-sub">' + cells.length + ' 格 · 熄灭后点出来</p>' +
          '<div class="spatial-grid">' + Array.from({ length: SIZE }, (_, i) => '<span class="scell' + (cells.indexOf(i) !== -1 ? ' lit' : '') + '"></span>').join('') + '</div>' +
          '<div class="spatial-bar"><i id="spBar"></i></div>' +
        '</div>';
      const bar = $('#spBar');
      const showMs = (diff.baseMs || 1100) + cells.length * (diff.perCell || 110);
      let left = showMs;
      const tick = ctl.interval(() => {
        left -= 50;
        if (bar) bar.style.transform = 'scaleX(' + Math.max(0, left / showMs).toFixed(3) + ')';
      }, 50);
      ctl.timeout(() => {
        clearInterval(tick);
        $$('.scell').forEach((el) => el.classList.remove('lit'));
        ctl.timeout(() => inputStage(cells), 220);
      }, showMs);
    }

    function inputStage(cells) {
      const picked = new Set();
      $('#drillBody').innerHTML =
        '<div class="spatial-stage">' +
          '<p class="stage-status">点出刚才亮过的格子</p>' +
          '<p class="stage-sub">已选 <b id="spCount">0</b> / ' + cells.length + ' 格</p>' +
          '<div class="spatial-grid" id="spGrid">' + Array.from({ length: SIZE }, (_, i) => '<button class="scell" type="button" data-cell="' + i + '" aria-label="格子 ' + (i + 1) + '"></button>').join('') + '</div>' +
          '<button class="btn btn-primary" type="button" id="spSubmit" disabled>确认</button>' +
        '</div>';
      const count = $('#spCount');
      const submit = $('#spSubmit');
      $$('#spGrid .scell').forEach((el) => {
        el.addEventListener('click', () => {
          if (current.phase !== 'playing') return;
          const i = Number(el.dataset.cell);
          if (picked.has(i)) { picked.delete(i); el.classList.remove('picked'); }
          else { picked.add(i); el.classList.add('picked'); }
          ui.haptic(4);
          count.textContent = picked.size;
          submit.disabled = picked.size !== cells.length;
        });
      });
      submit.onclick = () => {
        submit.disabled = true;
        const ok = picked.size === cells.length && cells.every((c) => picked.has(c));
        $$('#spGrid .scell').forEach((el) => {
          const i = Number(el.dataset.cell);
          const isTarget = cells.indexOf(i) !== -1;
          const isPicked = picked.has(i);
          if (isTarget && isPicked) el.classList.add('correct');
          else if (isTarget) el.classList.add('missed');
          else if (isPicked) el.classList.add('wrong');
        });
        const st = $('.stage-status');
        if (ok) {
          correct += 1;
          bestSpan = Math.max(bestSpan, span);
          span = Math.min(10, span + 1);
          if (st) st.textContent = '全部正确。下一轮会多亮一格。';
          ui.sound.correct();
          ui.haptic(10);
          ctl.timeout(nextRound, 900);
        } else {
          if (st) st.textContent = '有一格没找对，绿色是正确答案。';
          ui.sound.wrong();
          ui.haptic([20, 40, 20]);
          ctl.timeout(nextRound, 1600);
        }
      };
    }

    nextRound();
  }

  // ---------------- nback ----------------
  function startNback() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('nback', current.level);
    const TOTAL = diff.total || 20;
    const SAME = diff.sameRate || 0.32;
    const LIMIT = diff.limitMs || 2100;
    const pool = Yike.data.symbols;
    let trial = 0, hits = 0, correctCount = 0;
    let prev = null, seq = [];

    // 生成序列：约 30% 为「与上一个相同」
    for (let i = 0; i < TOTAL; i++) {
      if (i > 0 && Math.random() < SAME) seq.push(seq[i - 1]);
      else {
        let pick = pool[Math.floor(Math.random() * pool.length)];
        if (i > 0) {
          let guard = 0;
          while (pick.id === seq[i - 1].id && guard < 12) { pick = pool[Math.floor(Math.random() * pool.length)]; guard += 1; }
        }
        seq.push(pick);
      }
    }

    function finish() {
      const accuracy = TOTAL ? correctCount / TOTAL : 0;
      finishGame('nback', {
        score: Math.round(accuracy * 100),
        metric: { accuracy: Math.round(accuracy * 1000) / 1000, trials: TOTAL, hits: correctCount },
        details: [
          { label: '判断正确', value: correctCount + ' / ' + TOTAL },
          { label: '正确率', value: pct(accuracy) },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }

    function nextTrial() {
      if (trial >= TOTAL) return finish();
      const idx = trial;
      trial += 1;
      setHeader('第 ' + trial + ' / ' + TOTAL + ' 个', ((trial - 1) / TOTAL) * 100);
      const sym = seq[idx];
      const isMatch = idx > 0 && seq[idx - 1].id === sym.id;
      $('#drillBody').innerHTML =
        '<div class="nback-stage">' +
          '<p class="stage-status">和上一个相同吗？</p>' +
          '<p class="stage-sub">' + (idx === 0 ? '第一个只是热身，看清它' : '快一点，别想太久') + '</p>' +
          '<div class="nback-card" style="--sym-color:' + sym.color + ';--sym-tint:' + sym.tint + '">' + icon(sym.icon) + '</div>' +
          '<div class="nback-timer"><i id="nbBar"></i></div>' +
          '<div class="nback-actions">' +
            '<button class="nback-btn is-same" type="button" data-answer="same">' + icon('i-check') + '相同</button>' +
            '<button class="nback-btn is-diff" type="button" data-answer="diff">' + icon('i-close') + '不同</button>' +
          '</div>' +
          '<p class="nback-feedback" id="nbFeedback"></p>' +
        '</div>';
      const bar = $('#nbBar');
      const feedback = $('#nbFeedback');
      let answered = false;
      const limit = LIMIT;
      let left = limit;
      const tick = ctl.interval(() => {
        left -= 40;
        if (bar) bar.style.transform = 'scaleX(' + Math.max(0, left / limit).toFixed(3) + ')';
      }, 40);

      function answer(choice) {
        if (answered || current.phase !== 'playing') return;
        answered = true;
        clearInterval(tick);
        const saidSame = choice === 'same';
        const right = idx === 0 ? false : (saidSame === isMatch);
        if (idx === 0) {
          feedback.className = 'nback-feedback';
          feedback.textContent = '第一个图案，记住它。';
        } else if (right) {
          correctCount += 1;
          if (isMatch) hits += 1;
          feedback.className = 'nback-feedback good';
          feedback.textContent = '对。';
          ui.sound.correct();
          ui.haptic(6);
        } else {
          feedback.className = 'nback-feedback bad';
          feedback.textContent = isMatch ? '其实是相同的。' : '其实不同。';
          ui.sound.wrong();
          ui.haptic([18, 30, 18]);
        }
        $$('.nback-btn').forEach((b) => { b.disabled = true; });
        ctl.timeout(nextTrial, idx === 0 ? 500 : 460);
      }

      $$('.nback-btn').forEach((b) => b.addEventListener('click', () => answer(b.dataset.answer)));
      setKeyHandler((e) => {
        if (e.key === 'ArrowLeft' || e.key === 'j') { e.preventDefault(); answer('same'); }
        else if (e.key === 'ArrowRight' || e.key === 'k') { e.preventDefault(); answer('diff'); }
      });
      ctl.timeout(() => {
        if (answered) return;
        clearInterval(tick);
        answered = true;
        if (idx > 0) {
          feedback.className = 'nback-feedback bad';
          feedback.textContent = '慢了一点，' + (isMatch ? '它们其实是相同的。' : '它们其实不同。');
          ui.sound.wrong();
        } else {
          feedback.className = 'nback-feedback';
          feedback.textContent = '下一个。';
        }
        $$('.nback-btn').forEach((b) => { b.disabled = true; });
        ctl.timeout(nextTrial, 520);
      }, limit);
    }

    nextTrial();
  }

  // ---------------- words ----------------
  function startWords() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('words', current.level);
    const rounds = diff.rounds || 5;
    const perRound = diff.perRound || 5;
    const SHOW = diff.showMs || 3200;
    let round = 0, hitsTotal = 0, falseTotal = 0;

    function finish() {
      const total = rounds * perRound;
      const accuracy = Math.max(0, (hitsTotal - falseTotal)) / total;
      const score = Math.max(0, Math.min(100, Math.round((hitsTotal / total) * 100 - falseTotal * 3)));
      finishGame('words', {
        score,
        metric: { accuracy: Math.max(0, Math.round(accuracy * 1000) / 1000), targets: perRound, hits: hitsTotal, falseAlarms: falseTotal },
        details: [
          { label: '命中词语', value: hitsTotal + ' / ' + total },
          { label: '误选次数', value: falseTotal + ' 次' },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }

    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', ((round - 1) / rounds) * 100);
      const groups = Yike.data.wordGroups;
      const group = groups[(round - 1) % groups.length];
      const targets = sample(group.words, perRound);
      const pool = [];
      groups.forEach((g) => { if (g !== group) pool.push(...g.words); });
      const distractors = sample(pool.filter((w) => targets.indexOf(w) === -1), 4);
      const options = shuffle(targets.concat(distractors));
      showWords(targets, options);
    }

    function showWords(targets, options) {
      $('#drillBody').innerHTML =
        '<div class="word-stage">' +
          '<div class="word-timer-row"><span>记住这些词，它们会隐入雾里</span><b id="wordTimer">' + (SHOW / 1000).toFixed(1) + 's</b></div>' +
          '<div class="word-timebar"><i id="wordBar"></i></div>' +
          '<p class="stage-status">记住这 ' + targets.length + ' 个词</p>' +
          '<p class="stage-sub">不要只记意思，也看看它们的样子</p>' +
          '<div class="word-show-grid">' + targets.map((w) => '<div class="word-show">' + esc(w) + '</div>').join('') + '</div>' +
        '</div>';
      const bar = $('#wordBar');
      const timer = $('#wordTimer');
      let left = SHOW / 1000;
      let tick = null;
      let moved = false;
      function go() {
        if (moved) return;
        moved = true;
        if (tick) { clearInterval(tick); tick = null; }
        showOptions();
      }
      tick = ctl.interval(() => {
        left -= 0.1;
        if (left <= 0) left = 0;
        if (timer) timer.textContent = left.toFixed(1) + 's';
        if (bar) bar.style.transform = 'scaleX(' + (left / (SHOW / 1000)).toFixed(3) + ')';
        if (left <= 0) go();
      }, 100);
      ctl.timeout(go, SHOW);

      function showOptions() {
        if (current.phase !== 'playing') return;
        const selected = new Set();
        $('#drillBody').innerHTML =
          '<div class="word-stage">' +
            '<p class="stage-status">找出刚才出现过的词</p>' +
            '<p class="stage-sub">选错会扣分，确定后再提交</p>' +
            '<div class="word-options" id="wordOptions">' +
              options.map((w) => '<button class="word-option" type="button" data-word="' + esc(w) + '" aria-pressed="false">' + esc(w) + '</button>').join('') +
            '</div>' +
            '<div class="word-actions"><span class="word-count">已选 <b id="wordCount">0</b> 个</span><button class="btn btn-primary" type="button" id="wordSubmit" disabled>提交</button></div>' +
          '</div>';
        const count = $('#wordCount');
        const submit = $('#wordSubmit');
        $$('.word-option').forEach((btn) => {
          btn.addEventListener('click', () => {
            const w = btn.dataset.word;
            if (selected.has(w)) { selected.delete(w); btn.classList.remove('selected'); btn.setAttribute('aria-pressed', 'false'); }
            else { selected.add(w); btn.classList.add('selected'); btn.setAttribute('aria-pressed', 'true'); }
            count.textContent = selected.size;
            submit.disabled = selected.size === 0;
          });
        });
        submit.onclick = () => {
          if (!selected.size) return;
          submit.disabled = true;
          let hits = 0, falseAlarms = 0;
          $$('.word-option').forEach((btn) => {
            const w = btn.dataset.word;
            const isTarget = targets.indexOf(w) !== -1;
            const isSel = selected.has(w);
            btn.disabled = true;
            if (isTarget && isSel) { btn.classList.add('correct'); hits += 1; }
            else if (isTarget && !isSel) { btn.classList.add('missed'); }
            else if (!isTarget && isSel) { btn.classList.add('wrong'); falseAlarms += 1; }
          });
          hitsTotal += hits;
          falseTotal += falseAlarms;
          const st = $('.stage-status');
          if (st) st.textContent = '命中 ' + hits + ' / ' + targets.length + (falseAlarms ? ' · 误选 ' + falseAlarms : '');
          if (hits >= Math.max(2, targets.length - 1) && falseAlarms === 0) ui.sound.correct(); else ui.sound.wrong();
          ui.haptic(hits >= 4 ? 10 : [20, 40, 20]);
          ctl.timeout(nextRound, 1700);
        };
      }
    }

    nextRound();
  }

  // ---------------- associates ----------------
  function startAssociates() {
    const ctl = current.ctl;
    const all = Yike.data.associations;
    const diff = Yike.data.diffOf('associates', current.level);
    const PAIRS = diff.pairs || 5;
    const SHOW = diff.showMs || 4200;
    const picked = sample(all, PAIRS);
    let qIndex = 0, hits = 0;

    function finish() {
      const accuracy = hits / PAIRS;
      finishGame('associates', {
        score: Math.round(accuracy * 100),
        metric: { accuracy: Math.round(accuracy * 1000) / 1000, pairs: PAIRS, hits },
        details: [
          { label: '配对正确', value: hits + ' / ' + PAIRS },
          { label: '正确率', value: pct(accuracy) },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }

    $('#drillBody').innerHTML =
      '<div class="assoc-stage">' +
        '<p class="stage-status">记住这些搭档</p>' +
        '<p class="stage-sub">' + (SHOW / 1000).toFixed(1) + ' 秒后消失，然后逐个找回</p>' +
        '<div class="assoc-list">' + picked.map((p) => '<div class="assoc-pair"><span>' + esc(p[0]) + '</span><i>' + icon('i-link') + '</i><span>' + esc(p[1]) + '</span></div>').join('') + '</div>' +
        '<div class="word-timebar"><i id="assocBar"></i></div>' +
      '</div>';
    const bar = $('#assocBar');
    const total = SHOW;
    let left = total;
    const tick = ctl.interval(() => {
      left -= 50;
      if (bar) bar.style.transform = 'scaleX(' + Math.max(0, left / total).toFixed(3) + ')';
    }, 50);
    ctl.timeout(() => { clearInterval(tick); askQuestion(); }, total);

    function askQuestion() {
      if (qIndex >= picked.length) return finish();
      const pair = picked[qIndex];
      const flip = Math.random() < 0.5;
      const cue = flip ? pair[1] : pair[0];
      const answer = flip ? pair[0] : pair[1];
      const others = [];
      picked.forEach((p, i) => {
        if (i === qIndex) return;
        others.push(flip ? p[0] : p[1]);
      });
      const options = shuffle([answer].concat(sample(others, Math.min(3, others.length))));
      setHeader('第 ' + (qIndex + 1) + ' / ' + PAIRS + ' 组', (qIndex / PAIRS) * 100);
      $('#drillBody').innerHTML =
        '<div class="assoc-stage">' +
          '<p class="stage-status">和「' + esc(cue) + '」配成一对的是？</p>' +
          '<p class="stage-sub">凭记忆选，不要猜得太久</p>' +
          '<div class="assoc-options">' + options.map((w) => '<button class="assoc-option" type="button" data-word="' + esc(w) + '">' + esc(w) + '</button>').join('') + '</div>' +
          '<p class="assoc-feedback" id="assocFeedback"></p>' +
        '</div>';
      const feedback = $('#assocFeedback');
      $$('.assoc-option').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (current.phase !== 'playing') return;
          $$('.assoc-option').forEach((b) => {
            b.disabled = true;
            if (b.dataset.word === answer) b.classList.add('correct');
          });
          if (btn.dataset.word === answer) {
            hits += 1;
            feedback.className = 'assoc-feedback good';
            feedback.textContent = '对。';
            ui.sound.correct();
            ui.haptic(8);
          } else {
            btn.classList.add('wrong');
            feedback.className = 'assoc-feedback bad';
            feedback.textContent = '正确答案是「' + answer + '」。';
            ui.sound.wrong();
            ui.haptic([18, 30, 18]);
          }
          qIndex += 1;
          ctl.timeout(askQuestion, 780);
        });
      });
    }
  }

  // ---------------- schulte ----------------
  function startSchulte() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('schulte', current.level);
    const SIZE = diff.size || 25;
    let next = 1, wrong = 0, done = false;
    const start = Date.now();
    const nums = shuffle(Array.from({ length: SIZE }, (_, i) => i + 1));

    $('#drillBody').innerHTML =
      '<div class="schulte-stage">' +
        '<div class="schulte-head">' +
          '<div class="schulte-next">下一个 <b id="schNext">1</b></div>' +
          '<div class="schulte-time">' + icon('i-clock') + '<b id="schTime">0.0</b>s</div>' +
        '</div>' +
        '<div class="schulte-grid">' + nums.map((n) => '<button class="stile" type="button" data-num="' + n + '">' + n + '</button>').join('') + '</div>' +
        '<p class="schulte-note">视线尽量停在中心，用余光找数字。</p>' +
      '</div>';

    const timeEl = $('#schTime');
    const nextEl = $('#schNext');
    const tick = ctl.interval(() => {
      if (done) return;
      timeEl.textContent = ((Date.now() - start) / 1000).toFixed(1);
    }, 100);

    function finish() {
      if (done) return;
      done = true;
      clearInterval(tick);
      const seconds = Math.max(1, Math.round((Date.now() - start) / 1000));
      const score = Math.max(0, Math.min(100, Math.round(100 - Math.max(0, seconds - SIZE * 0.8) * 2.1 - wrong * 4)));
      finishGame('schulte', {
        score,
        metric: { seconds, wrong },
        details: [
          { label: '完成用时', value: seconds + ' 秒' },
          { label: '点错次数', value: wrong + ' 次' },
          { label: '平均每格', value: (seconds / SIZE).toFixed(1) + ' 秒' }
        ]
      });
    }

    $$('.stile').forEach((tile) => {
      tile.addEventListener('click', () => {
        if (done || current.phase !== 'playing') return;
        const n = Number(tile.dataset.num);
        if (n === next) {
          tile.classList.add('done');
          tile.disabled = true;
          ui.haptic(4);
          ui.sound.tap(next % 6);
          next += 1;
          if (next > SIZE) { nextEl.textContent = '完成'; finish(); return; }
          nextEl.textContent = next;
        } else {
          wrong += 1;
          tile.classList.add('shake');
          ui.haptic([12, 20, 12]);
          ui.sound.wrong();
          ctl.timeout(() => tile.classList.remove('shake'), 380);
        }
      });
    });
  }

  // ---------------- stroop ----------------
  const STROOP_COLORS = [
    { name: '红', ink: '#e5483d' },
    { name: '蓝', ink: '#2f6fe4' },
    { name: '绿', ink: '#1f9d63' },
    { name: '黄', ink: '#d99312' }
  ];

  function startStroop() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('stroop', current.level);
    const TOTAL = diff.total || 18;
    const CONFLICT = diff.conflict || 0.74;
    const LIMIT = diff.limitMs || 2600;
    let index = 0, correctCount = 0, times = [], done = false;

    function finish() {
      if (done) return;
      done = true;
      const accuracy = correctCount / TOTAL;
      const avgMs = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
      finishGame('stroop', {
        score: Math.max(0, Math.min(100, Math.round(accuracy * 100))),
        metric: { accuracy: Math.round(accuracy * 1000) / 1000, trials: TOTAL, hits: correctCount, avgMs },
        details: [
          { label: '答对', value: correctCount + ' / ' + TOTAL },
          { label: '正确率', value: pct(accuracy) },
          { label: '平均反应', value: avgMs ? (avgMs / 1000).toFixed(2) + ' 秒' : '—' }
        ]
      });
    }

    function nextTrial() {
      if (done) return;
      if (index >= TOTAL) return finish();
      const i = index;
      index += 1;
      const word = STROOP_COLORS[Math.floor(Math.random() * STROOP_COLORS.length)];
      let ink = word;
      if (Math.random() < CONFLICT) {
        const pool = STROOP_COLORS.filter((c) => c.name !== word.name);
        ink = pool[Math.floor(Math.random() * pool.length)];
      }
      setHeader('第 ' + (i + 1) + ' / ' + TOTAL + ' 题', (i / TOTAL) * 100);
      $('#drillBody').innerHTML =
        '<div class="stroop-stage">' +
          '<p class="stage-status">这个字是什么颜色？</p>' +
          '<p class="stage-sub">别念出来，只看颜色</p>' +
          '<div class="stroop-card"><span class="stroop-word" style="color:' + ink.ink + '">' + esc(word.name) + '</span></div>' +
          '<div class="stroop-timer"><i id="stBar"></i></div>' +
          '<div class="stroop-options">' +
            STROOP_COLORS.map((c) => '<button class="stroop-option" type="button" data-color="' + esc(c.name) + '"><i style="background:' + c.ink + '"></i><span>' + esc(c.name) + '</span></button>').join('') +
          '</div>' +
          '<p class="stroop-feedback" id="stFeedback"></p>' +
        '</div>';

      const bar = $('#stBar');
      const feedback = $('#stFeedback');
      const startedAt = Date.now();
      let answered = false;
      let left = LIMIT;
      const tick = ctl.interval(() => {
        left -= 50;
        if (bar) bar.style.transform = 'scaleX(' + Math.max(0, left / LIMIT).toFixed(3) + ')';
      }, 50);

      function settle(choice) {
        if (answered || current.phase !== 'playing') return;
        answered = true;
        clearInterval(tick);
        const ok = choice === ink.name;
        if (ok) {
          correctCount += 1;
          times.push(Math.min(LIMIT, Date.now() - startedAt));
          feedback.className = 'stroop-feedback good';
          feedback.textContent = '对，' + ink.name + '色。';
          ui.haptic(5);
          ui.sound.correct();
        } else {
          feedback.className = 'stroop-feedback bad';
          feedback.textContent = '是' + ink.name + '色，不是「' + word.name + '」的意思。';
          ui.haptic([12, 18, 12]);
          ui.sound.wrong();
        }
        $$('.stroop-option').forEach((b) => { b.disabled = true; });
        ctl.timeout(nextTrial, 620);
      }

      $$('.stroop-option').forEach((btn) => {
        btn.addEventListener('click', () => settle(btn.dataset.color));
      });
      setKeyHandler((e) => {
        const n = Number(e.key);
        if (n >= 1 && n <= 4) { e.preventDefault(); settle(STROOP_COLORS[n - 1].name); }
      });
      ctl.timeout(() => {
        if (answered || done) return;
        answered = true;
        clearInterval(tick);
        feedback.className = 'stroop-feedback bad';
        feedback.textContent = '超时了，是' + ink.name + '色。';
        $$('.stroop-option').forEach((b) => { b.disabled = true; });
        ctl.timeout(nextTrial, 620);
      }, LIMIT);
    }

    nextTrial();
  }

  // ---------------- react ----------------
  // 三档难度：热身（宽容）→ 加速（收紧窗口）→ 冲刺（最短窗口 + 更多红叉）
  let REACT_STAGES = [
    { name: '热身', count: 7, window: 1100, noGo: 0.25 },
    { name: '加速', count: 7, window: 900, noGo: 0.35 },
    { name: '冲刺', count: 6, window: 700, noGo: 0.45 }
  ];
  const REACT_STAGE_NAMES = ['热身', '加速', '冲刺'];

  function reactStagesFor(level) {
    const diff = Yike.data.diffOf('react', level);
    const list = (diff && diff.stages && diff.stages.length === 3)
      ? diff.stages
      : [[1300, 0.2, 7], [1100, 0.3, 7], [900, 0.4, 6]];
    return list.map((s, i) => ({
      name: REACT_STAGE_NAMES[i] || '冲刺',
      count: s[2] || 6,
      window: s[0] || 900,
      noGo: s[1] || 0.4
    }));
  }

  function reactStageOf(i) {
    let acc = 0;
    for (let s = 0; s < REACT_STAGES.length; s += 1) {
      const from = acc;
      acc += REACT_STAGES[s].count;
      if (i < acc) return { stage: REACT_STAGES[s], offset: i - from };
    }
    return { stage: REACT_STAGES[REACT_STAGES.length - 1], offset: REACT_STAGES[REACT_STAGES.length - 1].count - 1 };
  }

  function startReact() {
    const ctl = current.ctl;
    REACT_STAGES = reactStagesFor(current.level);
    const TOTAL = REACT_STAGES.reduce((sum, st) => sum + st.count, 0);
    let index = 0, correctCount = 0, hits = 0, falseAlarms = 0, goTimes = [], done = false;
    let noGoRate = REACT_STAGES[0].noGo, baseRate = REACT_STAGES[0].noGo;
    let armed = false, resolved = false, shownAt = 0, isGo = true;

    // 计时用 performance.now（亚毫秒且单调），旧环境退回 Date.now
    const clock = (window.performance && typeof window.performance.now === 'function')
      ? function () { return window.performance.now(); }
      : function () { return Date.now(); };
    // 下一帧回调：等 cue 真正上屏后才开始计时
    const nextFrame = typeof window.requestAnimationFrame === 'function'
      ? function (fn) { window.requestAnimationFrame(fn); }
      : function (fn) { ctl.timeout(fn, 16); };

    // 速度分：250 ms 记满分、850 ms 归零，再按正确率折算；与 store.skillOf('react') 同口径
    function speedScore(ms, accuracy) {
      const speed = Math.max(0, Math.min(100, 100 - Math.max(0, ms - 250) / 6));
      return Math.max(0, Math.min(100, Math.round(speed * (0.55 + 0.45 * accuracy))));
    }

    // 骨架只建一次：每回合只改文字和 cue，避免整块 innerHTML 重建带来的布局与绘制延迟
    const body = $('#drillBody');
    body.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'react-stage';
    const stageEl = document.createElement('p');
    stageEl.className = 'stage-status';
    const subEl = document.createElement('p');
    subEl.className = 'stage-sub';
    const field = document.createElement('div');
    field.className = 'react-field';
    field.id = 'rcField';
    field.setAttribute('role', 'button');
    field.setAttribute('tabindex', '0');
    field.setAttribute('aria-label', '反应区：绿点出现时点一下，或按空格、回车');
    const slot = document.createElement('span');
    slot.className = 'react-slot';
    const wait = document.createElement('span');
    wait.className = 'react-wait';
    wait.textContent = '准备好…';
    const cueEl = document.createElement('span');
    cueEl.className = 'react-cue';
    const feedback = document.createElement('p');
    feedback.className = 'react-feedback';
    feedback.id = 'rcFeedback';
    feedback.setAttribute('aria-live', 'polite');
    slot.appendChild(wait);
    field.appendChild(slot);
    wrap.appendChild(stageEl);
    wrap.appendChild(subEl);
    wrap.appendChild(field);
    wrap.appendChild(feedback);
    body.appendChild(wrap);

    function finish() {
      if (done) return;
      done = true;
      const accuracy = correctCount / TOTAL;
      const avgMs = goTimes.length ? Math.round(goTimes.reduce(function (a, b) { return a + b; }, 0) / goTimes.length) : 0;
      // 一次都没命中时平均反应没有意义，按最慢计分，避免空记录拿到高分
      finishGame('react', {
        score: speedScore(avgMs || 850, accuracy),
        metric: { accuracy: Math.round(accuracy * 1000) / 1000, trials: TOTAL, hits, avgMs, falseAlarms },
        details: [
          { label: '平均反应', value: avgMs ? avgMs + ' ms' : '—' },
          { label: '正确率', value: Math.round(accuracy * 100) + '%' },
          { label: '误点红叉', value: falseAlarms + ' 次' }
        ]
      });
    }

    // 自适应只作用于红叉比例：忍住了就多给红叉，误点或漏点就退一档
    function resolve(ok, text, kind, wasNoGo) {
      if (resolved) return;
      resolved = true;
      armed = false;
      field.classList.remove('is-live');
      if (ok) correctCount += 1;
      if (!ok) noGoRate = Math.max(baseRate - 0.1, noGoRate - 0.08);
      else if (wasNoGo) noGoRate = Math.min(baseRate + 0.15, noGoRate + 0.06);
      feedback.className = 'react-feedback ' + kind;
      feedback.textContent = text;
      // 立即收回信号，避免命中后绿点仍停留，也被下一回合的连点误撞
      slot.textContent = '';
      slot.appendChild(wait);
      ctl.timeout(nextTrial, 460);
    }

    function tap() {
      if (current.phase !== 'playing' || resolved) return;
      if (!armed) {
        feedback.className = 'react-feedback bad';
        feedback.textContent = '还没出现呢，等它出来再动。';
        return;
      }
      if (isGo) {
        const rt = Math.max(0, Math.round(clock() - shownAt));
        goTimes.push(rt);
        hits += 1;
        field.classList.add('is-hit');
        ui.haptic(6);
        ui.sound.match();
        resolve(true, '命中 ' + rt + ' ms。', 'good', false);
      } else {
        falseAlarms += 1;
        field.classList.add('is-err');
        ui.haptic([14, 22, 14]);
        ui.sound.wrong();
        resolve(false, '红叉不该点。', 'bad', true);
      }
    }

    function nextTrial() {
      if (done) return;
      if (index >= TOTAL) return finish();
      const i = index;
      index += 1;
      const seg = reactStageOf(i);
      const windowMs = seg.stage.window;
      baseRate = seg.stage.noGo;
      if (seg.offset === 0) noGoRate = baseRate;
      isGo = Math.random() >= noGoRate;
      armed = false;
      resolved = false;
      field.className = 'react-field';
      slot.textContent = '';
      slot.appendChild(wait);
      feedback.className = 'react-feedback';
      feedback.textContent = '';
      stageEl.textContent = '';
      const nameEl = document.createElement('strong');
      nameEl.textContent = seg.stage.name;
      stageEl.appendChild(nameEl);
      stageEl.appendChild(document.createTextNode(' · 绿点就点，红叉别动'));
      subEl.textContent = '反应窗口 ' + windowMs + ' ms · 等它出现，不要提前点';
      setHeader('第 ' + (i + 1) + ' / ' + TOTAL + ' 回合 · ' + seg.stage.name, (i / TOTAL) * 100);

      const delay = 620 + Math.random() * 1100;
      ctl.timeout(function () {
        if (resolved || done) return;
        if (isGo) {
          cueEl.className = 'react-cue is-go';
          cueEl.textContent = '';
        } else {
          cueEl.className = 'react-cue is-no';
          cueEl.textContent = '✕';
        }
        slot.textContent = '';
        slot.appendChild(cueEl);
        field.classList.add('is-live');
        nextFrame(function () {
          if (resolved || done) return;
          armed = true;
          shownAt = clock();
        });
        ctl.timeout(function () {
          if (resolved) return;
          armed = false;
          field.classList.remove('is-live');
          if (isGo) resolve(false, '这次没赶上，绿点要点一下。', 'bad', false);
          else resolve(true, '很好，忍住了。', 'good', true);
        }, windowMs);
      }, delay);
    }

    // 监听只绑一次：pointerdown 比 click 少一层合成点击等待
    if (window.PointerEvent) field.addEventListener('pointerdown', tap);
    else field.addEventListener('click', tap);
    setKeyHandler(function (e) {
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
        e.preventDefault();
        tap();
      }
    });

    nextTrial();
  }

  // ---------------- track ----------------
  function startTrack() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('track', current.level);
    const DURATION = diff.duration || 30;
    const STEP = diff.stepMs || 1150;
    const CAP = diff.cap || Math.floor((DURATION * 1000) / STEP);
    let hits = 0, misses = 0, done = false;
    const start = Date.now();

    function finish() {
      if (done) return;
      done = true;
      const seconds = Math.max(1, Math.round((Date.now() - start) / 1000));
      finishGame('track', {
        score: Math.max(0, Math.min(100, Math.round((hits / CAP) * 100 - misses * 2))),
        metric: { hits, misses, seconds },
        details: [
          { label: '命中', value: hits + ' 次' },
          { label: '点空', value: misses + ' 次' },
          { label: '命中率', value: (hits + misses ? Math.round((hits / (hits + misses)) * 100) : 0) + '%' }
        ]
      });
    }

    $('#drillBody').innerHTML =
      '<div class="track-stage">' +
        '<div class="track-head">' +
          '<span class="track-label">跟住光点，亮着时点它</span>' +
          '<span class="track-clock">' + icon('i-clock') + '<b id="tkTime">' + DURATION + '</b>s</span>' +
        '</div>' +
        '<div class="track-field" id="tkField"><span class="track-dot" id="tkDot"></span></div>' +
        '<div class="track-stats"><span>命中 <b id="tkHits">0</b></span><span>点空 <b id="tkMiss">0</b></span></div>' +
      '</div>';

    const field = $('#tkField');
    const dot = $('#tkDot');
    const timeEl = $('#tkTime');
    const hitEl = $('#tkHits');
    const missEl = $('#tkMiss');
    let armed = false;

    function place() {
      const w = field.clientWidth || 300;
      const h = field.clientHeight || 300;
      const size = 34;
      const x = Math.random() * Math.max(1, w - size - 12) + 6;
      const y = Math.random() * Math.max(1, h - size - 12) + 6;
      dot.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      dot.classList.remove('is-pop');
      dot.classList.add('is-on');
      armed = true;
    }

    field.addEventListener('click', (e) => {
      if (done || current.phase !== 'playing') return;
      const onDot = e.target === dot || (e.target.closest && e.target.closest('#tkDot'));
      if (onDot && armed) {
        armed = false;
        hits += 1;
        hitEl.textContent = hits;
        dot.classList.add('is-pop');
        dot.classList.remove('is-on');
        ui.haptic(4);
        ui.sound.tap(hits % 6);
      } else if (!onDot) {
        misses += 1;
        missEl.textContent = misses;
        field.classList.add('is-miss');
        ui.haptic(10);
        ui.sound.wrong();
        ctl.timeout(() => field.classList.remove('is-miss'), 240);
      }
    });

    place();
    const mover = ctl.interval(() => { if (!done) place(); }, STEP);
    const tick = ctl.interval(() => {
      const left = Math.max(0, DURATION - Math.round((Date.now() - start) / 1000));
      timeEl.textContent = left;
      if (left <= 0) { clearInterval(tick); clearInterval(mover); finish(); }
    }, 200);
    ctl.timeout(() => { if (!done) { clearInterval(tick); clearInterval(mover); finish(); } }, DURATION * 1000);
  }

  // ---------------- pairs ----------------
  function startPairs() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('pairs', current.level);
    const PAIRS = diff.pairs || 6;
    const chosen = sample(Yike.data.symbols, PAIRS);
    const deck = shuffle(chosen.concat(chosen));
    let moves = 0, matchedPairs = 0, remaining = diff.seconds || 75, flipped = [], locked = false, ended = false;

    $('#drillBody').innerHTML =
      '<div class="pairs-stage">' +
        '<div class="pairs-meta">' +
          '<div class="pairs-stat">' + icon('i-grid') + '<span>步数</span><b id="pairsMoves">0</b></div>' +
          '<div class="pairs-stat">' + icon('i-award') + '<span>配对</span><b id="pairsMatched">0/' + PAIRS + '</b></div>' +
          '<div class="pairs-timer" id="pairsTimer">' + icon('i-clock') + '<b>1:15</b></div>' +
        '</div>' +
        '<div class="pairs-grid">' +
          deck.map((sym, i) =>
            '<button class="memory-card" type="button" data-index="' + i + '" data-sym="' + sym.id + '" aria-label="第 ' + (i + 1) + ' 张卡片">' +
              '<span class="mc-inner">' +
                '<span class="mc-cover">' + icon('i-sparkle') + '</span>' +
                '<span class="mc-face" style="--pair-color:' + sym.color + ';--pair-tint:' + sym.tint + '">' + icon(sym.icon) + '</span>' +
              '</span>' +
            '</button>'
          ).join('') +
        '</div>' +
      '</div>';

    const cards = $$('.memory-card');
    const timerEl = $('#pairsTimer');
    const movesEl = $('#pairsMoves');
    const matchedEl = $('#pairsMatched');

    function updateMeta() {
      movesEl.textContent = moves;
      matchedEl.textContent = matchedPairs + '/' + PAIRS;
      timerEl.innerHTML = icon('i-clock') + '<b>' + clockText(remaining) + '</b>';
      timerEl.classList.toggle('warn', remaining <= 15);
      setHeader('剩余 ' + clockText(remaining), (matchedPairs / PAIRS) * 100);
    }

    ctl.interval(() => {
      if (ended) return;
      remaining -= 1;
      if (remaining < 0) remaining = 0;
      updateMeta();
      if (remaining > 0 && remaining <= 5) ui.sound.tick();
      if (remaining === 0) finish();
    }, 1000);

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        if (locked || ended || card.classList.contains('flipped') || card.classList.contains('matched')) return;
        card.classList.add('flipped');
        ui.sound.flip();
        ui.haptic(5);
        flipped.push(card);
        if (flipped.length === 2) {
          moves += 1;
          updateMeta();
          const [a, b] = flipped;
          if (a.dataset.sym === b.dataset.sym) {
            matchedPairs += 1;
            locked = true;
            ui.sound.match();
            ui.haptic(12);
            ctl.timeout(() => {
              a.classList.add('matched'); b.classList.add('matched');
              a.classList.remove('flipped'); b.classList.remove('flipped');
              flipped = []; locked = false;
              updateMeta();
              if (matchedPairs === PAIRS) finish();
            }, 360);
          } else {
            locked = true;
            ui.sound.wrong();
            a.classList.add('wrong'); b.classList.add('wrong');
            ctl.timeout(() => {
              a.classList.remove('flipped', 'wrong');
              b.classList.remove('flipped', 'wrong');
              flipped = []; locked = false;
            }, 760);
          }
        }
      });
    });

    function finish() {
      if (ended) return;
      ended = true;
      const seconds = Math.max(1, Math.round((Date.now() - current.startedAt) / 1000));
      const score = Math.max(0, Math.min(100, Math.round(100 - Math.max(0, moves - PAIRS) * 4 - Math.max(0, seconds - 35) * 0.35 - (PAIRS - matchedPairs) * 10)));
      finishGame('pairs', {
        score,
        metric: { moves, seconds, matched: matchedPairs },
        details: [
          { label: '配对', value: matchedPairs + ' / ' + PAIRS },
          { label: '步数', value: moves + ' 步' },
          { label: '用时', value: clockText(seconds) }
        ]
      });
    }

    updateMeta();
  }

  // ---------------- direction ----------------
  const DIRECTIONS = [
    { key: 'up', glyph: 'i-arrow-up', label: '上' },
    { key: 'down', glyph: 'i-arrow-down', label: '下' },
    { key: 'left', glyph: 'i-arrow-left', label: '左' },
    { key: 'right', glyph: 'i-arrow-right', label: '右' }
  ];

  function startDirection() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('direction', current.level);
    const rounds = diff.rounds || 5;
    const perMs = diff.perMs || 700;
    let span = diff.start || 3, round = 0, correct = 0, bestSpan = 0;

    function finish() {
      const score = Math.max(0, Math.min(100, Math.round(Math.max(0, bestSpan - 2) / 6 * 80 + (correct / rounds) * 20)));
      finishGame('direction', {
        score,
        metric: { span: bestSpan, rounds, correct },
        details: [
          { label: '最长序列', value: bestSpan ? bestSpan + ' 步' : '未完成' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }

    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', ((round - 1) / rounds) * 100);
      const seq = [];
      for (let i = 0; i < span; i++) seq.push(DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)]);
      playSequence(seq);
    }

    function playSequence(seq) {
      $('#drillBody').innerHTML =
        '<div class="dir-stage">' +
          '<p class="stage-status">看箭头依次出现</p>' +
          '<p class="stage-sub">' + seq.length + ' 步 · 记住方向和顺序</p>' +
          '<div class="dir-show" id="dirShow"></div>' +
          '<div class="dir-grid">' + DIRECTIONS.map((d) =>
            '<button class="dir-btn" type="button" data-dir="' + d.key + '" aria-label="' + d.label + '方向" disabled>' + icon(d.glyph) + '</button>'
          ).join('') + '</div>' +
        '</div>';
      const show = $('#dirShow');
      const tiles = $$('.dir-btn');
      let accepting = false;
      let input = [];

      seq.forEach((dir, i) => {
        ctl.timeout(() => {
          show.innerHTML = '<span class="dir-show-chip">' + icon(dir.glyph) + '</span>';
          ui.sound.tap(i);
          ctl.timeout(() => { show.innerHTML = ''; }, 520);
        }, 600 + i * perMs);
      });

      ctl.timeout(() => {
        tiles.forEach((t) => { t.disabled = false; });
        accepting = true;
        const st = $('.stage-status'); if (st) st.textContent = '轮到你了，按顺序点箭头';
        const sub = $('.stage-sub'); if (sub) sub.textContent = '共 ' + seq.length + ' 步';
      }, 600 + seq.length * perMs + 200);

      tiles.forEach((tile) => {
        tile.addEventListener('click', () => {
          if (!accepting || current.phase !== 'playing') return;
          if (tile.dataset.dir === seq[input.length]) {
            input.push(tile.dataset.dir);
            tile.classList.add('lit');
            ui.sound.tap(input.length - 1);
            ui.haptic(6);
            ctl.timeout(() => tile.classList.remove('lit'), 260);
            if (input.length === seq.length) {
              accepting = false;
              correct += 1;
              bestSpan = Math.max(bestSpan, span);
              span += 1;
              const st = $('.stage-status'); if (st) st.textContent = '很好。下一轮会多一步。';
              ui.sound.correct();
              ctl.timeout(nextRound, 950);
            }
          } else {
            accepting = false;
            tile.classList.add('miss');
            ui.sound.wrong();
            ui.haptic([20, 40, 20]);
            const st = $('.stage-status'); if (st) st.textContent = '顺序断了，看看完整的序列。';
            ctl.timeout(() => {
              tile.classList.remove('miss');
              flash(seq, 0, () => ctl.timeout(nextRound, 300));
            }, 520);
          }
        });
      });

      function flash(list, idx, done) {
        if (idx >= list.length) return done();
        const dir = list[idx];
        show.innerHTML = '<span class="dir-show-chip">' + icon(dir.glyph) + '</span>';
        ui.sound.tap(idx);
        ctl.timeout(() => {
          show.innerHTML = '';
          ctl.timeout(() => flash(list, idx + 1, done), 150);
        }, 360);
      }
    }

    nextRound();
  }

  // ---------------- tone ----------------
  const TONE_NOTES = [
    { idx: 0, freq: 392, name: '1' },
    { idx: 1, freq: 440, name: '2' },
    { idx: 2, freq: 523.25, name: '3' },
    { idx: 3, freq: 587.33, name: '4' },
    { idx: 4, freq: 659.25, name: '5' }
  ];

  function startTone() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('tone', current.level);
    const rounds = diff.rounds || 4;
    const perMs = diff.perMs || 750;
    let count = diff.count || 4, round = 0, correct = 0, bestCount = 0;

    function finish() {
      const score = Math.max(0, Math.min(100, Math.round(Math.max(0, bestCount - 3) / 3 * 80 + (correct / rounds) * 20)));
      finishGame('tone', {
        score,
        metric: { count: bestCount, rounds, correct },
        details: [
          { label: '最长音链', value: bestCount ? bestCount + ' 音' : '未完成' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }

    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', ((round - 1) / rounds) * 100);
      const seq = sample(TONE_NOTES, count);
      playSequence(seq);
    }

    function playSequence(seq) {
      $('#drillBody').innerHTML =
        '<div class="tone-stage">' +
          '<p class="stage-status">听音调依次响起</p>' +
          '<p class="stage-sub">' + seq.length + ' 个音 · 记住顺序</p>' +
          '<div class="tone-show" id="toneShow"></div>' +
          '<div class="tone-grid">' + TONE_NOTES.map((n) =>
            '<button class="tone-btn" type="button" data-idx="' + n.idx + '" aria-label="音 ' + (n.idx + 1) + '" disabled><i class="tone-dot"></i><b>' + (n.idx + 1) + '</b></button>'
          ).join('') + '</div>' +
        '</div>';
      const show = $('#toneShow');
      const tiles = $$('.tone-btn');
      let accepting = false;
      let input = [];

      seq.forEach((note, i) => {
        ctl.timeout(() => {
          show.innerHTML = '<span class="tone-show-chip">' + (i + 1) + '</span>';
          ui.sound.stim(note.freq, 0.42, { type: 'sine', gain: 0.14 });
          ctl.timeout(() => { show.innerHTML = ''; }, 460);
        }, 600 + i * perMs);
      });

      ctl.timeout(() => {
        tiles.forEach((t) => { t.disabled = false; });
        accepting = true;
        const st = $('.stage-status'); if (st) st.textContent = '轮到你了，按顺序点音调';
        const sub = $('.stage-sub'); if (sub) sub.textContent = '共 ' + seq.length + ' 个音';
      }, 600 + seq.length * perMs + 200);

      tiles.forEach((tile) => {
        tile.addEventListener('click', () => {
          if (!accepting || current.phase !== 'playing') return;
          const note = TONE_NOTES[Number(tile.dataset.idx)];
          if (note && note.idx === seq[input.length].idx) {
            input.push(note.idx);
            tile.classList.add('lit');
            ui.sound.stim(note.freq, 0.3, { type: 'sine', gain: 0.12 });
            ui.haptic(6);
            ctl.timeout(() => tile.classList.remove('lit'), 260);
            if (input.length === seq.length) {
              accepting = false;
              correct += 1;
              bestCount = Math.max(bestCount, count);
              count += 1;
              const st = $('.stage-status'); if (st) st.textContent = '很好。下一轮会多一个音。';
              ui.sound.correct();
              ctl.timeout(nextRound, 950);
            }
          } else {
            accepting = false;
            tile.classList.add('miss');
            ui.sound.wrong();
            ui.haptic([20, 40, 20]);
            const st = $('.stage-status'); if (st) st.textContent = '顺序断了，再听一遍。';
            ctl.timeout(() => {
              tile.classList.remove('miss');
              flash(seq, 0, () => ctl.timeout(nextRound, 300));
            }, 520);
          }
        });
      });

      function flash(list, idx, done) {
        if (idx >= list.length) return done();
        const note = list[idx];
        show.innerHTML = '<span class="tone-show-chip">' + (idx + 1) + '</span>';
        ui.sound.stim(note.freq, 0.4, { type: 'sine', gain: 0.14 });
        ctl.timeout(() => {
          show.innerHTML = '';
          ctl.timeout(() => flash(list, idx + 1, done), 150);
        }, 420);
      }
    }

    nextRound();
  }

  // ---------------- color ----------------
  const COLOR_SET = [
    { name: '红', hex: '#e5483d' },
    { name: '橙', hex: '#d97018' },
    { name: '黄', hex: '#d9a512' },
    { name: '绿', hex: '#1f9d63' },
    { name: '青', hex: '#1ba7c9' },
    { name: '蓝', hex: '#2f6fe4' },
    { name: '紫', hex: '#8e4ec6' }
  ];

  function startColor() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('color', current.level);
    const rounds = diff.rounds || 5;
    const perMs = diff.perMs || 720;
    let span = diff.start || 3, round = 0, correct = 0, bestSpan = 0;

    function finish() {
      const score = Math.max(0, Math.min(100, Math.round(Math.max(0, bestSpan - 2) / 6 * 80 + (correct / rounds) * 20)));
      finishGame('color', {
        score,
        metric: { span: bestSpan, rounds, correct },
        details: [
          { label: '最长序列', value: bestSpan ? bestSpan + ' 色' : '未完成' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }

    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', ((round - 1) / rounds) * 100);
      const seq = [];
      for (let i = 0; i < span; i++) seq.push(COLOR_SET[Math.floor(Math.random() * COLOR_SET.length)]);
      playSequence(seq);
    }

    function playSequence(seq) {
      $('#drillBody').innerHTML =
        '<div class="color-stage">' +
          '<p class="stage-status">看色块依次亮起</p>' +
          '<p class="stage-sub">' + seq.length + ' 个颜色 · 记住顺序</p>' +
          '<div class="color-show"><span class="color-block" id="colorBlock"></span></div>' +
          '<div class="color-grid">' + COLOR_SET.map((c) =>
            '<button class="color-btn" type="button" data-hex="' + c.hex + '" aria-label="' + c.name + '色" disabled><i style="background:' + c.hex + '"></i></button>'
          ).join('') + '</div>' +
        '</div>';
      const block = $('#colorBlock');
      const tiles = $$('.color-btn');
      let accepting = false;
      let input = [];

      seq.forEach((c, i) => {
        ctl.timeout(() => {
          block.style.background = c.hex;
          ui.sound.tap(i);
          ctl.timeout(() => { block.style.background = 'transparent'; }, 480);
        }, 600 + i * perMs);
      });

      ctl.timeout(() => {
        tiles.forEach((t) => { t.disabled = false; });
        accepting = true;
        const st = $('.stage-status'); if (st) st.textContent = '轮到你了，按顺序点颜色';
        const sub = $('.stage-sub'); if (sub) sub.textContent = '共 ' + seq.length + ' 个';
      }, 600 + seq.length * perMs + 200);

      tiles.forEach((tile) => {
        tile.addEventListener('click', () => {
          if (!accepting || current.phase !== 'playing') return;
          if (tile.dataset.hex === seq[input.length].hex) {
            input.push(tile.dataset.hex);
            tile.classList.add('lit');
            ui.sound.tap(input.length - 1);
            ui.haptic(6);
            ctl.timeout(() => tile.classList.remove('lit'), 260);
            if (input.length === seq.length) {
              accepting = false;
              correct += 1;
              bestSpan = Math.max(bestSpan, span);
              span += 1;
              const st = $('.stage-status'); if (st) st.textContent = '很好。下一轮会多一个颜色。';
              ui.sound.correct();
              ctl.timeout(nextRound, 950);
            }
          } else {
            accepting = false;
            tile.classList.add('miss');
            ui.sound.wrong();
            ui.haptic([20, 40, 20]);
            const st = $('.stage-status'); if (st) st.textContent = '顺序断了，看看完整的序列。';
            ctl.timeout(() => {
              tile.classList.remove('miss');
              flash(seq, 0, () => ctl.timeout(nextRound, 300));
            }, 520);
          }
        });
      });

      function flash(list, idx, done) {
        if (idx >= list.length) return done();
        block.style.background = list[idx].hex;
        ui.sound.tap(idx);
        ctl.timeout(() => {
          block.style.background = 'transparent';
          ctl.timeout(() => flash(list, idx + 1, done), 150);
        }, 420);
      }
    }

    nextRound();
  }

  // ---------------- chain ----------------
  function startChain() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('chain', current.level);
    const rounds = diff.rounds || 4;
    const SHOW = diff.showMs || 1500;
    let count = diff.count || 4, round = 0, correct = 0, bestCount = 0;

    const pool = [];
    (Yike.data.wordGroups || []).forEach((g) => {
      (g.words || []).forEach((w) => pool.push(w));
    });

    function finish() {
      const score = Math.max(0, Math.min(100, Math.round(Math.max(0, bestCount - 3) / 3 * 80 + (correct / rounds) * 20)));
      finishGame('chain', {
        score,
        metric: { count: bestCount, rounds, correct },
        details: [
          { label: '最长词链', value: bestCount ? bestCount + ' 词' : '未完成' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }

    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', ((round - 1) / rounds) * 100);
      const seq = sample(pool, Math.min(count, pool.length));
      playSequence(seq);
    }

    function playSequence(seq) {
      $('#drillBody').innerHTML =
        '<div class="chain-stage">' +
          '<p class="stage-status">记住这一串词的顺序</p>' +
          '<p class="stage-sub">' + seq.length + ' 个词 · 稍后按序点回</p>' +
          '<div class="chain-show" id="chainShow">' + seq.map((w, i) =>
            '<span class="chain-chip"><b>' + (i + 1) + '</b>' + esc(w) + '</span>'
          ).join('') + '</div>' +
          '<div class="chain-pool" id="chainPool"></div>' +
        '</div>';
      const show = $('#chainShow');
      const poolEl = $('#chainPool');
      let accepting = false;
      let input = [];

      ctl.timeout(() => {
        show.innerHTML = '';
        const st = $('.stage-status'); if (st) st.textContent = '轮到你了，按顺序点回这些词';
        const sub = $('.stage-sub'); if (sub) sub.textContent = '共 ' + seq.length + ' 个词';
        poolEl.innerHTML = shuffle(seq.slice()).map((w) =>
          '<button class="chain-btn" type="button" data-w="' + esc(w) + '">' + esc(w) + '</button>'
        ).join('');
        const btns = $$('.chain-btn');
        btns.forEach((b) => { b.disabled = false; });
        accepting = true;
        btns.forEach((btn) => {
          btn.addEventListener('click', () => {
            if (!accepting || current.phase !== 'playing') return;
            const w = btn.dataset.w;
            if (w === seq[input.length]) {
              input.push(w);
              btn.classList.add('lit');
              ui.sound.tap(input.length - 1);
              ui.haptic(6);
              ctl.timeout(() => btn.classList.remove('lit'), 260);
              if (input.length === seq.length) {
                accepting = false;
                correct += 1;
                bestCount = Math.max(bestCount, count);
                count += 1;
                const st = $('.stage-status'); if (st) st.textContent = '很好。下一轮会多一个词。';
                ui.sound.correct();
                ctl.timeout(nextRound, 950);
              }
            } else {
              accepting = false;
              btn.classList.add('miss');
              ui.sound.wrong();
              ui.haptic([20, 40, 20]);
              const st = $('.stage-status'); if (st) st.textContent = '顺序断了，再看看原链。';
              ctl.timeout(() => {
                btn.classList.remove('miss');
                flash(seq, 0, () => ctl.timeout(nextRound, 300));
              }, 520);
            }
          });
        });
      }, SHOW);

      function flash(list, idx, done) {
        if (idx >= list.length) return done();
        show.innerHTML = '<span class="chain-chip"><b>' + (idx + 1) + '</b>' + esc(list[idx]) + '</span>';
        ui.sound.tap(idx);
        ctl.timeout(() => {
          show.innerHTML = '';
          ctl.timeout(() => flash(list, idx + 1, done), 150);
        }, 420);
      }
    }

    nextRound();
  }

  // ---------------- 20 games · shared helpers ----------------
  function randInt(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
  function range(n) { return Array.from({ length: n }, (_, i) => i); }
  function shapeSvg(d, cls) { return '<svg class="' + (cls || 'shape-svg') + '" viewBox="0 0 100 100" aria-hidden="true"><path d="' + d + '"></path></svg>'; }
  function numberChoices(correct, spread, count, min, max) {
    const set = new Set([correct]);
    let guard = 0;
    while (set.size < count && guard++ < 120) {
      const v = correct + randInt(-spread, spread);
      if (v >= min && v <= max && v !== correct) set.add(v);
    }
    let v = min;
    while (set.size < count) { if (v !== correct) set.add(v); v += 1; }
    return shuffle(Array.from(set));
  }
  function roundPct(round, rounds) { return ((round - 1) / Math.max(1, rounds)) * 100; }
  function finishByCorrect(type, rounds, correct, metric, details) {
    const score = Math.max(0, Math.min(100, Math.round((correct / Math.max(1, rounds)) * 100)));
    finishGame(type, {
      score,
      metric: Object.assign({ rounds, correct }, metric || {}),
      details: details || [
        { label: '答对轮次', value: correct + ' / ' + rounds },
        { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
      ]
    });
  }
  function choicesBox(values, cls) {
    return '<div class="' + (cls || 'choice-row') + '">' + values.map((v) =>
      '<button class="choice-btn" type="button" data-value="' + esc(String(v)) + '">' + esc(String(v)) + '</button>'
    ).join('') + '</div>';
  }
  function bindChoice(box, answer, onRight, onWrong) {
    const buttons = Array.from(box.querySelectorAll('.choice-btn'));
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (current.phase !== 'playing') return;
        buttons.forEach((b) => { b.disabled = true; });
        if (String(btn.dataset.value) === String(answer)) {
          btn.classList.add('is-correct');
          if (onRight) onRight();
        } else {
          btn.classList.add('is-wrong');
          if (onWrong) onWrong();
        }
      });
    });
  }

  // ---------------- addup ----------------
  function startAddup() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('addup', current.level);
    const rounds = diff.rounds || 5;
    let span = diff.start || 4, round = 0, correct = 0, maxAdd = 0;
    function finish() {
      const score = Math.max(0, Math.min(100, Math.round((correct / rounds) * 75 + Math.min(25, maxAdd * 4))));
      finishGame('addup', {
        score,
        metric: { maxAdd, rounds, correct },
        details: [
          { label: '最长连加', value: maxAdd ? maxAdd + ' 个' : '未完成' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const seq = Array.from({ length: span }, () => randInt(1, 9));
      const sum = seq.reduce((a, b) => a + b, 0);
      $('#drillBody').innerHTML =
        '<div class="addup-stage">' +
          '<p class="stage-status">记住每个数字，在心里累加</p>' +
          '<p class="stage-sub">' + span + ' 个数字 · 全部消失后选出总和</p>' +
          '<div class="addup-display" id="addupShow"></div>' +
          '<div class="addup-options" id="addupOptions"></div>' +
        '</div>';
      const show = $('#addupShow');
      seq.forEach((n, i) => {
        ctl.timeout(() => {
          show.innerHTML = '<span class="addup-num">' + n + '</span>';
          ui.sound.tap(i);
          ctl.timeout(() => { show.innerHTML = ''; }, Math.max(180, diff.perMs * 0.62));
        }, 420 + i * diff.perMs);
      });
      ctl.timeout(() => {
        show.innerHTML = '<span class="addup-ask">总和是？</span>';
        const box = $('#addupOptions');
        box.innerHTML = choicesBox(numberChoices(sum, 7, 4, 3, 60));
        bindChoice(box, sum, () => {
          correct += 1; maxAdd = Math.max(maxAdd, span); span += 1;
          $('.stage-status').textContent = '正确。下一轮多一个数字。';
          ui.sound.correct(); ui.haptic(8);
          ctl.timeout(nextRound, 760);
        }, () => {
          $('.stage-status').textContent = '总和是 ' + sum + '，下一轮再试。';
          ui.sound.wrong(); ui.haptic([20, 40, 20]);
          ctl.timeout(nextRound, 1150);
        });
      }, 420 + seq.length * diff.perMs + 220);
    }
    nextRound();
  }

  // ---------------- sentence ----------------
  function startSentence() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('sentence', current.level);
    const rounds = diff.rounds || 5;
    let span = diff.start || 4, round = 0, correct = 0, bestSpan = 0;
    function finish() {
      const score = Math.max(0, Math.min(100, Math.round(Math.max(0, bestSpan - 2) / 7 * 75 + (correct / rounds) * 25)));
      finishGame('sentence', {
        score,
        metric: { span: bestSpan, rounds, correct },
        details: [
          { label: '最长句子', value: bestSpan ? bestSpan + ' 词' : '未完成' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const group = Yike.data.wordGroups[randInt(0, Yike.data.wordGroups.length - 1)];
      const words = sample(group.words, span);
      $('#drillBody').innerHTML =
        '<div class="sentence-stage">' +
          '<p class="stage-status">记住这句话</p>' +
          '<p class="stage-sub">' + span + ' 个词 · 稍后按原序点回</p>' +
          '<div class="sentence-show" id="sentenceShow">' + esc(words.join('，')) + '</div>' +
          '<div class="sentence-pool" id="sentencePool"></div>' +
        '</div>';
      const show = $('#sentenceShow');
      ctl.timeout(() => {
        show.classList.add('is-hidden');
        show.textContent = '句子散开了';
        const extras = sample(group.words.filter((w) => words.indexOf(w) < 0), Math.min(3, group.words.length - words.length));
        const pool = shuffle(words.concat(extras));
        const box = $('#sentencePool');
        box.innerHTML = pool.map((w) => '<button class="word-chip" type="button" data-word="' + esc(w) + '">' + esc(w) + '</button>').join('');
        let cursor = 0;
        const chips = Array.from(box.querySelectorAll('.word-chip'));
        chips.forEach((chip) => {
          chip.addEventListener('click', () => {
            if (current.phase !== 'playing') return;
            if (chip.dataset.word === words[cursor]) {
              chip.classList.add('is-picked');
              chip.disabled = true;
              cursor += 1;
              ui.sound.tap(cursor - 1);
              if (cursor >= words.length) {
                correct += 1; bestSpan = Math.max(bestSpan, span); span += 1;
                $('.stage-status').textContent = '复述正确，下一句会更长。';
                ui.sound.correct(); ui.haptic(8);
                ctl.timeout(nextRound, 900);
              }
            } else {
              chips.forEach((c) => { c.disabled = true; });
              chip.classList.add('is-wrong');
              $('.stage-status').textContent = '顺序断了，原句是「' + words.join('，') + '」。';
              ui.sound.wrong(); ui.haptic([20, 40, 20]);
              ctl.timeout(nextRound, 1400);
            }
          });
        });
      }, 500 + span * diff.perMs);
    }
    nextRound();
  }

  // ---------------- position ----------------
  function startPosition() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('position', current.level);
    const rounds = diff.rounds || 5;
    const SIZE = 16;
    let span = diff.start || 4, round = 0, correct = 0, bestSpan = 0;
    function finish() {
      const score = Math.max(0, Math.min(100, Math.round(Math.max(0, bestSpan - 2) / 8 * 75 + (correct / rounds) * 25)));
      finishGame('position', {
        score,
        metric: { span: bestSpan, rounds, correct },
        details: [
          { label: '最长记住', value: bestSpan ? bestSpan + ' 格' : '未完成' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const lit = sample(range(SIZE), span);
      $('#drillBody').innerHTML =
        '<div class="position-stage">' +
          '<p class="stage-status">记住亮起的格子</p>' +
          '<p class="stage-sub">' + span + ' 格 · 熄灭后全部点回</p>' +
          '<div class="position-grid" id="positionGrid">' + range(SIZE).map((i) =>
            '<button class="position-cell" type="button" data-i="' + i + '" disabled></button>'
          ).join('') + '</div>' +
        '</div>';
      const cells = Array.from($('#positionGrid').querySelectorAll('.position-cell'));
      lit.forEach((i) => cells[i].classList.add('is-lit'));
      const showMs = diff.baseMs + diff.perCell * span;
      ctl.timeout(() => {
        lit.forEach((i) => cells[i].classList.remove('is-lit'));
        cells.forEach((c) => { c.disabled = false; });
        $('.stage-status').textContent = '轮到你了，点出刚才亮过的格子';
        let found = 0, wrong = false;
        cells.forEach((cell) => {
          cell.addEventListener('click', () => {
            if (current.phase !== 'playing' || wrong) return;
            const idx = Number(cell.dataset.i);
            if (lit.indexOf(idx) >= 0 && !cell.classList.contains('is-found')) {
              cell.classList.add('is-found');
              found += 1;
              ui.sound.tap(found - 1);
              if (found >= lit.length) {
                correct += 1; bestSpan = Math.max(bestSpan, span); span += 1;
                $('.stage-status').textContent = '全部找回，下一轮多一格。';
                ui.sound.correct(); ui.haptic(8);
                ctl.timeout(nextRound, 900);
              }
            } else {
              wrong = true;
              cell.classList.add('is-wrong');
              cells.forEach((c) => { c.disabled = true; });
              lit.forEach((i) => cells[i].classList.add('is-missed'));
              $('.stage-status').textContent = '点错了，亮过的位置已经标出。';
              ui.sound.wrong(); ui.haptic([20, 40, 20]);
              ctl.timeout(nextRound, 1400);
            }
          });
        });
      }, showMs);
    }
    nextRound();
  }

  // ---------------- rotate ----------------
  function startRotate() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('rotate', current.level);
    const rounds = diff.rounds || 5;
    const angles = [0, 90, 180, 270];
    let round = 0, correct = 0;
    function finish() { finishByCorrect('rotate', rounds, correct, {}, [
      { label: '答对题数', value: correct + ' / ' + rounds },
      { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
    ]); }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const set = Yike.data.shapeSets[randInt(0, Yike.data.shapeSets.length - 1)];
      const path = set[randInt(0, set.length - 1)];
      const angle = angles[randInt(0, 3)];
      $('#drillBody').innerHTML =
        '<div class="rotate-stage">' +
          '<p class="stage-status">看清这个图形的朝向</p>' +
          '<p class="stage-sub">它转到了哪个角度？</p>' +
          '<div class="rotate-show" id="rotateShow"><div class="rotate-figure" style="transform:rotate(' + angle + 'deg)">' + shapeSvg(path) + '</div></div>' +
          '<div class="rotate-options" id="rotateOptions"></div>' +
        '</div>';
      ctl.timeout(() => {
        $('#rotateShow').classList.add('is-ask');
        const box = $('#rotateOptions');
        const opts = shuffle(angles.slice());
        box.innerHTML = opts.map((a) =>
          '<button class="rotate-opt" type="button" data-angle="' + a + '"><span class="rotate-mini" style="transform:rotate(' + a + 'deg)">' + shapeSvg(path) + '</span></button>'
        ).join('');
        box.querySelectorAll('.rotate-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (current.phase !== 'playing') return;
            box.querySelectorAll('.rotate-opt').forEach((b) => { b.disabled = true; });
            if (Number(btn.dataset.angle) === angle) {
              btn.classList.add('is-correct'); correct += 1;
              $('.stage-status').textContent = '朝向判断正确。';
              ui.sound.correct(); ui.haptic(6);
            } else {
              btn.classList.add('is-wrong');
              $('.stage-status').textContent = '正确角度是 ' + angle + '°。';
              ui.sound.wrong(); ui.haptic([18, 36, 18]);
            }
            ctl.timeout(nextRound, 950);
          });
        });
      }, diff.showMs);
    }
    nextRound();
  }

  // ---------------- diff ----------------
  function startDiff() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('diff', current.level);
    const rounds = diff.rounds || 4;
    const grid = diff.grid || 5;
    let round = 0, correct = 0, bestDiffs = 0;
    function finish() {
      const score = Math.max(0, Math.min(100, Math.round((correct / rounds) * 70 + Math.min(30, bestDiffs * 6))));
      finishGame('diff', {
        score,
        metric: { diffs: bestDiffs, rounds, correct },
        details: [
          { label: '最多差异', value: bestDiffs + ' 处' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const total = grid * grid;
      const base = range(total).map((i) => (i * 7 + 3) % 5);
      const diffIdx = sample(range(total), diff.diffs || 3);
      $('#drillBody').innerHTML =
        '<div class="diff-stage">' +
          '<p class="stage-status">点出右边所有不同的格子</p>' +
          '<p class="stage-sub">共 ' + diffIdx.length + ' 处差异</p>' +
          '<div class="diff-panels">' +
            '<div class="diff-panel" style="--cols:' + grid + '">' + base.map((v) => '<span class="diff-cell diff-cell--' + v + '"></span>').join('') + '</div>' +
            '<div class="diff-panel" id="diffRight" style="--cols:' + grid + '">' + base.map((v, i) =>
              '<button class="diff-cell diff-cell--' + (diffIdx.indexOf(i) >= 0 ? (v + 2) % 5 : v) + '" type="button" data-i="' + i + '"></button>'
            ).join('') + '</div>' +
          '</div>' +
        '</div>';
      const box = $('#diffRight');
      const found = new Set();
      let wrong = 0;
      box.querySelectorAll('.diff-cell').forEach((cell) => {
        cell.addEventListener('click', () => {
          if (current.phase !== 'playing') return;
          const i = Number(cell.dataset.i);
          if (cell.classList.contains('is-found')) return;
          if (diffIdx.indexOf(i) >= 0) {
            cell.classList.add('is-found');
            found.add(i);
            ui.sound.tap(found.size - 1);
            ui.haptic(5);
            if (found.size >= diffIdx.length) {
              box.querySelectorAll('.diff-cell').forEach((c) => { c.disabled = true; });
              if (wrong === 0) { correct += 1; }
              bestDiffs = Math.max(bestDiffs, diffIdx.length);
              $('.stage-status').textContent = wrong === 0 ? '全部找齐。' : '找齐了，但点错过 ' + wrong + ' 次。';
              if (wrong === 0) { ui.sound.correct(); } else { ui.sound.tap(0); }
              ctl.timeout(nextRound, 950);
            }
          } else {
            wrong += 1;
            cell.classList.add('is-wrong');
            ui.sound.wrong();
            ui.haptic([14, 28, 14]);
            ctl.timeout(() => cell.classList.remove('is-wrong'), 380);
          }
        });
      });
    }
    nextRound();
  }

  // ---------------- gseq ----------------
  function startGseq() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('gseq', current.level);
    const rounds = diff.rounds || 5;
    let round = 0, correct = 0;
    function finish() { finishByCorrect('gseq', rounds, correct, {}, [
      { label: '答对题数', value: correct + ' / ' + rounds },
      { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
    ]); }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const set = Yike.data.shapeSets[randInt(0, Yike.data.shapeSets.length - 1)];
      const start = randInt(0, set.length - 1);
      const step = randInt(1, 3);
      const len = diff.len || 4;
      const seq = [];
      for (let i = 0; i < len; i++) seq.push((start + i * step) % set.length);
      const answer = (start + len * step) % set.length;
      $('#drillBody').innerHTML =
        '<div class="gseq-stage">' +
          '<p class="stage-status">找出图形的规律</p>' +
          '<p class="stage-sub">下一个应该是什么？</p>' +
          '<div class="gseq-track" id="gseqTrack">' + seq.map((idx) => '<span class="gseq-item">' + shapeSvg(set[idx]) + '</span>').join('') + '<span class="gseq-item gseq-q">?</span></div>' +
          '<div class="gseq-options" id="gseqOptions"></div>' +
        '</div>';
      ctl.timeout(() => {
        const box = $('#gseqOptions');
        const candidates = shuffle([answer].concat(sample(range(set.length).filter((i) => i !== answer), Math.min(3, set.length - 1))));
        box.innerHTML = candidates.map((idx) => '<button class="gseq-opt" type="button" data-idx="' + idx + '">' + shapeSvg(set[idx]) + '</button>').join('');
        box.querySelectorAll('.gseq-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (current.phase !== 'playing') return;
            box.querySelectorAll('.gseq-opt').forEach((b) => { b.disabled = true; });
            if (Number(btn.dataset.idx) === answer) {
              btn.classList.add('is-correct'); correct += 1;
              $('.stage-status').textContent = '规律找对了。';
              ui.sound.correct(); ui.haptic(6);
            } else {
              btn.classList.add('is-wrong');
              $('.stage-status').textContent = '正确的下一项已经标出。';
              box.querySelectorAll('.gseq-opt').forEach((b) => { if (Number(b.dataset.idx) === answer) b.classList.add('is-correct'); });
              ui.sound.wrong(); ui.haptic([18, 36, 18]);
            }
            ctl.timeout(nextRound, 1000);
          });
        });
      }, 600 + len * 260);
    }
    nextRound();
  }

  // ---------------- occlude ----------------
  function startOcclude() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('occlude', current.level);
    const rounds = diff.rounds || 5;
    let round = 0, correct = 0;
    function finish() { finishByCorrect('occlude', rounds, correct, {}, [
      { label: '答对题数', value: correct + ' / ' + rounds },
      { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
    ]); }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const set = Yike.data.shapeSets[randInt(0, Yike.data.shapeSets.length - 1)];
      const path = set[randInt(0, set.length - 1)];
      const candidates = shuffle([path].concat(sample(set.filter((d) => d !== path), 3)));
      $('#drillBody').innerHTML =
        '<div class="occlude-stage">' +
          '<p class="stage-status">记住这个图形</p>' +
          '<p class="stage-sub">它很快会被遮住</p>' +
          '<div class="occlude-show" id="occludeShow">' + shapeSvg(path) + '<span class="occlude-cover" id="occludeCover">?</span></div>' +
          '<div class="occlude-options" id="occludeOptions"></div>' +
        '</div>';
      ctl.timeout(() => {
        $('#occludeCover').classList.add('is-on');
        const box = $('#occludeOptions');
        box.innerHTML = candidates.map((d) => '<button class="occlude-opt" type="button" data-path="' + esc(d) + '">' + shapeSvg(d) + '</button>').join('');
        box.querySelectorAll('.occlude-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (current.phase !== 'playing') return;
            box.querySelectorAll('.occlude-opt').forEach((b) => { b.disabled = true; });
            if (btn.dataset.path === path) {
              btn.classList.add('is-correct'); correct += 1;
              $('.stage-status').textContent = '就是它。';
              ui.sound.correct(); ui.haptic(6);
            } else {
              btn.classList.add('is-wrong');
              $('.stage-status').textContent = '刚才的图形已经标出。';
              box.querySelectorAll('.occlude-opt').forEach((b) => { if (b.dataset.path === path) b.classList.add('is-correct'); });
              ui.sound.wrong(); ui.haptic([18, 36, 18]);
            }
            ctl.timeout(nextRound, 980);
          });
        });
      }, diff.showMs);
    }
    nextRound();
  }

  // ---------------- sort ----------------
  function startSort() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('sort', current.level);
    const rounds = diff.rounds || 5;
    let round = 0, correct = 0;
    const bins = [
      { name: '基础几何', set: 0 }, { name: '方向箭头', set: 1 },
      { name: '圆润造型', set: 2 }, { name: '组合图形', set: 3 }
    ];
    function finish() { finishByCorrect('sort', rounds, correct, {}, [
      { label: '答对题数', value: correct + ' / ' + rounds },
      { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
    ]); }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const correctBin = randInt(0, bins.length - 1);
      const path = Yike.data.shapeSets[bins[correctBin].set][randInt(0, 7)];
      const opts = shuffle([correctBin].concat(sample([0, 1, 2, 3].filter((i) => i !== correctBin), 1)));
      $('#drillBody').innerHTML =
        '<div class="sort-stage">' +
          '<p class="stage-status">这个图形属于哪一类？</p>' +
          '<p class="stage-sub">看轮廓，把它放进正确的框</p>' +
          '<div class="sort-figure">' + shapeSvg(path) + '</div>' +
          '<div class="sort-bins" id="sortBins">' + opts.map((i) =>
            '<button class="sort-bin" type="button" data-bin="' + i + '"><span class="sort-bin-name">' + esc(bins[i].name) + '</span></button>'
          ).join('') + '</div>' +
        '</div>';
      const box = $('#sortBins');
      box.querySelectorAll('.sort-bin').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (current.phase !== 'playing') return;
          box.querySelectorAll('.sort-bin').forEach((b) => { b.disabled = true; });
          if (Number(btn.dataset.bin) === correctBin) {
            btn.classList.add('is-correct'); correct += 1;
            $('.stage-status').textContent = '分类正确。';
            ui.sound.correct(); ui.haptic(6);
          } else {
            btn.classList.add('is-wrong');
            box.querySelectorAll('.sort-bin').forEach((b) => { if (Number(b.dataset.bin) === correctBin) b.classList.add('is-correct'); });
            $('.stage-status').textContent = '它属于「' + bins[correctBin].name + '」。';
            ui.sound.wrong(); ui.haptic([18, 36, 18]);
          }
          ctl.timeout(nextRound, 950);
        });
      });
    }
    nextRound();
  }

  // ---------------- idiom ----------------
  function startIdiom() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('idiom', current.level);
    const rounds = diff.rounds || 5;
    const optionCount = diff.options || 4;
    let round = 0, correct = 0;
    function finish() { finishByCorrect('idiom', rounds, correct, {}, [
      { label: '答对题数', value: correct + ' / ' + rounds },
      { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
    ]); }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const pair = Yike.data.idiomPairs[randInt(0, Yike.data.idiomPairs.length - 1)];
      const others = Yike.data.idiomPairs.filter((p) => p[1] !== pair[1]).map((p) => p[1]);
      const options = shuffle([pair[1]].concat(sample(others, optionCount - 1)));
      $('#drillBody').innerHTML =
        '<div class="idiom-stage">' +
          '<p class="stage-status">上一句是</p>' +
          '<div class="idiom-prompt">' + esc(pair[0]) + '</div>' +
          '<p class="stage-sub">选出能接住末字的下句</p>' +
          '<div class="idiom-options" id="idiomOptions">' + options.map((w) =>
            '<button class="idiom-opt" type="button" data-word="' + esc(w) + '">' + esc(w) + '</button>'
          ).join('') + '</div>' +
        '</div>';
      const box = $('#idiomOptions');
      bindChoice(box, pair[1], () => {
        correct += 1;
        $('.stage-status').textContent = '接上了。';
        ui.sound.correct(); ui.haptic(6);
        ctl.timeout(nextRound, 800);
      }, () => {
        $('.stage-status').textContent = '正确的下句是「' + pair[1] + '」。';
        ui.sound.wrong(); ui.haptic([18, 36, 18]);
        ctl.timeout(nextRound, 1100);
      });
    }
    nextRound();
  }

  // ---------------- antonym ----------------
  function startAntonym() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('antonym', current.level);
    const rounds = diff.rounds || 5;
    const optionCount = diff.options || 4;
    let round = 0, correct = 0;
    function finish() { finishByCorrect('antonym', rounds, correct, {}, [
      { label: '答对题数', value: correct + ' / ' + rounds },
      { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
    ]); }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const pair = Yike.data.antonymPairs[randInt(0, Yike.data.antonymPairs.length - 1)];
      const others = Yike.data.antonymPairs.filter((p) => p[1] !== pair[1]).map((p) => p[1]);
      const options = shuffle([pair[1]].concat(sample(others, optionCount - 1)));
      $('#drillBody').innerHTML =
        '<div class="antonym-stage">' +
          '<p class="stage-status">它的反义词是？</p>' +
          '<div class="antonym-prompt">' + esc(pair[0]) + '</div>' +
          '<div class="antonym-options" id="antonymOptions">' + options.map((w) =>
            '<button class="antonym-opt" type="button" data-word="' + esc(w) + '">' + esc(w) + '</button>'
          ).join('') + '</div>' +
        '</div>';
      const box = $('#antonymOptions');
      bindChoice(box, pair[1], () => {
        correct += 1;
        $('.stage-status').textContent = '回答正确。';
        ui.sound.correct(); ui.haptic(6);
        ctl.timeout(nextRound, 760);
      }, () => {
        $('.stage-status').textContent = '「' + pair[0] + '」的反义词是「' + pair[1] + '」。';
        ui.sound.wrong(); ui.haptic([18, 36, 18]);
        ctl.timeout(nextRound, 1100);
      });
    }
    nextRound();
  }

  // ---------------- category ----------------
  function startCategory() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('category', current.level);
    const rounds = diff.rounds || 5;
    const targets = diff.targets || 4;
    const poolSize = diff.pool || 9;
    let round = 0, correct = 0;
    function finish() { finishByCorrect('category', rounds, correct, {}, [
      { label: '答对题数', value: correct + ' / ' + rounds },
      { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
    ]); }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const groupIdx = randInt(0, Yike.data.wordGroups.length - 1);
      const group = Yike.data.wordGroups[groupIdx];
      const targetWords = sample(group.words, targets);
      const others = [];
      Yike.data.wordGroups.forEach((g, i) => { if (i !== groupIdx) others.push(...sample(g.words, 4)); });
      const pool = shuffle(targetWords.concat(sample(others, poolSize - targets)));
      $('#drillBody').innerHTML =
        '<div class="category-stage">' +
          '<p class="stage-status">记住这一组「' + esc(group.name) + '」词</p>' +
          '<p class="stage-sub">' + targets + ' 个词 · 稍后从混合词里点出来</p>' +
          '<div class="category-show" id="categoryShow">' + targetWords.map((w) => '<span class="category-chip">' + esc(w) + '</span>').join('') + '</div>' +
          '<div class="category-pool" id="categoryPool"></div>' +
          '<div class="category-actions"><button class="btn btn-primary" type="button" id="categorySubmit" disabled>提交选择</button></div>' +
        '</div>';
      ctl.timeout(() => {
        $('#categoryShow').innerHTML = '<span class="category-hint">现在从下面的词里找出刚才见过的 ' + targets + ' 个</span>';
        const box = $('#categoryPool');
        box.innerHTML = pool.map((w) => '<button class="word-chip" type="button" data-word="' + esc(w) + '">' + esc(w) + '</button>').join('');
        const chosen = new Set();
        box.querySelectorAll('.word-chip').forEach((chip) => {
          chip.addEventListener('click', () => {
            if (current.phase !== 'playing') return;
            const w = chip.dataset.word;
            if (chosen.has(w)) { chosen.delete(w); chip.classList.remove('is-picked'); }
            else { chosen.add(w); chip.classList.add('is-picked'); }
            $('#categorySubmit').disabled = chosen.size === 0;
          });
        });
        $('#categorySubmit').onclick = () => {
          if (current.phase !== 'playing') return;
          box.querySelectorAll('.word-chip').forEach((c) => { c.disabled = true; });
          const hit = targetWords.every((w) => chosen.has(w)) && chosen.size === targetWords.length;
          if (hit) {
            correct += 1;
            $('.stage-status').textContent = '全部找对。';
            ui.sound.correct(); ui.haptic(8);
          } else {
            $('.stage-status').textContent = '目标词是：' + targetWords.join('、') + '。';
            ui.sound.wrong(); ui.haptic([20, 40, 20]);
          }
          ctl.timeout(nextRound, hit ? 900 : 1500);
        };
      }, diff.showMs);
    }
    nextRound();
  }

  // ---------------- pairup ----------------
  function startPairup() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('pairup', current.level);
    const rounds = diff.rounds || 4;
    const pairCount = diff.pairs || 4;
    let round = 0, correct = 0, bestPairs = 0;
    function finish() {
      const score = Math.max(0, Math.min(100, Math.round((correct / rounds) * 70 + (bestPairs / 6) * 30)));
      finishGame('pairup', {
        score,
        metric: { pairs: bestPairs, rounds, correct },
        details: [
          { label: '最多配对', value: bestPairs + ' 对' },
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const source = sample(Yike.data.associations, pairCount);
      const left = shuffle(source.map((p) => p[0]));
      const right = shuffle(source.map((p) => p[1]));
      const lookup = {};
      source.forEach((p) => { lookup[p[0]] = p[1]; });
      $('#drillBody').innerHTML =
        '<div class="pairup-stage">' +
          '<p class="stage-status">把有联系的词两两配对</p>' +
          '<p class="stage-sub">先点左列，再点右列</p>' +
          '<div class="pairup-columns">' +
            '<div class="pairup-col" id="pairLeft">' + left.map((w) => '<button class="pair-chip" type="button" data-side="left" data-word="' + esc(w) + '">' + esc(w) + '</button>').join('') + '</div>' +
            '<div class="pairup-col" id="pairRight">' + right.map((w) => '<button class="pair-chip" type="button" data-side="right" data-word="' + esc(w) + '">' + esc(w) + '</button>').join('') + '</div>' +
          '</div>' +
        '</div>';
      let selected = null, matched = 0;
      const leftBox = $('#pairLeft'), rightBox = $('#pairRight');
      leftBox.querySelectorAll('.pair-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (current.phase !== 'playing') return;
          leftBox.querySelectorAll('.pair-chip').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          selected = btn;
        });
      });
      rightBox.querySelectorAll('.pair-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (current.phase !== 'playing' || !selected) return;
          const word = selected.dataset.word;
          if (lookup[word] === btn.dataset.word) {
            selected.classList.add('is-matched'); selected.disabled = true;
            btn.classList.add('is-matched'); btn.disabled = true;
            selected.classList.remove('is-selected');
            selected = null;
            matched += 1;
            ui.sound.correct(); ui.haptic(6);
            if (matched >= pairCount) {
              correct += 1; bestPairs = Math.max(bestPairs, pairCount);
              $('.stage-status').textContent = '全部配对完成。';
              ctl.timeout(nextRound, 900);
            }
          } else {
            btn.classList.add('is-wrong');
            ui.sound.wrong(); ui.haptic([16, 32, 16]);
            ctl.timeout(() => btn.classList.remove('is-wrong'), 420);
          }
        });
      });
    }
    nextRound();
  }

  // ---------------- dual ----------------
  function startDual() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('dual', current.level);
    const rounds = diff.rounds || 8;
    let round = 0, hits = 0, misses = 0;
    function finish() {
      const score = Math.max(0, Math.min(100, Math.round((hits / Math.max(1, rounds)) * 100)));
      finishGame('dual', {
        score,
        metric: { hits, rounds, misses },
        details: [
          { label: '命中', value: hits + ' / ' + rounds },
          { label: '失误', value: misses + ' 次' },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const target = Math.random() < 0.5 ? 'a' : 'b';
      const posA = { x: randInt(15, 80), y: randInt(15, 80) };
      const posB = { x: randInt(15, 80), y: randInt(15, 80) };
      $('#drillBody').innerHTML =
        '<div class="dual-stage">' +
          '<p class="stage-status">盯住' + (target === 'a' ? '蓝色' : '橙色') + '光点</p>' +
          '<p class="stage-sub">停下时点中它</p>' +
          '<div class="dual-field" id="dualField">' +
            '<span class="dual-dot dual-dot--a" id="dualA" style="left:' + posA.x + '%;top:' + posA.y + '%"></span>' +
            '<span class="dual-dot dual-dot--b" id="dualB" style="left:' + posB.x + '%;top:' + posB.y + '%"></span>' +
          '</div>' +
        '</div>';
      const field = $('#dualField');
      const a = $('#dualA'), b = $('#dualB');
      let stopped = false;
      const timer = ctl.interval(() => {
        [a, b].forEach((el) => {
          el.style.left = randInt(10, 86) + '%';
          el.style.top = randInt(12, 82) + '%';
        });
      }, diff.moveMs);
      ctl.timeout(() => {
        clearInterval(timer);
        stopped = true;
        $('.stage-status').textContent = '停下，点中' + (target === 'a' ? '蓝色' : '橙色') + '光点';
        [a, b].forEach((el) => el.classList.add('is-still'));
        const onPick = (picked) => {
          if (current.phase !== 'playing' || !picked) return;
          field.querySelectorAll('.dual-dot').forEach((el) => { el.style.pointerEvents = 'none'; });
          if (picked === target) { hits += 1; ui.sound.correct(); ui.haptic(6); }
          else { misses += 1; ui.sound.wrong(); ui.haptic([18, 36, 18]); }
          ctl.timeout(nextRound, 620);
        };
        a.onclick = () => onPick('a');
        b.onclick = () => onPick('b');
        ctl.timeout(() => { if (stopped) onPick(null); }, 1500);
      }, diff.moveMs * 3);
    }
    nextRound();
  }

  // ---------------- disturb ----------------
  function startDisturb() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('disturb', current.level);
    const trials = diff.trials || 10;
    const cells = diff.cells || 25;
    const symbols = ['◆', '●', '▲', '■', '★', '✚', '❖', '⬢'];
    let trial = 0, correct = 0;
    function finish() {
      finishGame('disturb', {
        score: Math.max(0, Math.min(100, Math.round((correct / trials) * 100))),
        metric: { trials, correct },
        details: [
          { label: '找到', value: correct + ' / ' + trials },
          { label: '正确率', value: Math.round((correct / trials) * 100) + '%' },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }
    function nextTrial() {
      if (trial >= trials) return finish();
      trial += 1;
      setHeader('第 ' + trial + ' / ' + trials + ' 题', roundPct(trial, trials));
      const target = symbols[randInt(0, symbols.length - 1)];
      const decoys = symbols.filter((s) => s !== target);
      const grid = [];
      for (let i = 0; i < cells; i++) grid.push(decoys[randInt(0, decoys.length - 1)]);
      const targetIdx = randInt(0, cells - 1);
      grid[targetIdx] = target;
      $('#drillBody').innerHTML =
        '<div class="disturb-stage">' +
          '<p class="stage-status">找到这个符号</p>' +
          '<div class="disturb-target">' + esc(target) + '</div>' +
          '<div class="disturb-grid" id="disturbGrid" style="--cols:' + Math.round(Math.sqrt(cells)) + '">' + grid.map((s, i) =>
            '<button class="disturb-cell" type="button" data-i="' + i + '">' + esc(s) + '</button>'
          ).join('') + '</div>' +
        '</div>';
      const box = $('#disturbGrid');
      let done = false;
      box.querySelectorAll('.disturb-cell').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (current.phase !== 'playing' || done) return;
          done = true;
          if (Number(btn.dataset.i) === targetIdx) {
            btn.classList.add('is-correct'); correct += 1;
            ui.sound.correct(); ui.haptic(6);
          } else {
            btn.classList.add('is-wrong');
            box.querySelectorAll('.disturb-cell')[targetIdx].classList.add('is-correct');
            ui.sound.wrong(); ui.haptic([16, 32, 16]);
          }
          ctl.timeout(nextTrial, 520);
        });
      });
      ctl.timeout(() => {
        if (done) return;
        done = true;
        box.querySelectorAll('.disturb-cell')[targetIdx].classList.add('is-correct');
        $('.stage-status').textContent = '时间到，目标已经标出。';
        ui.sound.wrong();
        ctl.timeout(nextTrial, 720);
      }, diff.targetMs);
    }
    nextTrial();
  }

  // ---------------- rhythm ----------------
  function startRhythm() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('rhythm', current.level);
    const rounds = diff.rounds || 5;
    const PADS = 4;
    let len = diff.len || 4, round = 0, correct = 0;
    function finish() { finishByCorrect('rhythm', rounds, correct, {}, [
      { label: '答对轮次', value: correct + ' / ' + rounds },
      { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
    ]); }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const seq = Array.from({ length: len }, () => randInt(0, PADS - 1));
      $('#drillBody').innerHTML =
        '<div class="rhythm-stage">' +
          '<p class="stage-status">看清鼓垫亮起的节奏</p>' +
          '<p class="stage-sub">' + seq.length + ' 拍 · 稍后按同样顺序敲回</p>' +
          '<div class="rhythm-pads" id="rhythmPads">' + Array.from({ length: PADS }, (_, i) =>
            '<button class="rhythm-pad" type="button" data-i="' + i + '" disabled><span>' + (i + 1) + '</span></button>'
          ).join('') + '</div>' +
        '</div>';
      const pads = Array.from($('#rhythmPads').querySelectorAll('.rhythm-pad'));
      seq.forEach((p, i) => {
        ctl.timeout(() => {
          pads[p].classList.add('is-lit');
          ui.sound.tap(p);
          ctl.timeout(() => pads[p].classList.remove('is-lit'), Math.max(120, diff.perMs * 0.55));
        }, 480 + i * diff.perMs);
      });
      ctl.timeout(() => {
        pads.forEach((p) => { p.disabled = false; });
        $('.stage-status').textContent = '轮到你了，按顺序敲回';
        let cursor = 0;
        pads.forEach((pad) => {
          pad.addEventListener('click', () => {
            if (current.phase !== 'playing') return;
            const i = Number(pad.dataset.i);
            if (i === seq[cursor]) {
              cursor += 1;
              pad.classList.add('is-hit');
              ui.sound.tap(i); ui.haptic(5);
              ctl.timeout(() => pad.classList.remove('is-hit'), 200);
              if (cursor >= seq.length) {
                correct += 1; len += 1;
                pads.forEach((p) => { p.disabled = true; });
                $('.stage-status').textContent = '节奏正确，下一轮多一拍。';
                ui.sound.correct();
                ctl.timeout(nextRound, 900);
              }
            } else {
              pads.forEach((p) => { p.disabled = true; });
              pad.classList.add('is-miss');
              $('.stage-status').textContent = '节奏断了，正确顺序已标出。';
              ui.sound.wrong(); ui.haptic([20, 40, 20]);
              ctl.timeout(nextRound, 1200);
            }
          });
        });
      }, 480 + seq.length * diff.perMs + 260);
    }
    nextRound();
  }

  // ---------------- colorlight ----------------
  function startColorlight() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('colorlight', current.level);
    const trials = diff.trials || 12;
    const COLORS = [
      { id: 'red', name: '红', hex: '#e5483d' }, { id: 'blue', name: '蓝', hex: '#2f6fe4' },
      { id: 'green', name: '绿', hex: '#1f9d63' }, { id: 'yellow', name: '黄', hex: '#d9a512' }
    ];
    const target = COLORS[0];
    let trial = 0, correct = 0;
    function finish() {
      finishGame('colorlight', {
        score: Math.max(0, Math.min(100, Math.round((correct / trials) * 100))),
        metric: { trials, correct },
        details: [
          { label: '命中', value: correct + ' / ' + trials },
          { label: '正确率', value: Math.round((correct / trials) * 100) + '%' },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }
    function nextTrial() {
      if (trial >= trials) return finish();
      trial += 1;
      setHeader('第 ' + trial + ' / ' + trials + ' 题', roundPct(trial, trials));
      const color = COLORS[randInt(0, COLORS.length - 1)];
      const isTarget = color.id === target.id;
      $('#drillBody').innerHTML =
        '<div class="colorlight-stage">' +
          '<p class="stage-status">目标色：' + target.name + ' · 是它就点</p>' +
          '<p class="stage-sub">其他颜色保持不动</p>' +
          '<button class="colorlight-field" type="button" id="colorlightField" style="--cl:' + color.hex + '">' +
            '<span class="colorlight-label">' + (isTarget ? '点我' : '别动') + '</span>' +
          '</button>' +
        '</div>';
      const field = $('#colorlightField');
      let done = false;
      field.addEventListener('click', () => {
        if (current.phase !== 'playing' || done) return;
        done = true;
        if (isTarget) { correct += 1; field.classList.add('is-correct'); ui.sound.correct(); ui.haptic(6); }
        else { field.classList.add('is-wrong'); ui.sound.wrong(); ui.haptic([16, 32, 16]); }
        ctl.timeout(nextTrial, 480);
      });
      ctl.timeout(() => {
        if (done) return;
        done = true;
        if (isTarget) {
          field.classList.add('is-wrong');
          $('.stage-status').textContent = '是目标色，应该点它。';
          ui.sound.wrong();
        } else {
          field.classList.add('is-correct');
          correct += 1;
          $('.stage-status').textContent = '克制住了。';
          ui.sound.tap(0);
        }
        ctl.timeout(nextTrial, 620);
      }, diff.limitMs);
    }
    nextTrial();
  }

  // ---------------- glance ----------------
  function startGlance() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('glance', current.level);
    const rounds = diff.rounds || 5;
    const gridSize = diff.grid || 12;
    let round = 0, correct = 0, bestCount = 0;
    function finish() {
      finishGame('glance', {
        score: Math.max(0, Math.min(100, Math.round((correct / rounds) * 100))),
        metric: { count: bestCount, rounds, correct },
        details: [
          { label: '答对轮次', value: correct + ' / ' + rounds },
          { label: '最多数对', value: bestCount + ' 个' },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const count = randInt(3, Math.min(7, gridSize - 1));
      const lit = sample(range(gridSize), count);
      $('#drillBody').innerHTML =
        '<div class="glance-stage">' +
          '<p class="stage-status">看这一片网格</p>' +
          '<p class="stage-sub">有几个格子是亮的？</p>' +
          '<div class="glance-grid" id="glanceGrid" style="--cols:' + Math.round(Math.sqrt(gridSize)) + '">' + range(gridSize).map((i) =>
            '<span class="glance-cell' + (lit.indexOf(i) >= 0 ? ' is-lit' : '') + '"></span>'
          ).join('') + '</div>' +
          '<div class="glance-options" id="glanceOptions"></div>' +
        '</div>';
      ctl.timeout(() => {
        const grid = $('#glanceGrid');
        grid.classList.add('is-hidden');
        const box = $('#glanceOptions');
        const opts = numberChoices(count, 3, 4, 2, gridSize - 1);
        box.innerHTML = choicesBox(opts);
        bindChoice(box, count, () => {
          correct += 1; bestCount = Math.max(bestCount, count);
          $('.stage-status').textContent = '数对了，一共 ' + count + ' 个。';
          ui.sound.correct(); ui.haptic(6);
          ctl.timeout(nextRound, 820);
        }, () => {
          $('.stage-status').textContent = '实际是 ' + count + ' 个。';
          ui.sound.wrong(); ui.haptic([18, 36, 18]);
          ctl.timeout(nextRound, 1100);
        });
      }, diff.showMs);
    }
    nextRound();
  }

  // ---------------- switch ----------------
  function startSwitch() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('switch', current.level);
    const trials = diff.trials || 12;
    const SHAPES = [
      { shape: 'circle', color: '#2f6fe4' }, { shape: 'square', color: '#e5483d' },
      { shape: 'triangle', color: '#1f9d63' }, { shape: 'diamond', color: '#d9a512' }
    ];
    let trial = 0, correct = 0;
    function finish() {
      finishGame('switch', {
        score: Math.max(0, Math.min(100, Math.round((correct / trials) * 100))),
        metric: { trials, correct },
        details: [
          { label: '命中', value: correct + ' / ' + trials },
          { label: '正确率', value: Math.round((correct / trials) * 100) + '%' },
          { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
        ]
      });
    }
    function shapeHtml(s) {
      return '<span class="switch-shape switch-shape--' + s.shape + '" style="--cl:' + s.color + '"></span>';
    }
    function nextTrial() {
      if (trial >= trials) return finish();
      trial += 1;
      setHeader('第 ' + trial + ' / ' + trials + ' 题', roundPct(trial, trials));
      const byShape = trial % 2 === 1;
      const rule = SHAPES[randInt(0, SHAPES.length - 1)];
      const cells = [];
      const size = 9;
      const targetIdx = randInt(0, size - 1);
      for (let i = 0; i < size; i++) {
        if (i === targetIdx) { cells.push(rule); continue; }
        let s = SHAPES[randInt(0, SHAPES.length - 1)];
        let guard = 0;
        while (guard++ < 40 && (byShape ? s.shape === rule.shape : s.color === rule.color)) s = SHAPES[randInt(0, SHAPES.length - 1)];
        cells.push(s);
      }
      $('#drillBody').innerHTML =
        '<div class="switch-stage">' +
          '<p class="stage-status">本轮规则：点出' + (byShape ? '形状是' + ({ circle: '圆形', square: '方形', triangle: '三角', diamond: '菱形' }[rule.shape]) : '颜色是' + ({ '#2f6fe4': '蓝色', '#e5483d': '红色', '#1f9d63': '绿色', '#d9a512': '黄色' }[rule.color])) + '的那一个</p>' +
          '<p class="stage-sub">规则会在形状与颜色之间切换</p>' +
          '<div class="switch-grid" id="switchGrid">' + cells.map((s, i) =>
            '<button class="switch-cell" type="button" data-i="' + i + '">' + shapeHtml(s) + '</button>'
          ).join('') + '</div>' +
        '</div>';
      const box = $('#switchGrid');
      let done = false;
      box.querySelectorAll('.switch-cell').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (current.phase !== 'playing' || done) return;
          done = true;
          if (Number(btn.dataset.i) === targetIdx) {
            btn.classList.add('is-correct'); correct += 1;
            ui.sound.correct(); ui.haptic(6);
          } else {
            btn.classList.add('is-wrong');
            box.querySelectorAll('.switch-cell')[targetIdx].classList.add('is-correct');
            ui.sound.wrong(); ui.haptic([16, 32, 16]);
          }
          ctl.timeout(nextTrial, 520);
        });
      });
      ctl.timeout(() => {
        if (done) return;
        done = true;
        box.querySelectorAll('.switch-cell')[targetIdx].classList.add('is-correct');
        $('.stage-status').textContent = '时间到，目标已经标出。';
        ui.sound.wrong();
        ctl.timeout(nextTrial, 720);
      }, diff.limitMs);
    }
    nextTrial();
  }

  // ---------------- timeest ----------------
  function startTimeest() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('timeest', current.level);
    const rounds = diff.rounds || 5;
    let round = 0, correct = 0;
    function finish() { finishByCorrect('timeest', rounds, correct, {}, [
      { label: '答对题数', value: correct + ' / ' + rounds },
      { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
    ]); }
    function bucketOf(ms) {
      if (ms < 1200) return '1 秒以内';
      if (ms < 2500) return '1–2 秒';
      if (ms < 4000) return '2–4 秒';
      return '4 秒以上';
    }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const ms = randInt(diff.minMs, diff.maxMs);
      $('#drillBody').innerHTML =
        '<div class="timeest-stage">' +
          '<p class="stage-status">光点出现后请留意它停留多久</p>' +
          '<p class="stage-sub">不要数秒，凭感觉记</p>' +
          '<div class="timeest-field" id="timeestField"><span class="timeest-dot"></span></div>' +
          '<div class="timeest-options" id="timeestOptions"></div>' +
        '</div>';
      ctl.timeout(() => {
        $('#timeestField').classList.add('is-off');
        const answer = bucketOf(ms);
        const all = ['1 秒以内', '1–2 秒', '2–4 秒', '4 秒以上'];
        const box = $('#timeestOptions');
        box.innerHTML = choicesBox(shuffle(all));
        bindChoice(box, answer, () => {
          correct += 1;
          $('.stage-status').textContent = '估计得准，实际 ' + (ms / 1000).toFixed(1) + ' 秒。';
          ui.sound.correct(); ui.haptic(6);
          ctl.timeout(nextRound, 820);
        }, () => {
          $('.stage-status').textContent = '实际是 ' + (ms / 1000).toFixed(1) + ' 秒，落在「' + answer + '」。';
          ui.sound.wrong(); ui.haptic([18, 36, 18]);
          ctl.timeout(nextRound, 1150);
        });
      }, ms);
    }
    nextRound();
  }

  // ---------------- countest ----------------
  function startCountest() {
    const ctl = current.ctl;
    const diff = Yike.data.diffOf('countest', current.level);
    const rounds = diff.rounds || 5;
    const base = diff.count || 9;
    let round = 0, correct = 0;
    function finish() { finishByCorrect('countest', rounds, correct, {}, [
      { label: '答对题数', value: correct + ' / ' + rounds },
      { label: '用时', value: fmtDuration((Date.now() - current.startedAt) / 1000) }
    ]); }
    function nextRound() {
      if (round >= rounds) return finish();
      round += 1;
      setHeader('第 ' + round + ' / ' + rounds + ' 轮', roundPct(round, rounds));
      const count = base + randInt(-2, 3);
      const dots = [];
      for (let i = 0; i < count; i++) dots.push({ x: randInt(6, 88), y: randInt(8, 84) });
      $('#drillBody').innerHTML =
        '<div class="countest-stage">' +
          '<p class="stage-status">一簇圆点会快速闪现</p>' +
          '<p class="stage-sub">来不及数，凭整体感觉估一估</p>' +
          '<div class="countest-field" id="countestField">' + dots.map((d) =>
            '<span class="countest-dot" style="left:' + d.x + '%;top:' + d.y + '%"></span>'
          ).join('') + '</div>' +
          '<div class="countest-options" id="countestOptions"></div>' +
        '</div>';
      ctl.timeout(() => {
        $('#countestField').classList.add('is-off');
        const box = $('#countestOptions');
        const opts = numberChoices(count, 3, 4, Math.max(2, count - 5), count + 6);
        box.innerHTML = choicesBox(opts);
        bindChoice(box, count, () => {
          correct += 1;
          $('.stage-status').textContent = '估得准，实际 ' + count + ' 个。';
          ui.sound.correct(); ui.haptic(6);
          ctl.timeout(nextRound, 820);
        }, () => {
          $('.stage-status').textContent = '实际是 ' + count + ' 个。';
          ui.sound.wrong(); ui.haptic([18, 36, 18]);
          ctl.timeout(nextRound, 1100);
        });
      }, diff.showMs);
    }
    nextRound();
  }

  // ---------------- shared finish / result ----------------
  function finishGame(type, payload) {
    if (!current || current.phase === 'result') return;
    current.phase = 'result';
    clearKeyHandler();
    setHeader('完成', 100);
    const duration = Math.max(1, Math.round((Date.now() - current.startedAt) / 1000));
    let saved = null;
    try {
      saved = Yike.store.record({ type, score: payload.score, duration, metric: payload.metric, level: current.level });
    } catch (e) {
      saved = null;
    }
    showResult(type, payload.score, payload.details, saved, duration);
    if (payload.score >= 85 || (saved && saved.isBest)) ui.confetti();
    if (saved && saved.isBest) ui.sound.best();
    else ui.sound.complete();
  }

  function showResult(type, score, details, saved, duration) {
    const ex = Yike.data.exercises[type];
    const line = ui.scoreLine(score);
    const opts = current.opts || {};
    const isBest = !!(saved && saved.isBest);
    const first = !!(saved && !saved.before);
    const daily = !!opts.daily;
    let progress = '';
    if (daily) {
      let dots = '';
      const total = Yike.data.catOrder.length;
      for (let i = 0; i < total; i++) {
        const cls = i < opts.daily.index ? 'on' : (i === opts.daily.index ? 'on current' : '');
        dots += '<i class="' + cls + '"></i>';
      }
      progress = '<div class="result-progress" aria-label="今日进度">' + dots + '</div>';
    }
    let actions = '';
    if (daily && opts.hasNext) {
      actions = '<button class="btn btn-primary" type="button" id="nextGame">下一项 · ' + esc(opts.nextName || '继续') + '</button>' +
                '<button class="btn btn-light" type="button" id="exitGame">回到今日</button>' +
                '<button class="btn btn-quiet" type="button" id="statsGame">查看数据</button>';
    } else if (daily) {
      actions = '<button class="btn btn-primary" type="button" id="summaryBtn">查看今日总结</button>' +
                '<button class="btn btn-quiet" type="button" id="statsGame">查看数据</button>';
    } else {
      actions = '<button class="btn btn-primary" type="button" id="againGame">再练一次</button>' +
                '<button class="btn btn-light" type="button" id="exitGame">完成</button>' +
                '<button class="btn btn-quiet" type="button" id="statsGame">查看数据</button>';
    }
    const metrics = details.slice(0, 3).map((d) => '<div class="result-metric"><span>' + esc(d.label) + '</span><b>' + esc(d.value) + '</b></div>').join('');
    const tier = score >= 85 ? 'great' : (score >= 65 ? 'good' : (score >= 40 ? 'ok' : 'low'));
    // 与同练习的上一次成绩比较，给一个方向感
    let delta = '';
    try {
      const same = Yike.store.state.sessions.filter((s) => s.type === type);
      if (same.length >= 2) {
        const diff = score - (same[1].score || 0);
        if (diff > 0) delta = '<span class="result-delta is-up">' + icon('i-arrow-up') + '比上次多 ' + diff + ' 分</span>';
        else if (diff < 0) delta = '<span class="result-delta is-down">' + icon('i-arrow-down') + '比上次少 ' + Math.abs(diff) + ' 分</span>';
        else delta = '<span class="result-delta is-flat">与上次持平</span>';
      }
    } catch (e) { delta = ''; }
    $('#drillBody').innerHTML =
      '<div class="result-screen" data-tier="' + tier + '" style="--accent:' + ex.accent + ';--tint:' + ex.tint + '">' +
        '<div class="result-badge">' + icon(ex.icon) + '</div>' +
        '<span class="result-kicker">' + esc(ex.name) + ' · ' + esc(ex.tag) + '</span>' +
        '<h2>' + esc(line.title) + '</h2>' +
        '<div class="result-score"><strong>' + score + '</strong><span>/ 100</span></div>' +
        delta +
        (isBest ? '<span class="result-new">' + icon('i-sparkle') + (first ? '首次记录' : '新的个人最佳') + '</span>' : '') +
        '<div class="result-metrics">' + metrics + '</div>' +
        '<p class="result-copy">' + esc(line.copy) + '</p>' +
        '<div class="result-actions">' + actions + '</div>' +
        progress +
      '</div>';
    ui.announce(ex.name + '完成，得分 ' + score + ' 分。' + line.title);
    const again = $('#againGame');
    if (again) again.onclick = () => startGame(type);
    const next = $('#nextGame');
    if (next) next.onclick = () => {
      const cb = opts.onNext;
      closeDrill('next');
      if (cb) cb();
    };
    const summary = $('#summaryBtn');
    if (summary) summary.onclick = () => renderDailySummary();
    const exit = $('#exitGame');
    if (exit) exit.onclick = () => closeDrill('exit');
    const stats = $('#statsGame');
    if (stats) stats.onclick = () => {
      const cb = opts.onStats;
      closeDrill('stats');
      if (cb) cb();
      else if (Yike.navigate) Yike.navigate('stats');
    };
    const focusTarget = $('#nextGame') || $('#againGame') || $('#summaryBtn');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 80);
  }

  function renderDailySummary() {
    if (!current) return;
    current.phase = 'summary';
    setHeader('今日总结', 100);
    const opts = current.opts || {};
    const sessions = Yike.store.todaySessions();
    const byType = {};
    sessions.forEach((s) => {
      if (!byType[s.type] || s.ts > byType[s.type].ts) byType[s.type] = s;
    });
    const set = Yike.data.dailySet();
    const rows = set.filter((t) => byType[t]);
    const avg = rows.length ? Math.round(rows.reduce((a, t) => a + byType[t].score, 0) / rows.length) : 0;
    const mins = sessions.reduce((a, s) => a + (s.duration || 0), 0) / 60;
    $('#drillBody').innerHTML =
      '<div class="summary-screen">' +
        '<div class="summary-mark">' + icon('i-sparkle') + '</div>' +
        '<span class="result-kicker">今日组合 · ' + Yike.data.catOrder.length + ' 个方向</span>' +
        '<h2>今天的记忆，走完一圈了。</h2>' +
        '<p class="summary-sub">不需要一次就记住。你今天在' + Yike.data.catOrder.map((cid) => Yike.data.categories[cid].name).join('、') + '上，各留下了一点痕迹。</p>' +
        '<div class="summary-score-row"><strong>' + avg + '</strong><span>今日平均分</span></div>' +
        '<div class="summary-list">' +
          rows.map((t) => {
            const s = byType[t];
            const ex = Yike.data.exercises[t];
            return '<div class="summary-row"><span class="s-dot" style="background:' + ex.accent + '"></span><span class="s-name">' + esc(ex.name) + '</span><span class="s-metric">' + esc(Yike.store.skillOf(t).display) + '</span><span class="s-score">' + s.score + '</span></div>';
          }).join('') +
        '</div>' +
        '<div class="summary-stats"><span><b>' + rows.length + '</b> 个项目</span><span><b>' + (mins < 1 ? '不足 1' : Math.round(mins)) + '</b> 分钟</span><span><b>' + Yike.store.streak().count + '</b> 天连续</span></div>' +
        '<div class="summary-actions"><button class="btn btn-primary" type="button" id="summaryDone">回到今日</button><button class="btn btn-quiet" type="button" id="summaryStats">查看数据</button></div>' +
      '</div>';
    const done = $('#summaryDone');
    if (done) done.onclick = () => {
      const cb = opts.onDailyComplete;
      closeDrill('daily');
      if (cb) cb();
    };
    const stats = $('#summaryStats');
    if (stats) stats.onclick = () => {
      const cb = opts.onStats;
      closeDrill('stats');
      if (cb) cb();
      else if (Yike.navigate) Yike.navigate('stats');
    };
    const focusTarget = $('#summaryDone');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 80);
    ui.confetti();
    ui.sound.complete();
  }

  // ---------------- open / close ----------------
  function askExit() {
    if (!current) return;
    ui.openOverlay({
      title: '要离开这次训练吗？',
      subtitle: '这一轮的进度还没有保存。',
      content: '<p class="confirm-copy">已经完成的练习会留下记录，但当前这一轮会从头开始。</p>' +
               '<div class="confirm-actions"><button class="btn btn-light" type="button" data-keep data-autofocus>继续训练</button><button class="btn btn-primary" type="button" data-leave>离开</button></div>',
      onMount(el, close) {
        const keep = el.querySelector('[data-keep]');
        const leave = el.querySelector('[data-leave]');
        if (keep) keep.onclick = close;
        if (leave) leave.onclick = () => { close(); closeDrill('exit'); };
      }
    });
  }

  function requestClose() {
    if (!current) return;
    if (current.phase === 'playing') askExit();
    else closeDrill('close');
  }

  function closeDrill(reason) {
    if (!current) return;
    const opts = current.opts || {};
    const prevFocus = current.prevFocus;
    current.closed = true;
    clearKeyHandler();
    if (current.ctl) current.ctl.dispose();
    if (current.release) current.release();
    const root = $('#drillRoot');
    if (root) root.hidden = true;
    const body = $('#drillBody');
    if (body) body.innerHTML = '';
    document.body.classList.remove('drilling');
    ui.closeOverlay(true);
    ui.syncLock();
    current = null;
    if (prevFocus && prevFocus.focus) {
      try { prevFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    if (opts.onClose) opts.onClose(reason);
  }

  function open(type, opts) {
    if (!Yike.data.exercises[type]) return;
    if (current) closeDrill('replace');
    opts = opts || {};
    const ex = Yike.data.exercises[type];
    const root = $('#drillRoot');
    const prevFocus = document.activeElement;
    root.hidden = false;
    // 让训练面板整体跟随当前练习的强调色
    root.style.setProperty('--accent', ex.accent);
    root.style.setProperty('--tint', ex.tint);
    document.body.classList.add('drilling');
    $('#drillTitle').textContent = ex.name;
    const kicker = $('.drill-kicker');
    if (kicker && !$('#drillKickerIcon')) {
      const badge = document.createElement('span');
      badge.id = 'drillKickerIcon';
      badge.className = 'drill-kicker-icon';
      kicker.insertBefore(badge, kicker.firstChild);
    }
    const kickerIcon = $('#drillKickerIcon');
    if (kickerIcon) kickerIcon.innerHTML = icon(ex.icon);
    setHeader('', 0);
    ui.syncLock();
    ui.sound.setEnabled(Yike.store.state.settings.sound);
    updateSoundButton();
    current = {
      type,
      opts,
      phase: 'intro',
      startedAt: 0,
      ctl: makeCtl(),
      prevFocus,
      keyHandler: null,
      closed: false
    };
    current.release = ui.trapFocus(root, requestClose);
    $$('[data-drill-close]', root).forEach((el) => { el.onclick = requestClose; });
    const snd = $('#drillSound');
    if (snd) snd.onclick = () => {
      const next = !Yike.store.state.settings.sound;
      Yike.store.updateSettings({ sound: next });
      ui.sound.setEnabled(next);
      updateSoundButton();
      if (next) ui.sound.tap(0);
    };
    renderIntro();
    setTimeout(() => {
      const b = $('#startBtn') || $('#drillBody button');
      if (b) b.focus();
    }, 80);
  }

  Yike.games = { open, close: closeDrill, renderDailySummary };
})();
