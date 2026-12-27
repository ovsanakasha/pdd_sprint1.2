/* ПДД-Спринт — структура курса и тем */
(function () {
  const P = (window.PDD = window.PDD || {});

  P.topics = {
    basics: { name: 'Основы и обязанности', short: 'Основы', color: '#1FBF6B' },
    lights: { name: 'Светофор и регулировщик', short: 'Сигналы', color: '#F5A623' },
    signs: { name: 'Дорожные знаки', short: 'Знаки', color: '#2E8BFF' },
    markings: { name: 'Дорожная разметка', short: 'Разметка', color: '#7C5CFF' },
    priority: { name: 'Проезд перекрёстков', short: 'Перекрёстки', color: '#9B5DE5' },
    speed: { name: 'Скорость и обгон', short: 'Скорость', color: '#FF8A3D' },
    maneuvers: { name: 'Манёвры', short: 'Манёвры', color: '#F25F5C' },
    stopping: { name: 'Остановка и стоянка', short: 'Стоянка', color: '#D98E04' },
    special: { name: 'Особые условия', short: 'Особые условия', color: '#0EA5A5' },
    firstaid: { name: 'Первая помощь', short: 'Первая помощь', color: '#E5484D' },
    law: { name: 'Ответственность и экзамен', short: 'Ответственность', color: '#4F6BED' }
  };

  P.units = [
    {
      id: 'u1', index: 1, theme: 'green', emoji: '🚦',
      title: 'Старт',
      description: 'Термины, обязанности водителя, светофор и регулировщик.',
      lessons: [
        { id: 'u1l1', title: 'С чего начинается дорога', questionIds: ['b01', 'b02', 'b03', 'b04'] },
        { id: 'u1l2', title: 'Обязанности водителя', questionIds: ['b05', 'b06', 'b07', 'b08'] },
        { id: 'u1l3', title: 'Сигналы светофора', questionIds: ['t01', 't02', 't03', 't04'] },
        { id: 'u1l4', title: 'Язык регулировщика', questionIds: ['t05', 't06', 't07', 't08'] }
      ]
    },
    {
      id: 'u2', index: 2, theme: 'blue', emoji: '🛑',
      title: 'Знаки и разметка',
      description: 'Приоритеты, запреты, особые предписания и линии на асфальте.',
      lessons: [
        { id: 'u2l1', title: 'Знаки приоритета', questionIds: ['s01', 's02', 's03', 's04'] },
        { id: 'u2l2', title: 'Запрещающие знаки', questionIds: ['s05', 's06', 's07', 's08'] },
        { id: 'u2l3', title: 'Особые предписания', questionIds: ['s09', 's10', 's11', 's12'] },
        { id: 'u2l4', title: 'Читаем разметку', questionIds: ['m01', 'm02', 'm03', 'm04'] }
      ]
    },
    {
      id: 'u3', index: 3, theme: 'purple', emoji: '🔀',
      title: 'Перекрёстки',
      description: 'Кто главный, кому уступить и как правильно проехать круг.',
      lessons: [
        { id: 'u3l1', title: 'Равнозначные дороги', questionIds: ['p01', 'p02', 'p03', 'p04'] },
        { id: 'u3l2', title: 'Главная дорога', questionIds: ['p05', 'p06', 'p07', 'p08'] },
        { id: 'u3l3', title: 'Светофор и манёвры', questionIds: ['p09', 'p10', 'p11', 'p12'] },
        { id: 'u3l4', title: 'Круговое движение', questionIds: ['p13', 'p14', 'p15', 'p16'] }
      ]
    },
    {
      id: 'u4', index: 4, theme: 'orange', emoji: '🚗',
      title: 'Скорость и манёвры',
      description: 'Скоростной режим, обгон, разворот, остановка и стоянка.',
      lessons: [
        { id: 'u4l1', title: 'Скоростной режим', questionIds: ['v01', 'v02', 'v03', 'v04'] },
        { id: 'u4l2', title: 'Обгон без ошибок', questionIds: ['o01', 'o02', 'o03', 'o04'] },
        { id: 'u4l3', title: 'Поворот и разворот', questionIds: ['n01', 'n02', 'n03', 'n04'] },
        { id: 'u4l4', title: 'Остановка и стоянка', questionIds: ['k01', 'k02', 'k03', 'k04'] }
      ]
    },
    {
      id: 'u5', index: 5, theme: 'teal', emoji: '🏁',
      title: 'Экзамен рядом',
      description: 'Особые условия, свет, буксировка, первая помощь и ответственность.',
      lessons: [
        { id: 'u5l1', title: 'Особые зоны', questionIds: ['e01', 'e02', 'e03', 'e04'] },
        { id: 'u5l2', title: 'Свет, буксир и автобусы', questionIds: ['e05', 'e06', 'e07', 'e08'] },
        { id: 'u5l3', title: 'Первая помощь', questionIds: ['a01', 'a02', 'a03', 'a04'] },
        { id: 'u5l4', title: 'Ответственность и экзамен', questionIds: ['r01', 'r02', 'r03', 'r04'] }
      ]
    }
  ];

  P.lessons = {};
  P.lessonOrder = [];
  P.units.forEach(function (unit, ui) {
    unit.lessons.forEach(function (lesson, li) {
      lesson.unitId = unit.id;
      lesson.unitTitle = unit.title;
      lesson.theme = unit.theme;
      lesson.emoji = unit.emoji;
      lesson.indexInUnit = li;
      lesson.order = P.lessonOrder.length;
      lesson.unitIndex = ui;
      P.lessons[lesson.id] = lesson;
      P.lessonOrder.push(lesson.id);
    });
  });

  P.meta = {
    title: 'ПДД-Спринт',
    version: '1.0.0',
    exam: {
      initialCount: 20,
      initialMinutes: 20,
      extraPerMistake: 5,
      extraMinutes: 5,
      maxMistakes: 2
    },
    disclaimer: 'Тренажёр создан для подготовки и не заменяет официальный экзамен ГИБДД. Вопросы авторские, составлены по действующей редакции ПДД РФ; перед экзаменом сверяйтесь с официальными билетами.'
  };
})();
