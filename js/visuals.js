/* ПДД-Спринт — иконки, маскот и учебные иллюстрации (без внешних ресурсов) */
(function () {
  const P = (window.PDD = window.PDD || {});

  const ICONS = {
    learn: '<path d="M4 19.5V6.8c0-.5.3-.9.8-1L12 4l7.2 1.8c.5.1.8.5.8 1v12.7"/><path d="M12 4v16"/><path d="M4 19.5c2.7-1.3 5.3-1.3 8-.2 2.7-1.1 5.3-1.1 8 .2"/><path d="M7.5 9.2 9.5 11l2.6-3"/>',
    exam: '<rect x="4" y="4" width="16" height="17" rx="3"/><path d="M9 3v3M15 3v3"/><path d="M8 11h8M8 15h5"/><path d="m14.5 17.5 1.4 1.4 2.8-3"/>',
    review: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    star: '<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8L12 3.6Z"/>',
    starFill: '<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8L12 3.6Z" fill="currentColor"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-3.6 3.6-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>',
    flame: '<path d="M12 22c4 0 7-2.8 7-6.6 0-2.8-1.6-4.8-3.4-6.7-.4 1.2-1.1 2.2-2.1 3-.1-3.4-1.7-6.5-4.9-8.7.2 2.7-.7 4.7-2.3 6.6C5.2 10.9 5 12.8 5 15.4 5 19.2 8 22 12 22Z" fill="currentColor" stroke="none"/><path d="M12 19.5c-1.6 0-2.8-1.1-2.8-2.6 0-1.2.8-2 1.7-3 .8.9 1.4 1.5 2.2 2.2.6.6 1 .9 1 1.9 0 1.2-1 1.5-2.1 1.5Z" fill="#fff" opacity=".55" stroke="none"/>',
    bolt: '<path d="M13.5 2.5 4.8 13.4h6.1l-.9 8.1 9.2-11.2h-6.3l.6-7.8Z" fill="currentColor" stroke="none"/>',
    heart: '<path d="M12 20.5S3.5 15.6 3.5 9.3A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.5 3.1c0 6.3-8.5 11.2-8.5 11.2Z" fill="currentColor" stroke="none"/>',
    heartOutline: '<path d="M12 20.2S4 15.6 4 9.6A4.4 4.4 0 0 1 12 6.6a4.4 4.4 0 0 1 8 3c0 6-8 10.6-8 10.6Z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    check: '<path d="m5 12.5 4.6 4.6L19 6.8"/>',
    play: '<path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.3l3.4 2"/>',
    trophy: '<path d="M8 4h8v5.5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5v1.2A3.3 3.3 0 0 0 8 10.5M16 6h3.5v1.2a3.3 3.3 0 0 1-3.5 3.3"/><path d="M12 13.5V18M8 21h8M9.5 18h5"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10 11v5M14 11v5"/>',
    edit: '<path d="M4 20h4.2L19.5 8.7a2.2 2.2 0 0 0-3.1-3.1L5 17v3Z"/><path d="m14.8 7.2 3 3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/>',
    alert: '<path d="M12 3.5 2.8 19.5h18.4L12 3.5Z"/><path d="M12 9.5v4.5M12 16.8v.2"/>',
    settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.4"/><circle cx="9" cy="17" r="2.4"/>',
    book: '<path d="M4 5.2c2.8-.9 5.5-.6 8 1 2.5-1.6 5.2-1.9 8-1v13.6c-2.8-.9-5.5-.6-8 1-2.5-1.6-5.2-1.9-8-1V5.2Z"/><path d="M12 6.2v13.6"/>',
    shield: '<path d="M12 3 5 5.8v5.5c0 4.4 2.9 7.8 7 9.7 4.1-1.9 7-5.3 7-9.7V5.8L12 3Z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
    sparkles: '<path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" fill="currentColor" stroke="none"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.8-4M4 4v4h4M4 13a8 8 0 0 0 14.8 4M20 20v-4h-4"/>',
    flag: '<path d="M6 21V4M6 4.5h11.5l-2.7 3.8 2.7 3.8H6"/>',
    users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c.6-3.2 3-5 6.5-5s5.9 1.8 6.5 5"/><path d="M16 5.2a3.2 3.2 0 0 1 0 6.1M17.5 15.3c2.2.4 3.7 2 4 4.7"/>',
    volume: '<path d="M4 9.5v5h3.5l4.5 4V5.5l-4.5 4H4Z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>'
  };

  function icon(name, cls) {
    const body = ICONS[name] || ICONS.info;
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  function logo(size) {
    const s = size || 42;
    return '<svg class="logo-svg" width="' + s + '" height="' + s + '" viewBox="0 0 48 48" aria-hidden="true">' +
      '<rect x="2" y="2" width="44" height="44" rx="14" fill="#1FBF6B"/>' +
      '<rect x="17" y="7" width="14" height="34" rx="7" fill="#fff"/>' +
      '<circle cx="24" cy="15" r="3.6" fill="#FF5A5F"/>' +
      '<circle cx="24" cy="24" r="3.6" fill="#FFC83D"/>' +
      '<circle cx="24" cy="33" r="3.6" fill="#1FBF6B"/>' +
      '<circle cx="16" cy="9" r="2" fill="#fff" opacity=".55"/>' +
      '</svg>';
  }

  function mascot(cls) {
    return '<svg class="mascot-svg ' + (cls || '') + '" viewBox="0 0 240 252" role="img" aria-label="Маскот Светик — весёлый светофор">' +
      '<ellipse cx="120" cy="236" rx="70" ry="11" fill="#1D2D2A" opacity=".10"/>' +
      /* legs */
      '<rect x="92" y="196" width="16" height="36" rx="8" fill="#1D2D2A"/><rect x="132" y="196" width="16" height="36" rx="8" fill="#1D2D2A"/>' +
      '<path d="M78 232c0-6 6-9 14-9h12v10H84c-4 0-6-1-6-1ZM162 232c0-6-6-9-14-9h-12v10h20c4 0 6-1 6-1Z" fill="#14202B"/>' +
      /* waving arm */
      '<path d="M70 136C44 132 26 112 24 84" fill="none" stroke="#1D2D2A" stroke-width="15" stroke-linecap="round"/>' +
      '<circle cx="24" cy="78" r="11" fill="#1D2D2A"/>' +
      /* body */
      '<rect x="60" y="34" width="120" height="178" rx="44" fill="#26364A"/>' +
      '<rect x="68" y="44" width="18" height="130" rx="9" fill="#fff" opacity=".07"/>' +
      '<rect x="88" y="20" width="64" height="22" rx="11" fill="#1A2838"/>' +
      /* lights */
      '<circle cx="120" cy="76" r="25" fill="#FF5A5F"/>' +
      '<circle cx="111" cy="68" r="6" fill="#fff" opacity=".28"/>' +
      '<circle cx="120" cy="124" r="28" fill="#FFD166"/>' +
      '<circle cx="110" cy="116" r="8" fill="#fff" opacity=".3"/>' +
      /* face on yellow light */
      '<circle cx="110" cy="122" r="3.4" fill="#26364A"/><circle cx="130" cy="122" r="3.4" fill="#26364A"/>' +
      '<path d="M108 132c4 6 20 6 24 0" fill="none" stroke="#26364A" stroke-width="4.2" stroke-linecap="round"/>' +
      '<circle cx="102" cy="131" r="4" fill="#FF8A7A" opacity=".55"/><circle cx="138" cy="131" r="4" fill="#FF8A7A" opacity=".55"/>' +
      '<circle cx="120" cy="174" r="25" fill="#36D67A"/>' +
      '<circle cx="111" cy="166" r="6" fill="#fff" opacity=".26"/>' +
      /* right arm holding wheel */
      '<path d="M172 138c22 4 34 22 34 44" fill="none" stroke="#1D2D2A" stroke-width="15" stroke-linecap="round"/>' +
      '<circle cx="207" cy="187" r="20" fill="none" stroke="#FFD166" stroke-width="8"/>' +
      '<circle cx="207" cy="187" r="6" fill="#26364A"/>' +
      '<path d="M207 167v40M187 187h40" stroke="#26364A" stroke-width="4" opacity=".55"/>' +
      '<circle cx="204" cy="184" r="11" fill="#1D2D2A" opacity=".0"/>' +
      '</svg>';
  }

  /* ---------- Знаки ---------- */
  const S = (inner, label) => '<svg viewBox="0 0 120 120" role="img" aria-label="' + (label || 'Дорожный знак') + '">' + inner + '</svg>';

  function sign(key) {
    switch (key) {
      case '2.1':
        return S('<polygon points="60,3 117,60 60,117 3,60" fill="#FFD600" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><polygon points="60,3 117,60 60,117 3,60" fill="none" stroke="#1D2D2A" stroke-width="2" opacity=".28"/>', 'Знак 2.1 Главная дорога');
      case '2.4':
        return S('<path d="M8 22h104L60 110Z" fill="#fff" stroke="#E03636" stroke-width="12" stroke-linejoin="round"/>', 'Знак 2.4 Уступите дорогу');
      case '2.5':
        return S('<polygon points="36,7 84,7 113,36 113,84 84,113 36,113 7,84 7,36" fill="#D92B2B" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><text x="60" y="71" text-anchor="middle" font-family="Arial, sans-serif" font-size="27" font-weight="900" fill="#fff" letter-spacing=".5">STOP</text>', 'Знак 2.5 Движение без остановки запрещено');
      case '2.6': {
        const small = '<path d="M16 24h88L60 100Z" fill="#fff" stroke="#E03636" stroke-width="11" stroke-linejoin="round"/><path d="M60 42v26M60 78v10" stroke="#1D2D2A" stroke-width="8" stroke-linecap="round"/><path d="M48 42l12-12 12 12" fill="none" stroke="#1D2D2A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
        return S(small, 'Знак 2.6 Преимущество встречного движения');
      }
      case '3.1':
        return S('<circle cx="60" cy="60" r="54" fill="#D92B2B"/><rect x="24" y="48" width="72" height="24" rx="3" fill="#fff"/>', 'Знак 3.1 Въезд запрещен');
      case '3.20': {
        const car = (x, fill) => '<g fill="' + fill + '" transform="translate(' + x + ' 0)"><path d="M25 59c1-4 4-7 8-8l5-9c1-2 3-3 5-3h12c2 0 4 1 5 3l5 9c4 1 7 4 8 8v11c0 2-1 3-3 3h-4c-2 0-3-1-3-3v-1H35v1c0 2-1 3-3 3h-4c-2 0-3-1-3-3V59Z"/><circle cx="34" cy="69" r="4" fill="#fff" opacity=".85"/><circle cx="66" cy="69" r="4" fill="#fff" opacity=".85"/></g>';
        return S('<circle cx="60" cy="60" r="54" fill="#fff"/><circle cx="60" cy="60" r="49" fill="none" stroke="#D92B2B" stroke-width="10"/>' + car(2, '#1D2D2A') + car(46, '#D92B2B'), 'Знак 3.20 Обгон запрещен');
      }
      case '3.24_50':
        return S('<circle cx="60" cy="60" r="54" fill="#fff"/><circle cx="60" cy="60" r="49" fill="none" stroke="#D92B2B" stroke-width="10"/><text x="60" y="74" text-anchor="middle" font-family="Arial, sans-serif" font-size="40" font-weight="800" fill="#1D2D2A">50</text>', 'Знак 3.24 Ограничение максимальной скорости 50');
      case '3.25_50':
        return S('<circle cx="60" cy="60" r="54" fill="#fff"/><circle cx="60" cy="60" r="49" fill="none" stroke="#1D2D2A" stroke-width="7"/><text x="60" y="74" text-anchor="middle" font-family="Arial, sans-serif" font-size="40" font-weight="800" fill="#1D2D2A">50</text><path d="M24 96 96 24" stroke="#1D2D2A" stroke-width="7" stroke-linecap="round"/>', 'Знак 3.25 Конец ограничения скорости');
      case '3.27':
        return S('<circle cx="60" cy="60" r="54" fill="#1F63C4"/><circle cx="60" cy="60" r="48" fill="none" stroke="#E03636" stroke-width="10"/><path d="M27 27 93 93M93 27 27 93" stroke="#E03636" stroke-width="9" stroke-linecap="round"/>', 'Знак 3.27 Остановка запрещена');
      case '3.28':
        return S('<circle cx="60" cy="60" r="54" fill="#1F63C4"/><circle cx="60" cy="60" r="48" fill="none" stroke="#E03636" stroke-width="10"/><path d="M30 30 90 90" stroke="#E03636" stroke-width="10" stroke-linecap="round"/>', 'Знак 3.28 Стоянка запрещена');
      case '3.10':
        return S('<circle cx="60" cy="60" r="54" fill="#fff"/><circle cx="60" cy="60" r="49" fill="none" stroke="#D92B2B" stroke-width="10"/><circle cx="61" cy="36" r="7" fill="#1D2D2A"/><path d="M61 45c-6 6-9 13-8 22l9 3 7 16M61 66l-11 17M61 50l11 9 9 2" fill="none" stroke="#1D2D2A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 22 98 98" stroke="#D92B2B" stroke-width="9" stroke-linecap="round"/>', 'Знак 3.10 Движение пешеходов запрещено');
      case '4.1.1':
        return S('<circle cx="60" cy="60" r="54" fill="#1F63C4"/><path d="M60 94V36M40 56l20-23 20 23" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>', 'Знак 4.1.1 Движение прямо');
      case '4.1.2':
        return S('<circle cx="60" cy="60" r="54" fill="#1F63C4"/><path d="M26 60h54M64 40l22 20-22 20" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>', 'Знак 4.1.2 Движение направо');
      case '4.3': {
        const arm = '<g><path d="M33 48Q59 19 85 46" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M84 25 103 53 73 53Z" fill="#fff"/></g>';
        return S('<circle cx="60" cy="60" r="54" fill="#1F63C4"/><g transform="rotate(0 60 60)">' + arm + '</g><g transform="rotate(120 60 60)">' + arm + '</g><g transform="rotate(240 60 60)">' + arm + '</g>', 'Знак 4.3 Круговое движение');
      }
      case '5.5':
        return S('<rect x="15" y="15" width="90" height="90" rx="10" fill="#1F63C4"/><path d="M60 96V32M38 53l22-23 22 23" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>', 'Знак 5.5 Дорога с односторонним движением');
      case '5.21':
        return S('<rect x="8" y="20" width="104" height="80" rx="11" fill="#1F63C4"/><rect x="13" y="25" width="94" height="70" rx="8" fill="none" stroke="#fff" stroke-width="3"/><text x="60" y="56" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" font-weight="800" fill="#fff">ЖИЛАЯ</text><text x="60" y="79" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" font-weight="800" fill="#fff">ЗОНА</text>', 'Знак 5.21 Жилая зона');
      case '5.23.1':
        return S('<rect x="10" y="22" width="100" height="76" rx="9" fill="#fff" stroke="#1D2D2A" stroke-width="3"/><text x="60" y="65" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" font-weight="800" fill="#1D2D2A">ГОРОД</text>', 'Знак 5.23.1 Начало населенного пункта');
      case '5.25':
        return S('<rect x="10" y="22" width="100" height="76" rx="9" fill="#1F63C4"/><rect x="15" y="27" width="90" height="66" rx="6" fill="none" stroke="#fff" stroke-width="3"/><text x="60" y="65" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" font-weight="800" fill="#fff">ГОРОД</text>', 'Знак 5.25 Начало населенного пункта');
      case '5.19.1':
        return S('<rect x="10" y="10" width="100" height="100" rx="9" fill="#1F63C4"/><path d="M60 23 101 95H19Z" fill="#fff"/><circle cx="60" cy="48" r="5.5" fill="#1D2D2A"/><path d="M60 55c-4 5-5 11-3 16l6 1 5 13M59 72l-8 13M59 60l9 5 7 1" fill="none" stroke="#1D2D2A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 96h72" stroke="#1D2D2A" stroke-width="0"/>', 'Знак 5.19.1 Пешеходный переход');
      case '1.23':
        return S('<path d="M7 101 60 10l53 91Z" fill="#fff" stroke="#D92B2B" stroke-width="9" stroke-linejoin="round"/><g fill="#1D2D2A" stroke="#1D2D2A" stroke-linecap="round"><circle cx="49" cy="57" r="5.5" stroke="none"/><path d="M49 65v17M49 69l-7 8M49 69l7 7M49 82l-5 12M49 82l5 12" fill="none" stroke-width="5"/><circle cx="72" cy="61" r="5" stroke="none"/><path d="M72 69v15M72 72l5 6M72 72l-6 7M72 84l-4 10M72 84l4 10" fill="none" stroke-width="4.5"/></g>', 'Знак 1.23 Дети');
      case '6.4':
        return S('<rect x="13" y="13" width="94" height="94" rx="11" fill="#1F63C4"/><text x="60" y="84" text-anchor="middle" font-family="Arial, sans-serif" font-size="74" font-weight="900" fill="#fff">P</text>', 'Знак 6.4 Место стоянки');
      default:
        return S('<circle cx="60" cy="60" r="50" fill="#EEF2F6"/><text x="60" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="#51606F">?</text>', 'Иллюстрация');
    }
  }

  /* ---------- Светофор ---------- */
  function light(mode) {
    const on = mode === 'red_yellow' ? { red: 1, yellow: 1 } : { [mode.replace('_flash', '')]: 1 };
    const dot = (cy, name, colorOn, colorOff) => {
      const active = !!on[name];
      const fill = active ? colorOn : colorOff;
      const glow = active ? '<circle cx="60" cy="' + cy + '" r="36" fill="' + colorOn + '" opacity=".16"/>' : '';
      return glow + '<circle cx="60" cy="' + cy + '" r="26" fill="' + fill + '"/>' + (active ? '<circle cx="51" cy="' + (cy - 9) + '" r="7" fill="#fff" opacity=".30"/>' : '');
    };
    const flash = mode === 'yellow_flash' ? '<path d="M100 96l9-6M104 118h11M100 140l9 6" stroke="#FFD23F" stroke-width="5" stroke-linecap="round" opacity=".85"/>' : '';
    return '<svg viewBox="0 0 120 264" role="img" aria-label="Светофор">' +
      '<rect x="51" y="226" width="18" height="34" rx="5" fill="#1A2838"/>' +
      '<rect x="18" y="6" width="84" height="222" rx="34" fill="#26364A"/>' +
      '<rect x="25" y="16" width="12" height="60" rx="6" fill="#fff" opacity=".07"/>' +
      dot(54, 'red', '#FF5A5F', '#542C36') +
      dot(117, 'yellow', '#FFD23F', '#5B512E') +
      dot(180, 'green', '#38E07B', '#1E5845') +
      '<rect x="44" y="42" width="32" height="6" rx="3" fill="#1A2838"/><rect x="44" y="105" width="32" height="6" rx="3" fill="#1A2838"/><rect x="44" y="168" width="32" height="6" rx="3" fill="#1A2838"/>' +
      flash + '</svg>';
  }

  /* ---------- Регулировщик ---------- */
  function regulator(mode) {
    const skin = '#F3C29F';
    const uniform = '#2A6F77';
    let arms = '';
    if (mode === 'side') {
      arms = '<path d="M62 104H17M118 104h45" stroke="' + uniform + '" stroke-width="17" stroke-linecap="round"/>' +
        '<circle cx="14" cy="104" r="9" fill="' + skin + '"/><circle cx="166" cy="104" r="9" fill="' + skin + '"/>' +
        '<path d="M166 102l7-24" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M167 100l4-16" stroke="#D92B2B" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 5"/>';
    } else if (mode === 'forward') {
      arms = '<path d="M62 106c-10 8-18 18-22 28" stroke="' + uniform + '" stroke-width="17" stroke-linecap="round" fill="none"/>' +
        '<circle cx="38" cy="139" r="10" fill="' + skin + '"/>' +
        '<path d="M114 106c6 13 10 26 12 38" stroke="' + uniform + '" stroke-width="17" stroke-linecap="round" fill="none"/>' +
        '<circle cx="127" cy="148" r="9" fill="' + skin + '"/>' +
        '<path d="M38 140 26 104" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M36 134l-8-24" stroke="#D92B2B" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 5"/>';
    } else if (mode === 'up') {
      arms = '<path d="M62 104c-14-8-24-24-26-44" stroke="' + uniform + '" stroke-width="17" stroke-linecap="round" fill="none"/>' +
        '<circle cx="35" cy="55" r="10" fill="' + skin + '"/>' +
        '<path d="M35 50V14" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M35 44V22" stroke="#D92B2B" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 5"/>' +
        '<path d="M118 104c6 13 9 26 11 38" stroke="' + uniform + '" stroke-width="17" stroke-linecap="round" fill="none"/><circle cx="130" cy="147" r="9" fill="' + skin + '"/>';
    }
    return '<svg viewBox="0 0 180 222" role="img" aria-label="Регулировщик">' +
      '<ellipse cx="90" cy="208" rx="52" ry="8" fill="#1D2D2A" opacity=".10"/>' +
      '<rect x="71" y="162" width="16" height="38" rx="7" fill="#26364A"/><rect x="93" y="162" width="16" height="38" rx="7" fill="#26364A"/>' +
      '<rect x="65" y="196" width="24" height="10" rx="5" fill="#14202B"/><rect x="91" y="196" width="24" height="10" rx="5" fill="#14202B"/>' +
      '<rect x="58" y="94" width="64" height="78" rx="24" fill="' + uniform + '"/>' +
      '<rect x="60" y="116" width="60" height="9" fill="#FFD23F"/><rect x="60" y="136" width="60" height="9" fill="#FFD23F"/>' +
      '<rect x="58" y="154" width="64" height="9" rx="3" fill="#1A2838"/>' +
      arms +
      '<circle cx="90" cy="64" r="22" fill="' + skin + '"/>' +
      '<path d="M66 58c2-22 46-22 48 0v6H66Z" fill="#26364A"/><rect x="64" y="60" width="52" height="8" rx="4" fill="#14202B"/>' +
      '<circle cx="82" cy="70" r="2.4" fill="#26364A"/><circle cx="98" cy="70" r="2.4" fill="#26364A"/><path d="M84 79c4 3 8 3 12 0" fill="none" stroke="#26364A" stroke-width="2.6" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ---------- Дорожная разметка ---------- */
  function marking(key) {
    const bg = '<rect x="0" y="0" width="360" height="150" rx="18" fill="#3B4654"/><rect x="0" y="0" width="360" height="7" rx="3" fill="#fff" opacity=".08"/>';
    const kerb = '<rect x="324" y="0" width="36" height="150" fill="#D9DEE5"/><rect x="324" y="0" width="6" height="150" fill="#B8C0CA"/>';
    let inner = '';
    switch (key) {
      case '1.1':
        inner = '<line x1="180" y1="10" x2="180" y2="140" stroke="#fff" stroke-width="9"/><path d="M100 118V38M86 54l14-16 14 16M260 32v80M246 96l14 16 14-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>';
        break;
      case '1.3':
        inner = '<line x1="171" y1="10" x2="171" y2="140" stroke="#fff" stroke-width="7"/><line x1="189" y1="10" x2="189" y2="140" stroke="#fff" stroke-width="7"/>';
        break;
      case '1.5':
        inner = '<line x1="180" y1="8" x2="180" y2="142" stroke="#fff" stroke-width="9" stroke-dasharray="24 18"/>';
        break;
      case '1.4':
        inner = kerb + '<line x1="312" y1="6" x2="312" y2="144" stroke="#FFD23F" stroke-width="9"/>';
        break;
      case '1.17':
        inner = kerb + '<path d="M292 12 320 34 292 56 320 78 292 100 320 122 292 144" fill="none" stroke="#FFD23F" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>';
        break;
      case '1.12':
        inner = '<text x="180" y="75" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="900" fill="#fff" letter-spacing="5">СТОП</text><rect x="36" y="96" width="288" height="12" rx="2" fill="#fff"/><path d="M110 125v-2M180 125v-2" stroke="#fff" stroke-width="0"/>';
        break;
      case '1.14.1':
        inner = '<g fill="#fff"><path d="M58 28h24l-18 94H40Z"/><path d="M108 28h24L114 122H90Z"/><path d="M158 28h24l-18 94h-24Z"/><path d="M208 28h24l-18 94h-24Z"/><path d="M258 28h24l-18 94h-24Z"/></g>';
        break;
      default:
        inner = '<line x1="180" y1="10" x2="180" y2="140" stroke="#fff" stroke-width="6" opacity=".5"/>';
    }
    return '<svg viewBox="0 0 360 150" role="img" aria-label="Дорожная разметка">' + bg + inner + '</svg>';
  }

  const REG_CAPTIONS = {
    side: 'Руки вытянуты в стороны или опущены',
    forward: 'Правая рука вытянута вперёд',
    up: 'Рука поднята вверх'
  };

  function getVisual(key) {
    if (!key) return null;
    const i = key.indexOf(':');
    const kind = key.slice(0, i);
    const sub = key.slice(i + 1);
    if (kind === 'sign') return { kind: 'sign', svg: sign(sub), caption: '' };
    if (kind === 'light') return { kind: 'light', svg: light(sub), caption: '' };
    if (kind === 'regulator') return { kind: 'regulator', svg: regulator(sub), caption: REG_CAPTIONS[sub] || '' };
    if (kind === 'mark') return { kind: 'mark', svg: marking(sub), caption: '' };
    return null;
  }

  P.visuals = { icon, logo, mascot, sign, light, regulator, marking, getVisual };
})();
