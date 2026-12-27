/* ПДД-Спринт — оболочка приложения, роутер, звук, тосты, модальные окна, конфетти */
(function () {
  const P = (window.PDD = window.PDD || {});
  const S = P.store;
  const F = P.fmt;
  const I = P.visuals.icon;
  const app = (P.app = {});

  let activeKey = 'learn';
  let audioCtx = null;
  let activeModal = null;
  let ob = null; // состояние онбординга
  let confettiParts = [], confettiRunning = false;

  app.keyHandler = null;

  /* ================= Звук ================= */
  const SOUND_DEFS = {
    click: [[620, 0, 0.05, 'sine', 0.05]],
    tick: [[700, 0, 0.06, 'sine', 0.07]],
    correct: [[659.25, 0, 0.11, 'sine', 0.11], [987.77, 0.09, 0.2, 'sine', 0.1]],
    wrong: [[196, 0, 0.16, 'triangle', 0.1], [146.83, 0.13, 0.24, 'triangle', 0.09]],
    start: [[392, 0, 0.08, 'sine', 0.08], [523.25, 0.07, 0.14, 'sine', 0.09]],
    complete: [[523.25, 0, 0.12, 'sine', 0.1], [659.25, 0.09, 0.12, 'sine', 0.1], [783.99, 0.18, 0.12, 'sine', 0.1], [1046.5, 0.27, 0.34, 'sine', 0.1]],
    fail: [[329.63, 0, 0.18, 'triangle', 0.09], [261.63, 0.17, 0.18, 'triangle', 0.09], [196, 0.34, 0.36, 'triangle', 0.09]]
  };

  function audio() {
    if (!S.state.profile.sound) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }

  app.sound = function (name) {
    const defs = SOUND_DEFS[name];
    if (!defs) return;
    const ctx = audio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + 0.01;
      defs.forEach(function (d) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = d[3] || 'sine';
        osc.frequency.setValueAtTime(d[0], now + d[1]);
        gain.gain.setValueAtTime(0.0001, now + d[1]);
        gain.gain.exponentialRampToValueAtTime(d[4] || 0.08, now + d[1] + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + d[1] + d[2]);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + d[1]);
        osc.stop(now + d[1] + d[2] + 0.03);
      });
    } catch (e) { /* звук не критичен */ }
  };

  /* ================= Тосты ================= */
  app.toast = function (text, opts) {
    opts = opts || {};
    const root = document.getElementById('toast-root');
    if (!root) return null;
    while (root.children.length >= 3) root.removeChild(root.firstChild);
    const el = document.createElement('div');
    el.className = 'toast' + (opts.tone ? ' toast--' + opts.tone : '');
    el.setAttribute('role', 'status');
    el.innerHTML = (opts.icon ? '<span class="toast__ico">' + I(opts.icon) + '</span>' : '') +
      '<span class="toast__text">' + F.esc(text) + '</span>';
    root.appendChild(el);
    let gone = false;
    function close() {
      if (gone) return;
      gone = true;
      el.classList.add('is-leaving');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 240);
    }
    const t = setTimeout(close, opts.duration || 3800);
    el.addEventListener('click', function () { clearTimeout(t); close(); });
    return el;
  };

  /* ================= Модальные окна ================= */
  function focusables(el) {
    const sel = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.prototype.slice.call(el.querySelectorAll(sel)).filter(function (n) {
      return n.offsetParent !== null || n === document.activeElement;
    });
  }

  function closeModal() {
    if (!activeModal) return;
    const m = activeModal;
    activeModal = null;
    const root = document.getElementById('modal-root');
    if (root && m.owner === root) root.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (m.dismissible && typeof m.onClose === 'function') m.onClose();
    if (m.restoreFocus && m.restoreFocus.focus) { try { m.restoreFocus.focus(); } catch (e) {} }
  }

  app.modal = function (opts) {
    if (ob) return;
    closeModal();
    const root = document.getElementById('modal-root');
    if (!root) return;
    const prevFocus = document.activeElement;
    const wrap = document.createElement('div');
    wrap.className = 'modal-overlay';
    const dismissible = opts.dismissible !== false;
    const actions = opts.actions || [];
    wrap.innerHTML = '<div class="modal ' + (opts.size === 'lg' ? 'modal--lg' : '') + '" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">' +
      (opts.emoji ? '<div class="modal__emoji" aria-hidden="true">' + opts.emoji + '</div>' : '') +
      '<h2 class="modal__title" id="modal-title">' + F.esc(opts.title || '') + '</h2>' +
      (opts.html || '') +
      (actions.length ? '<div class="modal__actions">' + actions.map(function (a, i) {
        return '<button class="btn ' + (a.cls || 'btn--primary') + '" type="button" data-modal-act="' + i + '">' + F.esc(a.label) + '</button>';
      }).join('') + '</div>' : '') +
    '</div>';
    root.appendChild(wrap);
    document.body.classList.add('modal-open');
    const m = { el: wrap.querySelector('.modal'), dismissible: dismissible, onClose: opts.onClose, restoreFocus: prevFocus, actions: actions, owner: root };
    activeModal = m;

    wrap.addEventListener('mousedown', function (e) {
      if (e.target === wrap && m.dismissible && activeModal === m) closeModal();
    });
    wrap.querySelectorAll('[data-modal-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const a = m.actions[Number(btn.getAttribute('data-modal-act'))];
        if (!a) return;
        if (a.close !== false) {
          if (activeModal === m) closeModal();
          if (typeof a.onClick === 'function') a.onClick();
        } else if (typeof a.onClick === 'function') {
          a.onClick(closeModal);
        }
      });
    });
    setTimeout(function () {
      if (activeModal !== m) return;
      const first = m.el.querySelector('[data-autofocus]') || m.el.querySelector('.modal__actions .btn:last-child') || m.el.querySelector('.btn') || m.el;
      try { first.focus(); } catch (e) {}
    }, 40);
  };

  app.confirm = function (opts) {
    opts = opts || {};
    app.modal({
      emoji: opts.emoji || '❓',
      title: opts.title || 'Подтверди действие',
      html: '<p class="modal__text">' + F.esc(opts.text || '') + '</p>',
      actions: [
        { label: opts.cancelText || 'Отмена', cls: 'btn--ghost' },
        { label: opts.confirmText || 'Продолжить', cls: opts.danger ? 'btn--danger' : 'btn--primary', onClick: opts.onConfirm }
      ]
    });
  };

  /* ================= Конфетти ================= */
  function sizeCanvas(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function confettiLoop() {
    const canvas = document.getElementById('confetti');
    if (!canvas) { confettiRunning = false; return; }
    const ctx = canvas.getContext('2d');
    const W = window.innerWidth, H = window.innerHeight;
    ctx.clearRect(0, 0, W, H);
    confettiParts = confettiParts.filter(function (p) { return p.life > 0 && p.y < H + 60; });
    if (!confettiParts.length) { confettiRunning = false; return; }
    confettiParts.forEach(function (p) {
      p.vy += p.g;
      p.vx *= 0.992;
      p.x += p.vx + Math.sin(p.wob + p.t * p.ws) * 0.9;
      p.y += p.vy;
      p.rot += p.vr;
      p.t += 1;
      p.life -= 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 35));
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    });
    requestAnimationFrame(confettiLoop);
  }

  app.confetti = function (opts) {
    opts = opts || {};
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('confetti');
    if (!canvas) return;
    sizeCanvas(canvas);
    const colors = ['#1FBF6B', '#FFD23F', '#2E8BFF', '#FF5A5F', '#9B5DE5', '#FF8A3D', '#36D67A', '#4F6BED'];
    const n = opts.big ? 240 : 140;
    for (let i = 0; i < n; i++) {
      const fromLeft = Math.random() < 0.5;
      const originX = window.innerWidth * (0.5 + (Math.random() - 0.5) * 0.5);
      const originY = window.innerHeight * (0.3 + Math.random() * 0.1);
      const ang = -Math.PI / 2 + (fromLeft ? -1 : 1) * (0.25 + Math.random() * 0.75);
      const sp = 9 + Math.random() * 12;
      confettiParts.push({
        x: originX, y: originY,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 2.5,
        g: 0.24 + Math.random() * 0.12,
        wob: Math.random() * 6.28, ws: 0.05 + Math.random() * 0.07,
        w: 7 + Math.random() * 7, h: 5 + Math.random() * 6,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.32,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 120 + Math.random() * 70, t: 0, round: Math.random() < 0.25
      });
    }
    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(confettiLoop);
    }
  };

  /* ================= Онбординг ================= */
  function goalInfo(g) {
    if (g === 30) return { title: 'Лёгкий старт', hint: '≈ 10 минут в день' };
    if (g === 100) return { title: 'Серьёзный настрой', hint: '≈ 25 минут в день' };
    return { title: 'Золотая середина', hint: '≈ 15 минут в день' };
  }

  function openOnboarding() {
    closeModal();
    ob = { step: 1, goal: S.state.profile.dailyGoal || 50, name: S.state.profile.name || '', examDate: '' };
    renderOb();
  }

  function renderOb() {
    const root = document.getElementById('modal-root');
    if (!root || !ob) return;
    let inner;
    if (ob.step === 1) {
      inner = '<div class="ob-dots" aria-hidden="true"><i class="is-active"></i><i></i></div>' +
        '<div class="ob-art">' + P.visuals.mascot('ob-mascot') + '<span class="ob-bubble">Привет!</span></div>' +
        '<span class="eyebrow">ПДД-СПРИНТ · ТРЕНАЖЁР ПДД РФ</span>' +
        '<h1 id="ob-title">Привет! Я Светик <span class="ob-wave" aria-hidden="true">👋</span></h1>' +
        '<p class="ob-lead">Помогу подготовиться к теоретическому экзамену по правилам дорожного движения — короткими уроками, без зубрёжки и с разбором каждой ошибки.</p>' +
        '<ul class="ob-features">' +
          '<li><span class="ob-feature__ico ob-feature__ico--green">🎯</span><div><strong>20 коротких уроков</strong><small>Знаки, разметка, перекрёстки, скорость, первая помощь</small></div></li>' +
          '<li><span class="ob-feature__ico ob-feature__ico--orange">🛡️</span><div><strong>3 жизни и понятные объяснения</strong><small>Ошибся — сразу видишь, почему ответ неверный</small></div></li>' +
          '<li><span class="ob-feature__ico ob-feature__ico--blue">⏱️</span><div><strong>Пробный экзамен 20 × 20</strong><small>Две допустимые ошибки — как на настоящем экзамене</small></div></li>' +
        '</ul>' +
        '<button class="btn btn--primary btn--lg btn--wide" type="button" data-ob="next">Настроим обучение ' + I('arrowRight') + '</button>' +
        '<p class="ob-note">' + I('info') + ' Авторский тренажёр для подготовки. Не официальный экзамен ГИБДД.</p>';
    } else {
      inner = '<div class="ob-dots" aria-hidden="true"><i class="is-done"></i><i class="is-active"></i></div>' +
        '<span class="eyebrow">ШАГ 2 ИЗ 2</span>' +
        '<h1 id="ob-title">Настроим твой ритм</h1>' +
        '<p class="ob-lead">Всё это можно поменять в любой момент в профиле.</p>' +
        '<div class="ob-field">' +
          '<label class="field-label" for="ob-name">Как к тебе обращаться? <span>необязательно</span></label>' +
          '<input class="input input--lg" id="ob-name" type="text" maxlength="24" autocomplete="off" placeholder="Например, Алексей" value="' + F.esc(ob.name) + '">' +
        '</div>' +
        '<div class="ob-field">' +
          '<span class="field-label">Цель на день</span>' +
          '<div class="goal-grid" role="group" aria-label="Ежедневная цель по опыту">' +
            P.GOALS.map(function (g) {
              const gi = goalInfo(g);
              return '<button class="goal-card' + (g === ob.goal ? ' is-active' : '') + '" type="button" data-ob-goal="' + g + '" aria-pressed="' + (g === ob.goal) + '">' +
                (g === 50 ? '<em>популярный</em>' : '') +
                '<strong>' + g + ' XP</strong><span>' + gi.title + '</span><small>' + gi.hint + '</small></button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="ob-field">' +
          '<label class="field-label" for="ob-date">Дата экзамена <span>необязательно</span></label>' +
          '<input class="input input--lg" id="ob-date" type="date" min="' + S.dateKey() + '" value="' + F.esc(ob.examDate) + '">' +
          '<small class="setting-hint">Покажем обратный отсчёт на главной — он помогает не откладывать подготовку.</small>' +
        '</div>' +
        '<div class="ob-actions">' +
          '<button class="btn btn--ghost btn--lg" type="button" data-ob="back">' + I('arrowLeft') + 'Назад</button>' +
          '<button class="btn btn--primary btn--lg" type="button" data-ob="finish">Начать обучение ' + I('arrowRight') + '</button>' +
        '</div>';
    }
    root.innerHTML = '<div class="ob-overlay"><div class="ob-card ' + (ob.step === 1 ? 'ob-card--step1' : 'ob-card--step2') + '" role="dialog" aria-modal="true" aria-labelledby="ob-title">' + inner + '</div></div>';

    const card = root.querySelector('.ob-card');
    const nameInput = root.querySelector('#ob-name');
    const dateInput = root.querySelector('#ob-date');

    function capture() {
      if (nameInput) ob.name = nameInput.value.slice(0, 24);
      if (dateInput) ob.examDate = dateInput.value || '';
    }
    if (nameInput) nameInput.addEventListener('input', function () { ob.name = nameInput.value.slice(0, 24); });
    if (dateInput) dateInput.addEventListener('change', function () { ob.examDate = dateInput.value || ''; });

    root.querySelectorAll('[data-ob-goal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ob.goal = Number(btn.getAttribute('data-ob-goal'));
        P.app.sound('click');
        renderOb();
      });
    });

    root.querySelectorAll('[data-ob]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const act = btn.getAttribute('data-ob');
        if (act === 'next') {
          capture();
          ob.step = 2;
          P.app.sound('click');
          renderOb();
          const n = root.querySelector('#ob-name');
          if (n) setTimeout(function () { try { n.focus(); } catch (e) {} }, 60);
        } else if (act === 'back') {
          capture();
          ob.step = 1;
          P.app.sound('click');
          renderOb();
        } else if (act === 'finish') {
          capture();
          finishOb();
        }
      });
    });
    // Enter на первом шаге
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        const target = e.target;
        if (target && target.tagName === 'BUTTON') return;
        e.preventDefault();
        if (ob.step === 1) { ob.step = 2; P.app.sound('click'); renderOb(); }
        else { capture(); finishOb(); }
      }
    });
  }

  function finishOb() {
    if (!ob) return;
    const st = S.state;
    st.profile.name = (ob.name || '').trim().slice(0, 24);
    st.profile.dailyGoal = P.GOALS.indexOf(Number(ob.goal)) >= 0 ? Number(ob.goal) : 50;
    st.profile.examDate = ob.examDate || '';
    st.onboarded = true;
    S.saveNow();
    ob = null;
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
    P.app.sound('start');
    app.go('#/learn');
    app.renderShell('learn');
    setTimeout(function () {
      app.toast('Добро пожаловать! Первый урок уже ждёт 🚀', { icon: 'sparkles' });
      app.confetti();
    }, 420);
  }

  /* ================= Оболочка: сайдбар, топбар, нижняя навигация ================= */
  const NAV = [
    { key: 'learn', href: '#/learn', icon: 'learn', label: 'Обучение', short: 'Уроки' },
    { key: 'exam', href: '#/exam', icon: 'exam', label: 'Пробный экзамен', short: 'Экзамен' },
    { key: 'review', href: '#/review', icon: 'review', label: 'Работа над ошибками', short: 'Ошибки' },
    { key: 'favorites', href: '#/favorites', icon: 'star', label: 'Избранное', short: 'Избранное' },
    { key: 'profile', href: '#/profile', icon: 'profile', label: 'Профиль', short: 'Профиль' }
  ];

  function badgeFor(key) {
    const st = S.state;
    if (key === 'review') return S.mistakeCount();
    if (key === 'favorites') return st.favorites.length;
    return 0;
  }

  function renderShell(key) {
    if (key) activeKey = key;
    key = activeKey;
    const st = S.state;
    const p = st.profile;
    const userName = (p.name || '').trim() || 'Ученик';
    const avatar = p.avatar || '🚗';
    const lvl = S.levelInfo();
    const xpPct = Math.min(100, Math.round((lvl.inLevel / lvl.need) * 100));
    const dayXP = S.getDailyXP(), goal = S.getGoal();
    const dailyPct = Math.min(100, Math.round((dayXP / goal) * 100));
    const streak = S.effectiveStreak();
    const days = S.daysToExam();

    /* --- Сайдбар --- */
    const navHTML = NAV.map(function (n) {
      const b = badgeFor(n.key);
      return '<a class="side-link' + (n.key === key ? ' is-active' : '') + '" href="' + n.href + '"' + (n.key === key ? ' aria-current="page"' : '') + '>' +
        '<span class="side-link__ico">' + I(n.icon) + '</span><span class="side-link__label">' + n.label + '</span>' +
        (b ? '<em class="nav-badge">' + b + '</em>' : '') + '</a>';
    }).join('');

    let examMini;
    if (days === null) examMini = '<span class="side-mini"><span class="side-mini__ico">' + I('calendar') + '</span><span><small>Дата экзамена</small><strong>не указана</strong></span></span>';
    else if (days > 0) examMini = '<span class="side-mini"><span class="side-mini__ico">' + I('calendar') + '</span><span><small>До экзамена</small><strong>' + days + ' ' + F.plural(days, 'день', 'дня', 'дней') + '</strong></span></span>';
    else if (days === 0) examMini = '<span class="side-mini side-mini--hot"><span class="side-mini__ico">' + I('calendar') + '</span><span><small>Экзамен</small><strong>сегодня!</strong></span></span>';
    else examMini = '<span class="side-mini"><span class="side-mini__ico">' + I('calendar') + '</span><span><small>Экзамен</small><strong>дата прошла</strong></span></span>';

    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.innerHTML = '<div class="sidebar-inner">' +
        '<a class="brand" href="#/learn" aria-label="ПДД-Спринт — на главную">' + P.visuals.logo(44) +
          '<span class="brand__text"><strong>ПДД-Спринт</strong><small>тренажёр ПДД РФ</small></span></a>' +
        '<nav class="side-nav" aria-label="Разделы">' + navHTML + '</nav>' +
        '<div class="side-bottom">' +
          '<div class="side-daily">' +
            '<div class="side-daily__top"><span>' + I('target') + ' Цель дня</span><strong>' + dayXP + ' / ' + goal + ' XP</strong></div>' +
            '<div class="bar bar--daily"><i style="width:' + dailyPct + '%"></i></div>' +
          '</div>' +
          '<a class="side-user" href="#/profile" aria-label="Профиль: ' + F.esc(userName) + '">' +
            '<span class="side-user__avatar" data-user-avatar>' + avatar + '</span>' +
            '<span class="side-user__info"><strong data-user-name>' + F.esc(userName) + '</strong><small>Ур. ' + lvl.level + ' · ' + F.esc(lvl.title) + '</small>' +
              '<span class="bar bar--xp"><i style="width:' + xpPct + '%"></i></span></span>' +
          '</a>' +
          examMini +
        '</div>' +
      '</div>';
      sidebar.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          document.body.classList.remove('nav-open');
          const menuBtn = document.querySelector('[data-action="menu"]');
          if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    /* --- Топбар --- */
    const soundOn = !!p.sound;
    const topbar = document.getElementById('topbar');
    if (topbar) {
      topbar.innerHTML = '<button class="icon-btn topbar__menu" type="button" data-action="menu" aria-label="Открыть меню" aria-expanded="false" aria-controls="sidebar">' + I('menu') + '</button>' +
        '<a class="topbar__brand" href="#/learn" aria-label="ПДД-Спринт">' + P.visuals.logo(30) + '<strong>ПДД-Спринт</strong></a>' +
        '<div class="topbar__spacer"></div>' +
        '<div class="topbar__stats">' +
          '<span class="stat-pill stat-pill--streak" title="Серия дней подряд"><span class="stat-pill__ico">' + I('flame') + '</span><span class="stat-pill__val">' + streak + '</span><span class="stat-pill__lbl">' + F.plural(streak, 'день', 'дня', 'дней') + '</span></span>' +
          '<span class="stat-pill stat-pill--xp" title="Всего опыта"><span class="stat-pill__ico">' + I('bolt') + '</span><span class="stat-pill__val">' + st.xp + '</span><span class="stat-pill__lbl">XP</span></span>' +
          '<span class="stat-pill stat-pill--daily" title="Цель на сегодня"><span class="stat-pill__ico">' + I('target') + '</span><span class="stat-pill__val">' + dayXP + '/' + goal + '</span><span class="stat-pill__lbl">сегодня</span></span>' +
          '<button class="icon-btn topbar__sound' + (soundOn ? '' : ' is-off') + '" type="button" data-action="sound" aria-label="' + (soundOn ? 'Выключить звук' : 'Включить звук') + '" aria-pressed="' + soundOn + '" title="' + (soundOn ? 'Выключить звук' : 'Включить звук') + '">' + I('volume') + '</button>' +
        '</div>';
    }

    /* --- Нижняя навигация --- */
    const bottom = document.getElementById('bottom-nav');
    if (bottom) {
      bottom.innerHTML = '<div class="bottom-nav__inner">' + NAV.map(function (n) {
        const b = badgeFor(n.key);
        return '<a class="bottom-link' + (n.key === key ? ' is-active' : '') + '" href="' + n.href + '"' + (n.key === key ? ' aria-current="page"' : '') + '>' +
          '<span class="bottom-link__ico">' + I(n.icon) + (b ? '<em class="nav-badge nav-badge--dot">' + b + '</em>' : '') + '</span>' +
          '<span class="bottom-link__label">' + n.short + '</span></a>';
      }).join('') + '</div>';
    }
  }

  function bindShellEvents() {
    document.addEventListener('click', function (e) {
      const menu = e.target.closest && e.target.closest('[data-action="menu"]');
      if (menu) {
        const open = document.body.classList.toggle('nav-open');
        menu.setAttribute('aria-expanded', open ? 'true' : 'false');
        menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
        app.sound('click');
        return;
      }
      const sound = e.target.closest && e.target.closest('[data-action="sound"]');
      if (sound) {
        S.state.profile.sound = !S.state.profile.sound;
        S.saveNow();
        app.sound('click');
        renderShell(activeKey);
        app.toast(S.state.profile.sound ? 'Звуки включены' : 'Звуки выключены', { icon: 'volume' });
        return;
      }
    });
    const scrim = document.getElementById('nav-scrim');
    if (scrim) scrim.addEventListener('click', function () { document.body.classList.remove('nav-open'); });
  }

  /* ================= Глобальные клавиши ================= */
  document.addEventListener('keydown', function (e) {
    if (activeModal) {
      if (e.key === 'Escape' && activeModal.dismissible) { e.preventDefault(); closeModal(); return; }
      if (e.key === 'Tab') {
        const f = focusables(activeModal.el);
        if (!f.length) { e.preventDefault(); return; }
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === activeModal.el)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (ob) return;
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
      document.body.classList.remove('nav-open');
      const menuBtn = document.querySelector('[data-action="menu"]');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      return;
    }
    if (typeof app.keyHandler === 'function') app.keyHandler(e);
  });

  /* ================= Роутер ================= */
  function cleanup() {
    if (P.exam && P.exam.unmount) P.exam.unmount();
    if (P.session && P.session.leave) P.session.leave();
    document.body.classList.remove('is-session', 'has-feedback', 'is-exam', 'nav-open');
    closeModal();
  }

  function renderRoute() {
    cleanup();
    const parts = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
    const main = document.getElementById('main');
    if (!main) return;
    const r0 = parts[0] || 'learn';
    let key = 'learn', title = 'Обучение';

    if (r0 === 'learn') {
      main.innerHTML = P.pages.home();
      P.pages.bindHome();
    } else if (r0 === 'lesson') {
      const id = parts[1];
      const lesson = P.lessons[id];
      if (!lesson) { app.replace('#/learn'); return; }
      if (!S.isLessonAvailable(id)) {
        app.toast('Этот урок ещё закрыт. Пройди предыдущий — и он откроется.', { icon: 'lock' });
        app.replace('#/learn');
        return;
      }
      document.body.classList.add('is-session');
      main.innerHTML = P.pages.lesson(id);
      P.pages.bindLesson(id);
      key = 'learn'; title = lesson.title;
    } else if (r0 === 'exam') {
      key = 'exam';
      if (parts[1] === 'session') {
        if (!S.state.examSession) { app.replace('#/exam'); return; }
        document.body.classList.add('is-exam');
        title = 'Пробный экзамен';
        P.exam.mount(main);
      } else if (parts[1] === 'result') {
        if (!S.state.lastExam) { app.replace('#/exam'); return; }
        main.innerHTML = P.pages.examResult();
        P.pages.bindExamResult();
        title = 'Результат экзамена';
      } else {
        main.innerHTML = P.pages.exam();
        P.pages.bindExam();
        title = 'Пробный экзамен';
      }
    } else if (r0 === 'review') {
      key = 'review'; title = 'Работа над ошибками';
      if (S.mistakeCount() > 0) document.body.classList.add('is-session');
      main.innerHTML = P.pages.review();
      P.pages.bindReview();
    } else if (r0 === 'favorites') {
      key = 'favorites'; title = 'Избранное';
      if (S.state.favorites.length > 0) document.body.classList.add('is-session');
      main.innerHTML = P.pages.favorites();
      P.pages.bindFavorites();
    } else if (r0 === 'profile') {
      key = 'profile'; title = 'Профиль';
      main.innerHTML = P.pages.profile();
      P.pages.bindProfile();
    } else {
      app.replace('#/learn');
      return;
    }

    renderShell(key);
    document.title = title + ' · ПДД-Спринт';
    window.scrollTo(0, 0);
  }

  app.go = function (hash) {
    if (location.hash === hash) { renderRoute(); } else { location.hash = hash; }
  };
  app.replace = function (hash) {
    try { history.replaceState(null, '', hash); } catch (e) { location.hash = hash; return; }
    renderRoute();
  };
  app.rerender = function () { renderRoute(); };
  app.renderShell = renderShell;
  app.afterReset = function () {
    closeModal();
    ob = null;
    activeKey = 'learn';
    renderShell('learn');
    if (location.hash === '#/learn' || !location.hash) {
      try { history.replaceState(null, '', '#/learn'); } catch (e) {}
      renderRoute();
    } else {
      location.hash = '#/learn';
    }
    setTimeout(openOnboarding, 350);
  };

  /* ================= Запуск ================= */
  function boot() {
    S.load();
    if (!location.hash) {
      try { history.replaceState(null, '', '#/learn'); } catch (e) { location.hash = '#/learn'; }
    }
    if (!document.getElementById('nav-scrim')) {
      const scrim = document.createElement('div');
      scrim.id = 'nav-scrim';
      scrim.className = 'nav-scrim';
      document.body.appendChild(scrim);
    }
    bindShellEvents();
    window.addEventListener('hashchange', function () {
      if (ob) return;
      renderRoute();
    });
    renderRoute();
    if (!S.state.onboarded) setTimeout(openOnboarding, 300);

    /* PWA-возможности подключаем только по http(s): при открытии с file://
       манифест и service worker не нужны и вызвали бы ошибки CORS в консоли */
    if (/^https?:$/.test(location.protocol)) {
      if (!document.querySelector('link[rel="manifest"]')) {
        const m = document.createElement('link');
        m.rel = 'manifest';
        m.href = 'manifest.webmanifest';
        document.head.appendChild(m);
      }
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
          navigator.serviceWorker.register('sw.js').catch(function () { /* офлайн-кэш не критичен */ });
        });
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
