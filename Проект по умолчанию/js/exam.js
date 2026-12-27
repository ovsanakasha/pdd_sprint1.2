/* ПДД-Спринт — пробный экзамен: 20 вопросов / 20 минут, +5/+5 за ошибку, 3 ошибки — провал */
(function () {
  const P = window.PDD;
  const S = P.store;
  const F = P.fmt;
  const I = P.visuals.icon;
  const LETTERS = ['А', 'Б', 'В', 'Г', 'Д'];

  let timer = null;
  let selected = null;
  let qmap = null;
  let finished = false;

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
  function makePick(q) {
    const order = shuffle(q.options.map(function (_, k) { return k; }));
    return { options: order.map(function (k) { return q.options[k]; }), correct: order.indexOf(q.correct) };
  }
  function drawMore(count, usedIds) {
    const pool = P.questions.filter(function (q) { return usedIds.indexOf(q.id) < 0; });
    return shuffle(pool).slice(0, count).map(function (q) { return q.id; });
  }
  function totalMinutes(s) { return P.meta.exam.initialMinutes + (s.extraMinutes || 0) / 60000; }
  function remainingMs(s) { return Math.max(0, s.endAt - Date.now()); }
  function fmtClock(ms) {
    const total = Math.ceil(ms / 1000);
    const m = Math.floor(total / 60), sec = total % 60;
    return m + ':' + String(sec).padStart(2, '0');
  }

  /* ---------- Жизненный цикл сессии ---------- */
  function start() {
    const E = P.meta.exam;
    const now = Date.now();
    const ids = drawMore(E.initialCount, []);
    const picks = {};
    ids.forEach(function (id) { picks[id] = makePick(allById()[id]); });
    S.state.examSession = {
      id: now,
      questions: ids,
      picks: picks,
      i: 0,
      answers: [],
      mistakes: 0,
      startedAt: now,
      endAt: now + E.initialMinutes * 60000,
      extraMinutes: 0,
      addedQuestions: 0
    };
    S.saveNow();
    selected = null;
    finished = false;
    P.app.sound('start');
    P.app.go('#/exam/session');
  }

  function abandon() {
    stopTimer();
    S.state.examSession = null;
    S.saveNow();
  }

  function pause() {
    P.app.confirm({
      emoji: '⏸️', title: 'Прервать экзамен?', text: 'Попытка сохранится, но таймер продолжит идти. Вернуться можно будет с этой же страницы — или начать заново с новыми вопросами.',
      confirmText: 'Прервать', cancelText: 'Вернуться к экзамену', onConfirm: function () { P.app.go('#/exam'); }
    });
  }

  function stopTimer() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function mount(main) {
    const s = S.state.examSession;
    if (!s) { P.app.replace('#/exam'); return; }
    if (s.i >= s.questions.length) { finish('done'); return; }
    if (remainingMs(s) <= 0) { finish('timeout'); return; }
    selected = null;
    finished = false;
    render(main);
    startTimer();
    P.app.keyHandler = handleKey;
  }

  function unmount() {
    stopTimer();
    if (P.app && P.app.keyHandler === handleKey) P.app.keyHandler = null;
  }

  function startTimer() {
    stopTimer();
    timer = setInterval(tick, 250);
  }

  function tick() {
    const s = S.state.examSession;
    if (!s) { stopTimer(); return; }
    const ms = remainingMs(s);
    const el = document.querySelector('[data-timer]');
    if (el) {
      el.querySelector('.exam-timer__value').textContent = fmtClock(ms);
      el.classList.toggle('is-warning', ms <= 5 * 60000 && ms > 60000);
      el.classList.toggle('is-danger', ms <= 60000);
    }
    if (ms <= 0) {
      stopTimer();
      finish('timeout');
    }
  }

  /* ---------- Отрисовка ---------- */
  function render(main) {
    const s = S.state.examSession;
    const qid = s.questions[s.i];
    const q = allById()[qid];
    const pick = s.picks[qid];
    const total = s.questions.length;
    const vis = P.visuals.getVisual(q.visual);
    const topic = P.topics[q.topic];
    const ms = remainingMs(s);
    const pct = Math.round((s.i / total) * 100);
    const E = P.meta.exam;

    const optionsHTML = pick.options.map(function (opt, k) {
      return '<button class="option' + (selected === k ? ' is-selected' : '') + '" type="button" data-opt="' + k + '" aria-pressed="' + (selected === k) + '">' +
        '<span class="option-key">' + LETTERS[k] + '</span><span class="option-text">' + F.esc(opt) + '</span></button>';
    }).join('');

    const mistakePips = [0, 1].map(function (k) {
      return '<i class="' + (k < s.mistakes ? 'is-used' : '') + '"></i>';
    }).join('');

    main.innerHTML = '<div class="exam-shell">' +
      '<header class="exam-top">' +
        '<div class="exam-top__brand">' + P.visuals.logo(34) + '<div><strong>Пробный экзамен</strong><small>ПДД-Спринт</small></div></div>' +
        '<div class="exam-timer' + (ms <= 60000 ? ' is-danger' : ms <= 300000 ? ' is-warning' : '') + '" data-timer role="timer" aria-label="Осталось времени">' + I('clock') + '<span class="exam-timer__value">' + fmtClock(ms) + '</span></div>' +
      '</header>' +
      '<div class="exam-progress" role="progressbar" aria-label="Прогресс экзамена" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + s.i + '"><i style="width:' + pct + '%"></i></div>' +
      '<div class="exam-wrap">' +
        '<div class="exam-status">' +
          '<span class="exam-count">Вопрос <strong>' + (s.i + 1) + '</strong> из <strong>' + total + '</strong>' + (s.addedQuestions ? '<em class="exam-extra">базовые 20 + ' + s.addedQuestions + ' добавленных</em>' : '') + '</span>' +
          '<span class="exam-mistakes" title="Допустимо не более ' + E.maxMistakes + ' ошибок"><span>Ошибки</span><span class="pips">' + mistakePips + '</span><small>' + s.mistakes + ' из ' + E.maxMistakes + '</small></span>' +
        '</div>' +
        '<section class="q-card exam-card' + (vis ? ' has-visual' : '') + '">' +
          '<div class="q-meta">' +
            (topic ? '<span class="chip chip--topic" style="--chip:' + topic.color + '">' + F.esc(topic.name) + '</span>' : '') +
            '<span class="q-index">' + (s.mistakes >= 2 ? 'Внимание: следующая ошибка завершит экзамен' : 'Выбери один ответ') + '</span>' +
          '</div>' +
          '<h1 class="q-text">' + F.esc(q.text) + '</h1>' +
          (vis ? '<div class="q-visual q-visual--' + vis.kind + '">' + vis.svg + (vis.caption ? '<span class="q-visual__caption">' + F.esc(vis.caption) + '</span>' : '') + '</div>' : '') +
          '<div class="options" role="group" aria-label="Варианты ответа">' + optionsHTML + '</div>' +
        '</section>' +
        '<div class="exam-foot">' +
          '<button class="btn btn--ghost" type="button" data-act="pause">' + I('arrowLeft') + 'Прервать</button>' +
          '<button class="btn btn--primary btn--lg" type="button" data-act="answer"' + (selected == null ? ' disabled' : '') + '>Ответить ' + I('arrowRight') + '</button>' +
        '</div>' +
        '<p class="exam-hint">' + I('info') + ' Ответ подтверждается сразу, вернуться к вопросу нельзя. Клавиши 1–' + pick.options.length + ' и Enter.</p>' +
      '</div>' +
    '</div>';

    main.querySelectorAll('[data-opt]').forEach(function (b) {
      b.addEventListener('click', function () { choose(Number(b.getAttribute('data-opt'))); });
    });
    const ansBtn = main.querySelector('[data-act="answer"]');
    if (ansBtn) ansBtn.addEventListener('click', answer);
    const pauseBtn = main.querySelector('[data-act="pause"]');
    if (pauseBtn) pauseBtn.addEventListener('click', pause);
  }

  function choose(k) {
    if (!S.state.examSession) return;
    selected = k;
    P.app.sound('click');
    const main = document.getElementById('main');
    main.querySelectorAll('[data-opt]').forEach(function (b) {
      const on = Number(b.getAttribute('data-opt')) === k;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const btn = main.querySelector('[data-act="answer"]');
    if (btn) btn.disabled = false;
  }

  function handleKey(e) {
    if (!S.state.examSession) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { e.preventDefault(); pause(); return; }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (selected != null) answer();
      return;
    }
    if (/^[1-9]$/.test(e.key)) {
      const k = Number(e.key) - 1;
      const s = S.state.examSession;
      if (!s) return;
      const pick = s.picks[s.questions[s.i]];
      if (k < pick.options.length) { e.preventDefault(); choose(k); }
    }
  }

  /* ---------- Ответ и завершение ---------- */
  function answer() {
    const s = S.state.examSession;
    if (!s || selected == null || finished) return;
    const E = P.meta.exam;
    const qid = s.questions[s.i];
    const pick = s.picks[qid];
    const isCorrect = selected === pick.correct;
    s.answers.push({ qid: qid, chosen: selected, correct: isCorrect, at: Date.now() });
    selected = null;

    let toastMsg = '';
    if (!isCorrect) {
      s.mistakes += 1;
      if (s.mistakes < 3 && s.mistakes <= E.maxMistakes) {
        const addQ = E.extraPerMistake;
        const addMin = E.extraMinutes;
        const ids = drawMore(addQ, s.questions);
        ids.forEach(function (id) {
          s.questions.push(id);
          s.picks[id] = makePick(allById()[id]);
        });
        s.addedQuestions += ids.length;
        s.extraMinutes += addMin * 60000;
        s.endAt += addMin * 60000;
        toastMsg = 'Ошибка. Добавлено ' + addQ + ' вопросов и ' + addMin + ' минут';
      }
    }
    s.i += 1;
    S.saveNow();
    P.app.sound(isCorrect ? 'tick' : 'wrong');

    if (s.mistakes >= 3) { finish('mistakes'); return; }
    if (s.i >= s.questions.length) { finish('done'); return; }

    if (toastMsg) {
      P.app.toast(toastMsg, { icon: 'alert', tone: 'warn' });
      // после начисления добавки таймер мог измениться — обновим сразу
      tick();
    }
    render(document.getElementById('main'));
  }

  function reasonText(reason) {
    if (reason === 'timeout') return 'Время вышло, а вопросы остались';
    if (reason === 'mistakes') return 'Три ошибки';
    return '';
  }

  function finish(reason) {
    const s = S.state.examSession;
    if (!s || finished) return;
    finished = true;
    stopTimer();
    const E = P.meta.exam;
    const now = Date.now();
    const limitSec = E.initialMinutes * 60 + Math.round((s.extraMinutes || 0) / 1000);
    const elapsed = Math.round((now - s.startedAt) / 1000);
    const correct = s.answers.filter(function (a) { return a.correct; }).length;
    const passed = reason !== 'timeout' && reason !== 'mistakes' && s.mistakes <= E.maxMistakes && s.answers.length >= s.questions.length;
    const timeSec = reason === 'timeout' ? limitSec : Math.min(elapsed, limitSec);
    const xp = passed ? 50 + (s.mistakes === 0 ? 30 : 0) : 15;

    const result = {
      date: now,
      startedAt: s.startedAt,
      finishedAt: now,
      passed: passed,
      mistakes: s.mistakes,
      correct: correct,
      total: s.questions.length,
      answered: s.answers.length,
      timeSec: timeSec,
      limitSec: limitSec,
      reason: reason,
      reasonText: reasonText(reason),
      xp: xp,
      addedQuestions: s.addedQuestions || 0,
      extraMinutes: Math.round((s.extraMinutes || 0) / 60000),
      baseCount: s.questions.length - (s.addedQuestions || 0),
      answers: s.answers.slice(),
      picks: s.picks
    };

    /* Учитываем ответы экзамена в статистике тем, а ошибки — в работе над ошибками */
    s.answers.forEach(function (a) {
      const q = allById()[a.qid];
      if (q) S.recordAnswer(q, a.correct, 'exam');
    });
    const xpRes = S.awardXP(xp);
    /* Сначала сохраняем результат (история экзаменов), затем проверяем достижения —
       среди них есть те, что зависят от examHistory (сданный / идеальный экзамен). */
    S.addExamResult(result);
    const newly = S.checkAchievements();
    result.newAchievements = newly.map(function (a) { return { id: a.id, title: a.title, emoji: a.emoji }; });
    S.saveNow();

    finished = false;
    if (xpRes.goalJustMet) setTimeout(function () { P.app.toast('Цель дня выполнена! Отличная работа 🎉', { icon: 'target' }); }, 900);
    P.app.go('#/exam/result');
  }

  P.exam = { start: start, resume: function () { P.app.go('#/exam/session'); }, abandon: abandon, mount: mount, unmount: unmount, pause: pause };
})();
