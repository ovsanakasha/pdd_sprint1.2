/* ПДД-Спринт — главная страница и страница экзамена */
(function () {
  const P = (window.PDD = window.PDD || {});
  const pages = (P.pages = P.pages || {});
  const S = P.store;
  const F = P.fmt;
  const I = P.visuals.icon;

  const TIPS = [
    'Поворачивая налево на зелёный, сначала пропусти встречных: зелёный сигнал разрешает манёвр, но не даёт преимущества.',
    'Знак 3.27 запрещает и остановку, и стоянку, а знак 3.28 — только стоянку.',
    'На равнозначном перекрёстке трамвай имеет преимущество перед автомобилем независимо от направления движения.',
    'Жёлтый мигающий сигнал не запрещает движение: перекрёсток становится нерегулируемым, дальше решают знаки приоритета.',
    'Остановка запрещена ближе 5 метров перед пешеходным переходом, а обгон — ближе 100 метров перед железнодорожным переездом.',
    'Если главная дорога меняет направление, водители на ней разбираются между собой по правилам равнозначного перекрёстка.',
    'Синий знак 5.25 с названием города не включает «городские» правила: скорость и остальные требования — как вне населённого пункта.'
  ];

  function tipOfDay() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const day = Math.floor((now - start) / 86400000);
    return TIPS[day % TIPS.length];
  }

  function ring(percent, size, centerHTML, extraClass) {
    percent = Math.max(0, Math.min(100, Math.round(percent || 0)));
    const r = 19, c = 2 * Math.PI * r;
    const dash = (percent / 100) * c;
    return '<span class="ring ' + (extraClass || '') + '" style="--ring-size:' + (size || 64) + 'px">' +
      '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="ring-track" cx="24" cy="24" r="' + r + '"/>' +
      '<circle class="ring-value" cx="24" cy="24" r="' + r + '" stroke-dasharray="' + dash.toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 24 24)"/></svg>' +
      '<span class="ring-label">' + (centerHTML == null ? percent + '%' : centerHTML) + '</span></span>';
  }

  function topicChip(topic) {
    const t = P.topics[topic];
    if (!t) return '';
    return '<span class="chip chip--topic" style="--chip:' + t.color + '">' + F.esc(t.short) + '</span>';
  }

  function dailyCard() {
    const xp = S.getDailyXP(), goal = S.getGoal(), pct = Math.min(100, Math.round((xp / goal) * 100));
    const left = Math.max(0, goal - xp);
    const met = xp >= goal;
    const streak = S.effectiveStreak();
    const week = S.getWeek();
    return '<section class="card daily-card">' +
      '<div class="card-head"><h3>Цель на сегодня</h3><span class="streak-chip" title="Серия дней подряд">' + I('flame') + ' ' + streak + '</span></div>' +
      '<div class="daily-main">' + ring(pct, 92, '<strong>' + pct + '%</strong>', met ? 'ring--done' : '') +
      '<div class="daily-copy"><strong>' + xp + ' <span>/ ' + goal + ' XP</span></strong>' +
      '<p>' + (met ? 'Цель выполнена. Отличная работа!' : 'Ещё ' + left + ' XP до цели дня') + '</p></div></div>' +
      '<div class="week-row" aria-label="Активность за неделю">' + week.map(function (d) {
        return '<div class="week-day' + (d.active ? ' is-active' : '') + (d.today ? ' is-today' : '') + '" title="' + d.key + '">' +
          '<span>' + d.letter + '</span><i>' + (d.active ? I('check') : d.day) + '</i></div>';
      }).join('') + '</div>' +
      '</section>';
  }

  function examDateCard() {
    const days = S.daysToExam();
    let body;
    if (days === null) {
      body = '<p class="muted">Укажи дату экзамена в профиле — и здесь появится обратный отсчёт.</p>' +
        '<a class="text-link" href="#/profile">Указать дату ' + I('arrowRight') + '</a>';
    } else if (days < 0) {
      body = '<p class="muted">Дата экзамена уже прошла. Обнови её в профиле и продолжай подготовку.</p>' +
        '<a class="text-link" href="#/profile">Изменить дату ' + I('arrowRight') + '</a>';
    } else if (days === 0) {
      body = '<div class="countdown"><strong>Сегодня</strong><span>день экзамена</span></div><p class="muted">Спокойно выдохни, выспись и вспомни главное. У тебя получится!</p>';
    } else {
      body = '<div class="countdown"><strong>' + days + '</strong><span>' + F.plural(days, 'день', 'дня', 'дней') + ' до экзамена</span></div>' +
        '<p class="muted">' + (days <= 7 ? 'Финишная прямая: повтори ошибки и пройди пробный экзамен.' : 'Занимайся понемногу каждый день — этого достаточно.') + '</p>';
    }
    return '<section class="card countdown-card"><div class="card-head"><h3>Обратный отсчёт</h3>' + I('calendar') + '</div>' + body + '</section>';
  }

  function quickCard() {
    const m = S.mistakeCount(), f = S.state.favorites.length;
    return '<section class="card quick-card">' +
      '<a class="quick-link" href="#/review"><span class="quick-icon quick-icon--orange">' + I('review') + '</span><span><strong>Работа над ошибками</strong><small>' + (m ? m + ' ' + F.plural(m, 'вопрос', 'вопроса', 'вопросов') + ' ждут разбора' : 'Ошибок пока нет') + '</small></span>' + (m ? '<em class="badge">' + m + '</em>' : I('chevronRight')) + '</a>' +
      '<a class="quick-link" href="#/favorites"><span class="quick-icon quick-icon--blue">' + I('starFill') + '</span><span><strong>Избранное</strong><small>' + (f ? f + ' ' + F.plural(f, 'вопрос', 'вопроса', 'вопросов') + ' для повторения' : 'Сохраняй сложные вопросы') + '</small></span>' + (f ? '<em class="badge badge--blue">' + f + '</em>' : I('chevronRight')) + '</a>' +
      '</section>';
  }

  pages.ring = ring;
  pages.topicChip = topicChip;
  pages.plural = F.plural;

  pages.home = function () {
    const st = S.state;
    const done = S.completedLessonCount();
    const total = P.lessonOrder.length;
    const nextId = S.nextLessonId();
    const nextLesson = nextId ? P.lessons[nextId] : null;
    const readiness = S.readiness();
    const allDone = done >= total;

    const hero = '<section class="hero">' +
      '<div class="hero-copy">' +
        '<span class="eyebrow">ПОДГОТОВКА К ЭКЗАМЕНУ · ПДД РФ</span>' +
        '<h1>' + (allDone ? 'Курс пройден. <span class="mark">Экзамен ждёт!</span>' : done > 0 ? 'Продолжай учиться <span class="mark">играючи</span>' : 'Готовься к экзамену <span class="mark">играючи</span>') + '</h1>' +
        '<p class="hero-lead">Короткие уроки, понятные объяснения и пробный экзамен на 20 минут. Без зубрёжки и скучных конспектов.</p>' +
        '<div class="hero-actions">' +
          '<button class="btn btn--primary btn--lg" type="button" data-action="continue">' + I('play') + (nextLesson ? (done ? 'Продолжить обучение' : 'Начать первый урок') : 'Перейти к экзамену') + '</button>' +
          '<a class="btn btn--ghost btn--lg" href="#/exam">' + I('exam') + 'Пробный экзамен</a>' +
        '</div>' +
        '<div class="hero-facts">' +
          '<div class="hero-fact"><strong>' + done + '<span>/' + total + '</span></strong><small>уроков пройдено</small></div>' +
          '<div class="hero-fact"><strong>' + readiness + '<span>%</span></strong><small>готовность к экзамену</small></div>' +
          '<div class="hero-fact"><strong>' + P.questions.length + '</strong><small>вопросов в тренажёре</small></div>' +
        '</div>' +
      '</div>' +
      '<div class="hero-visual" aria-hidden="true">' +
        '<div class="hero-blob"></div>' +
        '<div class="float-chip float-chip--one">' + I('clock') + ' 20 минут</div>' +
        '<div class="float-chip float-chip--two">' + I('shield') + ' до 2 ошибок</div>' +
        '<div class="float-chip float-chip--three">' + I('sparkles') + ' +10 XP</div>' +
        P.visuals.mascot('hero-mascot') +
      '</div>' +
    '</section>';

    const unitsHTML = P.units.map(function (unit) {
      const prog = S.unitProgress(unit);
      const lessonsHTML = unit.lessons.map(function (lesson, i) {
        const doneL = S.isLessonDone(lesson.id);
        const isNext = lesson.id === nextId;
        const unlocked = doneL || isNext;
        const stateCls = doneL ? 'is-done' : isNext ? 'is-current' : 'is-locked';
        const label = doneL ? 'Пройдено' : isNext ? 'Следующий урок' : 'Закрыто';
        const icon = doneL ? I('check') : isNext ? I('play') : I('lock');
        const inner = '<span class="node-circle">' + icon + '</span>' +
          '<span class="lesson-caption"><strong>' + F.esc(lesson.title) + '</strong><small>' + label + '</small></span>';
        if (unlocked) {
          return '<div class="path-step shift-' + (i % 4) + '"><a class="lesson-node ' + stateCls + '" href="#/lesson/' + lesson.id + '" aria-label="' + F.esc(lesson.title + ' — ' + label) + '">' + inner + '</a></div>';
        }
        return '<div class="path-step shift-' + (i % 4) + '"><button class="lesson-node ' + stateCls + '" type="button" data-locked="1" data-title="' + F.esc(lesson.title) + '" aria-label="' + F.esc(lesson.title + ' — закрыто') + '">' + inner + '</button></div>';
      }).join('');
      return '<section class="unit unit--' + unit.theme + '" aria-label="Раздел ' + unit.index + ': ' + F.esc(unit.title) + '">' +
        '<div class="unit-head">' +
          '<div class="unit-head__text">' +
            '<span class="unit-kicker">Раздел ' + unit.index + ' · ' + unit.lessons.length + ' урока</span>' +
            '<h2><span class="unit-emoji" aria-hidden="true">' + unit.emoji + '</span>' + F.esc(unit.title) + '</h2>' +
            '<p>' + F.esc(unit.description) + '</p>' +
          '</div>' +
          '<div class="unit-progress" title="Пройдено уроков: ' + prog.done + ' из ' + prog.total + '">' +
            '<span>' + prog.done + '/' + prog.total + '</span>' +
            '<div class="bar"><i style="width:' + Math.round((prog.done / prog.total) * 100) + '%"></i></div>' +
          '</div>' +
        '</div>' +
        '<div class="unit-path">' + lessonsHTML + '</div>' +
      '</section>';
    }).join('');

    const aside = '<aside class="home-aside" aria-label="Прогресс и быстрые действия">' +
      dailyCard() + examDateCard() + quickCard() +
      '<section class="card tip-card"><div class="card-head"><h3>Совет дня</h3>' + I('sparkles') + '</div><p>' + F.esc(tipOfDay()) + '</p></section>' +
      '</aside>';

    return '<div class="home-grid"><div class="home-main">' + hero +
      '<section class="path" aria-label="Учебный путь">' + unitsHTML + '</section>' +
      '<footer class="page-foot">' + F.esc(P.meta.disclaimer) + '</footer>' +
      '</div>' + aside + '</div>';
  };

  pages.bindHome = function () {
    const main = document.getElementById('main');
    const cont = main.querySelector('[data-action="continue"]');
    if (cont) cont.addEventListener('click', function () {
      const next = S.nextLessonId();
      if (next) location.hash = '#/lesson/' + next; else location.hash = '#/exam';
    });
    main.addEventListener('click', function (e) {
      const locked = e.target.closest('[data-locked]');
      if (!locked) return;
      P.app.toast('Сначала пройди предыдущий урок — он откроет этот.', { icon: 'lock' });
      locked.classList.remove('shake');
      void locked.offsetWidth;
      locked.classList.add('shake');
    });
  };

  pages.exam = function () {
    const st = S.state;
    const best = S.bestExam();
    const readiness = S.readiness();
    const active = st.examSession;
    const hist = st.examHistory.slice(0, 6);
    const E = P.meta.exam;

    const resume = active ? '<div class="resume-banner">' +
      '<span class="resume-icon">' + I('clock') + '</span>' +
      '<div><strong>Экзамен приостановлен</strong><small>Отвечено ' + active.answers.length + ' из ' + active.questions.length + ' вопросов. Таймер продолжает идти.</small></div>' +
      '<div class="resume-actions"><button class="btn btn--primary" type="button" data-action="resume-exam">Продолжить</button>' +
      '<button class="btn btn--ghost" type="button" data-action="restart-exam">Начать заново</button></div></div>' : '';

    const rules = '<section class="card exam-rules">' +
      '<h2>Как проходит пробный экзамен</h2>' +
      '<div class="rule-tiles">' +
        '<div class="rule-tile rule-tile--green"><span class="rule-tile__icon">' + I('target') + '</span><strong>' + E.initialCount + '</strong><span>вопросов в стартовом комплекте</span></div>' +
        '<div class="rule-tile rule-tile--blue"><span class="rule-tile__icon">' + I('clock') + '</span><strong>' + E.initialMinutes + '</strong><span>минут на первые 20 вопросов</span></div>' +
        '<div class="rule-tile rule-tile--orange"><span class="rule-tile__icon">' + I('shield') + '</span><strong>' + E.maxMistakes + '</strong><span>ошибки максимум — и экзамен сдан</span></div>' +
      '</div>' +
      '<ul class="rule-list">' +
        '<li><span class="rule-num">1</span><div><strong>Ошибся — получи добавку.</strong> За первую ошибку добавляют 5 вопросов и 5 минут, за вторую — ещё 5 вопросов и 5 минут. В сумме — до 30 вопросов и 30 минут.</div></li>' +
        '<li><span class="rule-num">2</span><div><strong>Третья ошибка — провал.</strong> Экзамен сразу завершается. Если время вышло, а вопросы остались — тоже «не сдан».</div></li>' +
        '<li><span class="rule-num">3</span><div><strong>Без возврата назад.</strong> Вопросы идут по одному, ответ подтверждается кнопкой «Ответить». После экзамена ты увидишь разбор ошибок с пояснениями.</div></li>' +
      '</ul>' +
      '<p class="exam-note">' + I('info') + ' Вопросы в тренажёре авторские и охватывают темы ПДД РФ. Это тренировка, а не официальный бланк ГИБДД.</p>' +
      '</section>';

    const side = '<aside class="exam-side">' +
      '<section class="card exam-side-card">' +
        '<div class="exam-ready">' + ring(readiness, 104, '<strong>' + readiness + '%</strong>', 'ring--blue') +
          '<div><span class="muted small">Готовность</span><h3>' + (best ? 'Лучший результат' : 'Проверь себя') + '</h3>' +
          '<p>' + (best ? 'Сдан с ' + best.mistakes + ' ' + F.plural(best.mistakes, 'ошибкой', 'ошибками', 'ошибками') + ' за ' + S.formatDuration(best.timeSec) + '.' : 'Пройди пробный экзамен, чтобы понять, готов ли ты к реальному.') + '</p></div>' +
        '</div>' +
        '<button class="btn btn--primary btn--lg btn--full" type="button" data-action="' + (active ? 'resume-exam' : 'start-exam') + '">' + I(active ? 'play' : 'exam') + (active ? 'Продолжить экзамен' : 'Начать экзамен') + '</button>' +
        '<button class="btn btn--ghost btn--full" type="button" data-action="open-review">' + I('review') + 'Сначала разобрать ошибки' + (S.mistakeCount() ? ' (' + S.mistakeCount() + ')' : '') + '</button>' +
      '</section>' +
      '<section class="card exam-tip-card"><h3>Маленькая хитрость</h3><p>Сначала прочитай вопрос до конца и найди ключевое слово: «разрешено», «запрещено», «обязан», «имеет преимущество». Одно уточнение меняет весь ответ.</p></section>' +
    '</aside>';

    const history = '<section class="exam-history">' +
      '<div class="section-head"><h2>История попыток</h2>' + (hist.length ? '<span class="muted small">Последние ' + hist.length + '</span>' : '') + '</div>' +
      (hist.length ? '<div class="history-list">' + hist.map(function (e) {
        return '<div class="history-row">' +
          '<span class="history-icon ' + (e.passed ? 'is-ok' : 'is-bad') + '">' + I(e.passed ? 'check' : 'close') + '</span>' +
          '<div class="history-copy"><strong>' + (e.passed ? 'Экзамен сдан' : 'Экзамен не сдан') + ' · ' + e.mistakes + ' ' + F.plural(e.mistakes, 'ошибка', 'ошибки', 'ошибок') + '</strong>' +
          '<small>' + S.formatDate(e.date) + ' · ' + S.formatDuration(e.timeSec) + ' · верно ' + e.correct + ' из ' + e.total + (e.reason === 'timeout' ? ' · время вышло' : '') + '</small></div>' +
          '<span class="badge ' + (e.passed ? 'badge--green' : 'badge--red') + '">' + (e.passed ? 'Сдан' : 'Не сдан') + '</span>' +
        '</div>';
      }).join('') + '</div>' : '<div class="empty empty--small"><p>Ты ещё не пробовал сдать экзамен. Первая попытка — уже после нескольких уроков!</p></div>') +
    '</section>';

    return '<div class="page page--exam">' +
      '<div class="page-head"><span class="eyebrow">ПРОВЕРКА СИЛ</span><h1>Пробный экзамен</h1><p>20 вопросов, 20 минут и всего две допустимые ошибки. Максимально похоже на настоящий экзамен — только без волнения.</p></div>' +
      resume +
      '<div class="exam-layout">' + rules + side + '</div>' +
      history +
      '<footer class="page-foot">' + F.esc(P.meta.disclaimer) + '</footer>' +
    '</div>';
  };

  pages.bindExam = function () {
    const main = document.getElementById('main');
    main.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      if (action === 'start-exam') {
        P.exam.start();
      } else if (action === 'resume-exam') {
        if (S.state.examSession) P.exam.resume(); else location.hash = '#/exam';
      } else if (action === 'restart-exam') {
        P.app.confirm({
          emoji: '🔄', title: 'Начать экзамен заново?', text: 'Текущая попытка не сохранится. Новый экзамен начнётся с чистого листа.',
          confirmText: 'Начать заново', cancelText: 'Остаться', onConfirm: function () { P.exam.abandon(); P.exam.start(); }
        });
      } else if (action === 'open-review') {
        location.hash = '#/review';
      }
    });
  };
})();
