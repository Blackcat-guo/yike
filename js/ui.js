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
  const sound = {
    ctx: null,
    enabled: true,
    ensure() {
      if (!this.ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return false;
        try { this.ctx = new C(); } catch (e) { return false; }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    },
    tone(freq, dur, type, vol) {
      if (!this.enabled) return;
      if (!this.ensure()) return;
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      const now = ctx.currentTime;
      const v = vol == null ? 0.045 : vol;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(v, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (dur || 0.15));
      o.connect(g).connect(ctx.destination);
      o.start(now);
      o.stop(now + (dur || 0.15) + 0.03);
    },
    tap(i) {
      const base = 392;
      const scale = [0, 2, 4, 5, 7, 9, 11, 12, 14];
      const semis = scale[Math.abs(i || 0) % scale.length];
      this.tone(base * Math.pow(2, semis / 12), 0.16, 'sine', 0.05);
    },
    flip() { this.tone(520, 0.08, 'triangle', 0.03); },
    correct() {
      [523.25, 659.25, 783.99].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'sine', 0.045), i * 85));
    },
    wrong() { this.tone(174, 0.18, 'triangle', 0.04); setTimeout(() => this.tone(146, 0.22, 'triangle', 0.035), 90); },
    match() { this.tone(880, 0.14, 'sine', 0.04); setTimeout(() => this.tone(1174, 0.2, 'sine', 0.035), 80); },
    complete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => this.tone(f, 0.45, 'sine', 0.04), i * 110));
    },
    setEnabled(v) { this.enabled = !!v; }
  };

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
    const done = Math.max(0, Math.min(4, progress || 0));
    const radii = [96, 82, 68, 54];
    const colors = ['#8f92ff', '#5ac8fa', '#6ee7b7', '#ffc46b'];
    const c = 122;
    let inner = '';
    radii.forEach((r, i) => {
      const circ = 2 * Math.PI * r;
      const off = i < done ? 0 : circ;
      inner += '<circle class="ring-track" cx="' + c + '" cy="' + c + '" r="' + r + '"/>';
      inner += '<circle class="ring-fill" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke="' + colors[i] + '" stroke-dasharray="' + circ.toFixed(1) + ' ' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 ' + c + ' ' + c + ')"/>';
    });
    return '<div class="memory-ring"><svg viewBox="0 0 244 244" aria-hidden="true">' +
      inner +
      '<g class="ring-orbit"><circle cx="122" cy="10" r="1.6" fill="rgba(255,255,255,.6)"/></g>' +
      '</svg><div class="ring-center"><strong>' + done + '<small>/4</small></strong><span>' + (done >= 4 ? '今日已完成' : '今日训练') + '</span></div></div>';
  }

  Yike.ui = {
    $, $$, icon, esc, glyph, greeting, dateLabel, weekLabel, formatTime, relativeDay, shortDate, formatMinutes,
    scoreLine, tierForScore, sound, haptic, reduceMotion, toast, announce, openOverlay, closeOverlay, syncLock,
    trapFocus, confetti, ringProgress
  };
})();
