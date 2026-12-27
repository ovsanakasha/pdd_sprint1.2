/* ПДД-Спринт — движок уроков, работы над ошибками и избранного */
(function () {
  const P = window.PDD;
  const S = P.store;
  const F = P.fmt;
  const I = P.visuals.icon;

  const RATE = { lesson: 10, review: 8, favorites: 4 };
  const MAX_HEARTS = 3;
  const LETTERS = ['А', 'Б', 'В', 'Г', 'Д'];

  let cur = null;
  let qmap = null;
  let keyBound = false;

  function allById() {
    if (!qmap) {
      qmap = {};
      P.questions.forEach(function (q) { qmap[q.id] = q; });
    }
    return qmap;
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function buildItem(q) {
    const order = shuffle(q.options.map(function (_, k) { return k; }));
    const options = order.map(function (k) { return q.options[k]; });
    return { q: q, options: options, correct: order.indexOf(q.correct), chosen: null };
  }

  const MODE_TITLES = {
    lesson: 'Урок',
    review: 'Работа над ошибками',
    favorites: 'Избранное'
  };

  /* ---------- Запуск и выход ---------- */
  function start(mode, opts) {
    opts = opts || {};
    const items = [];
    let title = MODE_TITLES[mode] || 'Тренировка';
    let subtitle = '';
    let lessonId = null;

    if (mode === 'lesson') {
      const lesson = P.lessons[opts.lessonId];
      if (!lesson) return;
      lessonId = lesson.id;
      title = lesson.title;
      subtitle = 'Раздел ' + (lesson.unitIndex + 1) + ' · ' + lesson.unitTitle;
      lesson.questionIds.forEach(function (id) {
        const q = allById()[id];
        if (q) items.push(buildItem(q));
      });
      if (!items.length) return;
    } else if (mode === 'review') {
      S.mistakeIds().forEach(function (id) {
        const q = allById()[id];
        if (q) items.push(buildItem(q));
      });
    } else {
      S.state.favorites.forEach(function (id) {
        const q = allById()[id];
        if (q) items.push(buildItem(q));
      });
    }

    cur = {
      mode: mode,
      lessonId: lessonId,
      title: title,
      subtitle: subtitle,
      items: items,
      i: 0,
      correct: 0,
      wrong: 0,
      hearts: MAX_HEARTS,
      xp: 0,
      checked: false,
      finished: false,
      passed: false,
      bonus: 0,
      totalXp: 0,
      newly: [],
      firstTime: false,
      nextId: null
    };
    document.body.classList.add('is-session');
    bindKeys();
    render();
  }

  function leave() {
    cur = null;
    document.body.classList.remove('is-session', 'has-feedback');
    if (P.app && P.app.keyHandler === handleKey) P.app.keyHandler = null;
    keyBound = false;
  }

  function exit() {
    if (!cur) return;
    if (cur.finished) { P.app.go('#/learn'); return; }
    if (cur.mode === 'lesson') {
      P.app.confirm({
        emoji: '🚪', title: 'Выйти из урока?', text: 'Неотвеченные вопросы и опыт за этот заход не сохранятся. Лучше дойти до конца — это всего пара минут.',
        confirmText: 'Выйти', cancelText: 'Продолжить урок', danger: true,
        onConfirm: function () { P.app.go('#/learn'); }
      });
    } else {
      if (cur.correct + cur.wrong === 0) { P.app.go('#/learn'); return; }
      P.app.confirm({
        emoji: '🚪', title: 'Выйти из тренировки?', text: 'Верные ответы уже учтены, а оставшиеся вопросы можно разобрать в следующий раз.',
        confirmText: 'Выйти', cancelText: 'Продолжить', danger: true,
        onConfirm: function () { P.app.go('#/learn'); }
      });
    }
  }

  /* ---------- Клавиатура ---------- */
  function handleKey(e) {
    if (!cur) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'Escape') { e.preventDefault(); exit(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (cur.finished) {
      if (e.key === 'Enter') { e.preventDefault(); primaryAction(); }
      return;
    }
    const item = cur.items[cur.i];
    if (e.key === 'Enter') {
      e.preventDefault();
      if (cur.checked) next(); else if (item.chosen != null) check();
      return;
    }
    if (!cur.checked && /^[1-9]$/.test(e.key)) {
      const k = Number(e.key) - 1;
      if (k < item.options.length) { e.preventDefault(); choose(k); }
    }
  }
  function bindKeys() {
    if (keyBound) return;
    keyBound = true;
    P.app.keyHandler = handleKey;
  }

  /* ---------- Отрисовка ---------- */
  function mount() {
    return document.getElementById('session-mount') || document.getElementById('main');
  }

  function render() {
    const box = mount();
    if (!box) return;
    if (!cur) return;
    if (cur.finished) { renderResult(box); return; }
    const item = cur.items[cur.i];
    const q = item.q;
    const total = cur.items.length;
    const pct = Math.round((cur.i / total) * 100);
    const vis = P.visuals.getVisual(q.visual);
    const topic = P.topics[q.topic];

    const hearts = [];
    for (let h = 0; h < MAX_HEARTS; h++) {
      hearts.push('<span class="heart' + (h < cur.hearts ? ' is-full' : '') + '" aria-hidden="true">' + I('heart') + '</span>');
    }

    const optionsHTML = item.options.map(function (opt, k) {
      let cls = 'option';
      let mark = '';
      if (cur.checked) {
        if (k === item.correct) { cls += ' is-correct'; mark = '<span class="option-mark">' + I('check') + '</span>'; }
        else if (k === item.chosen) { cls += ' is-wrong'; mark = '<span class="option-mark">' + I('close') + '</span>'; }
        else { cls += ' is-muted'; }
      } else if (cur.chosen === k) {
        cls += ' is-selected';
      }
      return '<button class="' + cls + '" type="button" data-opt="' + k + '"' + (cur.checked ? ' disabled' : '') + ' aria-pressed="' + (cur.chosen === k) + '">' +
        '<span class="option-key">' + LETTERS[k] + '</span>' +
        '<span class="option-text">' + F.esc(opt) + '</span>' + mark + '</button>';
    }).join('');

    const footHTML = cur.checked ? '' :
      '<div class="session-foot">' +
        '<button class="btn btn--primary btn--lg btn--wide" type="button" data-act="check"' + (cur.chosen == null ? ' disabled' : '') + '>Ответить</button>' +
        '<p class="session-hint">Выбери один вариант · клавиши 1–' + item.options.length + ' и Enter</p>' +
      '</div>';

    let feedback = '';
    if (cur.checked) {
      const ok = cur.chosen === item.correct;
      const last = cur.i + 1 >= total;
      const dead = !ok && cur.hearts <= 0;
      const btnText = dead ? 'Посмотреть результат' : last ? 'Завершить' : 'Продолжить';
      feedback = '<div class="feedback ' + (ok ? 'feedback--ok' : 'feedback--bad') + '" role="status">' +
        '<div class="feedback-inner">' +
          '<div class="feedback-head">' +
            '<span class="feedback-icon">' + I(ok ? 'check' : 'close') + '</span>' +
            '<div class="feedback-copy"><strong>' + (ok ? pick(['Верно!', 'Точно!', 'В яблочко!', 'Так и есть!']) : 'Не совсем') + '</strong>' +
            '<span class="feedback-law">' + (ok ? '+ ' + RATE[cur.mode] + ' XP · верный ответ: ' + F.esc(item.options[item.correct]) : F.esc(q.law || 'ПДД РФ')) + '</span></div>' +
          '</div>' +
          '<p class="feedback-explain">' + F.esc(q.explanation) + '</p>' +
          '<div class="feedback-foot">' +
            (ok ? '' : '<a class="feedback-link" href="#/favorites" data-act="fav" hidden></a>') +
            '<button class="btn ' + (ok ? 'btn--primary' : 'btn--danger') + ' btn--lg btn--wide" type="button" data-act="next">' + btnText + ' ' + I('arrowRight') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    box.innerHTML = '<div class="session session--' + cur.mode + (cur.checked ? ' is-checked' : '') + '">' +
      '<header class="session-head">' +
        '<button class="icon-btn icon-btn--soft" type="button" data-act="exit" aria-label="Выйти из тренировки" title="Выйти (Esc)">' + I('close') + '</button>' +
        '<div class="session-progress" role="progressbar" aria-label="Прогресс" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + cur.i + '"><i style="width:' + pct + '%"></i></div>' +
        '<div class="session-counters">' +
          '<span class="xp-pill" title="Заработано XP"><span class="xp-pill__ico">' + I('bolt') + '</span>' + cur.xp + '</span>' +
          '<span class="hearts" aria-label="Жизни: ' + cur.hearts + ' из ' + MAX_HEARTS + '">' + hearts.join('') + '</span>' +
        '</div>' +
      '</header>' +
      '<div class="session-scroll">' +
        '<div class="session-inner">' +
          (cur.mode !== 'lesson' ? '<div class="session-mode">' + I(cur.mode === 'review' ? 'review' : 'starFill') + ' ' + F.esc(MODE_TITLES[cur.mode]) + '</div>' : '') +
          (cur.mode === 'lesson' ? '<div class="session-lesson-title">' + F.esc(cur.subtitle) + ' · ' + F.esc(cur.title) + '</div>' : '') +
          '<section class="q-card ' + (vis ? 'has-visual' : '') + '">' +
            '<div class="q-meta">' +
              (topic ? '<span class="chip chip--topic" style="--chip:' + topic.color + '">' + F.esc(topic.name) + '</span>' : '') +
              '<span class="q-index">Вопрос ' + (cur.i + 1) + ' из ' + total + '</span>' +
            '</div>' +
            '<h1 class="q-text">' + F.esc(q.text) + '</h1>' +
            (vis ? '<div class="q-visual q-visual--' + vis.kind + '">' + vis.svg + (vis.caption ? '<span class="q-visual__caption">' + F.esc(vis.caption) + '</span>' : '') + '</div>' : '') +
            '<div class="options" role="group" aria-label="Варианты ответа">' + optionsHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>' +
      footHTML +
      feedback +
    '</div>';

    document.body.classList.toggle('has-feedback', !!cur.checked);

    box.querySelectorAll('[data-opt]').forEach(function (b) {
      b.addEventListener('click', function () { choose(Number(b.getAttribute('data-opt'))); });
    });
    const exitBtn = box.querySelector('[data-act="exit"]');
    if (exitBtn) exitBtn.addEventListener('click', exit);
    const checkBtn = box.querySelector('[data-act="check"]');
    if (checkBtn) checkBtn.addEventListener('click', check);
    const nextBtn = box.querySelector('[data-act="next"]');
    if (nextBtn) nextBtn.addEventListener('click', next);
  }

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  /* ---------- Действия ---------- */
  function choose(k) {
    if (!cur || cur.checked) return;
    cur.chosen = k;
    cur.items[cur.i].chosen = k;
    P.app.sound('click');
    // Мягкое обновление классов без полной перерисовки
    const box = mount();
    box.querySelectorAll('[data-opt]').forEach(function (b) {
      const on = Number(b.getAttribute('data-opt')) === k;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const btn = box.querySelector('[data-act="check"]');
    if (btn) btn.disabled = false;
  }

  function check() {
    if (!cur || cur.checked) return;
    const item = cur.items[cur.i];
    if (item.chosen == null) return;
    const ok = item.chosen === item.correct;
    cur.checked = true;
    if (ok) {
      cur.correct += 1;
      cur.xp += RATE[cur.mode];
      S.recordAnswer(item.q, true, cur.mode);
      P.app.sound('correct');
    } else {
      cur.wrong += 1;
      cur.hearts = Math.max(0, cur.hearts - 1);
      S.recordAnswer(item.q, false, cur.mode);
      P.app.sound('wrong');
    }
    render();
  }

  function next() {
    if (!cur) return;
    if (!cur.checked) return;
    const item = cur.items[cur.i];
    const ok = item.chosen === item.correct;
    if (!ok && cur.hearts <= 0) { finish(true); return; }
    if (cur.i + 1 >= cur.items.length) { finish(false); return; }
    cur.i += 1;
    cur.chosen = null;
    cur.checked = false;
    if (cur.items[cur.i].chosen != null) cur.items[cur.i].chosen = null;
    render();
  }

  function finish(failedByHearts) {
    if (!cur) return;
    const passed = !failedByHearts && cur.hearts > 0;
    cur.finished = true;
    cur.passed = passed;

    let bonus = 0;
    if (passed) {
      if (cur.mode === 'lesson') bonus = 15 + (cur.wrong === 0 ? 15 : 0);
      else if (cur.mode === 'review') bonus = cur.wrong === 0 ? 10 : 0;
    }
    cur.bonus = bonus;
    cur.totalXp = cur.xp + bonus;

    if (cur.totalXp > 0) {
      const res = S.awardXP(cur.totalXp);
      if (res.goalJustMet) setTimeout(function () { P.app.toast('Цель дня выполнена! Отличная работа 🎉', { icon: 'target' }); }, 700);
    }
    if (cur.mode === 'lesson' && passed) {
      cur.firstTime = S.completeLesson(cur.lessonId, { correct: cur.correct, total: cur.items.length });
      cur.nextId = S.nextLessonId();
    }
    /* Новые достижения показываем плашками прямо на экране результата,
       поэтому отдельные тосты для них не нужны — они перекрыли бы заголовок */
    cur.newly = S.checkAchievements();

    document.body.classList.remove('has-feedback');
    render();
    if (passed) {
      P.app.sound('complete');
      if (cur.mode === 'lesson') P.app.confetti();
    } else {
      P.app.sound('fail');
    }
  }

  function primaryAction() {
    if (!cur || !cur.finished) return;
    if (!cur.passed) { retry(); return; }
    if (cur.mode === 'lesson') {
      if (cur.nextId) P.app.go('#/lesson/' + cur.nextId);
      else P.app.go('#/exam');
    } else if (cur.mode === 'review') {
      if (S.mistakeCount() > 0) P.app.go('#/review'); else P.app.go('#/learn');
    } else {
      P.app.go('#/learn');
    }
  }

  function retry() {
    if (!cur) return;
    start(cur.mode, { lessonId: cur.lessonId });
  }

  /* ---------- Экран результата ---------- */
  function renderResult(box) {
    const total = cur.items.length;
    const answered = cur.i + (cur.items[cur.i].chosen != null ? 1 : 0);
    const accuracy = cur.correct + cur.wrong > 0 ? Math.round((cur.correct / (cur.correct + cur.wrong)) * 100) : 0;

    let emoji, title, text, primary, secondary, tertiary;
    if (cur.passed) {
      if (cur.mode === 'lesson') {
        emoji = cur.wrong === 0 ? '🏆' : '🎉';
        title = cur.wrong === 0 ? 'Идеальный урок!' : 'Урок пройден!';
        text = cur.wrong === 0
          ? 'Ни одной ошибки. Ты на коне — следующий урок уже открыт.'
          : 'Отличная работа. Ошибки разобраны и отправлены в копилку повторения — закрепи их позже.';
        const nextLesson = cur.nextId ? P.lessons[cur.nextId] : null;
        primary = cur.nextId ? 'Следующий урок' : 'Перейти к экзамену';
        secondary = 'Повторить урок';
        tertiary = { label: 'К обучению', href: '#/learn' };
      } else if (cur.mode === 'review') {
        emoji = cur.wrong === 0 ? '🧠' : '✅';
        title = cur.wrong === 0 ? 'Ошибки разобраны!' : 'Работа над ошибками';
        text = cur.wrong === 0 ? 'Все вопросы из списка ошибок отвечены верно и убраны из повторения. Так держать!' : 'Верные ответы убраны из списка ошибок. Оставшиеся можно разобрать сразу.';
        primary = S.mistakeCount() > 0 ? 'Повторить оставшиеся' : 'К обучению';
        secondary = null;
        tertiary = S.mistakeCount() > 0 ? { label: 'К обучению', href: '#/learn' } : null;
      } else {
        emoji = '⭐';
        title = 'Повторение завершено';
        text = cur.wrong === 0 ? 'Все избранные вопросы отвечены верно. Ты можешь убрать их из избранного или вернуться к ним позже.' : 'Не все ответы были верными — ошибки уже добавлены в работу над ошибками.';
        primary = 'К обучению';
        secondary = 'Повторить ещё раз';
        tertiary = null;
      }
    } else {
      emoji = '💔';
      title = cur.mode === 'lesson' ? 'Сердечки закончились' : 'Тренировка прервана';
      text = 'Ничего страшного! Ошибки уже попали в работу над ошибками — разбери их, и со второй попытки всё получится.';
      primary = 'Попробовать снова';
      secondary = null;
      tertiary = cur.mode === 'lesson' ? { label: 'К обучению', href: '#/learn' } : { label: cur.mode === 'review' ? 'К ошибкам' : 'В избранное', href: cur.mode === 'review' ? '#/review' : '#/favorites' };
    }

    const achHTML = cur.newly.length
      ? '<div class="result-ach">' + cur.newly.map(function (a) {
          return '<span class="ach-pop">' + a.emoji + ' ' + F.esc(a.title) + '</span>';
        }).join('') + '</div>'
      : '';

    const xpRows = '<div class="xp-breakdown">' +
      '<div class="xp-row"><span>За правильные ответы <small>(' + cur.correct + ' × ' + RATE[cur.mode] + ' XP)</small></span><strong>+' + cur.xp + ' XP</strong></div>' +
      (cur.bonus > 0 ? '<div class="xp-row"><span>' + (cur.mode === 'lesson' ? (cur.wrong === 0 ? 'Бонус за урок без ошибок' : 'Бонус за пройденный урок') : 'Бонус за чистую работу над ошибками') + '</span><strong>+' + cur.bonus + ' XP</strong></div>' : '') +
      '<div class="xp-row xp-row--total"><span>Итого за тренировку</span><strong>+' + cur.totalXp + ' XP</strong></div>' +
    '</div>';

    box.innerHTML = '<div class="session session--result session--' + cur.mode + '">' +
      '<header class="session-head">' +
        '<button class="icon-btn icon-btn--soft" type="button" data-act="exit" aria-label="Закрыть" title="Закрыть">' + I('close') + '</button>' +
        '<div class="session-progress"><i style="width:' + (cur.passed ? 100 : Math.round((answered / total) * 100)) + '%"></i></div>' +
        '<div class="session-counters"><span class="xp-pill" title="Заработано XP"><span class="xp-pill__ico">' + I('bolt') + '</span>' + cur.totalXp + '</span></div>' +
      '</header>' +
      '<div class="session-scroll"><div class="session-inner session-inner--result">' +
        '<section class="result-card ' + (cur.passed ? 'is-passed' : 'is-failed') + '">' +
          '<div class="result-emoji" aria-hidden="true">' + emoji + '</div>' +
          '<span class="eyebrow">' + (cur.mode === 'lesson' ? 'УРОК · ' + F.esc(cur.title) : F.esc(MODE_TITLES[cur.mode]).toUpperCase()) + '</span>' +
          '<h1>' + title + '</h1>' +
          '<p class="result-text">' + text + '</p>' +
          '<div class="result-stats">' +
            '<div class="result-stat"><strong>' + cur.correct + '<span>/' + total + '</span></strong><small>верных ответов</small></div>' +
            '<div class="result-stat"><strong>' + accuracy + '<span>%</span></strong><small>точность</small></div>' +
            '<div class="result-stat"><strong class="gold">+' + cur.totalXp + '</strong><small>опыта</small></div>' +
          '</div>' +
          xpRows +
          achHTML +
          '<div class="result-actions">' +
            '<button class="btn btn--primary btn--lg btn--wide" type="button" data-act="primary">' + primary + ' ' + I('arrowRight') + '</button>' +
            (secondary ? '<button class="btn btn--ghost btn--lg btn--wide" type="button" data-act="retry">' + I('refresh') + secondary + '</button>' : '') +
            (tertiary ? '<a class="text-link text-link--center" href="' + tertiary.href + '">' + tertiary.label + '</a>' : '') +
          '</div>' +
        '</section>' +
      '</div></div>' +
    '</div>';

    const exitBtn = box.querySelector('[data-act="exit"]');
    if (exitBtn) exitBtn.addEventListener('click', function () {
      if (cur.mode === 'lesson') P.app.go('#/learn');
      else if (cur.mode === 'review') P.app.go('#/review');
      else P.app.go('#/favorites');
    });
    const pBtn = box.querySelector('[data-act="primary"]');
    if (pBtn) pBtn.addEventListener('click', primaryAction);
    const rBtn = box.querySelector('[data-act="retry"]');
    if (rBtn) rBtn.addEventListener('click', function () { retry(); });
  }

  P.session = { start: start, leave: leave, get current() { return cur; } };
})();
