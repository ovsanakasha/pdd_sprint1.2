/* ПДД-Спринт — состояние, прогресс, XP, достижения */
(function () {
  const P = window.PDD;
  const KEY = 'pdd_sprint_state_v1';
  const GOALS = [30, 50, 100];

  function pad(n) { return String(n).padStart(2, '0'); }
  function dateKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(d, n) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function parseDateKey(key) {
    if (!key) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  function formatDate(ts) {
    const d = new Date(ts);
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear();
  }
  function formatDuration(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + pad(s);
  }

  function freshState() {
    return {
      version: 1,
      onboarded: false,
      profile: { name: '', dailyGoal: 50, examDate: '', sound: true, avatar: '🚗' },
      xp: 0,
      streak: 0,
      bestStreak: 0,
      lastActiveDate: '',
      activeDates: [],
      daily: { date: '', xp: 0 },
      lessons: {},
      mistakes: {},
      favorites: [],
      examHistory: [],
      examSession: null,
      lastExam: null,
      topicStats: {},
      totals: { answered: 0, correct: 0, mistakesFixed: 0, examsTaken: 0, examsPassed: 0 },
      unlocked: {},
      createdAt: Date.now()
    };
  }

  function mergeState(base, loaded) {
    if (!loaded || typeof loaded !== 'object') return base;
    const out = Object.assign(base, loaded);
    out.profile = Object.assign(base.profile, loaded.profile || {});
    out.daily = Object.assign(base.daily, loaded.daily || {});
    out.totals = Object.assign(base.totals, loaded.totals || {});
    ['lessons', 'mistakes', 'topicStats', 'unlocked'].forEach(function (k) {
      if (!out[k] || typeof out[k] !== 'object' || Array.isArray(out[k])) out[k] = {};
    });
    ['favorites', 'examHistory', 'activeDates'].forEach(function (k) {
      if (!Array.isArray(out[k])) out[k] = [];
    });
    out.profile.dailyGoal = GOALS.indexOf(Number(out.profile.dailyGoal)) >= 0 ? Number(out.profile.dailyGoal) : 50;
    out.xp = Math.max(0, Number(out.xp) || 0);
    out.streak = Math.max(0, Number(out.streak) || 0);
    out.bestStreak = Math.max(out.streak, Number(out.bestStreak) || 0);
    return out;
  }

  let state = freshState();
  let saveTimer = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? mergeState(freshState(), JSON.parse(raw)) : freshState();
    } catch (e) {
      state = freshState();
    }
    // Сброс дневного счётчика, если день сменился
    const today = dateKey();
    if (state.daily.date !== today) state.daily = { date: today, xp: 0 };
    return state;
  }

  function saveNow() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* приватный режим — работаем в памяти */ }
  }
  function save() {
    if (saveTimer) return;
    saveTimer = setTimeout(function () { saveTimer = null; saveNow(); }, 80);
  }
  function resetAll() {
    state = freshState();
    try { localStorage.removeItem(KEY); } catch (e) {}
    saveNow();
    return state;
  }

  /* ---------- Даты и серия ---------- */
  function effectiveStreak() {
    if (!state.lastActiveDate) return 0;
    const today = dateKey();
    const yest = dateKey(addDays(new Date(), -1));
    if (state.lastActiveDate === today || state.lastActiveDate === yest) return state.streak;
    return 0;
  }
  function studiedToday() { return state.lastActiveDate === dateKey(); }
  function touchDay() {
    const now = new Date();
    const today = dateKey(now);
    const yest = dateKey(addDays(now, -1));
    if (state.lastActiveDate !== today) {
      if (state.lastActiveDate === yest) state.streak = Math.max(1, state.streak + 1);
      else state.streak = 1;
      state.bestStreak = Math.max(state.bestStreak || 0, state.streak);
      state.lastActiveDate = today;
      if (state.activeDates.indexOf(today) < 0) state.activeDates.push(today);
      if (state.activeDates.length > 120) state.activeDates = state.activeDates.slice(-120);
    }
    if (!state.daily || state.daily.date !== today) state.daily = { date: today, xp: 0 };
  }
  function getDailyXP() { return state.daily.date === dateKey() ? state.daily.xp : 0; }
  function getGoal() { return state.profile.dailyGoal || 50; }
  function getWeek() {
    const letters = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    const today = dateKey();
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(new Date(), -i);
      const key = dateKey(d);
      out.push({ key: key, letter: letters[d.getDay()], day: d.getDate(), active: state.activeDates.indexOf(key) >= 0, today: key === today });
    }
    return out;
  }
  function daysToExam() {
    const target = parseDateKey(state.profile.examDate);
    if (!target) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target - today) / 86400000);
  }

  /* ---------- XP ---------- */
  function awardXP(amount) {
    amount = Math.max(0, Math.round(amount || 0));
    if (!amount) return { goalJustMet: false, amount: 0 };
    touchDay();
    const before = state.daily.xp;
    state.daily.xp += amount;
    state.xp += amount;
    const goal = getGoal();
    save();
    return { goalJustMet: before < goal && state.daily.xp >= goal, amount: amount };
  }

  /* ---------- Статистика ответов и ошибки ---------- */
  function recordAnswer(question, isCorrect, context) {
    const t = state.topicStats[question.topic] || (state.topicStats[question.topic] = { correct: 0, total: 0 });
    t.total += 1;
    if (isCorrect) t.correct += 1;
    state.totals.answered = (state.totals.answered || 0) + 1;
    if (isCorrect) state.totals.correct = (state.totals.correct || 0) + 1;
    if (isCorrect) {
      if (context === 'review' && state.mistakes[question.id]) {
        delete state.mistakes[question.id];
        state.totals.mistakesFixed = (state.totals.mistakesFixed || 0) + 1;
      }
    } else {
      const prev = state.mistakes[question.id];
      state.mistakes[question.id] = { count: (prev ? prev.count : 0) + 1, last: Date.now() };
    }
    save();
  }
  function removeMistake(id) { if (state.mistakes[id]) { delete state.mistakes[id]; save(); } }
  function mistakeIds() {
    return Object.keys(state.mistakes).sort(function (a, b) { return (state.mistakes[b].last || 0) - (state.mistakes[a].last || 0); });
  }
  function mistakeCount() { return Object.keys(state.mistakes).length; }

  /* ---------- Избранное ---------- */
  function isFavorite(id) { return state.favorites.indexOf(id) >= 0; }
  function toggleFavorite(id) {
    const i = state.favorites.indexOf(id);
    if (i >= 0) state.favorites.splice(i, 1); else state.favorites.unshift(id);
    save();
    return i < 0;
  }

  /* ---------- Уроки ---------- */
  function isLessonDone(id) { return !!(state.lessons[id] && state.lessons[id].completed); }
  function completedLessonCount() { return P.lessonOrder.filter(isLessonDone).length; }
  function completeLesson(lessonId, result) {
    const prev = state.lessons[lessonId] || {};
    const first = !prev.completed;
    state.lessons[lessonId] = {
      completed: true,
      best: Math.max(prev.best || 0, result.correct),
      total: result.total,
      attempts: (prev.attempts || 0) + 1,
      at: Date.now()
    };
    save();
    return first;
  }
  function nextLessonId() {
    for (let i = 0; i < P.lessonOrder.length; i++) {
      if (!isLessonDone(P.lessonOrder[i])) return P.lessonOrder[i];
    }
    return null;
  }
  function isLessonUnlocked(lessonId) {
    const lesson = P.lessons[lessonId];
    if (!lesson) return false;
    if (lesson.order === 0) return true;
    return isLessonDone(P.lessonOrder[lesson.order - 1]);
  }
  function isLessonAvailable(lessonId) {
    // Повторять можно любой пройденный урок; новый открывается после предыдущего
    return isLessonDone(lessonId) || isLessonUnlocked(lessonId);
  }
  function unitProgress(unit) {
    const done = unit.lessons.filter(function (l) { return isLessonDone(l.id); }).length;
    return { done: done, total: unit.lessons.length };
  }

  /* ---------- Экзамен ---------- */
  function addExamResult(result) {
    const entry = {
      date: Date.now(), passed: result.passed, mistakes: result.mistakes,
      total: result.total, correct: result.correct, timeSec: result.timeSec, reason: result.reason || 'done'
    };
    state.examHistory.unshift(entry);
    if (state.examHistory.length > 30) state.examHistory.length = 30;
    state.totals.examsTaken = (state.totals.examsTaken || 0) + 1;
    if (result.passed) state.totals.examsPassed = (state.totals.examsPassed || 0) + 1;
    state.lastExam = result;
    state.examSession = null;
    save();
    return entry;
  }
  function bestExam() {
    let best = null;
    state.examHistory.forEach(function (e) {
      if (!e.passed) return;
      if (!best || e.mistakes < best.mistakes || (e.mistakes === best.mistakes && e.timeSec < best.timeSec)) best = e;
    });
    return best;
  }
  function readiness() {
    const total = P.lessonOrder.length || 1;
    const done = Math.min(total, completedLessonCount());
    const lessonPart = (done / total) * 70;
    const best = bestExam();
    const examPart = best ? (best.mistakes === 0 ? 30 : 25) : 0;
    let exact = lessonPart + examPart;
    if (done === total && !best) exact = Math.min(95, exact);
    return Math.round(Math.min(100, exact));
  }

  /* ---------- Достижения ---------- */
  const ACHIEVEMENTS = [
    { id: 'first_lesson', title: 'Первый шаг', desc: 'Пройди первый урок', emoji: '🚀', test: function (s) { return Object.keys(s.lessons).length >= 1; } },
    { id: 'perfect', title: 'Чистое прохождение', desc: 'Пройди урок без ошибок', emoji: '🎯', test: function (s) { return Object.keys(s.lessons).some(function (id) { return s.lessons[id].best === s.lessons[id].total; }); } },
    { id: 'streak3', title: 'В ритме', desc: 'Занимайся 3 дня подряд', emoji: '🔥', test: function (s) { return (s.bestStreak || 0) >= 3; } },
    { id: 'xp100', title: 'Первая сотня', desc: 'Набери 100 XP', emoji: '⚡', test: function (s) { return s.xp >= 100; } },
    { id: 'lessons10', title: 'Десятка', desc: 'Пройди 10 уроков', emoji: '📚', test: function (s) { return Object.keys(s.lessons).length >= 10; } },
    { id: 'signs_master', title: 'Знаток знаков', desc: 'Пройди все уроки раздела «Знаки и разметка»', emoji: '🛑', test: function (s) { return ['u2l1', 'u2l2', 'u2l3', 'u2l4'].every(function (id) { return s.lessons[id] && s.lessons[id].completed; }); } },
    { id: 'mistakes5', title: 'Работа над ошибками', desc: 'Разбери 5 ошибок', emoji: '🧠', test: function (s) { return (s.totals.mistakesFixed || 0) >= 5; } },
    { id: 'exam_pass', title: 'Экзамен сдан', desc: 'Сдай пробный экзамен', emoji: '🎓', test: function (s) { return s.examHistory.some(function (e) { return e.passed; }); } },
    { id: 'exam_ace', title: 'Идеальный экзамен', desc: 'Сдай экзамен без ошибок', emoji: '💎', test: function (s) { return s.examHistory.some(function (e) { return e.passed && e.mistakes === 0; }); } },
    { id: 'xp500', title: 'Полтысячи', desc: 'Набери 500 XP', emoji: '🏆', test: function (s) { return s.xp >= 500; } },
    { id: 'favorites5', title: 'Коллекционер', desc: 'Добавь 5 вопросов в избранное', emoji: '⭐', test: function (s) { return s.favorites.length >= 5; } },
    { id: 'all_lessons', title: 'Готов к экзамену', desc: 'Пройди все 20 уроков', emoji: '🏁', test: function (s) { return P.lessonOrder.every(function (id) { return s.lessons[id] && s.lessons[id].completed; }); } }
  ];

  function checkAchievements() {
    const newly = [];
    ACHIEVEMENTS.forEach(function (a) {
      if (!state.unlocked[a.id]) {
        let ok = false;
        try { ok = !!a.test(state); } catch (e) { ok = false; }
        if (ok) { state.unlocked[a.id] = Date.now(); newly.push(a); }
      }
    });
    if (newly.length) save();
    return newly;
  }
  function unlockedAchievements() {
    return ACHIEVEMENTS.filter(function (a) { return !!state.unlocked[a.id]; });
  }

  /* ---------- Уровень ---------- */
  function levelInfo() {
    const xp = state.xp;
    const level = Math.floor(xp / 200) + 1;
    const inLevel = xp % 200;
    const titles = ['Новичок за рулём', 'Уверенный ученик', 'Знаток ПДД', 'Мастер перекрёстков', 'Гуру дорог', 'Легенда ПДД'];
    return { level: level, inLevel: inLevel, need: 200, title: titles[Math.min(level - 1, titles.length - 1)] };
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function plural(n, one, few, many) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }

  P.GOALS = GOALS;
  P.ACHIEVEMENTS = ACHIEVEMENTS;
  P.fmt = { esc: esc, plural: plural };
  P.store = {
    get state() { return state; },
    GOALS: GOALS, load: load, save: save, saveNow: saveNow, resetAll: resetAll,
    dateKey: dateKey, addDays: addDays, formatDate: formatDate, formatDuration: formatDuration,
    effectiveStreak: effectiveStreak, studiedToday: studiedToday, getDailyXP: getDailyXP, getGoal: getGoal,
    getWeek: getWeek, daysToExam: daysToExam, awardXP: awardXP,
    recordAnswer: recordAnswer, removeMistake: removeMistake, mistakeIds: mistakeIds, mistakeCount: mistakeCount,
    isFavorite: isFavorite, toggleFavorite: toggleFavorite,
    isLessonDone: isLessonDone, completedLessonCount: completedLessonCount, completeLesson: completeLesson,
    nextLessonId: nextLessonId, isLessonUnlocked: isLessonUnlocked, isLessonAvailable: isLessonAvailable, unitProgress: unitProgress,
    addExamResult: addExamResult, bestExam: bestExam, readiness: readiness,
    checkAchievements: checkAchievements, unlockedAchievements: unlockedAchievements, levelInfo: levelInfo
  };
})();
