/* ПДД-Спринт — профиль, статистика, достижения, настройки */
(function () {
  const P = window.PDD;
  const pages = (P.pages = P.pages || {});
  const S = P.store;
  const F = P.fmt;
  const I = P.visuals.icon;

  const AVATARS = ['🚗', '🚕', '🏎️', '🚙', '🚌', '🚦', '🦊', '🐱', '🦉', '🚀'];

  function accuracy() {
    const t = S.state.totals;
    return t.answered ? Math.round((t.correct / t.answered) * 100) : 0;
  }

  function examDateHint() {
    const d = S.daysToExam();
    if (d === null) return 'Необязательно — дату можно указать позже.';
    if (d < 0) return 'Указанная дата уже прошла — выбери новую.';
    if (d === 0) return 'Экзамен уже сегодня. Ни пуха ни пера!';
    return 'До экзамена ' + d + ' ' + F.plural(d, 'день', 'дня', 'дней') + '.';
  }

  function weekStrip() {
    return '<div class="week-row week-row--profile" aria-label="Активность за неделю">' + S.getWeek().map(function (d) {
      return '<div class="week-day' + (d.active ? ' is-active' : '') + (d.today ? ' is-today' : '') + '" title="' + d.key + '">' +
        '<span>' + d.letter + '</span><i>' + (d.active ? I('check') : d.day) + '</i></div>';
    }).join('') + '</div>';
  }

  pages.profile = function () {
    const st = S.state;
    const p = st.profile;
    const lvl = S.levelInfo();
    const done = S.completedLessonCount();
    const totalLessons = P.lessonOrder.length;
    const streak = S.effectiveStreak();
    const dayXP = S.getDailyXP(), goal = S.getGoal();
    const acc = accuracy();
    const t = st.totals;
    const unlockedCount = S.unlockedAchievements().length;
    const joined = new Date(st.createdAt || Date.now()).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    const avatar = p.avatar || '🚗';
    const xpPct = Math.min(100, Math.round((lvl.inLevel / lvl.need) * 100));
    const dailyPct = Math.min(100, Math.round((dayXP / goal) * 100));

    const statCards = [
      { ico: 'bolt', cls: 'green', val: st.xp, unit: 'XP', label: 'всего опыта' },
      { ico: 'flame', cls: 'orange', val: streak, unit: '', label: F.plural(streak, 'день', 'дня', 'дней') + ' в серии · рекорд ' + (st.bestStreak || 0) },
      { ico: 'learn', cls: 'blue', val: done, unit: '/' + totalLessons, label: F.plural(done, 'урок', 'урока', 'уроков') + ' пройдено' },
      { ico: 'target', cls: 'purple', val: acc + '%', unit: '', label: 'точность · ' + (t.answered || 0) + ' ' + F.plural(t.answered || 0, 'ответ', 'ответа', 'ответов') },
      { ico: 'review', cls: 'teal', val: t.mistakesFixed || 0, unit: '', label: F.plural(t.mistakesFixed || 0, 'ошибка разобрана', 'ошибки разобрано', 'ошибок разобрано') + ' · ' + S.mistakeCount() + ' в работе' },
      { ico: 'trophy', cls: 'yellow', val: (t.examsPassed || 0) + '/' + (t.examsTaken || 0), unit: '', label: 'экзаменов сдано' }
    ].map(function (c) {
      return '<div class="stat-card stat-card--' + c.cls + '">' +
        '<span class="stat-card__ico">' + I(c.ico) + '</span>' +
        '<div class="stat-card__body"><strong>' + c.val + (c.unit ? '<span>' + c.unit + '</span>' : '') + '</strong><small>' + c.label + '</small></div>' +
      '</div>';
    }).join('');

    const topicRows = Object.keys(P.topics).map(function (key) {
      const topic = P.topics[key];
      const s = st.topicStats[key] || { correct: 0, total: 0 };
      const pct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
      return '<div class="mastery-row">' +
        '<div class="mastery-head">' +
          '<span class="mastery-name"><i style="background:' + topic.color + '"></i>' + F.esc(topic.name) + '</span>' +
          '<span class="mastery-val">' + (s.total ? '<strong>' + pct + '%</strong><small>' + s.correct + ' из ' + s.total + '</small>' : '<small>нет ответов</small>') + '</span>' +
        '</div>' +
        '<div class="bar bar--topic" role="progressbar" aria-label="' + F.esc(topic.name) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%;background:' + topic.color + '"></i></div>' +
      '</div>';
    }).join('');

    const achCards = P.ACHIEVEMENTS.map(function (a) {
      const on = !!st.unlocked[a.id];
      return '<div class="ach-card' + (on ? ' is-unlocked' : ' is-locked') + '">' +
        '<span class="ach-card__emoji" aria-hidden="true">' + a.emoji + '</span>' +
        '<div class="ach-card__body"><strong>' + F.esc(a.title) + '</strong><small>' + F.esc(a.desc) + '</small></div>' +
        (on ? '<span class="ach-card__check" title="Получено">' + I('check') + '</span>' : '<span class="ach-card__lock" title="Ещё не получено">' + I('lock') + '</span>') +
      '</div>';
    }).join('');

    return '<div class="page page--profile">' +
      '<div class="page-head">' +
        '<span class="eyebrow">ПРОФИЛЬ</span>' +
        '<h1>Твой прогресс</h1>' +
        '<p>Здесь видно, что уже получается, а что стоит подтянуть. Цель, дата экзамена и звук меняются в любой момент.</p>' +
      '</div>' +
      '<div class="profile-grid">' +
        '<aside class="profile-side">' +
          '<section class="card profile-card">' +
            '<div class="profile-avatar" data-profile-avatar aria-hidden="true">' + avatar + '</div>' +
            '<label class="field-label" for="profile-name">Как тебя зовут?</label>' +
            '<input class="input" id="profile-name" type="text" maxlength="24" autocomplete="off" placeholder="Имя ученика" value="' + F.esc(p.name || '') + '">' +
            '<div class="profile-level">' +
              '<div class="profile-level__top"><strong>Уровень ' + lvl.level + '</strong><span>' + F.esc(lvl.title) + '</span></div>' +
              '<div class="bar bar--xp"><i style="width:' + xpPct + '%"></i></div>' +
              '<small>' + lvl.inLevel + ' / ' + lvl.need + ' XP до следующего уровня</small>' +
            '</div>' +
            '<div class="avatar-picker" role="group" aria-label="Выбери аватар">' +
              AVATARS.map(function (a) {
                const on = a === avatar;
                return '<button class="avatar-opt' + (on ? ' is-active' : '') + '" type="button" data-avatar="' + a + '" aria-pressed="' + on + '" aria-label="Аватар ' + a + '">' + a + '</button>';
              }).join('') +
            '</div>' +
            '<small class="profile-joined">В тренажёре с ' + F.esc(joined) + '</small>' +
          '</section>' +
          '<section class="card settings-card">' +
            '<h3>Настройки подготовки</h3>' +
            '<div class="setting-block">' +
              '<div class="setting-head"><strong>Цель дня</strong><span>' + dayXP + ' / ' + goal + ' XP сегодня</span></div>' +
              '<div class="segmented" role="group" aria-label="Ежедневная цель по опыту">' +
                P.GOALS.map(function (g) {
                  return '<button class="segmented__btn' + (g === goal ? ' is-active' : '') + '" type="button" data-goal="' + g + '" aria-pressed="' + (g === goal) + '">' + g + ' XP</button>';
                }).join('') +
              '</div>' +
              '<div class="bar bar--daily"><i style="width:' + dailyPct + '%"></i></div>' +
            '</div>' +
            '<div class="setting-block">' +
              '<label class="setting-head" for="exam-date"><strong>Дата экзамена</strong><span>' + (p.examDate ? 'обратный отсчёт включён' : 'не указана') + '</span></label>' +
              '<div class="date-row">' +
                '<input class="input" id="exam-date" type="date" data-field="examDate" min="' + S.dateKey() + '" value="' + F.esc(p.examDate || '') + '">' +
                (p.examDate ? '<button class="btn btn--ghost btn--sm" type="button" data-action="clear-date">Сбросить</button>' : '') +
              '</div>' +
              '<small class="setting-hint">' + examDateHint() + '</small>' +
            '</div>' +
            '<div class="setting-row">' +
              '<div><strong>Звуки</strong><small>Короткие сигналы за верные ответы и завершение</small></div>' +
              '<button class="switch' + (p.sound ? ' is-on' : '') + '" type="button" role="switch" aria-checked="' + (!!p.sound) + '" aria-label="Звуки приложения" data-action="toggle-sound"><i></i></button>' +
            '</div>' +
            '<div class="setting-row setting-row--danger">' +
              '<div><strong>Сбросить прогресс</strong><small>Уроки, опыт, серия, ошибки и экзамены</small></div>' +
              '<button class="btn btn--danger-ghost btn--sm" type="button" data-action="reset-progress">' + I('trash') + 'Сбросить</button>' +
            '</div>' +
          '</section>' +
        '</aside>' +
        '<div class="profile-main">' +
          '<section class="stat-grid">' + statCards + '</section>' +
          '<section class="card activity-card">' +
            '<div class="card-head"><h3>Ритм недели</h3><span class="muted small">Занимайся хотя бы 5 минут в день, чтобы серия не прерывалась</span></div>' +
            weekStrip() +
          '</section>' +
          '<section class="card mastery-card">' +
            '<div class="card-head"><h3>Темы ПДД</h3><span class="muted small">Точность ответов по каждому разделу</span></div>' +
            '<div class="mastery-list">' + topicRows + '</div>' +
          '</section>' +
          '<section class="card achievements-card">' +
            '<div class="card-head"><h3>Достижения</h3><span class="badge badge--green">' + unlockedCount + ' из ' + P.ACHIEVEMENTS.length + '</span></div>' +
            '<div class="ach-grid">' + achCards + '</div>' +
          '</section>' +
        '</div>' +
      '</div>' +
      '<footer class="page-foot">' + F.esc(P.meta.disclaimer) + '</footer>' +
    '</div>';
  };

  pages.bindProfile = function () {
    const main = document.getElementById('main');
    const st = S.state;

    // Имя
    const nameInput = main.querySelector('#profile-name');
    if (nameInput) {
      nameInput.addEventListener('input', function () {
        st.profile.name = nameInput.value.slice(0, 24);
        S.save();
        document.querySelectorAll('[data-user-name]').forEach(function (el) { el.textContent = st.profile.name || 'Ученик'; });
      });
      nameInput.addEventListener('change', function () {
        st.profile.name = nameInput.value.trim().slice(0, 24);
        S.saveNow();
        P.app.renderShell('profile');
      });
    }

    // Аватар
    const bigAvatar = main.querySelector('[data-profile-avatar]');
    main.querySelectorAll('[data-avatar]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const a = btn.getAttribute('data-avatar');
        st.profile.avatar = a;
        S.saveNow();
        main.querySelectorAll('[data-avatar]').forEach(function (b) {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (bigAvatar) {
          bigAvatar.textContent = a;
          bigAvatar.classList.remove('pop');
          void bigAvatar.offsetWidth;
          bigAvatar.classList.add('pop');
        }
        P.app.renderShell('profile');
        P.app.sound('click');
      });
    });

    // Цель дня
    main.querySelectorAll('[data-goal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const g = Number(btn.getAttribute('data-goal'));
        if (g === st.profile.dailyGoal) return;
        st.profile.dailyGoal = g;
        S.saveNow();
        P.app.sound('click');
        P.app.rerender();
        P.app.toast('Новая цель — ' + g + ' XP в день', { icon: 'target' });
      });
    });

    // Дата экзамена
    const dateInput = main.querySelector('[data-field="examDate"]');
    if (dateInput) {
      dateInput.addEventListener('change', function () {
        st.profile.examDate = dateInput.value || '';
        S.saveNow();
        P.app.rerender();
        P.app.toast(st.profile.examDate ? 'Дата экзамена сохранена' : 'Дата экзамена убрана', { icon: 'calendar' });
      });
    }
    const clearDate = main.querySelector('[data-action="clear-date"]');
    if (clearDate) {
      clearDate.addEventListener('click', function () {
        st.profile.examDate = '';
        S.saveNow();
        P.app.rerender();
        P.app.toast('Дата экзамена убрана', { icon: 'calendar' });
      });
    }

    // Звук
    const soundBtn = main.querySelector('[data-action="toggle-sound"]');
    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        st.profile.sound = !st.profile.sound;
        S.saveNow();
        soundBtn.classList.toggle('is-on', st.profile.sound);
        soundBtn.setAttribute('aria-checked', st.profile.sound ? 'true' : 'false');
        P.app.renderShell('profile');
        if (st.profile.sound) P.app.sound('correct');
        P.app.toast(st.profile.sound ? 'Звуки включены' : 'Звуки выключены', { icon: 'volume' });
      });
    }

    // Сброс
    const resetBtn = main.querySelector('[data-action="reset-progress"]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        P.app.confirm({
          emoji: '🗑️', title: 'Сбросить весь прогресс?',
          text: 'Пройденные уроки, опыт, серия дней, ошибки, избранное и история экзаменов будут удалены безвозвратно. Отменить это действие нельзя.',
          confirmText: 'Да, сбросить', cancelText: 'Оставить как есть', danger: true,
          onConfirm: function () {
            S.resetAll();
            P.app.afterReset();
          }
        });
      });
    }
  };
})();
