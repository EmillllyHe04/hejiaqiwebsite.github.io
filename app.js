/* ==========================================================================
   JIAQI HE · RESUME QUEST '27 — interactions
   ========================================================================== */
(function () {
  'use strict';

  const ZH = window.SITE_LANG === 'zh';
  const L = (en, zh) => (ZH ? zh : en);

  const ROOM_ORDER = ['education', 'research', 'work', 'portfolio', 'competition', 'quests', 'skills'];
  const TOTAL = ROOM_ORDER.length;
  const TOTAL_PAD = String(TOTAL).padStart(2, '0');
  const ROOMS = {
    education: {
      num: '01',
      name: L('EDUCATION', '教育经历'),
      accent: '#8f5600',
      questTitle: L('Academic Base', '学术基地'),
      objective: L('Map the academic foundation: HKU MSc Marketing (GPA 4.15/4) and Tongji BA Film/TV & Media Art (GPA 91/100).', '探索学术起点：港大市场营销硕士与同济广播电视编导本科。')
    },
    research: {
      num: '02',
      name: L('RESEARCH', '研究探索'),
      accent: '#0a5f8a',
      questTitle: L('Research Lab', '研究实验室'),
      objective: L('Inspect two research projects: a CSSCI paper under review and a satellite-data investigation for Cambridge Social Data School.', '查看两个研究项目：CSSCI 投稿论文与剑桥社会数据学校的卫星数据研究。')
    },
    work: {
      num: '03',
      name: L('WORK EXPERIENCE', '实习经历'),
      accent: '#5138b8',
      questTitle: L('Internship Trail', '实习路线'),
      objective: L('Review four internships across ad ops, travel, fashion and QSR — from $1.5M+ monthly ad spend to store events.', '回顾四段实习：广告投放、海外营销、活动策划与品牌数据。')
    },
    portfolio: {
      num: '04',
      name: L('PORTFOLIO', '作品集'),
      accent: '#0a7f6a',
      questTitle: L('Portfolio Gallery', '作品画廊'),
      objective: L('Browse the campaign artwork and social content from the Trip.com and Domino internships.', '浏览携程与达美乐实习期间的活动作品与社媒内容。')
    },
    competition: {
      num: '05',
      name: L('COMPETITION', '竞赛'),
      accent: '#b03a22',
      questTitle: L('Kaggle Arena', 'Kaggle 竞技场'),
      objective: L('Review the Dota 2 prediction run: rank #304 globally, a top 3% finish and a +15% model lift.', '回顾 Kaggle Dota 2 冠军预测竞赛：数据清洗、特征工程与模型优化。')
    },
    quests: {
      num: '06',
      name: L('EXTRACURRICULAR', '课外活动'),
      accent: '#a52a61',
      questTitle: L('Side Quests', '支线任务'),
      objective: L('Explore side quests in AI art therapy and the Tongji–Cambridge summer program.', '探索 AI 艺术治疗与同济—剑桥暑期项目等支线任务。')
    },
    skills: {
      num: '07',
      name: L('SKILLS', '技能卡册'),
      accent: '#0c6e4e',
      questTitle: L('Card Collection', '收藏卡册'),
      objective: L('Flip through 17 collectible cards: three languages, ten tools and four offline hobbies.', '翻开 17 张收藏卡：语言、软件工具与线下爱好。')
    }
  };;

  /* ---------- Storage (safe on file:// and private mode) ---------- */
  const store = {
    get(key, fallback) {
      try {
        const value = window.localStorage.getItem(key);
        return value === null ? fallback : value;
      } catch (err) {
        return fallback;
      }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); } catch (err) { /* ignore */ }
    }
  };
  const session = {
    get(key) { try { return window.sessionStorage.getItem(key); } catch (err) { return null; } },
    set(key, value) { try { window.sessionStorage.setItem(key, value); } catch (err) { /* ignore */ } }
  };

  /* ---------- State ---------- */
  const savedVisited = (() => {
    try {
      const parsed = JSON.parse(store.get('jiaqi-visited', '[]'));
      return Array.isArray(parsed) ? parsed.filter((id) => ROOM_ORDER.includes(id)) : [];
    } catch (err) {
      return [];
    }
  })();

  const state = {
    current: null,
    visited: new Set(savedVisited),
    achieved: store.get('jiaqi-achieved', '0') === '1',
    started: false,
    soundOn: store.get('jiaqi-sfx', 'on') !== 'off'
  };

  /* ---------- DOM ---------- */
  const app = document.getElementById('app');
  const intro = document.getElementById('intro');
  const introGame = document.getElementById('introGame');
  const introText = document.getElementById('introText');
  const startBtn = document.getElementById('startBtn');
  const introClock = document.getElementById('introClock');
  const toast = document.getElementById('toast');
  const clockEl = document.getElementById('hkClock');
  const rooms = Array.from(document.querySelectorAll('.room'));
  const slots = Array.from(document.querySelectorAll('.slot'));
  const mapPins = Array.from(document.querySelectorAll('.map-pin'));
  const roomItems = Array.from(document.querySelectorAll('.room-item'));
  const modals = Array.from(document.querySelectorAll('.modal'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Tiny synth SFX ---------- */
  let audioCtx = null;
  function ensureAudio() {
    if (!state.soundOn) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (err) {
      return null;
    }
  }
  function tone(freq, dur, type, gain, delay, slideTo) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain || 0.024, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    } catch (err) { /* audio is a nice-to-have */ }
  }
  function sfx(name) {
    if (!state.soundOn) return;
    switch (name) {
      case 'nav':
        tone(440, 0.05, 'square', 0.022, 0);
        tone(660, 0.06, 'square', 0.02, 0.055);
        break;
      case 'click':
        tone(520, 0.045, 'square', 0.022, 0, 360);
        break;
      case 'start':
        [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.09, 'square', 0.024, i * 0.075));
        tone(1568, 0.16, 'triangle', 0.02, 0.38);
        break;
      case 'copy':
        tone(880, 0.05, 'square', 0.02, 0);
        tone(1175, 0.08, 'square', 0.02, 0.06);
        break;
      case 'modal':
        tone(330, 0.05, 'square', 0.018, 0);
        tone(440, 0.06, 'square', 0.018, 0.05);
        break;
      case 'close':
        tone(330, 0.06, 'square', 0.018, 0, 220);
        break;
      case 'toggle':
        tone(700, 0.05, 'square', 0.022, 0);
        tone(900, 0.06, 'square', 0.02, 0.055);
        break;
      case 'achievement':
        [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.1, 'square', 0.022, i * 0.09));
        break;
      default:
        tone(440, 0.05, 'square', 0.02, 0);
    }
  }

  /* ---------- Helpers ---------- */
  function setText(selector, text) {
    document.querySelectorAll(selector).forEach((el) => { el.textContent = text; });
  }
  function saveVisited() {
    store.set('jiaqi-visited', JSON.stringify(Array.from(state.visited)));
  }
  let toastTimer = null;
  function showToast(message, duration) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), duration || 2400);
  }
  function roomIndexFromKey(key) {
    if (!/^[1-9]$/.test(key)) return -1;
    const index = Number(key) - 1;
    return index < TOTAL ? index : -1;
  }

  /* ---------- HK clock ---------- */
  let timeFormatter = null;
  try {
    timeFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Hong_Kong', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    });
  } catch (err) { timeFormatter = null; }
  function tickClock() {
    if (!clockEl && !introClock) return;
    let text;
    try {
      text = timeFormatter ? timeFormatter.format(new Date()) : new Date().toTimeString().slice(0, 8);
    } catch (err) {
      text = new Date().toTimeString().slice(0, 8);
    }
    if (clockEl) clockEl.textContent = text;
    if (introClock) introClock.textContent = text.slice(0, 5);
  }
  tickClock();
  window.setInterval(tickClock, 1000);

  /* ---------- Navigation ---------- */
  function markVisited(id) {
    state.visited.add(id);
    saveVisited();
  }
  function maybeCelebrate(delay) {
    if (state.visited.size === TOTAL && !state.achieved && state.started) {
      state.achieved = true;
      store.set('jiaqi-achieved', '1');
      window.setTimeout(() => {
        sfx('achievement');
        showToast(L('ALL ' + TOTAL + ' ROOMS EXPLORED · ACHIEVEMENT UNLOCKED', '已探索全部 ' + TOTAL + ' 个房间 · 成就解锁'), 3400);
      }, delay || 420);
    }
  }
  function goTo(id, options) {
    if (!ROOMS[id]) return false;
    const opts = options || {};
    if (opts.travel !== false && !opts.fromStart && state.started && state.current && id !== state.current &&
        intro && intro.hidden && !reducedMotion.matches) {
      if (travelTo(id, opts)) return false;
    }
    const sound = opts.sound !== false;
    const updateHash = opts.updateHash !== false;
    const scroll = opts.scroll !== false;
    const wasVisited = state.visited.has(id);

    state.current = id;
    markVisited(id);
    const room = ROOMS[id];

    app.dataset.section = id;
    app.style.setProperty('--accent', room.accent);

    rooms.forEach((section) => {
      const active = section.dataset.room === id;
      section.hidden = !active;
      section.classList.remove('is-entering');
      if (active) {
        void section.offsetWidth;
        section.classList.add('is-entering');
      }
    });

    setText('.js-room-frac', room.num + ' / ' + TOTAL_PAD);
    setText('.js-quest-index', room.num);
    setText('.js-quest-title', room.questTitle);
    setText('.js-quest-objective', room.objective);
    setText('.js-explored-count', String(state.visited.size));
    setText('.js-explored-total', String(TOTAL));
    const bar = document.querySelector('.js-explored-bar');
    if (bar) bar.style.width = ((state.visited.size / TOTAL) * 100) + '%';

    slots.forEach((el) => {
      const target = el.dataset.go;
      const active = target === id;
      el.classList.toggle('is-active', active);
      el.classList.toggle('is-visited', state.visited.has(target));
      if (active) el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
    });
    mapPins.forEach((el) => {
      const target = el.dataset.go;
      el.classList.toggle('is-active', target === id);
      el.classList.toggle('is-visited', state.visited.has(target));
    });
    roomItems.forEach((el) => {
      const target = el.dataset.go;
      const active = target === id;
      el.classList.toggle('is-active', active);
      el.classList.toggle('is-visited', state.visited.has(target));
      if (active) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });

    document.title = room.name + L(' · Jiaqi He — Resume Quest \'27', ' · 何嘉琪 — 简历大冒险 27');
    if (updateHash) {
      try { window.history.replaceState(null, '', '#' + id); } catch (err) { /* ignore */ }
    }

    const activeSection = document.querySelector('.room[data-room="' + id + '"]');
    const scroller = activeSection ? activeSection.querySelector('.content-scroll') : null;
    if (scroll && scroller) scroller.scrollTop = 0;
    if (scroll && state.started && !opts.fromStart && window.matchMedia('(max-width: 900px)').matches) {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    }

    if (sound && state.started) sfx('nav');
    if (state.started) maybeCelebrate(opts.fromStart ? 900 : 420);
    return !wasVisited;
  }
  function stepRoom(direction) {
    const index = ROOM_ORDER.indexOf(state.current);
    const next = ROOM_ORDER[(index + direction + ROOM_ORDER.length) % ROOM_ORDER.length];
    goTo(next);
  }

  /* ---------- Intro / start ---------- */
  function hideIntroImmediately() {
    intro.classList.remove('is-leaving');
    intro.hidden = true;
    stopExplorer();
    document.body.dataset.screen = 'game';
    app.setAttribute('aria-hidden', 'false');
  }
  function startQuest(targetId) {
    if (state.started) return;
    state.started = true;
    session.set('jiaqi-started', '1');
    stopExplorer();
    document.body.dataset.screen = 'game';
    app.setAttribute('aria-hidden', 'false');
    try { window.history.replaceState(null, '', '#' + (targetId || state.current || 'education')); } catch (err) { /* ignore */ }
    sfx('start');

    const finish = () => {
      intro.classList.remove('is-leaving');
      intro.hidden = true;
    };
    if (reducedMotion.matches) finish();
    else {
      intro.classList.add('is-leaving');
      window.setTimeout(finish, 300);
    }

    if (targetId && ROOM_ORDER.includes(targetId) && targetId !== state.current) {
      window.setTimeout(() => goTo(targetId, { sound: false, fromStart: true }), 80);
    }

    window.setTimeout(() => {
      if (state.visited.size === TOTAL && !state.achieved) {
        state.achieved = true;
        store.set('jiaqi-achieved', '1');
        sfx('achievement');
        showToast(L('ALL ' + TOTAL + ' ROOMS EXPLORED · ACHIEVEMENT UNLOCKED', '已探索全部 ' + TOTAL + ' 个房间 · 成就解锁'), 3400);
      } else if (state.visited.size < TOTAL && !explorer.travel) {
        showToast(L('QUEST STARTED · USE 1–' + TOTAL + ' OR ← → TO EXPLORE', '任务开始 · 使用 1–' + TOTAL + ' 或 ← → 切换房间'), 2600);
      }
    }, 520);
  }

  /* ---------- Title screen: explorable HKU campus ---------- */
  const exStage = document.getElementById('exStage');
  const exCanvas = document.getElementById('exCanvas');
  const exMini = document.getElementById('exMinimap');
  const exTitle = document.getElementById('exTitle');
  const exPrompt = document.getElementById('exPrompt');
  const exPromptName = document.getElementById('exPromptName');
  const exPromptSub = document.getElementById('exPromptSub');
  const exFoundEl = document.getElementById('exFound');
  const exBarEl = document.getElementById('exBar');
  const exNearEl = document.getElementById('exNear');
  const exAct = document.getElementById('exAct');
  const exJoy = document.getElementById('exJoy');
  const exTravel = document.getElementById('exTravel');
  const exTravelText = document.getElementById('exTravelText');
  const exTravelBar = document.getElementById('exTravelBar');

  const WORLD = { w: 640, h: 420 };
  const PLACES = [
    { id: 'education', num: '01', name: L('EDUCATION', '教育经历'), label: L('Main Building', '主楼'), accent: '#8f5600', x: 244, y: 34, w: 152, h: 86,
      wall: '#cf6042', wallL: '#e07a58', wallD: '#ad4a31', roof: '#2f8377', roofL: '#4bb3a0', roofD: '#1f6158', door: { x: 320, y: 120 }, doorSide: 'down', style: 'hall' },
    { id: 'research', num: '02', name: L('RESEARCH', '研究探索'), label: L('Research Lab', '研究实验室'), accent: '#0a5f8a', x: 24, y: 88, w: 104, h: 68,
      wall: '#3f8398', wallL: '#5aa2b8', wallD: '#2a6076', roof: '#2a6c86', roofL: '#4f97b0', roofD: '#1c4f63', door: { x: 76, y: 156 }, doorSide: 'down', style: 'glass' },
    { id: 'work', num: '03', name: L('WORK', '实习'), label: L('Office Tower', '办公大楼'), accent: '#5138b8', x: 540, y: 52, w: 84, h: 108,
      wall: '#6a55cc', wallL: '#8a76e0', wallD: '#4a35a6', roof: '#3d2b94', roofL: '#5f4bc0', roofD: '#2a1c6e', door: { x: 582, y: 160 }, doorSide: 'down', style: 'tower' },
    { id: 'portfolio', num: '04', name: L('PORTFOLIO', '作品集'), label: L('Gallery', '作品廊'), accent: '#0a7f6a', x: 164, y: 276, w: 96, h: 68,
      wall: '#6fb89a', wallL: '#91d0b5', wallD: '#4a8e73', roof: '#2f8377', roofL: '#4bb3a0', roofD: '#1f6158', door: { x: 212, y: 344 }, doorSide: 'down', style: 'studio' },
    { id: 'competition', num: '05', name: L('KAGGLE', '竞赛'), label: L('Arena', '竞技场'), accent: '#b03a22', x: 536, y: 272, w: 92, h: 72,
      wall: '#e07a58', wallL: '#f09678', wallD: '#b84a2e', roof: '#b03a22', roofL: '#d2553a', roofD: '#84260f', door: { x: 582, y: 272 }, doorSide: 'up', style: 'arena' },
    { id: 'quests', num: '06', name: L('QUESTS', '活动'), label: L('Art Studio', '艺术工作室'), accent: '#a52a61', x: 24, y: 264, w: 100, h: 68,
      wall: '#e07ab0', wallL: '#f09ac6', wallD: '#b84e86', roof: '#a52a61', roofL: '#c94a84', roofD: '#7c1c46', door: { x: 74, y: 264 }, doorSide: 'up', style: 'studio' },
    { id: 'skills', num: '07', name: L('SKILLS', '技能卡册'), label: L('Library', '图书馆'), accent: '#0c6e4e', x: 540, y: 184, w: 84, h: 64,
      wall: '#f3e6c8', wallL: '#fbf3df', wallD: '#d9c59c', roof: '#2f8377', roofL: '#4bb3a0', roofD: '#1f6158', door: { x: 582, y: 248 }, doorSide: 'down', style: 'library' }
  ];;
  // Walkable spots just outside each door, used when travelling between rooms.
  const TRAVEL_SPOTS = {
    education: { x: 320, y: 134 },
    research: { x: 76, y: 168 },
    work: { x: 582, y: 172 },
    portfolio: { x: 212, y: 352 },
    skills: { x: 582, y: 258 },
    quests: { x: 74, y: 256 },
    competition: { x: 582, y: 264 }
  };
  const PATHS = [
    { x: 256, y: 120, w: 128, h: 44, plaza: true },
    { x: 304, y: 120, w: 32, h: 300 },
    { x: 0, y: 204, w: 640, h: 34 },
    { x: 68, y: 156, w: 16, h: 48 },
    { x: 66, y: 238, w: 16, h: 26 },
    { x: 206, y: 238, w: 12, h: 114 },
    { x: 574, y: 160, w: 16, h: 112 }
  ];
  const TREES = [
    [14, 60], [46, 50], [150, 46], [198, 68], [168, 112], [214, 134], [146, 170], [196, 184], [14, 182], [36, 128],
    [416, 48], [470, 74], [430, 114], [488, 132], [414, 168], [470, 184], [628, 38], [518, 36], [630, 198],
    [150, 264], [206, 278], [256, 264], [142, 324], [190, 348], [252, 326], [160, 386], [220, 400], [268, 384], [28, 372], [44, 404], [104, 398],
    [392, 266], [452, 252], [500, 264], [392, 324], [452, 332], [496, 312], [388, 386], [446, 396], [502, 386], [630, 370], [634, 398], [560, 398], [614, 256]
  ];
  const LAMPS = [[300, 184], [340, 184], [300, 258], [340, 258], [300, 300], [340, 300], [300, 398], [340, 398], [120, 200], [200, 242], [440, 200], [520, 242]];
  const BENCHES = [[258, 150], [362, 150]];
  const BEDS = [
    [12, 198, 60], [150, 198, 44], [396, 198, 60], [470, 198, 58],
    [12, 240, 48], [150, 240, 60], [396, 240, 54], [470, 240, 60],
    [262, 124, 34], [344, 124, 34]
  ];
  const SOLIDS = [];
  PLACES.forEach((p) => {
    p.zone = p.doorSide === 'down'
      ? { x: p.door.x - 18, y: p.door.y, w: 36, h: 16 }
      : { x: p.door.x - 18, y: p.door.y - 16, w: 36, h: 16 };
    SOLIDS.push({ x: p.x - 2, y: p.y - 4, w: p.w + 4, h: p.h + 6 });
  });
  SOLIDS.push({ x: 300, y: 330, w: 40, h: 40 });
  TREES.forEach(([tx, ty]) => SOLIDS.push({ x: tx - 3, y: ty - 5, w: 7, h: 6 }));
  BENCHES.forEach(([bx, by]) => SOLIDS.push({ x: bx, y: by, w: 20, h: 7 }));
  LAMPS.forEach(([lx, ly]) => SOLIDS.push({ x: lx - 2, y: ly - 4, w: 4, h: 4 }));

  const PIXFONT = {
    '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'],
    '2': ['111', '001', '111', '100', '111'], '3': ['111', '001', '111', '001', '111'],
    '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
    '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'],
    '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'],
    'H': ['101', '101', '111', '101', '101'], 'K': ['101', '110', '100', '110', '101'], 'U': ['101', '101', '101', '101', '111']
  };
  const BODY_DOWN = [
    '....HHHH....', '...HHHHHH...', '..HHHHHHHH..', '..HSSSSSSH..', '..HSESSESH..', '..HSSSSSSH..', '...SSSSSS...',
    '..ACCCCCCA..', '.CCCCYYCCCC.', '.SCCCYYCCCS.', '.SCCCCCCCCS.', '..CCCCCCCC..', '..PPPPPPPP..'
  ];
  const BODY_UP = [
    '....HHHH....', '...HHHHHH...', '..HHHHHHHH..', '..HHHHHHHH..', '..HHHHHHHH..', '..HHHHHHHH..', '...HHHHHH...',
    '..ACCCCCCA..', '.CCCCCCCCCC.', '.SCCCCCCCCS.', '.SCCCCCCCCS.', '..CCCCCCCC..', '..PPPPPPPP..'
  ];
  const LEGS_A = ['..PPP..PPP..', '..PPP..PPP..', '..TTT..TTT..'];
  const LEGS_B = ['..PPPPPPPP..', '...PP..PP...', '..TTT..TTT..'];
  const PAL_PLAYER = { H: '#2b2338', S: '#f4c9a4', E: '#1a2430', C: '#6a55cc', A: '#5138b8', Y: '#ffd66b', P: '#344c6b', T: '#2a2333' };
  const PAL_NPC1 = { H: '#5a3a28', S: '#f0c39c', E: '#1a2430', C: '#f0b64a', A: '#c8860c', Y: '#fffdf6', P: '#3d4a6b', T: '#2a2333' };
  const PAL_NPC2 = { H: '#2b2338', S: '#e8b48c', E: '#1a2430', C: '#2fa39a', A: '#1c7a74', Y: '#ffe6a6', P: '#4a3d5c', T: '#2a2333' };
  const PAL_NPC3 = { H: '#8a5a2a', S: '#f4c9a4', E: '#1a2430', C: '#e07ab0', A: '#a52a61', Y: '#fffdf6', P: '#3d4a6b', T: '#2a2333' };
  const NPCS = [
    { x: 110, y: 220, dir: 'right', pal: PAL_NPC1, path: [[110, 220], [536, 220]], wp: 1, speed: 26, anim: 0, moving: true },
    { x: 320, y: 150, dir: 'down', pal: PAL_NPC2, path: [[320, 150], [320, 300]], wp: 1, speed: 24, anim: 0, moving: true },
    { x: 320, y: 306, dir: 'down', pal: PAL_NPC3, path: [[320, 306], [364, 350], [320, 394], [276, 350]], wp: 1, speed: 22, anim: 0, moving: true }
  ];

  const player = { x: 320, y: 190, dir: 'up', moving: false, anim: 0 };
  const view = { scale: 3, cw: 480, ch: 300, cssW: 1440, cssH: 900, cx: 0, cy: 0 };
  const cam = { x: 0, y: 0 };
  const explorer = { active: false, paused: true, everActive: false, near: null, target: null, found: new Set(), last: 0, travel: null };
  const keysDown = new Set();
  let joyDir = null;
  let worldCanvas = null;
  let miniBase = null;

  /* ---------- pixel helpers ---------- */
  function px(g, x, y, w, h, col) {
    if (w <= 0 || h <= 0) return;
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function pxDisc(g, cx, cy, r, col) {
    g.fillStyle = col;
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(r * r - y * y));
      g.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2 + 1, 1);
    }
  }
  function drawPix(g, x, y, text, col) {
    g.fillStyle = col;
    let cx = x;
    for (let i = 0; i < text.length; i++) {
      const gl = PIXFONT[text.charAt(i)];
      if (gl) {
        for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (gl[r].charAt(c) === '1') g.fillRect(cx + c, y + r, 1, 1);
      }
      cx += 4;
    }
  }

  /* ---------- static world (pre-rendered once) ---------- */
  function drawTree(g, tx, ty) {
    px(g, tx - 5, ty - 3, 11, 3, 'rgba(22,56,68,.16)');
    px(g, tx - 1, ty - 10, 3, 10, '#8d593d');
    px(g, tx - 1, ty - 10, 1, 10, '#a56c4a');
    px(g, tx - 8, ty - 22, 17, 10, '#3f9a6f');
    px(g, tx - 10, ty - 18, 21, 6, '#3f9a6f');
    px(g, tx - 6, ty - 26, 13, 5, '#57b884');
    px(g, tx - 3, ty - 29, 7, 4, '#57b884');
    px(g, tx - 6, ty - 23, 5, 3, '#8fd8a8');
    px(g, tx + 2, ty - 15, 4, 2, '#2f8a62');
  }
  function drawLamp(g, lx, ly) {
    px(g, lx - 1, ly - 16, 2, 16, '#2a6c86');
    px(g, lx - 3, ly - 20, 6, 4, '#3f8aa6');
    px(g, lx - 2, ly - 19, 4, 2, '#ffe08a');
    px(g, lx - 2, ly - 1, 4, 2, '#1f5468');
  }
  function drawBench(g, bx, by) {
    px(g, bx, by - 4, 20, 3, '#e0a272');
    px(g, bx, by - 1, 20, 3, '#c4865a');
    px(g, bx + 1, by + 2, 2, 2, '#8d593d');
    px(g, bx + 17, by + 2, 2, 2, '#8d593d');
  }
  function drawPin(g, p) {
    const cx = p.door.x, top = p.door.y - 32;
    px(g, cx - 2, top + 13, 5, 1, '#8f5600');
    px(g, cx - 1, top + 14, 3, 1, '#8f5600');
    px(g, cx, top + 15, 1, 1, '#8f5600');
    px(g, cx - 1, top + 13, 3, 1, '#ffd66b');
    px(g, cx, top + 14, 1, 1, '#ffd66b');
    px(g, cx - 10, top - 1, 21, 15, '#8f5600');
    px(g, cx - 9, top, 19, 13, '#ffd66b');
    px(g, cx - 9, top, 19, 2, '#fff0b8');
    drawPix(g, cx - 3, top + 4, p.num, '#3a2a0e');
  }
  function drawDoor(g, p) {
    const dx = p.door.x, dy = p.door.y;
    if (p.doorSide === 'down') {
      const top = dy - 14;
      px(g, dx - 15, top - 3, 30, 3, p.roofL);
      px(g, dx - 15, top, 30, 2, p.roofD);
      px(g, dx - 12, top + 2, 24, 12, '#fbf1d9');
      px(g, dx - 9, top + 3, 18, 11, '#1f4a5c');
      px(g, dx - 9, top + 3, 18, 1, '#143546');
      px(g, dx, top + 3, 1, 11, '#143546');
      px(g, dx - 7, top + 5, 4, 3, '#3f8398');
      px(g, dx + 3, top + 5, 4, 3, '#3f8398');
      px(g, dx - 2, top + 9, 1, 1, '#ffd66b');
      px(g, dx + 1, top + 9, 1, 1, '#ffd66b');
      px(g, dx - 16, dy, 32, 3, '#f3e6c8');
      px(g, dx - 16, dy, 32, 1, '#fffaf0');
      px(g, dx - 20, dy + 3, 40, 2, '#e6d7b4');
    } else {
      const top = dy;
      px(g, dx - 15, top - 3, 30, 4, p.roofL);
      px(g, dx - 15, top + 1, 30, 2, p.roofD);
      px(g, dx - 12, top + 2, 24, 11, '#fbf1d9');
      px(g, dx - 9, top + 3, 18, 10, '#1f4a5c');
      px(g, dx - 9, top + 3, 18, 1, '#143546');
      px(g, dx, top + 3, 1, 10, '#143546');
      px(g, dx - 7, top + 5, 4, 3, '#3f8398');
      px(g, dx + 3, top + 5, 4, 3, '#3f8398');
      px(g, dx - 2, top + 9, 1, 1, '#ffd66b');
      px(g, dx + 1, top + 9, 1, 1, '#ffd66b');
    }
  }
  function drawHall(g, p) {
    const x = p.x, y = p.y, w = p.w, h = p.h;
    for (let by = y + 8; by < y + h - 4; by += 5) px(g, x + 1, by, w - 2, 1, p.wallD);
    px(g, x, y + 2, w, 3, '#fbf1d9');
    px(g, x, y + 5, w, 1, '#d9c59c');
    for (let qy = y + 9; qy < y + h - 6; qy += 9) {
      px(g, x, qy, 4, 4, '#fbf1d9');
      px(g, x + w - 4, qy, 4, 4, '#e6d6b6');
    }
    const win = (wx, wy, ww, wh, lit) => {
      px(g, wx - 1, wy - 1, ww + 2, wh + 2, '#fbf1d9');
      px(g, wx, wy, ww, wh, lit ? '#ffe6a6' : '#2a6076');
      px(g, wx, wy, ww, 2, lit ? '#fff3cf' : '#3f8398');
      px(g, wx + (ww >> 1), wy, 1, wh, '#e6d6b6');
      px(g, wx, wy + (wh >> 1), ww, 1, '#e6d6b6');
      px(g, wx - 2, wy + wh + 1, ww + 4, 1, '#fffaf0');
    };
    const cols = [x + 12, x + 28, x + 44, x + 96, x + 112, x + 128];
    cols.forEach((wx, i) => { win(wx, y + 12, 8, 10, i === 1 || i === 4); win(wx, y + 36, 8, 11, i === 2); });
    [x + 60, x + 72, x + 84].forEach((wx, i) => win(wx, y + 12, 8, 15, i === 1));
    px(g, x + 56, y + 46, 40, 14, '#d9c59c');
    px(g, x + 57, y + 47, 38, 12, '#fbf1d9');
    drawPix(g, x + 64, y + 51, 'HKU', '#0c6e4e');
    // clock tower
    px(g, 310, 2, 20, 8, p.wallL);
    for (const sx of [313, 318, 323]) px(g, sx, 4, 2, 4, '#1f4a5c');
    px(g, 308, 0, 24, 2, p.roof);
    px(g, 308, 2, 24, 1, p.roofD);
    px(g, 304, 10, 32, 2, '#fbf1d9');
    px(g, 304, 12, 32, 1, '#d9c59c');
    px(g, 304, 13, 32, 9, p.wall);
    px(g, 304, 13, 32, 1, p.wallL);
    px(g, 304, 21, 32, 1, p.wallD);
    px(g, 304, 22, 32, 12, p.wall);
    px(g, 304, 22, 2, 12, p.wallL);
    px(g, 334, 22, 2, 12, p.wallD);
    for (const wx of [311, 326]) { px(g, wx, 24, 6, 6, '#fbf1d9'); px(g, wx + 1, 25, 4, 4, '#2a6076'); }
    pxDisc(g, 320, 17, 5, '#d9c59c');
    pxDisc(g, 320, 17, 4, '#fffdf4');
    px(g, 320, 14, 1, 3, '#2a4a5c');
    px(g, 320, 17, 3, 1, '#2a4a5c');
    px(g, 320, 17, 1, 1, '#c8860c');
  }
  function drawGlass(g, p) {
    const x = p.x, y = p.y, w = p.w;
    px(g, x, y + 2, w, 2, '#fbf1d9');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
      const wx = x + 6 + c * 12, wy = y + 8 + r * 13;
      const lit = (r + c) % 5 === 2;
      px(g, wx, wy, 9, 10, lit ? '#ffe6a6' : ((r + c) % 2 ? '#8fd0e0' : '#bfe6ef'));
      px(g, wx, wy, 9, 2, '#d9f4fb');
    }
    px(g, x + w - 24, y - 14, 2, 8, '#2a6c86');
    pxDisc(g, x + w - 19, y - 15, 4, '#fbf1d9');
    pxDisc(g, x + w - 19, y - 15, 2, '#3f8398');
  }
  function drawTower(g, p) {
    const x = p.x, y = p.y, w = p.w;
    px(g, x, y + 2, w, 3, p.wallL);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
      const wx = x + 7 + c * 15, wy = y + 10 + r * 13;
      const lit = (r * 3 + c) % 7 === 1;
      px(g, wx, wy, 10, 9, lit ? '#ffe6a6' : '#c9bdf5');
      px(g, wx, wy, 10, 2, '#e6dfff');
      px(g, wx, wy + 9, 10, 1, p.wallD);
    }
    px(g, x + w - 18, y - 18, 2, 12, '#3d2b94');
    px(g, x + w - 21, y - 14, 8, 2, '#3d2b94');
    px(g, x + w - 18, y - 20, 2, 2, '#ffd66b');
  }
  function drawLibrary(g, p) {
    const x = p.x, y = p.y, w = p.w, h = p.h;
    px(g, x, y + 2, w, 2, '#fffaf0');
    px(g, x, y + 4, w, 1, '#d9c59c');
    for (let by = y + 12; by < y + h - 4; by += 7) px(g, x + 2, by, w - 4, 1, '#e2d2ae');
    for (let c = 0; c < 6; c++) {
      const cx = x + 7 + c * 14;
      px(g, cx, y + 10, 5, h - 14, '#fffaf0');
      px(g, cx + 4, y + 10, 1, h - 14, '#d9c59c');
      px(g, cx - 1, y + 8, 7, 2, '#fffaf0');
      px(g, cx - 1, y + 8, 7, 1, '#d9c59c');
    }
    pxDisc(g, x + w / 2, y + 19, 10, '#2f8377');
    pxDisc(g, x + w / 2, y + 19, 8, '#fbf1d9');
    px(g, x + w / 2 - 6, y + 17, 5, 5, '#c8860c');
    px(g, x + w / 2 + 1, y + 17, 5, 5, '#c8860c');
    px(g, x + w / 2 - 6, y + 17, 5, 1, '#8f5600');
    px(g, x + w / 2 + 1, y + 17, 5, 1, '#8f5600');
    px(g, x + w / 2, y + 17, 1, 5, '#fffdf4');
  }
  function drawStudio(g, p) {
    const x = p.x, y = p.y;
    px(g, x, y + 2, p.w, 3, p.wallL);
    const blobs = [
      [x + 18, y + 26, 7, '#ffd66b'], [x + 36, y + 44, 6, '#8fd0e0'], [x + 62, y + 28, 8, '#fff8e8'],
      [x + 82, y + 50, 6, '#8fd8a8'], [x + 48, y + 56, 5, '#ffd66b'], [x + 12, y + 56, 5, '#fff8e8']
    ];
    blobs.forEach(([bx, by, r, col]) => { pxDisc(g, bx, by, r, col); px(g, bx - r + 1, by - r + 1, 2, 2, '#ffffff'); });
    px(g, x + 88, y + 16, 2, 10, '#fff8e8');
    px(g, x + 84, y + 20, 10, 2, '#fff8e8');
    px(g, x + 8, y + 16, 24, 20, '#fbf1d9');
    px(g, x + 10, y + 18, 20, 16, '#2a6076');
    px(g, x + 20, y + 18, 1, 16, '#fbf1d9');
    px(g, x + 10, y + 26, 20, 1, '#fbf1d9');
  }
  function drawArena(g, p) {
    const x = p.x, y = p.y, w = p.w, h = p.h;
    for (let sx = x + 4; sx < x + w - 6; sx += 14) px(g, sx, y + 3, 6, h - 8, p.wallL);
    px(g, x, y + 2, w, 2, '#fbf1d9');
    px(g, x + w - 36, y + 14, 26, 15, '#17384a');
    px(g, x + w - 34, y + 16, 22, 11, '#ffe6a6');
    drawPix(g, x + w - 28, y + 19, '04', '#b03a22');
    for (const fx of [x + 10, x + 24]) {
      px(g, fx, y + 12, 1, 24, '#8f5600');
      px(g, fx + 1, y + 12, 7, 5, '#ffd66b');
      px(g, fx + 1, y + 17, 7, 2, '#fff8e8');
    }
    px(g, x + 46, y + 18, 12, 3, '#ffd66b');
    px(g, x + 48, y + 21, 8, 6, '#ffd66b');
    px(g, x + 51, y + 27, 2, 4, '#ffd66b');
    px(g, x + 47, y + 31, 10, 2, '#ffd66b');
    px(g, x + 49, y + 19, 2, 2, '#fff8e8');
  }
  function drawPlace(g, p) {
    const x = p.x, y = p.y, w = p.w, h = p.h;
    px(g, x + 4, y + h, w, 5, 'rgba(22,56,68,.20)');
    px(g, x + w, y + 4, 5, h, 'rgba(22,56,68,.14)');
    px(g, x, y, w, h, p.wall);
    px(g, x, y, w, 2, p.wallL);
    px(g, x, y + h - 3, w, 3, p.wallD);
    px(g, x - 4, y - 7, w + 8, 3, p.roofL);
    px(g, x - 4, y - 4, w + 8, 4, p.roof);
    px(g, x - 4, y, w + 8, 2, p.roofD);
    if (p.style === 'hall') drawHall(g, p);
    else if (p.style === 'glass') drawGlass(g, p);
    else if (p.style === 'tower') drawTower(g, p);
    else if (p.style === 'library') drawLibrary(g, p);
    else if (p.style === 'studio') drawStudio(g, p);
    else drawArena(g, p);
    drawDoor(g, p);
    drawPin(g, p);
  }
  function buildWorldCanvas() {
    const W = WORLD.w, H = WORLD.h;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    let seed = 20261218;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    // lawn with mowing stripes and tufts
    px(g, 0, 0, W, H, '#8fd3a6');
    for (let y = 0; y < H; y += 12) for (let x = (y / 12 % 2) * 16; x < W; x += 32) px(g, x, y, 16, 12, '#88cea1');
    for (let i = 0; i < 700; i++) px(g, Math.floor(rnd() * W), Math.floor(rnd() * H), 2, 1, rnd() > 0.5 ? '#9fe0b6' : '#78c292');
    // flower beds
    BEDS.forEach(([bx, by, bw]) => {
      px(g, bx, by, bw, 5, '#57a67b');
      px(g, bx, by, bw, 1, '#6fc08f');
      const cols = ['#ff9ecb', '#ffd66b', '#ff827b', '#fff8e8', '#d9c8ff'];
      for (let i = 0; i < bw - 6; i += 6) px(g, bx + 2 + i, by - 1, 2, 2, cols[Math.floor(rnd() * cols.length)]);
    });
    // paths
    PATHS.forEach((p) => {
      for (let y = p.y; y < p.y + p.h; y += 8) {
        for (let x = p.x; x < p.x + p.w; x += 8) {
          const on = ((x / 8 + y / 8) & 1) === 0;
          px(g, x, y, Math.min(8, p.x + p.w - x), Math.min(8, p.y + p.h - y), on ? '#f1e4c8' : '#eadcbd');
        }
      }
      if (!p.plaza) {
        px(g, p.x, p.y, p.w, 1, '#d9c8a4');
        px(g, p.x, p.y + p.h - 1, p.w, 1, '#d9c8a4');
        px(g, p.x, p.y, 1, p.h, '#d9c8a4');
        px(g, p.x + p.w - 1, p.y, 1, p.h, '#d9c8a4');
      }
    });
    // plaza edge
    px(g, 256, 120, 128, 1, '#dccba6');
    px(g, 256, 163, 128, 1, '#dccba6');
    // roundabout + fountain
    pxDisc(g, 320, 350, 40, '#d9c8a4');
    pxDisc(g, 320, 350, 38, '#f1e4c8');
    pxDisc(g, 320, 350, 30, '#eadcbd');
    pxDisc(g, 320, 350, 28, '#f1e4c8');
    pxDisc(g, 320, 350, 25, '#d9c8a4');
    pxDisc(g, 320, 350, 23, '#e9dcc0');
    pxDisc(g, 320, 350, 20, '#bfe6ef');
    pxDisc(g, 320, 350, 16, '#8fd3e8');
    pxDisc(g, 320, 350, 15, '#a5e0f2');
    px(g, 316, 336, 8, 12, '#e9dcc0');
    px(g, 314, 334, 12, 3, '#fbf1d9');
    px(g, 317, 330, 6, 4, '#d9c8a4');
    // benches, lamps, trees
    BENCHES.forEach(([bx, by]) => drawBench(g, bx, by));
    LAMPS.forEach(([lx, ly]) => drawLamp(g, lx, ly));
    TREES.forEach(([tx, ty]) => drawTree(g, tx, ty));
    // buildings (top to bottom so lower ones overlap correctly)
    PLACES.slice().sort((a, b) => a.y - b.y).forEach((p) => drawPlace(g, p));
    return c;
  }
  function buildMiniBase() {
    const c = document.createElement('canvas');
    c.width = 160; c.height = 105;
    const g = c.getContext('2d');
    px(g, 0, 0, 160, 105, '#8fd3a6');
    PATHS.forEach((p) => px(g, p.x / 4, p.y / 4, p.w / 4, p.h / 4, '#f1e4c8'));
    pxDisc(g, 80, 87, 10, '#d9c8a4');
    pxDisc(g, 80, 87, 5, '#8fd3e8');
    PLACES.forEach((p) => {
      px(g, p.x / 4 - 1, p.y / 4 - 1, p.w / 4 + 2, p.h / 4 + 2, '#17384a');
      px(g, p.x / 4, p.y / 4, p.w / 4, p.h / 4, p.accent);
    });
    return c;
  }

  /* ---------- people ---------- */
  function drawRow(g, row, ox, y, pal, flip) {
    const n = row.length;
    let start = -1, ch = null;
    for (let i = 0; i <= n; i++) {
      const c = i < n ? row.charAt(i) : null;
      if (c !== ch) {
        if (ch && ch !== '.' && pal[ch]) {
          g.fillStyle = pal[ch];
          g.fillRect(ox + (flip ? n - i : start), y, i - start, 1);
        }
        start = i; ch = c;
      }
    }
  }
  function drawPerson(g, x, y, dir, frame, pal, ox, oy) {
    const sx = Math.round(x) - 6 - ox, sy = Math.round(y) - 15 - oy;
    if (sx < -14 || sy < -18 || sx > view.cw + 14 || sy > view.ch + 18) return;
    px(g, sx + 3, sy + 15, 6, 2, 'rgba(20,52,64,.22)');
    const body = dir === 'up' ? BODY_UP : BODY_DOWN;
    const legs = frame ? LEGS_B : LEGS_A;
    const flip = dir === 'left';
    for (let r = 0; r < body.length; r++) drawRow(g, body[r], sx, sy + r, pal, flip);
    for (let r = 0; r < legs.length; r++) drawRow(g, legs[r], sx, sy + 13 + r, pal, flip);
  }
  function updateNpcs(dt) {
    NPCS.forEach((n) => {
      const target = n.path[n.wp];
      const tx = target[0] - n.x, ty = target[1] - n.y;
      const d = Math.hypot(tx, ty);
      if (d < 1.5) { n.wp = (n.wp + 1) % n.path.length; return; }
      const step = n.speed * dt;
      n.x += (tx / d) * step;
      n.y += (ty / d) * step;
      if (Math.abs(tx) > Math.abs(ty)) n.dir = tx < 0 ? 'left' : 'right';
      else n.dir = ty < 0 ? 'up' : 'down';
      n.anim += dt * 8;
    });
  }

  /* ---------- player / camera / HUD ---------- */
  function collides(x, y) {
    const l = x - 5, t = y - 8, r = x + 5, b = y;
    if (l < 2 || r > WORLD.w - 2 || t < 6 || b > WORLD.h - 4) return true;
    for (let i = 0; i < SOLIDS.length; i++) {
      const s = SOLIDS[i];
      if (l < s.x + s.w && r > s.x && t < s.y + s.h && b > s.y) return true;
    }
    return false;
  }
  function movePlayer(dx, dy) {
    if (dx) {
      if (!collides(player.x + dx, player.y)) player.x += dx;
      else if (explorer.target) explorer.target = null;
    }
    if (dy) {
      if (!collides(player.x, player.y + dy)) player.y += dy;
      else if (explorer.target) explorer.target = null;
    }
  }
  function findDoor() {
    for (let i = 0; i < PLACES.length; i++) {
      const z = PLACES[i].zone;
      if (player.x >= z.x && player.x <= z.x + z.w && player.y >= z.y && player.y <= z.y + z.h) return PLACES[i];
    }
    return null;
  }
  function updatePlayer(dt) {
    let dx = 0, dy = 0;
    if (keysDown.has('left')) dx -= 1;
    if (keysDown.has('right')) dx += 1;
    if (keysDown.has('up')) dy -= 1;
    if (keysDown.has('down')) dy += 1;
    if (!dx && !dy && joyDir) {
      dx = joyDir === 'left' ? -1 : joyDir === 'right' ? 1 : 0;
      dy = joyDir === 'up' ? -1 : joyDir === 'down' ? 1 : 0;
    }
    if (!dx && !dy && explorer.target) {
      const tx = explorer.target.x - player.x, ty = explorer.target.y - player.y;
      const d = Math.hypot(tx, ty);
      if (d < 3) explorer.target = null;
      else { dx = tx / d; dy = ty / d; }
    }
    const moving = !!(dx || dy);
    player.moving = moving;
    if (moving) {
      if (Math.abs(dx) > Math.abs(dy)) player.dir = dx < 0 ? 'left' : 'right';
      else if (dy !== 0) player.dir = dy < 0 ? 'up' : 'down';
      const len = Math.hypot(dx, dy) || 1;
      const speed = 88 * dt;
      movePlayer((dx / len) * speed, (dy / len) * speed);
      player.anim += dt * 9;
    } else {
      player.anim = 0;
    }
    setNear(findDoor());
  }
  function setNear(p) {
    if (p === explorer.near) return;
    explorer.near = p;
    if (exPrompt) {
      if (p) {
        exPrompt.hidden = false;
        exPrompt.dataset.start = p.id;
        if (exPromptName) exPromptName.textContent = L('ENTER ', '进入 ') + p.num;
        if (exPromptSub) exPromptSub.textContent = p.name + ' · ' + (ZH ? p.label : p.label.toUpperCase());
      } else {
        exPrompt.hidden = true;
        delete exPrompt.dataset.start;
      }
    }
    if (exAct) exAct.classList.toggle('is-off', !p);
    if (exNearEl) {
      if (p) {
        exNearEl.hidden = false;
        exNearEl.textContent = L('NEAR: ' + p.num + ' ' + p.name + ' — PRESS E', '附近：' + p.num + ' ' + p.name + ' — 按 E 进入');
      } else {
        exNearEl.hidden = true;
      }
    }
  }
  function updateQuestHud() {
    const n = explorer.found.size;
    if (exFoundEl) exFoundEl.textContent = String(n);
    if (exBarEl) exBarEl.style.width = ((n / PLACES.length) * 100) + '%';
  }
  function enterPlace(p) {
    if (!p) return;
    explorer.found.add(p.id);
    updateQuestHud();
    startQuest(p.id);
  }
  function updateCamera(snap) {
    let tx, ty;
    if (WORLD.w <= view.cw) tx = (WORLD.w - view.cw) / 2;
    else tx = Math.max(0, Math.min(WORLD.w - view.cw, player.x - view.cw / 2));
    if (WORLD.h <= view.ch) ty = (WORLD.h - view.ch) / 2;
    else ty = Math.max(0, Math.min(WORLD.h - view.ch, player.y - view.ch / 2 - 6));
    if (snap) { cam.x = tx; cam.y = ty; }
    else { cam.x += (tx - cam.x) * 0.2; cam.y += (ty - cam.y) * 0.2; }
  }

  /* ---------- rendering ---------- */
  function drawMini() {
    if (!exMini || !miniBase) return;
    const g = exMini.getContext('2d');
    if (!g) return;
    g.imageSmoothingEnabled = false;
    g.drawImage(miniBase, 0, 0);
    PLACES.forEach((p) => {
      const mx = Math.round(p.door.x / 4), my = Math.round(p.door.y / 4);
      g.fillStyle = '#17384a';
      g.fillRect(mx - 2, my - 2, 5, 5);
      g.fillStyle = explorer.found.has(p.id) ? '#fffdf6' : '#ffd66b';
      g.fillRect(mx - 1, my - 1, 3, 3);
    });
    const pxm = Math.round(player.x / 4), pym = Math.round(player.y / 4);
    if (Math.floor(performance.now() / 280) % 2 === 0) { g.fillStyle = '#fffdf6'; g.fillRect(pxm - 2, pym - 2, 5, 5); }
    g.fillStyle = '#b03a22';
    g.fillRect(pxm - 1, pym - 1, 3, 3);
  }
  function draw(now) {
    const g = exCanvas.getContext('2d');
    if (!g || !worldCanvas) return;
    g.imageSmoothingEnabled = false;
    const cx = Math.round(cam.x), cy = Math.round(cam.y);
    view.cx = cx; view.cy = cy;
    px(g, 0, 0, view.cw, view.ch, '#8fd3a6');
    g.drawImage(worldCanvas, -cx, -cy);
    // fountain jets
    const ft = Math.floor(now / 150) % 4;
    px(g, 316 + ft - cx, 342 - (ft % 2) - cy, 1, 3, '#ffffff');
    px(g, 324 - ft - cx, 341 - ((ft + 1) % 2) - cy, 1, 3, '#ffffff');
    px(g, 320 - cx, 338 - (ft % 2) - cy, 1, 4, '#e6f8ff');
    px(g, 320 - cx, 336 - cy, 1, 2, '#ffffff');
    // door highlight brackets
    if (explorer.near && explorer.active) {
      const z = explorer.near.zone;
      const on = Math.floor(now / 240) % 2 === 0;
      g.fillStyle = on ? '#fffdf6' : '#ffd66b';
      const x0 = z.x - 2 - cx, y0 = z.y - 2 - cy, x1 = z.x + z.w + 2 - cx, y1 = z.y + z.h + 2 - cy;
      g.fillRect(x0, y0, 6, 2); g.fillRect(x0, y0, 2, 6);
      g.fillRect(x1 - 6, y0, 6, 2); g.fillRect(x1 - 2, y0, 2, 6);
      g.fillRect(x0, y1 - 2, 6, 2); g.fillRect(x0, y1 - 6, 2, 6);
      g.fillRect(x1 - 6, y1 - 2, 6, 2); g.fillRect(x1 - 2, y1 - 6, 2, 6);
    }
    // people sorted by depth
    const actors = NPCS.map((n) => ({ x: n.x, y: n.y, dir: n.dir, frame: Math.floor(n.anim) % 2, pal: n.pal }));
    actors.push({ x: player.x, y: player.y, dir: player.dir, frame: player.moving ? Math.floor(player.anim) % 2 : 0, pal: PAL_PLAYER });
    actors.sort((a, b) => a.y - b.y);
    actors.forEach((a) => drawPerson(g, a.x, a.y, a.dir, a.frame, a.pal, cx, cy));
    drawMini();
  }

  /* ---------- loop ---------- */
  function exFrame(now) {
    window.requestAnimationFrame(exFrame);
    const dt = Math.min(0.05, Math.max(0, (now - explorer.last) / 1000));
    explorer.last = now;
    if (!intro || intro.hidden || intro.dataset.view !== 'game') return;
    if (explorer.travel) updateTravel(dt);
    else if (explorer.active && !explorer.paused) updatePlayer(dt);
    updateNpcs(dt);
    updateCamera(false);
    draw(now);
  }
  function exResize() {
    if (!exStage || !exCanvas) return;
    const rect = exStage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const topEl = exStage.querySelector('.ex-top');
    if (topEl) exStage.style.setProperty('--ex-top-h', Math.round(topEl.getBoundingClientRect().height) + 'px');
    const cssW = Math.round(rect.width), cssH = Math.round(rect.height);
    const coarse = window.matchMedia('(max-width: 900px)').matches;
    const scale = coarse ? 2 : (cssW >= 1680 ? 4 : 3);
    const cw = Math.ceil(cssW / scale), ch = Math.ceil(cssH / scale);
    view.scale = scale; view.cssW = cssW; view.cssH = cssH;
    if (exCanvas.width !== cw || exCanvas.height !== ch) { exCanvas.width = cw; exCanvas.height = ch; }
    exCanvas.style.width = cssW + 'px';
    exCanvas.style.height = cssH + 'px';
    view.cw = cw; view.ch = ch;
    updateCamera(true);
  }
  function beginExploring() {
    if (!intro || intro.hidden || state.started) return;
    if (!explorer.paused && explorer.active) return;
    explorer.paused = false;
    explorer.active = true;
    explorer.everActive = true;
    if (exTitle) exTitle.hidden = true;
    if (document.activeElement && exTitle && exTitle.contains(document.activeElement)) document.activeElement.blur();
    sfx('start');
    showToast(L('WASD / ARROWS TO WALK · PRESS E AT A BUILDING', 'WASD / 方向键移动 · 到建筑门口按 E 进入'), 2600);
  }
  function pauseExplorer() {
    if (!explorer.active) return;
    explorer.active = false;
    explorer.paused = true;
    explorer.target = null;
    keysDown.clear();
    joyDir = null;
    if (exTitle) exTitle.hidden = false;
    sfx('modal');
    if (startBtn) startBtn.focus({ preventScroll: true });
  }
  function stopExplorer() {
    explorer.active = false;
    explorer.paused = true;
    explorer.target = null;
    explorer.travel = null;
    keysDown.clear();
    joyDir = null;
    setNear(null);
    if (exTravel) exTravel.hidden = true;
    if (exTitle) exTitle.hidden = false;
  }

  /* ---------- room-to-room walk transition ---------- */
  function travelPath(fromId, toId) {
    const a = TRAVEL_SPOTS[fromId], b = TRAVEL_SPOTS[toId];
    if (!a || !b) return null;
    const points = [{ x: a.x, y: a.y }, { x: a.x, y: 220 }];
    if (a.x !== b.x) points.push({ x: b.x, y: 220 });
    points.push({ x: b.x, y: b.y });
    return points;
  }
  function travelTo(targetId, options) {
    if (!ROOMS[targetId] || !state.started || explorer.travel) return false;
    if (!state.current || targetId === state.current || !intro.hidden || intro.dataset.view !== 'game') return false;
    if (reducedMotion.matches) return false;
    const fromId = state.current;
    const path = travelPath(fromId, targetId);
    if (!path) return false;
    let total = 0;
    for (let i = 1; i < path.length; i++) total += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    if (total < 1) return false;

    explorer.travel = {
      target: targetId, options: options || {}, path: path, index: 1,
      total: total, done: 0, hold: 0, speed: Math.max(240, Math.min(620, total / 1.15))
    };
    intro.hidden = false;
    intro.classList.remove('is-leaving');
    introGame.hidden = false;
    introText.hidden = true;
    document.body.dataset.screen = 'intro';
    app.setAttribute('aria-hidden', 'true');
    if (exTitle) exTitle.hidden = true;
    keysDown.clear();
    joyDir = null;
    explorer.target = null;
    setNear(null);
    player.x = path[0].x;
    player.y = path[0].y;
    player.dir = 'down';
    player.moving = true;
    player.anim = 0;
    explorer.active = true;
    explorer.paused = false;
    explorer.found = new Set(state.visited);
    updateQuestHud();
    document.querySelectorAll('.ex-slot[data-room-id]').forEach((slot) => {
      slot.classList.toggle('is-active', slot.dataset.roomId === targetId);
      slot.classList.toggle('is-visited', state.visited.has(slot.dataset.roomId));
    });
    if (exTravelText) {
      const from = PLACES.find((p) => p.id === fromId), to = PLACES.find((p) => p.id === targetId);
      exTravelText.textContent = (from ? from.num + ' ' + from.name : fromId) + ' → ' + (to ? to.num + ' ' + to.name : targetId);
    }
    if (toast) toast.classList.remove('is-visible');
    if (exTravelBar) exTravelBar.style.width = '0%';
    if (exTravel) exTravel.hidden = false;
    sfx('click');
    exResize();
    updateCamera(true);
    draw(performance.now());
    return true;
  }
  function updateTravel(dt) {
    const trip = explorer.travel;
    if (!trip) return;
    if (trip.hold > 0) {
      trip.hold -= dt;
      if (trip.hold <= 0) finishTravel();
      return;
    }
    const to = trip.path[trip.index];
    if (!to) {
      player.moving = false;
      player.anim = 0;
      trip.hold = 0.2;
      return;
    }
    const dx = to.x - player.x, dy = to.y - player.y;
    const dist = Math.hypot(dx, dy);
    const step = trip.speed * dt;
    if (dist <= step) {
      player.x = to.x;
      player.y = to.y;
      trip.done += dist;
      trip.index++;
    } else {
      player.x += (dx / dist) * step;
      player.y += (dy / dist) * step;
      trip.done += step;
      player.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    }
    player.moving = true;
    player.anim += dt * 12;
    if (exTravelBar) exTravelBar.style.width = Math.min(100, (trip.done / trip.total) * 100) + '%';
  }
  function finishTravel() {
    const trip = explorer.travel;
    if (!trip) return;
    explorer.travel = null;
    if (exTravel) exTravel.hidden = true;
    intro.hidden = true;
    document.body.dataset.screen = 'game';
    app.setAttribute('aria-hidden', 'false');
    explorer.active = false;
    explorer.paused = true;
    keysDown.clear();
    joyDir = null;
    const opts = Object.assign({}, trip.options, { travel: false, sound: false });
    goTo(trip.target, opts);
    sfx('nav');
  }

  /* ---------- explorer input ---------- */
  const MOVE_KEYS = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
  function explorerLive() {
    return !!intro && !intro.hidden && intro.dataset.view === 'game' && explorer.active && !explorer.paused && !explorer.travel && !modals.some((m) => !m.hidden);
  }
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const dir = MOVE_KEYS[event.key.toLowerCase()];
    if (!dir) return;
    if (!explorerLive()) return;
    keysDown.add(dir);
    explorer.target = null;
    if (event.key.toLowerCase().indexOf('arrow') === 0) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    const dir = MOVE_KEYS[event.key.toLowerCase()];
    if (dir) keysDown.delete(dir);
  });
  window.addEventListener('blur', () => { keysDown.clear(); joyDir = null; });

  if (exJoy) {
    Array.prototype.forEach.call(exJoy.querySelectorAll('[data-dir]'), (btn) => {
      const release = () => { if (joyDir === btn.dataset.dir) joyDir = null; };
      btn.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        joyDir = btn.dataset.dir;
        explorer.target = null;
        try { btn.setPointerCapture(event.pointerId); } catch (err) { /* ignore */ }
      });
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
      btn.addEventListener('contextmenu', (event) => event.preventDefault());
    });
  }
  if (exAct) {
    exAct.addEventListener('click', () => {
      if (!explorer.active || explorer.paused) return;
      if (explorer.near) enterPlace(explorer.near);
    });
  }
  if (exCanvas) {
    exCanvas.addEventListener('pointerdown', (event) => {
      if (!explorerLive()) return;
      const rect = exCanvas.getBoundingClientRect();
      const lx = ((event.clientX - rect.left) / rect.width) * view.cw + view.cx;
      const ly = ((event.clientY - rect.top) / rect.height) * view.ch + view.cy;
      for (let i = 0; i < PLACES.length; i++) {
        const z = PLACES[i].zone;
        if (lx >= z.x - 10 && lx <= z.x + z.w + 10 && ly >= z.y - 10 && ly <= z.y + z.h + 10) { enterPlace(PLACES[i]); return; }
      }
      explorer.target = { x: lx, y: Math.min(ly, WORLD.h - 6) };
    });
  }
  if (exTitle) {
    exTitle.addEventListener('click', (event) => {
      if (event.target === exTitle) beginExploring();
    });
  }
  function initExplorer() {
    if (!exCanvas || !exStage) return;
    worldCanvas = buildWorldCanvas();
    miniBase = buildMiniBase();
    exResize();
    window.addEventListener('resize', exResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(exResize).catch(() => {});
    updateQuestHud();
    setNear(null);
    explorer.last = performance.now();
    window.requestAnimationFrame(exFrame);
  }

  /* ---------- Title screen: game view / text view ---------- */
  function setIntroView(view, options) {
    if (!intro) return;
    const opts = options || {};
    const next = view === 'text' ? 'text' : 'game';
    if (intro.dataset.view === next) return;
    intro.dataset.view = next;
    if (introGame) introGame.hidden = next === 'text';
    if (introText) introText.hidden = next !== 'text';
    intro.scrollTop = 0;
    keysDown.clear();
    joyDir = null;
    explorer.target = null;
    if (next === 'game') {
      if (exTitle) exTitle.hidden = explorer.active && !explorer.paused;
      exResize();
    }
    if (opts.sound !== false) sfx('toggle');
    if (next === 'text') {
      const back = introText ? introText.querySelector('[data-intro-view="game"]') : null;
      if (back) back.focus({ preventScroll: true });
    } else if (exTitle && !exTitle.hidden && startBtn) {
      startBtn.focus({ preventScroll: true });
    } else if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
  }

  /* ---------- Skills room: collectible cards ---------- */
  function toggleCard(card) {
    const flipped = card.classList.toggle('is-flipped');
    card.setAttribute('aria-pressed', String(flipped));
    sfx(flipped ? 'toggle' : 'click');
  }

  /* ---------- Sound toggle ---------- */
  function updateSfxUI() {
    document.querySelectorAll('.js-sfx').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(state.soundOn));
      btn.classList.toggle('is-off', !state.soundOn);
      const label = btn.querySelector('.js-sfx-label');
      if (label) label.textContent = state.soundOn ? L('SFX ON', '音效开') : L('SFX OFF', '音效关');
    });
  }
  function toggleSound() {
    state.soundOn = !state.soundOn;
    store.set('jiaqi-sfx', state.soundOn ? 'on' : 'off');
    updateSfxUI();
    if (state.soundOn) {
      sfx('toggle');
      showToast(L('SOUND EFFECTS ON', '音效已开启'), 1500);
    } else {
      showToast(L('SOUND EFFECTS OFF', '音效已关闭'), 1500);
    }
  }

  /* ---------- Modals ---------- */
  let lastFocused = null;
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal || !modal.hidden) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    sfx('modal');
    const focusable = modal.querySelector('button, a[href]');
    if (focusable) window.setTimeout(() => focusable.focus({ preventScroll: true }), 30);
  }
  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (!modals.some((m) => !m.hidden)) document.body.classList.remove('modal-open');
    sfx('close');
    let focusTarget = lastFocused;
    // Closing "How to play" from the title screen should land on Start Quest,
    // so pressing Enter again begins the quest instead of reopening the guide.
    if (modal.id === 'helpModal' && intro && !intro.hidden && startBtn) focusTarget = startBtn;
    if (focusTarget && typeof focusTarget.focus === 'function') {
      focusTarget.focus({ preventScroll: true });
    }
  }
  function trapFocus(event, modal) {
    const focusable = Array.from(modal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'))
      .filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- Copy to clipboard ---------- */
  async function copyText(text) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (err) { ok = false; }
    if (!ok) {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand('copy');
        area.remove();
      } catch (err) { ok = false; }
    }
    if (ok) {
      sfx('copy');
      showToast(L('COPIED: ', '已复制：') + (ZH ? text : text.toUpperCase()), 2000);
    } else {
      showToast(L('COPY BLOCKED — PLEASE SELECT THE TEXT MANUALLY', '复制被拦截 · 请手动选择文字'), 2600);
    }
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const openBtn = target.closest('[data-modal-open]');
    if (openBtn) {
      event.preventDefault();
      openModal(openBtn.dataset.modalOpen);
      return;
    }
    const closeBtn = target.closest('[data-modal-close]');
    if (closeBtn) {
      closeModal(closeBtn.closest('.modal'));
      return;
    }
    if (target.classList.contains('modal')) {
      closeModal(target);
      return;
    }
    const copyBtn = target.closest('[data-copy]');
    if (copyBtn) {
      event.preventDefault();
      copyText(copyBtn.dataset.copy);
      return;
    }
    const sfxBtn = target.closest('.js-sfx');
    if (sfxBtn) {
      event.preventDefault();
      toggleSound();
      return;
    }
    const viewBtn = target.closest('[data-intro-view]');
    if (viewBtn) {
      event.preventDefault();
      setIntroView(viewBtn.dataset.introView);
      return;
    }
    const cardBtn = target.closest('.skill-card');
    if (cardBtn) {
      event.preventDefault();
      toggleCard(cardBtn);
      return;
    }
    // Buildings, dock slots and text-view TOC entries jump straight into that room.
    const startCard = target.closest('[data-start]');
    if (startCard) {
      event.preventDefault();
      if (!state.started) startQuest(startCard.dataset.start);
      return;
    }
    const goBtn = target.closest('[data-go]');
    if (goBtn) {
      if (!state.started) return;
      event.preventDefault();
      goTo(goBtn.dataset.go);
    }
  });

  if (startBtn) {
    startBtn.addEventListener('click', () => beginExploring());
  }
  document.querySelectorAll('[data-lang-switch]').forEach((el) => {
    el.addEventListener('click', () => {
      el.href = el.dataset.langHref + window.location.hash;
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;

    if (explorer.travel) {
      if (key === 'Escape') {
        event.preventDefault();
        finishTravel();
      }
      return;
    }

    const openModalEl = modals.find((m) => !m.hidden);
    if (openModalEl) {
      if (key === 'Escape') {
        event.preventDefault();
        closeModal(openModalEl);
      } else if (key === 'Tab') {
        trapFocus(event, openModalEl);
      }
      return;
    }

    if (!state.started) {
      const textView = !intro || intro.dataset.view === 'text';
      if (key === 'v' || key === 'V') {
        event.preventDefault();
        if (textView) setIntroView('game');
        else {
          if (explorer.active && !explorer.paused) pauseExplorer();
          setIntroView('text');
        }
        return;
      }
      if (textView) {
        if (key === 'Escape') {
          event.preventDefault();
          setIntroView('game');
          return;
        }
        if (key === 'Enter' || key === ' ') {
          const focused = document.activeElement;
          if (focused && focused.closest && focused.closest('button, a')) return;
          event.preventDefault();
          startQuest();
          return;
        }
        const index = roomIndexFromKey(key);
        if (index >= 0) {
          event.preventDefault();
          startQuest(ROOM_ORDER[index]);
        }
        return;
      }

      // Game view: walking on campus.
      const onCampus = explorer.active && !explorer.paused;
      if (key === 'e' || key === 'E') {
        if (explorer.near) {
          event.preventDefault();
          enterPlace(explorer.near);
        }
        return;
      }
      if (key === 'Escape') {
        if (onCampus) {
          event.preventDefault();
          pauseExplorer();
        }
        return;
      }
      if (onCampus) {
        const index = roomIndexFromKey(key);
        if (index >= 0) {
          event.preventDefault();
          startQuest(ROOM_ORDER[index]);
        }
        return;
      }
      // Title card is up: Enter / Space starts exploring, 1–6 fast-travel.
      if (key === 'Enter' || key === ' ') {
        const focused = document.activeElement;
        if (focused && focused.closest && focused.closest('button, a')) return;
        event.preventDefault();
        beginExploring();
        return;
      }
      const index = roomIndexFromKey(key);
      if (index >= 0) {
        event.preventDefault();
        startQuest(ROOM_ORDER[index]);
      }
      return;
    }

    if (key === 'ArrowRight') {
      event.preventDefault();
      stepRoom(1);
    } else if (key === 'ArrowLeft') {
      event.preventDefault();
      stepRoom(-1);
    } else if (roomIndexFromKey(key) >= 0) {
      event.preventDefault();
      goTo(ROOM_ORDER[roomIndexFromKey(key)]);
    } else if (key === 'n' || key === 'N') {
      event.preventDefault();
      openModal('contactModal');
    }
  });

  window.addEventListener('hashchange', () => {
    const id = window.location.hash.replace('#', '');
    if (!ROOM_ORDER.includes(id) || id === state.current) return;
    if (!state.started) {
      state.started = true;
      session.set('jiaqi-started', '1');
      hideIntroImmediately();
    }
    goTo(id, { sound: false, travel: false });
  });

  /* ---------- Init ---------- */
  function init() {
    updateSfxUI();
    initExplorer();
    const hash = window.location.hash.replace('#', '');
    const validHash = ROOM_ORDER.includes(hash) ? hash : null;
    const alreadyStarted = session.get('jiaqi-started') === '1';

    if (validHash) {
      state.started = true;
      session.set('jiaqi-started', '1');
      hideIntroImmediately();
      goTo(validHash, { sound: false, scroll: false, fromStart: true });
    } else if (alreadyStarted) {
      state.started = true;
      hideIntroImmediately();
      goTo('education', { sound: false, scroll: false, fromStart: true, updateHash: false });
    } else {
      document.body.dataset.screen = 'intro';
      intro.hidden = false;
      app.setAttribute('aria-hidden', 'true');
      goTo('education', { sound: false, scroll: false, updateHash: false });
    }
  }

  init();
})();
