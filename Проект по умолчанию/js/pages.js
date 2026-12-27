/* ПДД-Спринт — страницы урока, тренировок, результата экзамена */
(function () {
  const P = window.PDD;
  const pages = (P.pages = P.pages || {});
  const S = P.store;
  const F = P.fmt;
  const I = P.visuals.icon;

  function qmap() {
    const m = {};
    P.questions.forEach(function (q) { m[q.id] = q; });
    return m;
  }

  /* ---------- Урок / тренировки: контейнер под движок сессий ---------- */
  function sessionMount() {
    return '<div id="session-mount" class="session-mount"></div>';
  }

  pages.lesson = function (id) {
    return sessionMount();
  };
  pages.bindLesson = function (id) {
    P.session.start('lesson', { lessonId: id });
  };

  /* ---------- Работа над ошибками ---------- */
  pages.review = function () {
    if (S.mistakeCount() === 0) {
      return '<div class="page page--narrow">' +
        '<section class="empty-state card">' +
          '<div class="empty-art empty-art--green" aria-hidden="true">🧠</div>' +
          '<span class="eyebrow">РАБОТА НАД ОШИБКАМИ</span>' +
          '<h1>Ошибок пока нет</h1>' +
          '<p>Здесь появляются вопросы, в которых ты ошибся в уроках или на пробном экзамене. Верный ответ в тренировке убирает вопрос из списка — так ошибки не копятся.</p>' +
          '<div class="empty-actions">' +
            '<a class="btn btn--primary btn--lg" href="#/learn">' + I('learn') + 'К урокам</a>' +
            '<a class="btn btn--ghost btn--lg" href="#/exam">' + I('exam') + 'Пробный экзамен</a>' +
          '</div>' +
          '<div class="empty-tip">' + I('info') + ' Совет: даже если ошибок нет, заглядывай сюда после экзамена — все промахи попадают в этот список автоматически.</div>' +
        '</section>' +
      '</div>';
    }
    return sessionMount();
  };
  pages.bindReview = function () {
    if (S.mistakeCount() > 0) P.session.start('review');
  };

  /* ---------- Избранное ---------- */
  pages.favorites = function () {
    if (S.state.favorites.length === 0) {
      return '<div class="page page--narrow">' +
        '<section class="empty-state card">' +
          '<div class="empty-art empty-art--yellow" aria-hidden="true">⭐</div>' +
          '<span class="eyebrow">ИЗБРАННОЕ</span>' +
          '<h1>Здесь пока пусто</h1>' +
          '<p>Во время уроков и экзамена нажимай на звёздочку рядом с вопросом — он сохранится здесь. Из избранного можно в любой момент устроить быструю тренировку.</p>' +
          '<div class="empty-actions">' +
            '<a class="btn btn--primary btn--lg" href="#/learn">' + I('learn') + 'Начать урок</a>' +
            '<a class="btn btn--ghost btn--lg" href="#/review">' + I('review') + 'Работа над ошибками</a>' +
          '</div>' +
        '</section>' +
      '</div>';
    }
    return sessionMount();
  };
  pages.bindFavorites = function () {
    if (S.state.favorites.length > 0) P.session.start('favorites');
  };

  /* ---------- Результат пробного экзамена ---------- */
  pages.examResult = function () {
    const r = S.state.lastExam;
    if (!r) {
      return '<div class="page page--narrow"><section class="empty-state card">' +
        '<div class="empty-art" aria-hidden="true">📝</div><h1>Результата пока нет</h1>' +
        '<p>Пройди пробный экзамен, и здесь появится подробный разбор ошибок.</p>' +
        '<div class="empty-actions"><a class="btn btn--primary btn--lg" href="#/exam">' + I('exam') + 'К экзамену</a></div>' +
      '</section></div>';
    }
    const m = qmap();
    const wrong = r.answers.filter(function (a) { return !a.correct; });
    const unanswered = Math.max(0, r.total - r.answers.length);
    const E = P.meta.exam;
    const accuracy = r.answers.length ? Math.round((r.correct / r.answers.length) * 100) : 0;

    let emoji, title, lead;
    if (r.passed && r.mistakes === 0) {
      emoji = '🏆'; title = 'Идеальный экзамен!';
      lead = 'Ни одной ошибки за ' + S.formatDuration(r.timeSec) + '. Ты готов к реальному экзамену — осталось сохранить хладнокровие.';
    } else if (r.passed) {
      emoji = '🎓'; title = 'Экзамен сдан!';
      lead = 'Ты уложился в допустимые ' + E.maxMistakes + ' ' + F.plural(E.maxMistakes, 'ошибку', 'ошибки', 'ошибок') + '. Разбери промахи ниже, чтобы на настоящем экзамене пройти чисто.';
    } else if (r.reason === 'timeout') {
      emoji = '⏰'; title = 'Время вышло';
      lead = 'На экзамене время — твой главный соперник. Не задерживайся на одном вопросе дольше минуты: сначала ответь на уверенные, потом возвращайся к сложным.';
    } else {
      emoji = '💔'; title = 'Экзамен не сдан';
      lead = 'Три ошибки — и попытка завершена. Это тренировка: ошибки уже в работе над ошибками, а значит, в следующий раз будет проще.';
    }

    const metrics = '<div class="result-metrics">' +
      '<div class="metric metric--' + (r.passed ? 'ok' : 'bad') + '"><span class="metric__ico">' + I(r.passed ? 'shield' : 'alert') + '</span><strong>' + r.mistakes + ' / ' + E.maxMistakes + '</strong><small>' + (r.passed ? 'ошибок допущено' : 'лимит ошибок') + '</small></div>' +
      '<div class="metric"><span class="metric__ico">' + I('check') + '</span><strong>' + r.correct + ' / ' + r.total + '</strong><small>верных ответов</small></div>' +
      '<div class="metric"><span class="metric__ico">' + I('target') + '</span><strong>' + accuracy + '%</strong><small>точность</small></div>' +
      '<div class="metric"><span class="metric__ico">' + I('clock') + '</span><strong>' + S.formatDuration(r.timeSec) + '</strong><small>затрачено времени</small></div>' +
    '</div>';

    let extraNote = '';
    if (r.addedQuestions > 0) {
      extraNote = '<p class="result-extra">' + I('info') + ' К базовым ' + E.initialCount + ' вопросам добавлено ' + r.addedQuestions + ' за ошибки, время увеличено на ' + r.extraMinutes + ' мин. Итоговый лимит — ' + Math.round((r.limitSec || 0) / 60) + ' мин.</p>';
    }
    if (!r.passed && unanswered > 0) {
      extraNote += '<p class="result-extra">' + I('info') + ' Без ответа осталось ' + unanswered + ' ' + F.plural(unanswered, 'вопрос', 'вопроса', 'вопросов') + '.</p>';
    }

    const achHTML = r.newAchievements && r.newAchievements.length
      ? '<div class="result-ach result-ach--row">' + r.newAchievements.map(function (a) { return '<span class="ach-pop">' + a.emoji + ' ' + F.esc(a.title) + '</span>'; }).join('') + '</div>' : '';

    const actions = '<div class="result-actions result-actions--row">' +
      '<button class="btn btn--primary btn--lg" type="button" data-action="retake">' + I('refresh') + 'Сдать ещё раз</button>' +
      (R_hasMistakes() ? '<a class="btn btn--ghost btn--lg" href="#/review">' + I('review') + 'Тренировать ошибки' + '</a>' : '') +
      '<a class="btn btn--ghost btn--lg" href="#/learn">' + I('learn') + 'К обучению</a>' +
    '</div>';

    let reviewHTML;
    if (wrong.length === 0) {
      reviewHTML = '<section class="card exam-clean">' +
        '<div class="exam-clean__ico">' + I('sparkles') + '</div>' +
        '<div><h2>Ошибок нет</h2><p>Все вопросы из этой попытки отвечены верно. Загляни в раздел «Избранное» или начни следующий урок — там уже ждёт новая порция правил.</p></div>' +
      '</section>';
    } else {
      reviewHTML = '<section class="exam-review">' +
        '<div class="section-head"><h2>Разбор ошибок</h2><span class="muted small">' + wrong.length + ' ' + F.plural(wrong.length, 'вопрос', 'вопроса', 'вопросов') + ' · все добавлены в работу над ошибками</span></div>' +
        '<div class="review-list">' + wrong.map(function (a, idx) {
          const q = m[a.qid];
          if (!q) return '';
          const pick = r.picks && r.picks[a.qid];
          const opts = pick ? pick.options : q.options;
          const chosen = opts[a.chosen];
          const correct = pick ? opts[pick.correct] : q.options[q.correct];
          const topic = P.topics[q.topic];
          const vis = P.visuals.getVisual(q.visual);
          const fav = S.isFavorite(q.id);
          return '<article class="review-card card" data-qid="' + q.id + '">' +
            '<div class="review-card__head">' +
              '<span class="review-num">' + (idx + 1) + '</span>' +
              '<div class="review-tags">' +
                (topic ? '<span class="chip chip--topic" style="--chip:' + topic.color + '">' + F.esc(topic.name) + '</span>' : '') +
                '<span class="chip chip--ghost">' + F.esc(q.law || 'ПДД РФ') + '</span>' +
              '</div>' +
              '<button class="icon-btn fav-btn' + (fav ? ' is-fav' : '') + '" type="button" data-fav="' + q.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Убрать из избранного' : 'В избранное') + '" title="' + (fav ? 'Убрать из избранного' : 'В избранное') + '">' + I(fav ? 'starFill' : 'star') + '</button>' +
            '</div>' +
            '<h3 class="review-q">' + F.esc(q.text) + '</h3>' +
            (vis ? '<div class="q-visual q-visual--small q-visual--' + vis.kind + '">' + vis.svg + '</div>' : '') +
            '<div class="review-answers">' +
              '<div class="ans-row ans-row--bad"><span class="ans-label">' + I('close') + ' Твой ответ</span><span>' + F.esc(chosen) + '</span></div>' +
              '<div class="ans-row ans-row--ok"><span class="ans-label">' + I('check') + ' Правильно</span><span>' + F.esc(correct) + '</span></div>' +
            '</div>' +
            '<div class="review-explain"><p>' + F.esc(q.explanation) + '</p></div>' +
          '</article>';
        }).join('') + '</div>' +
      '</section>';
    }

    return '<div class="page page--exam-result">' +
      '<section class="exam-result-hero ' + (r.passed ? 'is-passed' : 'is-failed') + '">' +
        '<div class="exam-result-glow" aria-hidden="true"></div>' +
        '<div class="exam-result-emoji" aria-hidden="true">' + emoji + '</div>' +
        '<span class="eyebrow">' + (r.passed ? 'ЭКЗАМЕН СДАН' : 'ЭКЗАМЕН НЕ СДАН') + ' · ' + S.formatDate(r.date) + '</span>' +
        '<h1>' + title + '</h1>' +
        '<p class="exam-result-lead">' + lead + '</p>' +
        metrics + extraNote +
        '<div class="result-xp"><span>' + I('bolt') + ' +' + (r.xp || 0) + ' XP за попытку</span>' + achHTML + '</div>' +
        actions +
      '</section>' +
      reviewHTML +
      '<footer class="page-foot">' + F.esc(P.meta.disclaimer) + '</footer>' +
    '</div>';

    function R_hasMistakes() { return wrong.length > 0 || S.mistakeCount() > 0; }
  };

  pages.bindExamResult = function () {
    const main = document.getElementById('main');
    const r = S.state.lastExam;
    if (!r) return;
    const retake = main.querySelector('[data-action="retake"]');
    if (retake) retake.addEventListener('click', function () { P.exam.start(); });
    main.querySelectorAll('[data-fav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-fav');
        const on = S.toggleFavorite(id);
        btn.classList.toggle('is-fav', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.setAttribute('aria-label', on ? 'Убрать из избранного' : 'В избранное');
        btn.title = on ? 'Убрать из избранного' : 'В избранное';
        btn.innerHTML = I(on ? 'starFill' : 'star');
        P.app.toast(on ? 'Вопрос добавлен в избранное' : 'Вопрос убран из избранного', { icon: on ? 'starFill' : 'star' });
        S.checkAchievements().forEach(function (a) { P.app.toast('Достижение: ' + a.title + ' ' + a.emoji); });
      });
    });
    if (r.passed) {
      setTimeout(function () { P.app.sound('complete'); P.app.confetti({ big: r.mistakes === 0 }); }, 150);
    } else {
      setTimeout(function () { P.app.sound('fail'); }, 120);
    }
    if (r.newAchievements && r.newAchievements.length) {
      r.newAchievements.forEach(function (a, i) {
        setTimeout(function () { P.app.toast('Достижение: ' + a.title + ' ' + a.emoji); }, 600 + i * 700);
      });
    }
  };
})();
