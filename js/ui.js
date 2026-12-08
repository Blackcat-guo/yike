/* 忆刻 · UI helpers, sound, overlays, effects */
(function () {
  const Yike = (window.Yike = window.Yike || {});

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" aria-hidden="true"><use href="#' + name + '"></use></svg>';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function glyph(type, extra) {
    const cls = 'glyph glyph-' + type + (extra ? ' ' + extra : '');
    const digits = '<span>4</span><span>7</span><span>2</span>';

    if (type === 'digit') {
      return '<div class="' + cls + '" aria-hidden="true">' + digits + '</div>';
    }
    if (type === 'reverse') {
      return '<div class="' + cls + '" aria-hidden="true">' + digits + '<i class="glyph-badge">' + icon('i-arrow-left') + '</i></div>';
    }
    if (type === 'nback') {
      return '<div class="' + cls + '" aria-hidden="true">' +
        '<span class="nb-back">' + icon('i-sym-leaf') + '</span>' +
        '<span class="nb-front">' + icon('i-sym-moon') + '</span>' +
        '<i class="nb-badge">' + icon('i-bolt') + '</i>' +
      '</div>';
    }
    if (type === 'pattern') {
      const on = { 0: 1, 4: 1, 7: 1 };
      let s = '<div class="' + cls + '" aria-hidden="true">';
      for (let i = 0; i < 9; i++) s += '<i class="' + (on[i] ? 'on' : '') + '"></i>';
      return s + '</div>';
    }
    if (type === 'spatial') {
      const on = { 1: 1, 6: 1, 9: 1, 14: 1 };
      let s = '<div class="' + cls + '" aria-hidden="true">';
      for (let i = 0; i < 16; i++) s += '<i class="' + (on[i] ? 'on' : '') + '"></i>';
      return s + '</div>';
    }
    if (type === 'words') {
      return '<div class="' + cls + '" aria-hidden="true"><span>潮汐</span><span>铜锁</span><span>银杏</span></div>';
    }
    if (type === 'associates') {
      const pair = (a, b) => '<span class="as-row"><b>' + a + '</b><i>' + icon('i-link') + '</i><b>' + b + '</b></span>';
      return '<div class="' + cls + '" aria-hidden="true">' + pair('太阳', '温暖') + pair('钥匙', '门锁') + '</div>';
    }
    if (type === 'schulte') {
      const nums = [3, 9, 1, 12, 7, 15, 4, 10, 13, 2, 11, 6, 8, 14, 5, 16];
      let s = '<div class="' + cls + '" aria-hidden="true">';
      nums.forEach((n) => { s += '<i' + (n === 1 ? ' class="on"' : '') + '>' + n + '</i>'; });
      return s + '</div>';
    }
    if (type === 'stroop') {
      return '<div class="' + cls + '" aria-hidden="true"><span class="sw-word">红</span><span class="sw-dots"><i style="background:#ee6b52"></i><i style="background:#20b573"></i><i style="background:#2f8bff"></i><i style="background:#e99a21"></i></span></div>';
    }
    if (type === 'react') {
      return '<div class="' + cls + '" aria-hidden="true"><i class="rc-go"></i><i class="rc-no"></i></div>';
    }
    if (type === 'track') {
      return '<div class="' + cls + '" aria-hidden="true"><i class="tk-line"></i><i class="tk-dot"></i><i class="tk-dot tk-dot--b"></i></div>';
    }
    if (type === 'direction') {
      const arrows = [['up', 'i-arrow-up'], ['down', 'i-arrow-down'], ['left', 'i-arrow-left'], ['right', 'i-arrow-right']];
      let s = '<div class="' + cls + '" aria-hidden="true">';
      arrows.forEach((a, i) => { s += '<span class="dg-arrow' + (i === 0 ? ' on' : '') + '">' + icon(a[1]) + '</span>'; });
      return s + '</div>';
    }
    if (type === 'tone') {
      return '<div class="' + cls + '" aria-hidden="true"><i class="tn-wave on"></i><i class="tn-wave"></i><i class="tn-wave"></i></div>';
    }
    if (type === 'color') {
      const hexes = ['#e5483d', '#d9a512', '#1f9d63', '#1ba7c9', '#2f6fe4'];
      let s = '<div class="' + cls + '" aria-hidden="true">';
      hexes.forEach((h, i) => { s += '<i class="' + (i === 2 ? 'on' : '') + '" style="background:' + h + '"></i>'; });
      return s + '</div>';
    }
    if (type === 'chain') {
      return '<div class="' + cls + '" aria-hidden="true"><span class="ch-a">灯塔</span><i>' + icon('i-link') + '</i><span class="ch-b">远山</span><i>' + icon('i-link') + '</i><span class="ch-c">潮汐</span></div>';
    }
    if (type === 'addup') return '<div class="' + cls + '" aria-hidden="true"><span class="g-num">3</span><span class="g-num">+5</span><span class="g-num">=8</span></div>';
    if (type === 'sentence') return '<div class="' + cls + '" aria-hidden="true"><span class="g-line">句子</span><span class="g-line">会散开</span></div>';
    if (type === 'position') {
      let s = '<div class="' + cls + '" aria-hidden="true">';
      for (let i = 0; i < 9; i++) s += '<i class="' + ([0, 2, 6].indexOf(i) >= 0 ? 'on' : '') + '"></i>';
      return s + '</div>';
    }
    if (type === 'rotate') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-rotate', 'g-ico') + '</div>';
    if (type === 'diff') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-diff', 'g-ico') + '</div>';
    if (type === 'gseq') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-shape', 'g-ico') + '</div>';
    if (type === 'occlude') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-occlude', 'g-ico') + '</div>';
    if (type === 'sort') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-sort', 'g-ico') + '</div>';
    if (type === 'idiom') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-idiom', 'g-ico') + '</div>';
    if (type === 'antonym') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-antonym', 'g-ico') + '</div>';
    if (type === 'category') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-bucket', 'g-ico') + '</div>';
    if (type === 'pairup') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-pair', 'g-ico') + '</div>';
    if (type === 'dual') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-dual', 'g-ico') + '</div>';
    if (type === 'disturb') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-search', 'g-ico') + '</div>';
    if (type === 'rhythm') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-rhythm', 'g-ico') + '</div>';
    if (type === 'colorlight') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-light', 'g-ico') + '</div>';
    if (type === 'glance') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-glance', 'g-ico') + '</div>';
    if (type === 'switch') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-switch', 'g-ico') + '</div>';
    if (type === 'timeest') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-clock2', 'g-ico') + '</div>';
    if (type === 'countest') return '<div class="' + cls + '" aria-hidden="true">' + icon('i-count', 'g-ico') + '</div>';
    return '<div class="' + cls + '" aria-hidden="true"><span>' + icon('i-sym-moon') + '</span><span>' + icon('i-sym-leaf') + '</span></div>';
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return '夜深了。';
    if (h < 11) return '早上好。';
    if (h < 14) return '中午好。';
    if (h < 18) return '下午好。';
    return '晚上好。';
  }

  function weekLabel() {
    return '周' + '日一二三四五六'[new Date().getDay()];
  }

  function dateLabel(d) {
    const x = d || new Date();
    return (x.getMonth() + 1) + '月' + x.getDate() + '日 · ' + weekLabel();
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function formatTime(ts) {
    const d = new Date(ts);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function relativeDay(ts) {
    const today = Yike.store.dateKey();
    const yesterday = Yike.store.dateKey(Yike.store.addDays(new Date(), -1));
    const key = Yike.store.dateKey(ts);
    const d = new Date(ts);
    if (key === today) return '今天 ' + formatTime(ts);
    if (key === yesterday) return '昨天 ' + formatTime(ts);
    if (d.getFullYear() === new Date().getFullYear()) return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + formatTime(ts);
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  function shortDate(ts) {
    const d = new Date(ts);
    const today = Yike.store.dateKey();
    const key = Yike.store.dateKey(ts);
    if (key === today) return '今天';
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  function formatMinutes(min) {
    if (!min) return '0 分钟';
    if (min < 1) return '不足 1 分钟';
    return Math.round(min) + ' 分钟';
  }

  function scoreLine(score) {
    const lines = Yike.data.resultLines;
    for (const l of lines) if (score >= l.min) return l;
    return lines[lines.length - 1];
  }

  function tierForScore(score) {
    if (score >= 85) return { label: '很稳', tone: 'good' };
    if (score >= 65) return { label: '不错', tone: 'ok' };
    if (score >= 40) return { label: '建立中', tone: 'mid' };
    return { label: '热身', tone: 'low' };
  }

  // ---------- sound ----------
  // 轻量合成音效引擎：主增益 + 压缩器，全部走 WebAudio 时间轴调度。
  // 任何一步不可用都静默降级，音效故障绝不影响训练主线。
  const sound = {
    ctx: null,
    master: null,
    enabled: true,
    volume: 0.8,
    ensure() {
      if (this.ctx && this.master) return true;
      if (!this.ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return false;
        try { this.ctx = new C(); } catch (e) { return false; }
      }
      const ctx = this.ctx;
      if (ctx.state === 'suspended' && ctx.resume) {
        const p = ctx.resume();
        if (p && p.catch) p.catch(() => {});
      }
      if (this.master) return true;
      if (!ctx.createGain) return false;
      try {
        const g = ctx.createGain();
        g.gain.value = this.gainValue();
        let out = g;
        if (ctx.createDynamicsCompressor) {
          try {
            const comp = ctx.createDynamicsCompressor();
            const p = comp;
            if (p.threshold) p.threshold.value = -18;
            if (p.knee) p.knee.value = 24;
            if (p.ratio) p.ratio.value = 6;
            if (p.attack) p.attack.value = 0.003;
            if (p.release) p.release.value = 0.22;
            g.connect(comp);
            out = comp;
          } catch (e) {}
        }
        out.connect(ctx.destination);
        this.master = g;
      } catch (e) { return false; }
      return true;
    },
    gainValue() {
      const v = Number.isFinite(this.volume) ? Math.max(0, Math.min(1, this.volume)) : 0.8;
      return Math.pow(v, 1.35) * 0.9;
    },
    applyVolume() {
      if (this.master && this.master.gain) this.master.gain.value = this.gainValue();
    },
    // 单音：frequency 可滑向 opts.to；opts.when 为相对当前时间的秒数。
    voice(freq, dur, opts) {
      if (!this.enabled) return;
      this._tone(freq, dur, opts);
    },
    // 任务刺激音（音调记忆等以声音为题目，不受“音效”开关限制，仍遵循音量）。
    stim(freq, dur, opts) {
      this._tone(freq, dur, opts);
    },
    _tone(freq, dur, opts) {
      opts = opts || {};
      if (!this.ensure()) return;
      const ctx = this.ctx;
      if (!ctx.createOscillator || !ctx.createGain) return;
      try {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const t0 = (ctx.currentTime || 0) + (opts.when || 0);
        const peak = 0.001 + (opts.gain == null ? 0.12 : opts.gain);
        o.type = opts.type || 'sine';
        if (o.frequency) {
          o.frequency.setValueAtTime(freq, t0);
          if (opts.to && o.frequency.exponentialRampToValueAtTime) {
            o.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur);
          }
        }
        const attack = opts.attack || 0.008;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g);
        g.connect(this.master || ctx.destination);
        o.start(t0);
        o.stop(t0 + dur + 0.05);
      } catch (e) {}
    },
    // 噪声：翻牌/落地的质感音，缺 createBuffer 时直接跳过。
    noise(dur, opts) {
      opts = opts || {};
      if (!this.enabled || !this.ensure()) return;
      const ctx = this.ctx;
      if (!ctx.createBuffer || !ctx.createBufferSource) return;
      try {
        const rate = ctx.sampleRate || 44100;
        const len = Math.max(1, Math.floor(rate * dur));
        const buf = ctx.createBuffer(1, len, rate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const g = ctx.createGain();
        const t0 = (ctx.currentTime || 0) + (opts.when || 0);
        g.gain.setValueAtTime(opts.gain == null ? 0.1 : opts.gain, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        let out = src;
        if (opts.filter && ctx.createBiquadFilter) {
          const f = ctx.createBiquadFilter();
          f.type = opts.filter;
          f.frequency.value = opts.freq || 1200;
          f.Q.value = opts.q || 0.8;
          src.connect(f);
          out = f;
        }
        out.connect(g);
        g.connect(this.master || ctx.destination);
        src.start(t0);
      } catch (e) {}
    },
    tap(i) {
      const scale = [0, 2, 4, 5, 7, 9, 11, 12, 14];
      const semis = scale[Math.abs(i || 0) % scale.length];
      const f = 392 * Math.pow(2, semis / 12);
      this.voice(f, 0.16, { type: 'triangle', gain: 0.16 });
      this.voice(f * 2, 0.07, { type: 'sine', gain: 0.05 });
    },
    flip() {
      this.noise(0.07, { gain: 0.06, filter: 'highpass', freq: 1600 });
      this.voice(540, 0.1, { type: 'triangle', gain: 0.1, to: 760 });
    },
    cue() { this.voice(880, 0.09, { type: 'sine', gain: 0.09 }); },
    correct() {
      this.voice(659.25, 0.16, { type: 'sine', gain: 0.16 });
      this.voice(987.77, 0.3, { type: 'sine', gain: 0.14, when: 0.08 });
      this.voice(1318.51, 0.22, { type: 'sine', gain: 0.05, when: 0.14 });
    },
    wrong() {
      this.voice(160, 0.2, { type: 'sawtooth', gain: 0.08, to: 96 });
      this.voice(120, 0.26, { type: 'sine', gain: 0.14, when: 0.02, to: 80 });
      this.noise(0.12, { gain: 0.05, filter: 'lowpass', freq: 420 });
    },
    match() {
      this.voice(880, 0.14, { type: 'sine', gain: 0.15 });
      this.voice(1174.66, 0.3, { type: 'sine', gain: 0.13, when: 0.07 });
      this.voice(1760, 0.18, { type: 'sine', gain: 0.04, when: 0.1 });
    },
    start() {
      [392, 523.25, 659.25].forEach((f, i) => this.voice(f, 0.14, { type: 'triangle', gain: 0.09, when: i * 0.06 }));
    },
    tick() { this.voice(1046.5, 0.06, { type: 'square', gain: 0.05 }); },
    complete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.voice(f, 0.34, { type: 'sine', gain: 0.13, when: i * 0.1 }));
      [523.25, 659.25, 783.99].forEach((f) => this.voice(f, 0.55, { type: 'triangle', gain: 0.05, when: 0.42 }));
    },
    best() {
      [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => this.voice(f, 0.2, { type: 'triangle', gain: 0.12, when: i * 0.09 }));
      [1046.5, 1318.51, 1567.98].forEach((f) => this.voice(f, 0.7, { type: 'sine', gain: 0.06, when: 0.4 }));
    },
    setEnabled(v) { this.enabled = !!v; },
    setVolume(v) {
      const n = Number(v);
      this.volume = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0.8;
      this.applyVolume();
    },
    unlock() { this.ensure(); }
  };

  // 浏览器要求首次用户手势后才能出声：一次性解锁。
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function () { sound.unlock(); }, { once: true, passive: true });
  });

  function haptic(pattern) {
    if (!Yike.store.state.settings.haptics) return;
    try { if (navigator.vibrate) navigator.vibrate(pattern || 8); } catch (e) {}
  }

  function reduceMotion() {
    return Yike.store.state.settings.reduceMotion || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // ---------- toast ----------
  let toastTimer = null;
  function toast(text, iconName) {
    const region = $('#toastRegion');
    if (!region) return;
    region.innerHTML = '';
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = (iconName ? icon(iconName) : '') + '<span>' + esc(text) + '</span>';
    region.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      t.classList.add('out');
      setTimeout(() => t.remove(), 260);
    }, 2300);
  }

  function announce(text) {
    const live = $('#live');
    if (live) live.textContent = text;
  }

  // ---------- modal layer lock / focus ----------
  function modalOpen() {
    return !!(($('#overlayRoot') && $('#overlayRoot').children.length) || ($('#drillRoot') && !$('#drillRoot').hidden));
  }
  function syncLock() {
    const open = modalOpen();
    document.body.classList.toggle('modal-open', open);
    const app = $('#app');
    if (app) app.inert = open;
  }

  function trapFocus(container, onEscape) {
    const inOverlay = container.classList && container.classList.contains('overlay');
    const handler = (e) => {
      // A sheet opened above the drill owns the keyboard until it closes.
      if (!inOverlay && $('#overlayRoot') && $('#overlayRoot').children.length) return;
      if (e.key === 'Escape') {
        if (onEscape) { e.preventDefault(); onEscape(); }
        return;
      }
      if (e.key !== 'Tab') return;
      const items = $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', container).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }

  let overlayState = null;
  function openOverlay(opts) {
    closeOverlay(true);
    const root = $('#overlayRoot');
    const titleId = 'sheet-title-' + Math.random().toString(36).slice(2, 8);
    const el = document.createElement('div');
    el.className = 'overlay';
    el.innerHTML =
      '<button class="overlay-scrim" type="button" aria-label="关闭" data-close></button>' +
      '<section class="sheet ' + (opts.className || '') + '" role="dialog" aria-modal="true" aria-labelledby="' + titleId + '">' +
      '<header class="sheet-head"><div><h2 id="' + titleId + '">' + esc(opts.title || '') + '</h2>' + (opts.subtitle ? '<p>' + esc(opts.subtitle) + '</p>' : '') + '</div>' +
      '<button class="round-btn sheet-close" type="button" aria-label="关闭" data-close>' + icon('i-close') + '</button></header>' +
      '<div class="sheet-body">' + (opts.content || '') + '</div></section>';
    root.appendChild(el);
    syncLock();
    const prevFocus = document.activeElement;
    const close = () => {
      if (!el.isConnected) return;
      if (overlayState && overlayState.el === el) overlayState = null;
      el.remove();
      syncLock();
      if (prevFocus && prevFocus.focus) { try { prevFocus.focus(); } catch (e) {} }
    };
    overlayState = { el, close };
    const release = trapFocus(el, close);
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) close();
    });
    const focusTarget = el.querySelector('[data-autofocus]') || el.querySelector('button, input, select, textarea, a[href]');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 30);
    if (opts.onMount) opts.onMount(el, close, release);
    return { el, close };
  }

  function closeOverlay(silent) {
    if (overlayState && overlayState.el && overlayState.el.isConnected) {
      const el = overlayState.el;
      overlayState = null;
      el.remove();
      syncLock();
      if (!silent) {
        const main = $('#main');
        if (main) main.focus({ preventScroll: true });
      }
    }
  }

  // ---------- confetti ----------
  function confetti() {
    if (reduceMotion()) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'confetti-layer';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    const colors = ['#5b5ce2', '#2f8bff', '#20b573', '#e99a21', '#ee6b52', '#8f92ff'];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.42;
    const parts = Array.from({ length: 48 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 7;
      return {
        x: cx + (Math.random() - 0.5) * 30,
        y: cy + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        g: 0.17 + Math.random() * 0.08,
        size: 2.5 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.25,
        life: 1
      };
    });
    let start = performance.now();
    function frame(now) {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = false;
      parts.forEach((p) => {
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.rot += p.vr;
        p.life = Math.max(0, 1 - t / 1.35);
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.life;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          ctx.restore();
        }
      });
      if (alive && t < 1.6) requestAnimationFrame(frame);
      else canvas.remove();
    }
    requestAnimationFrame(frame);
  }

  function ringProgress(progress) {
    const total = (Yike.data && Yike.data.catOrder && Yike.data.catOrder.length) || 4;
    const done = Math.max(0, Math.min(total, progress || 0));
    const palette = ['#8f92ff', '#5ac8fa', '#6ee7b7', '#ffc46b', '#b79bff', '#ff9ec4'];
    const outer = 96, innerMost = 54;
    const step = total > 1 ? (outer - innerMost) / (total - 1) : 0;
    const radii = Array.from({ length: total }, (_, i) => Math.round(outer - i * step));
    const c = 122;
    let inner = '';
    radii.forEach((r, i) => {
      const circ = 2 * Math.PI * r;
      const off = i < done ? 0 : circ;
      inner += '<circle class="ring-track" cx="' + c + '" cy="' + c + '" r="' + r + '"/>';
      inner += '<circle class="ring-fill" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke="' + palette[i % palette.length] + '" stroke-dasharray="' + circ.toFixed(1) + ' ' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 ' + c + ' ' + c + ')"/>';
    });
    return '<div class="memory-ring"><svg viewBox="0 0 244 244" aria-hidden="true">' +
      inner +
      '<g class="ring-orbit"><circle cx="122" cy="10" r="1.6" fill="rgba(255,255,255,.6)"/></g>' +
      '</svg><div class="ring-center"><strong>' + done + '<small>/' + total + '</small></strong><span>' + (done >= total ? '今日已完成' : '今日训练') + '</span></div></div>';
  }

  Yike.ui = {
    $, $$, icon, esc, glyph, greeting, dateLabel, weekLabel, formatTime, relativeDay, shortDate, formatMinutes,
    scoreLine, tierForScore, sound, haptic, reduceMotion, toast, announce, openOverlay, closeOverlay, syncLock,
    trapFocus, confetti, ringProgress
  };
})();
