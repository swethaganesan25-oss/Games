(() => {
  'use strict';

  /* =========================================================
     1. CONSTANTS, PALETTE & DATA DEFINITIONS
     ========================================================= */
  const PALETTE = {
    forestGreen: '#174D32',
    leafGreen: '#65B84B',
    freshMint: '#B7E4C7',
    earthBrown: '#80552F',
    warmSoil: '#B7834F',
    cream: '#FFF5DC',
    goldenYellow: '#F4C95D',
    danger: '#D9534F'
  };

  const STATES = {
    MENU: 'MENU',
    LEVEL_SELECT: 'LEVEL_SELECT',
    HOW_TO_PLAY: 'HOW_TO_PLAY',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    GAME_OVER: 'GAME_OVER'
  };

  const STATIONS_DEF = [
    {
      id: 'green',
      keyHint: '1',
      title: 'GREEN / FRESH',
      subtitle: 'Fresh scraps & leaves',
      accent: '#65B84B',
      glow: 'rgba(101, 184, 75, 0.55)',
      badgeBg: '#E7F8EC',
      imgSrc: 'assets/compost-bins/bin-green.svg'
    },
    {
      id: 'brown',
      keyHint: '2',
      title: 'BROWN / DRY',
      subtitle: 'Dry twigs, paper & leaves',
      accent: '#B7834F',
      glow: 'rgba(183, 131, 79, 0.55)',
      badgeBg: '#FAF0E2',
      imgSrc: 'assets/compost-bins/bin-brown.svg'
    },
    {
      id: 'finished',
      keyHint: '3',
      title: 'FINISHED COMPOST',
      subtitle: 'Dark rich humus soil',
      accent: '#F4C95D',
      glow: 'rgba(244, 201, 93, 0.6)',
      badgeBg: '#FFF6DC',
      imgSrc: 'assets/compost-bins/bin-finished.svg'
    }
  ];

  const MATERIALS = [
    {
      id: 'veggie-scraps',
      name: 'Vegetable Scraps',
      category: 'green',
      clue: 'Moist nitrogen-rich kitchen veggies',
      imgSrc: 'assets/materials/veggie-scraps.svg'
    },
    {
      id: 'fruit-peels',
      name: 'Fruit Peels',
      category: 'green',
      clue: 'Fresh banana & apple scraps',
      imgSrc: 'assets/materials/fruit-peels.svg'
    },
    {
      id: 'fresh-leaves',
      name: 'Fresh Leaves',
      category: 'green',
      clue: 'Lush moist green garden leaves',
      imgSrc: 'assets/materials/fresh-leaves.svg'
    },
    {
      id: 'grass-clippings',
      name: 'Grass Clippings',
      category: 'green',
      clue: 'Freshly cut green lawn grass',
      imgSrc: 'assets/materials/grass-clippings.svg'
    },
    {
      id: 'dry-leaves',
      name: 'Dry Leaves',
      category: 'brown',
      clue: 'Crispy fallen carbon-rich leaves',
      imgSrc: 'assets/materials/dry-leaves.svg'
    },
    {
      id: 'twigs',
      name: 'Woodland Twigs',
      category: 'brown',
      clue: 'Dry woody branches & sticks',
      imgSrc: 'assets/materials/twigs.svg'
    },
    {
      id: 'cardboard',
      name: 'Cardboard Scraps',
      category: 'brown',
      clue: 'Dry brown paper & corrugated box',
      imgSrc: 'assets/materials/cardboard.svg'
    },
    {
      id: 'sawdust',
      name: 'Sawdust',
      category: 'brown',
      clue: 'Dry fine wood shavings',
      imgSrc: 'assets/materials/sawdust.svg'
    },
    {
      id: 'dark-compost',
      name: 'Dark Rich Compost',
      category: 'finished',
      clue: 'Crumbly nutrient-rich dark humus',
      imgSrc: 'assets/materials/dark-compost.svg'
    },
    {
      id: 'mature-organic-matter',
      name: 'Mature Organic Matter',
      category: 'finished',
      clue: 'Fully cured living garden compost',
      imgSrc: 'assets/materials/mature-organic-matter.svg'
    }
  ];

  const LEVEL_CONFIGS = {
    1: {
      id: 1,
      name: '1 · Garden',
      fullName: "The Beginner's Garden",
      goal: 10,
      hasTimer: false,
      timeLimit: 0,
      wrongPenalty: 0,
      shiftStations: false,
      showClues: true
    },
    2: {
      id: 2,
      name: '2 · Forest',
      fullName: 'The Challenge Forest',
      goal: 15,
      hasTimer: true,
      timeLimit: 60,
      wrongPenalty: 30,
      shiftStations: true,
      showClues: false
    }
  };

  /* =========================================================
     2. SAVE DATA PERSISTENCE
     ========================================================= */
  const STORAGE_KEY = 'compost_master_save_v1';

  function loadSave() {
    const defaults = {
      level2Unlocked: false,
      bestScoreL1: 0,
      bestScoreL2: 0,
      starsL1: 0,
      starsL2: 0,
      soundEnabled: true
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      return { ...defaults, ...JSON.parse(raw) };
    } catch {
      return defaults;
    }
  }

  function persistSave(save) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  /* =========================================================
     3. ASSET PRELOADER
     ========================================================= */
  class AssetManager {
    constructor() {
      this.images = new Map();
    }

    preloadAll() {
      const paths = [
        'assets/characters/eco-idle.svg',
        'assets/characters/eco-happy.svg',
        'assets/characters/eco-sad.svg',
        'assets/effects/sparkle.svg',
        'assets/effects/leaf-particle.svg',
        'assets/effects/butterfly.svg',
        'assets/ui/star-filled.svg',
        'assets/ui/star-empty.svg',
        ...STATIONS_DEF.map(s => s.imgSrc),
        ...MATERIALS.map(m => m.imgSrc)
      ];
      paths.forEach(src => this.loadImage(src));
    }

    loadImage(src) {
      if (this.images.has(src)) return this.images.get(src);
      const img = new Image();
      img.src = src;
      this.images.set(src, img);
      return img;
    }

    get(src) {
      const img = this.images.get(src);
      if (img && img.complete && img.naturalWidth > 0) return img;
      return null;
    }
  }

  /* =========================================================
     4. AUDIO ENGINE (WAV SFX + WEB AUDIO NATURE LOOP)
     ========================================================= */
  class SoundManager {
    constructor(enabled) {
      this.enabled = enabled;
      this.ctx = null;
      this.musicTimer = null;
      this.musicStep = 0;
      this.sfxPaths = {
        click: 'assets/audio/click.wav',
        pickup: 'assets/audio/pickup.wav',
        correct: 'assets/audio/correct.wav',
        incorrect: 'assets/audio/incorrect.wav',
        warning: 'assets/audio/warning.wav',
        levelComplete: 'assets/audio/level-complete.wav',
        victory: 'assets/audio/victory.wav'
      };
      this.audioPool = {};
      Object.entries(this.sfxPaths).forEach(([key, src]) => {
        const audio = new Audio(src);
        audio.preload = 'auto';
        audio.volume = 0.55;
        this.audioPool[key] = audio;
      });
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.enabled && !this.musicTimer) {
        this.startMusicLoop();
      }
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
      if (!this.enabled) {
        this.stopMusicLoop();
      } else {
        this.unlock();
        this.startMusicLoop();
      }
    }

    playSfx(name) {
      if (!this.enabled) return;
      this.unlock();
      const base = this.audioPool[name];
      if (base) {
        try {
          const clone = base.cloneNode();
          clone.volume = name === 'click' ? 0.35 : 0.55;
          clone.play().catch(() => this.playSynthFallback(name));
          return;
        } catch {
          // Fall back to Web Audio synth
        }
      }
      this.playSynthFallback(name);
    }

    playTone(freq, duration, type = 'sine', gainVal = 0.08, delay = 0) {
      if (!this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playSynthFallback(name) {
      if (!this.ctx || !this.enabled) return;
      if (name === 'click') {
        this.playTone(660, 0.07, 'triangle', 0.07);
      } else if (name === 'pickup') {
        this.playTone(440, 0.06, 'sine', 0.07, 0);
        this.playTone(587.33, 0.08, 'sine', 0.07, 0.05);
      } else if (name === 'correct') {
        this.playTone(523.25, 0.1, 'triangle', 0.09, 0);
        this.playTone(659.25, 0.1, 'triangle', 0.09, 0.07);
        this.playTone(783.99, 0.18, 'triangle', 0.1, 0.14);
      } else if (name === 'incorrect') {
        this.playTone(240, 0.14, 'sawtooth', 0.05, 0);
        this.playTone(180, 0.22, 'sawtooth', 0.05, 0.12);
      } else if (name === 'warning') {
        this.playTone(880, 0.08, 'square', 0.04, 0);
      } else if (name === 'levelComplete' || name === 'victory') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this.playTone(f, 0.22, 'triangle', 0.09, i * 0.1);
        });
      }
    }

    startMusicLoop() {
      if (this.musicTimer || !this.enabled) return;
      // Gentle pentatonic kalimba nature melody (C major pentatonic)
      const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 440.0, 523.25, 392.0];
      const bass = [261.63, 0, 196.0, 0, 220.0, 0, 174.61, 0];
      this.musicTimer = setInterval(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
        const idx = this.musicStep % melody.length;
        const note = melody[idx];
        const b = bass[idx];
        if (note) this.playTone(note, 0.42, 'sine', 0.025);
        if (b) this.playTone(b, 0.65, 'triangle', 0.022);
        this.musicStep += 1;
      }, 520);
    }

    stopMusicLoop() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  /* =========================================================
     5. UTILITY HELPERS
     ========================================================= */
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  /* =========================================================
     6. MAIN GAME ENGINE
     ========================================================= */
  class CompostMasterGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;

      this.save = loadSave();
      this.assets = new AssetManager();
      this.assets.preloadAll();
      this.sound = new SoundManager(this.save.soundEnabled);

      this.state = STATES.MENU;
      this.currentLevel = 1;
      this.score = 0;
      this.sortedCount = 0;
      this.combo = 0;
      this.bestStreak = 0;
      this.mistakes = 0;
      this.timeLeft = 0;
      this.lastWarningSec = -1;
      this.itemSpawnTime = 0;
      this.globalTime = 0;

      // Dynamic shifting for Level 2
      this.shiftCooldown = 10;
      this.shiftWarningTimer = 0;
      this.shiftAnimProgress = 1;
      this.slotOrder = [0, 1, 2]; // Maps station index -> slot index (0,1,2)
      this.slotFromX = [0, 0, 0];

      // Stations state
      this.stations = STATIONS_DEF.map((def, i) => ({
        ...def,
        index: i,
        x: 0,
        y: 0,
        w: 140,
        h: 145,
        fillCount: 0,
        lidOpen: 0,
        hoverGlow: 0,
        feedbackGlow: 0,
        feedbackColor: PALETTE.leafGreen,
        shakeTimer: 0
      }));

      // Active draggable material + in-flight thrown material
      this.activeItem = null;
      this.thrownItem = null;
      this.materialDeck = [];
      this.dragging = false;
      this.dragOffsetX = 0;
      this.dragOffsetY = 0;
      this.dragTilt = 0;
      this.lastPointerX = 0;

      // Eco Character state
      this.eco = {
        x: 0,
        y: 0,
        targetX: 0,
        facing: 1,
        animState: 'idle', // idle | walk | run | pickup | throw | happy | sad
        stateTimer: 0,
        walkPhase: 0,
        blinkTimer: 2.5
      };

      // Ambient & FX entities
      this.leaves = [];
      this.butterflies = [];
      this.fireflies = [];
      this.particles = [];
      this.popups = [];
      this.clouds = [
        { x: 0.14, y: 0.12, s: 1.0, speed: 0.008 },
        { x: 0.52, y: 0.09, s: 1.25, speed: 0.005 },
        { x: 0.84, y: 0.16, s: 0.85, speed: 0.009 }
      ];

      this.toastTimer = null;
      this.lastFrame = performance.now();

      this.cacheDOM();
      this.bindEvents();
      this.handleResize();
      this.initAmbientEntities();
      this.syncSoundUI();
      this.refreshLevelSelectUI();
      this.setState(STATES.MENU);

      requestAnimationFrame(ts => this.loop(ts));
    }

    cacheDOM() {
      this.dom = {
        hud: document.getElementById('hud'),
        hudLevel: document.getElementById('hud-level'),
        hudScore: document.getElementById('hud-score'),
        hudSorted: document.getElementById('hud-sorted'),
        hudProgress: document.getElementById('hud-progress-fill'),
        hudTimer: document.getElementById('hud-timer'),
        hudTimerPill: document.getElementById('hud-timer-pill'),
        hudComboBadge: document.getElementById('hud-combo-badge'),
        hudComboText: document.getElementById('hud-combo-text'),
        toast: document.getElementById('feedback-toast'),

        screens: {
          [STATES.MENU]: document.getElementById('screen-menu'),
          [STATES.LEVEL_SELECT]: document.getElementById('screen-level-select'),
          [STATES.HOW_TO_PLAY]: document.getElementById('screen-how-to-play'),
          [STATES.PAUSED]: document.getElementById('screen-pause'),
          [STATES.LEVEL_COMPLETE]: document.getElementById('screen-victory'),
          [STATES.GAME_OVER]: document.getElementById('screen-gameover')
        },

        btnPlay: document.getElementById('btn-play'),
        btnLevelSelect: document.getElementById('btn-level-select'),
        btnHowToPlay: document.getElementById('btn-how-to-play'),
        btnMenuSound: document.getElementById('btn-menu-sound'),
        btnHudSound: document.getElementById('btn-hud-sound'),
        btnPauseSound: document.getElementById('btn-pause-sound'),
        btnPause: document.getElementById('btn-pause'),
        btnResume: document.getElementById('btn-resume'),
        btnRestartPause: document.getElementById('btn-restart-pause'),
        btnPauseMenu: document.getElementById('btn-pause-menu'),
        btnLevelsBack: document.getElementById('btn-levels-back'),
        btnHowToBack: document.getElementById('btn-howto-back'),

        cardLevel2: document.getElementById('card-level-2'),
        level2LockBadge: document.getElementById('level-2-lock-badge'),
        btnPlayLevel2: document.getElementById('btn-play-level-2'),
        starsL1: document.getElementById('stars-level-1'),
        starsL2: document.getElementById('stars-level-2'),
        bestL1: document.getElementById('best-level-1'),
        bestL2: document.getElementById('best-level-2'),

        victoryStars: document.getElementById('victory-stars'),
        victorySubtitle: document.getElementById('victory-subtitle'),
        victoryScore: document.getElementById('victory-score'),
        victorySorted: document.getElementById('victory-sorted'),
        victoryStreak: document.getElementById('victory-streak'),
        btnNextLevel: document.getElementById('btn-next-level'),
        btnReplayVictory: document.getElementById('btn-replay-victory'),
        btnMenuVictory: document.getElementById('btn-menu-victory'),

        gameoverScore: document.getElementById('gameover-score'),
        gameoverSorted: document.getElementById('gameover-sorted'),
        btnRetry: document.getElementById('btn-retry'),
        btnMenuGameover: document.getElementById('btn-menu-gameover'),

        soundIcons: [
          document.getElementById('menu-sound-icon'),
          document.getElementById('hud-sound-icon'),
          document.getElementById('pause-sound-icon')
        ],
        menuSoundLabel: document.getElementById('menu-sound-label'),
        pauseSoundLabel: document.getElementById('pause-sound-label')
      };
    }

    bindEvents() {
      window.addEventListener('resize', () => this.handleResize());

      const withClick = fn => () => {
        this.sound.playSfx('click');
        fn();
      };

      this.dom.btnPlay.addEventListener('click', withClick(() => this.startLevel(1)));
      this.dom.btnLevelSelect.addEventListener('click', withClick(() => {
        this.refreshLevelSelectUI();
        this.setState(STATES.LEVEL_SELECT);
      }));
      this.dom.btnHowToPlay.addEventListener('click', withClick(() => this.setState(STATES.HOW_TO_PLAY)));
      this.dom.btnLevelsBack.addEventListener('click', withClick(() => this.setState(STATES.MENU)));
      this.dom.btnHowToBack.addEventListener('click', withClick(() => this.setState(STATES.MENU)));

      document.querySelectorAll('.play-level-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const lvl = Number(btn.dataset.level);
          if (lvl === 2 && !this.save.level2Unlocked) return;
          this.sound.playSfx('click');
          this.startLevel(lvl);
        });
      });

      const toggleSound = () => {
        this.sound.setEnabled(!this.sound.enabled);
        this.save.soundEnabled = this.sound.enabled;
        persistSave(this.save);
        this.syncSoundUI();
        if (this.sound.enabled) this.sound.playSfx('click');
      };
      this.dom.btnMenuSound.addEventListener('click', toggleSound);
      this.dom.btnHudSound.addEventListener('click', toggleSound);
      this.dom.btnPauseSound.addEventListener('click', toggleSound);

      this.dom.btnPause.addEventListener('click', withClick(() => this.pauseGame()));
      this.dom.btnResume.addEventListener('click', withClick(() => this.resumeGame()));
      this.dom.btnRestartPause.addEventListener('click', withClick(() => this.startLevel(this.currentLevel)));
      this.dom.btnPauseMenu.addEventListener('click', withClick(() => this.setState(STATES.MENU)));

      this.dom.btnNextLevel.addEventListener('click', withClick(() => {
        if (this.currentLevel === 1) {
          this.startLevel(2);
        } else {
          this.setState(STATES.LEVEL_SELECT);
        }
      }));
      this.dom.btnReplayVictory.addEventListener('click', withClick(() => this.startLevel(this.currentLevel)));
      this.dom.btnMenuVictory.addEventListener('click', withClick(() => this.setState(STATES.MENU)));

      this.dom.btnRetry.addEventListener('click', withClick(() => this.startLevel(this.currentLevel)));
      this.dom.btnMenuGameover.addEventListener('click', withClick(() => this.setState(STATES.MENU)));

      // Canvas Pointer Controls (Mouse + Touch)
      this.canvas.addEventListener('pointerdown', e => this.onPointerDown(e));
      window.addEventListener('pointermove', e => this.onPointerMove(e));
      window.addEventListener('pointerup', e => this.onPointerUp(e));
      window.addEventListener('pointercancel', e => this.onPointerUp(e));

      // Keyboard Shortcuts (1/2/3 sort, P/Escape pause)
      window.addEventListener('keydown', e => this.onKeyDown(e));
    }

    handleResize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.layoutEntities();
    }

    layoutEntities() {
      const compact = this.width < 700;
      const binW = clamp(this.width * (compact ? 0.25 : 0.145), 94, 162);
      const binH = binW * 1.02;
      const stationY = this.height * (compact ? 0.41 : 0.44);

      this.stations.forEach((st, idx) => {
        st.w = binW;
        st.h = binH;
        st.y = stationY;
        const slot = this.slotOrder[idx];
        const targetX = this.getSlotX(slot);
        if (this.shiftAnimProgress >= 1) {
          st.x = targetX;
        }
      });

      this.pedestal = {
        x: this.width * 0.5,
        y: this.height * (compact ? 0.78 : 0.77),
        r: clamp(this.width * (compact ? 0.13 : 0.075), 54, 82)
      };

      this.eco.y = this.height * (compact ? 0.64 : 0.67);
      if (!this.eco.x) {
        this.eco.x = this.width * 0.16;
        this.eco.targetX = this.eco.x;
      } else {
        this.eco.x = clamp(this.eco.x, 60, this.width - 60);
        this.eco.targetX = clamp(this.eco.targetX, 60, this.width - 60);
      }

      if (this.activeItem && !this.dragging) {
        this.activeItem.x = this.pedestal.x;
        this.activeItem.y = this.pedestal.y - 16;
        this.activeItem.homeX = this.pedestal.x;
        this.activeItem.homeY = this.pedestal.y - 16;
      }
    }

    getSlotX(slotIdx) {
      const spread = this.width < 700 ? 0.30 : 0.24;
      const centers = [0.5 - spread, 0.5, 0.5 + spread];
      return this.width * centers[slotIdx];
    }

    initAmbientEntities() {
      this.leaves = Array.from({ length: 14 }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: 14 + Math.random() * 20,
        vy: 16 + Math.random() * 24,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 2.2,
        size: 16 + Math.random() * 14,
        swayPhase: Math.random() * Math.PI * 2,
        tint: Math.random() > 0.35 ? '#65B84B' : '#F4C95D'
      }));

      this.butterflies = Array.from({ length: 4 }, (_, i) => ({
        x: this.width * (0.2 + i * 0.2),
        y: this.height * (0.25 + (i % 2) * 0.14),
        phase: i * 1.7,
        speed: 0.7 + Math.random() * 0.5,
        wingColor: i % 2 === 0 ? '#F4C95D' : '#B7E4C7'
      }));

      this.fireflies = Array.from({ length: 18 }, () => ({
        x: Math.random() * this.width,
        y: this.height * (0.15 + Math.random() * 0.65),
        phase: Math.random() * Math.PI * 2,
        radius: 2 + Math.random() * 2.5
      }));
    }

    /* =========================================================
       7. STATE & UI MANAGEMENT
       ========================================================= */
    setState(newState) {
      this.state = newState;

      Object.entries(this.dom.screens).forEach(([key, el]) => {
        if (el) el.classList.toggle('hidden', key !== newState);
      });

      const showHud = newState === STATES.PLAYING || newState === STATES.PAUSED;
      this.dom.hud.classList.toggle('hidden', !showHud);

      if (newState === STATES.MENU) {
        this.hideToast();
        this.eco.animState = 'idle';
        this.eco.targetX = this.width * 0.2;
      }
    }

    syncSoundUI() {
      const on = this.sound.enabled;
      const iconPath = on ? 'assets/ui/sound-on.svg' : 'assets/ui/sound-off.svg';
      this.dom.soundIcons.forEach(img => {
        if (img) img.src = iconPath;
      });
      if (this.dom.menuSoundLabel) this.dom.menuSoundLabel.textContent = on ? 'SOUND: ON' : 'SOUND: OFF';
      if (this.dom.pauseSoundLabel) this.dom.pauseSoundLabel.textContent = on ? 'SOUND: ON' : 'SOUND: OFF';
    }

    renderStarsHTML(count, total = 3) {
      let html = '';
      for (let i = 0; i < total; i++) {
        const src = i < count ? 'assets/ui/star-filled.svg' : 'assets/ui/star-empty.svg';
        html += `<img src="${src}" alt="${i < count ? 'Star' : 'Empty star'}" />`;
      }
      return html;
    }

    refreshLevelSelectUI() {
      this.dom.starsL1.innerHTML = this.renderStarsHTML(this.save.starsL1);
      this.dom.bestL1.textContent = this.save.bestScoreL1 > 0 ? `Best: ${this.save.bestScoreL1}` : 'Best: —';

      this.dom.starsL2.innerHTML = this.renderStarsHTML(this.save.starsL2);
      this.dom.bestL2.textContent = this.save.bestScoreL2 > 0 ? `Best: ${this.save.bestScoreL2}` : 'Best: —';

      const unlocked = this.save.level2Unlocked;
      this.dom.cardLevel2.classList.toggle('locked', !unlocked);
      this.dom.cardLevel2.classList.toggle('unlocked', unlocked);
      this.dom.level2LockBadge.classList.toggle('hidden', unlocked);
      this.dom.btnPlayLevel2.disabled = !unlocked;
      this.dom.btnPlayLevel2.textContent = unlocked ? 'PLAY LEVEL 2' : 'LOCKED';
    }

    showToast(message, type = 'info', duration = 2200) {
      clearTimeout(this.toastTimer);
      this.dom.toast.textContent = message;
      this.dom.toast.className = `feedback-toast ${type}`;
      this.toastTimer = setTimeout(() => this.hideToast(), duration);
    }

    hideToast() {
      clearTimeout(this.toastTimer);
      this.dom.toast.classList.add('hidden');
    }

    /* =========================================================
       8. LEVEL START, RESET & GAMEPLAY FLOW
       ========================================================= */
    startLevel(levelId) {
      this.sound.unlock();
      this.currentLevel = levelId;
      const cfg = LEVEL_CONFIGS[levelId];

      this.score = 0;
      this.sortedCount = 0;
      this.combo = 0;
      this.bestStreak = 0;
      this.mistakes = 0;
      this.timeLeft = cfg.timeLimit;
      this.lastWarningSec = -1;
      this.dragging = false;
      this.thrownItem = null;
      this.activeItem = null;
      this.particles = [];
      this.popups = [];

      // Reset station positions & fills
      this.slotOrder = [0, 1, 2];
      this.shiftCooldown = 9;
      this.shiftWarningTimer = 0;
      this.shiftAnimProgress = 1;
      this.stations.forEach(st => {
        st.fillCount = 0;
        st.lidOpen = 0;
        st.hoverGlow = 0;
        st.feedbackGlow = 0;
        st.shakeTimer = 0;
      });
      this.layoutEntities();

      // Reset Eco near the sorting pedestal
      this.eco.x = this.width * 0.22;
      this.eco.targetX = this.width * 0.28;
      this.eco.facing = 1;
      this.eco.animState = 'idle';
      this.eco.stateTimer = 0;

      // Build balanced randomized material deck
      this.materialDeck = this.buildMaterialDeck(cfg.goal);
      this.spawnNextMaterial();
      this.updateHUD();
      this.setState(STATES.PLAYING);

      if (levelId === 1) {
        this.showToast("Drag each organic item into its matching compost bin!", 'info', 3000);
      } else {
        this.showToast("Sort 15 items in 60s! Watch out for shifting bins!", 'info', 3000);
      }
    }

    buildMaterialDeck(goalCount) {
      // Ensure every category is well-represented, then shuffle
      const deck = [];
      const shuffledBase = [...MATERIALS].sort(() => Math.random() - 0.5);
      while (deck.length < goalCount + 6) {
        const batch = [...shuffledBase].sort(() => Math.random() - 0.5);
        deck.push(...batch);
      }
      return deck.slice(0, goalCount + 6);
    }

    spawnNextMaterial() {
      if (this.materialDeck.length === 0) {
        this.materialDeck = this.buildMaterialDeck(8);
      }
      const mat = this.materialDeck.shift();
      this.activeItem = {
        ...mat,
        x: this.pedestal.x,
        y: this.pedestal.y - 16,
        homeX: this.pedestal.x,
        homeY: this.pedestal.y - 16,
        scale: 0.2,
        targetScale: 1,
        shakeTimer: 0
      };
      this.itemSpawnTime = performance.now();
    }

    pauseGame() {
      if (this.state !== STATES.PLAYING) return;
      this.dragging = false;
      this.canvas.classList.remove('dragging');
      this.setState(STATES.PAUSED);
    }

    resumeGame() {
      if (this.state !== STATES.PAUSED) return;
      this.lastFrame = performance.now();
      this.setState(STATES.PLAYING);
    }

    updateHUD() {
      const cfg = LEVEL_CONFIGS[this.currentLevel];
      this.dom.hudLevel.textContent = cfg.name;
      this.dom.hudScore.textContent = this.score.toLocaleString();
      this.dom.hudSorted.textContent = `${this.sortedCount} / ${cfg.goal}`;

      const pct = clamp((this.sortedCount / cfg.goal) * 100, 0, 100);
      this.dom.hudProgress.style.width = `${pct}%`;

      if (cfg.hasTimer) {
        const secs = Math.max(0, Math.ceil(this.timeLeft));
        this.dom.hudTimer.textContent = `${secs}s`;
        this.dom.hudTimerPill.classList.toggle('warning', secs <= 10);
      } else {
        this.dom.hudTimer.textContent = 'Relaxed';
        this.dom.hudTimerPill.classList.remove('warning');
      }

      if (this.combo >= 2) {
        const mult = Math.min(4, 1 + Math.floor(this.combo / 2));
        this.dom.hudComboBadge.classList.remove('hidden');
        this.dom.hudComboText.textContent = `x${mult} STREAK (${this.combo})`;
      } else {
        this.dom.hudComboBadge.classList.add('hidden');
      }
    }

    /* =========================================================
       9. INPUT HANDLING (MOUSE, TOUCH & KEYBOARD)
       ========================================================= */
    getCanvasCoords(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    onPointerDown(e) {
      this.sound.unlock();
      if (this.state !== STATES.PLAYING || !this.activeItem || this.thrownItem) return;

      const pos = this.getCanvasCoords(e);
      const hitRadius = this.pedestal.r * 1.15;
      const dx = pos.x - this.activeItem.x;
      const dy = pos.y - this.activeItem.y;

      if (Math.hypot(dx, dy) <= hitRadius) {
        this.dragging = true;
        this.dragOffsetX = dx;
        this.dragOffsetY = dy;
        this.lastPointerX = pos.x;
        this.activeItem.targetScale = 1.18;
        this.canvas.classList.add('dragging');
        this.sound.playSfx('pickup');

        // Eco picks up / reaches out!
        this.eco.animState = 'pickup';
        this.eco.stateTimer = 0.35;
        this.eco.targetX = clamp(this.pedestal.x - this.pedestal.r - 55, 70, this.width - 70);
        this.eco.facing = this.pedestal.x >= this.eco.x ? 1 : -1;
      }
    }

    onPointerMove(e) {
      if (!this.dragging || this.state !== STATES.PLAYING || !this.activeItem) return;
      const pos = this.getCanvasCoords(e);
      const vx = pos.x - this.lastPointerX;
      this.lastPointerX = pos.x;
      this.dragTilt = clamp(vx * 0.018, -0.35, 0.35);

      this.activeItem.x = clamp(pos.x - this.dragOffsetX, 40, this.width - 40);
      this.activeItem.y = clamp(pos.y - this.dragOffsetY, 60, this.height - 40);

      // Eco tracks towards the carried material
      this.eco.targetX = clamp(this.activeItem.x * 0.72 + this.width * 0.14, 70, this.width - 70);
      this.eco.facing = this.activeItem.x >= this.eco.x ? 1 : -1;
    }

    onPointerUp() {
      if (!this.dragging) return;
      this.dragging = false;
      this.dragTilt = 0;
      this.canvas.classList.remove('dragging');
      if (!this.activeItem) return;

      const hovered = this.findHoveredStation(this.activeItem.x, this.activeItem.y);
      if (hovered) {
        this.launchThrowToStation(hovered);
      } else {
        this.activeItem.targetScale = 1;
      }
    }

    onKeyDown(e) {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (this.state === STATES.PLAYING) this.pauseGame();
        else if (this.state === STATES.PAUSED) this.resumeGame();
        return;
      }

      if (this.state !== STATES.PLAYING || !this.activeItem || this.thrownItem || this.dragging) return;
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        const target = this.stations[idx];
        if (target) {
          this.sound.playSfx('pickup');
          this.launchThrowToStation(target);
        }
      }
    }

    findHoveredStation(x, y) {
      for (const st of this.stations) {
        const halfW = st.w * 0.62;
        const halfH = st.h * 0.68;
        if (Math.abs(x - st.x) <= halfW && Math.abs(y - st.y) <= halfH) {
          return st;
        }
      }
      return null;
    }

    launchThrowToStation(station) {
      const item = this.activeItem;
      this.activeItem = null;
      this.thrownItem = {
        ...item,
        startX: item.x,
        startY: item.y,
        targetStation: station,
        progress: 0,
        duration: 0.28
      };

      this.eco.animState = 'throw';
      this.eco.stateTimer = 0.42;
      this.eco.targetX = clamp(station.x - 95, 70, this.width - 70);
      this.eco.facing = station.x >= this.eco.x ? 1 : -1;
    }

    resolveSort(item, station) {
      const cfg = LEVEL_CONFIGS[this.currentLevel];
      const isCorrect = item.category === station.id;

      if (isCorrect) {
        this.sortedCount += 1;
        this.combo += 1;
        this.bestStreak = Math.max(this.bestStreak, this.combo);
        station.fillCount += 1;

        const elapsedSec = (performance.now() - this.itemSpawnTime) / 1000;
        const mult = Math.min(4, 1 + Math.floor((this.combo - 1) / 2));
        const basePoints = 100 * mult;
        const speedBonus = (this.currentLevel === 2 && elapsedSec <= 2.8) ? 50 : 0;
        const totalGain = basePoints + speedBonus;
        this.score += totalGain;

        let timeBonusNote = '';
        if (cfg.hasTimer && this.combo > 0 && this.combo % 3 === 0) {
          this.timeLeft = Math.min(cfg.timeLimit + 10, this.timeLeft + 2);
          timeBonusNote = ' +2s!';
        }

        station.feedbackColor = PALETTE.leafGreen;
        station.feedbackGlow = 1;
        this.sound.playSfx('correct');

        this.eco.animState = 'happy';
        this.eco.stateTimer = 0.7;

        this.spawnBurst(station.x, station.y - station.h * 0.2, '#65B84B', '#F4C95D', 18);
        this.addPopup(station.x, station.y - station.h * 0.52, `+${totalGain}${speedBonus ? ' FAST!' : ''}${timeBonusNote}`, '#174D32', '#B7E4C7');

        if (this.combo >= 3) {
          this.showToast(`Awesome! ${this.combo}x Streak — ${item.name} sorted!`, 'success', 1600);
        }

        this.updateHUD();

        if (this.sortedCount >= cfg.goal) {
          this.completeLevel();
        } else {
          this.spawnNextMaterial();
        }
      } else {
        this.combo = 0;
        this.mistakes += 1;
        if (cfg.wrongPenalty > 0) {
          this.score = Math.max(0, this.score - cfg.wrongPenalty);
          this.addPopup(station.x, station.y - station.h * 0.5, `-${cfg.wrongPenalty}`, '#8F1F1B', '#FFE2DF');
        } else {
          this.addPopup(station.x, station.y - station.h * 0.5, 'Try Again!', '#8F1F1B', '#FFE2DF');
        }

        station.feedbackColor = PALETTE.danger;
        station.feedbackGlow = 1;
        station.shakeTimer = 0.42;
        this.sound.playSfx('incorrect');

        this.eco.animState = 'sad';
        this.eco.stateTimer = 0.65;

        const correctStation = STATIONS_DEF.find(s => s.id === item.category);
        this.showToast(`Oops! ${item.name} belongs in ${correctStation.title}!`, 'error', 2400);

        // Return item smoothly to pedestal so player learns and retries
        this.activeItem = {
          ...item,
          x: this.pedestal.x,
          y: this.pedestal.y - 16,
          homeX: this.pedestal.x,
          homeY: this.pedestal.y - 16,
          scale: 0.75,
          targetScale: 1,
          shakeTimer: 0.35
        };
        this.itemSpawnTime = performance.now();
        this.updateHUD();
      }
    }

    completeLevel() {
      const cfg = LEVEL_CONFIGS[this.currentLevel];
      let timeBonus = 0;
      if (cfg.hasTimer) {
        timeBonus = Math.round(this.timeLeft * 15);
        this.score += timeBonus;
      }

      // Compute 1-3 stars
      let stars = 3;
      if (this.mistakes >= 4) stars = 1;
      else if (this.mistakes >= 2) stars = 2;

      if (this.currentLevel === 1) {
        this.save.level2Unlocked = true;
        this.save.bestScoreL1 = Math.max(this.save.bestScoreL1, this.score);
        this.save.starsL1 = Math.max(this.save.starsL1, stars);
      } else {
        this.save.bestScoreL2 = Math.max(this.save.bestScoreL2, this.score);
        this.save.starsL2 = Math.max(this.save.starsL2, stars);
      }
      persistSave(this.save);
      this.refreshLevelSelectUI();

      this.eco.animState = 'happy';
      this.eco.stateTimer = 99;
      this.spawnBurst(this.width * 0.5, this.height * 0.4, '#F4C95D', '#65B84B', 42);
      this.sound.playSfx(this.currentLevel === 2 ? 'victory' : 'levelComplete');

      this.dom.victoryStars.innerHTML = this.renderStarsHTML(stars);
      this.dom.victoryScore.textContent = this.score.toLocaleString();
      this.dom.victorySorted.textContent = `${this.sortedCount} / ${cfg.goal}`;
      this.dom.victoryStreak.textContent = `x${Math.max(1, this.bestStreak)}`;

      if (this.currentLevel === 1) {
        this.dom.victorySubtitle.textContent = 'Level 2: The Challenge Forest is now unlocked!';
        this.dom.btnNextLevel.textContent = 'NEXT LEVEL';
      } else {
        this.dom.victorySubtitle.textContent = `Time Bonus: +${timeBonus} pts! You are a true Compost Master!`;
        this.dom.btnNextLevel.textContent = 'CHOOSE LEVEL';
      }

      this.hideToast();
      this.setState(STATES.LEVEL_COMPLETE);
    }

    triggerGameOver() {
      const cfg = LEVEL_CONFIGS[this.currentLevel];
      this.dragging = false;
      this.canvas.classList.remove('dragging');
      this.eco.animState = 'sad';
      this.eco.stateTimer = 99;
      this.sound.playSfx('incorrect');

      this.dom.gameoverScore.textContent = this.score.toLocaleString();
      this.dom.gameoverSorted.textContent = `${this.sortedCount} / ${cfg.goal}`;
      this.hideToast();
      this.setState(STATES.GAME_OVER);
    }

    /* =========================================================
       10. UPDATE LOOP
       ========================================================= */
    loop(ts) {
      const dt = Math.min(0.05, (ts - this.lastFrame) / 1000);
      this.lastFrame = ts;
      this.update(dt);
      this.render();
      requestAnimationFrame(nextTs => this.loop(nextTs));
    }

    update(dt) {
      this.globalTime += dt;

      // Ambient clouds, leaves, butterflies, fireflies
      this.clouds.forEach(c => {
        c.x += c.speed * dt;
        if (c.x > 1.15) c.x = -0.15;
      });

      this.leaves.forEach(lf => {
        lf.x += (lf.vx + Math.sin(this.globalTime * 1.4 + lf.swayPhase) * 14) * dt;
        lf.y += lf.vy * dt;
        lf.rot += lf.vRot * dt;
        if (lf.y > this.height + 30 || lf.x > this.width + 40) {
          lf.y = -25;
          lf.x = Math.random() * this.width * 0.85;
        }
      });

      this.butterflies.forEach(bf => {
        bf.phase += bf.speed * dt;
        bf.x += Math.cos(bf.phase * 0.8) * 32 * dt;
        bf.y += Math.sin(bf.phase * 1.6) * 20 * dt;
        if (bf.x < 40) bf.x = 40;
        if (bf.x > this.width - 40) bf.x = this.width - 40;
      });

      // Particles & popups continue animating smoothly
      this.particles = this.particles.filter(p => {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.rot += p.vRot * dt;
        return p.life > 0;
      });

      this.popups = this.popups.filter(pop => {
        pop.life -= dt;
        pop.y -= 42 * dt;
        return pop.life > 0;
      });

      // Eco blink & movement interpolation
      this.eco.blinkTimer -= dt;
      if (this.eco.blinkTimer <= -0.12) {
        this.eco.blinkTimer = 2.4 + Math.random() * 2.4;
      }

      const distToTarget = this.eco.targetX - this.eco.x;
      if (Math.abs(distToTarget) > 3) {
        const speed = this.currentLevel === 2 ? 260 : 185;
        const step = Math.sign(distToTarget) * Math.min(Math.abs(distToTarget), speed * dt);
        this.eco.x += step;
        this.eco.facing = distToTarget > 0 ? 1 : -1;
        this.eco.walkPhase += dt * (this.currentLevel === 2 ? 14 : 10);
        if (this.eco.stateTimer <= 0) {
          this.eco.animState = this.currentLevel === 2 ? 'run' : 'walk';
        }
      } else if (this.eco.stateTimer <= 0 && this.state === STATES.PLAYING) {
        this.eco.animState = 'idle';
      }

      if (this.eco.stateTimer > 0 && this.state === STATES.PLAYING) {
        this.eco.stateTimer -= dt;
        if (this.eco.stateTimer <= 0 && Math.abs(distToTarget) <= 3) {
          this.eco.animState = 'idle';
        }
      }

      if (this.state !== STATES.PLAYING) return;

      const cfg = LEVEL_CONFIGS[this.currentLevel];

      // Level 2 Timer
      if (cfg.hasTimer) {
        this.timeLeft -= dt;
        const ceilSec = Math.ceil(this.timeLeft);
        if (ceilSec <= 10 && ceilSec > 0 && ceilSec !== this.lastWarningSec) {
          this.lastWarningSec = ceilSec;
          this.sound.playSfx('warning');
        }
        this.updateHUD();
        if (this.timeLeft <= 0) {
          this.timeLeft = 0;
          this.updateHUD();
          this.triggerGameOver();
          return;
        }
      }

      // Level 2 Shifting Stations
      if (cfg.shiftStations && !this.thrownItem) {
        if (this.shiftAnimProgress < 1) {
          this.shiftAnimProgress = Math.min(1, this.shiftAnimProgress + dt / 0.85);
          const eased = easeInOutCubic(this.shiftAnimProgress);
          this.stations.forEach((st, idx) => {
            const targetX = this.getSlotX(this.slotOrder[idx]);
            st.x = lerp(this.slotFromX[idx], targetX, eased);
          });
        } else if (this.shiftWarningTimer > 0) {
          this.shiftWarningTimer -= dt;
          if (this.shiftWarningTimer <= 0) {
            this.triggerStationShift();
          }
        } else {
          this.shiftCooldown -= dt;
          if (this.shiftCooldown <= 0) {
            this.shiftWarningTimer = 1.3;
            this.showToast('Forest breeze! Compost stations shifting!', 'info', 1600);
          }
        }
      }

      // Station hover, lid & feedback timers
      const hoverStation = this.dragging && this.activeItem
        ? this.findHoveredStation(this.activeItem.x, this.activeItem.y)
        : null;

      this.stations.forEach(st => {
        const isHovered = hoverStation === st;
        st.hoverGlow = lerp(st.hoverGlow, isHovered ? 1 : 0, Math.min(1, dt * 12));
        st.lidOpen = lerp(st.lidOpen, isHovered ? 1 : 0, Math.min(1, dt * 10));
        if (st.feedbackGlow > 0) st.feedbackGlow = Math.max(0, st.feedbackGlow - dt * 2.2);
        if (st.shakeTimer > 0) st.shakeTimer = Math.max(0, st.shakeTimer - dt);
      });

      // Active material spring interpolation
      if (this.activeItem) {
        this.activeItem.scale = lerp(this.activeItem.scale, this.activeItem.targetScale, Math.min(1, dt * 14));
        if (this.activeItem.shakeTimer > 0) {
          this.activeItem.shakeTimer = Math.max(0, this.activeItem.shakeTimer - dt);
        }
        if (!this.dragging) {
          this.activeItem.x = lerp(this.activeItem.x, this.activeItem.homeX, Math.min(1, dt * 12));
          this.activeItem.y = lerp(this.activeItem.y, this.activeItem.homeY, Math.min(1, dt * 12));
        }
      }

      // In-flight thrown material arc
      if (this.thrownItem) {
        this.thrownItem.progress += dt / this.thrownItem.duration;
        const p = Math.min(1, this.thrownItem.progress);
        const st = this.thrownItem.targetStation;
        const arcHeight = -95 * Math.sin(p * Math.PI);
        this.thrownItem.x = lerp(this.thrownItem.startX, st.x, p);
        this.thrownItem.y = lerp(this.thrownItem.startY, st.y - st.h * 0.15, p) + arcHeight;
        this.thrownItem.scale = lerp(1.08, 0.55, p);

        if (p >= 1) {
          const finishedItem = this.thrownItem;
          this.thrownItem = null;
          this.resolveSort(finishedItem, finishedItem.targetStation);
        }
      }
    }

    triggerStationShift() {
      const permutations = [
        [1, 2, 0],
        [2, 0, 1],
        [0, 2, 1],
        [2, 1, 0],
        [1, 0, 2]
      ];
      const candidates = permutations.filter(
        perm => perm.some((v, idx) => v !== this.slotOrder[idx])
      );
      this.slotFromX = this.stations.map(st => st.x);
      this.slotOrder = candidates[Math.floor(Math.random() * candidates.length)];
      this.shiftAnimProgress = 0;
      this.shiftCooldown = 9.5;
    }

    spawnBurst(x, y, c1, c2, count = 18) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 90 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          size: 5 + Math.random() * 7,
          color: i % 2 === 0 ? c1 : c2,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 8,
          life: 0.65 + Math.random() * 0.45,
          maxLife: 1.1,
          shape: i % 3 === 0 ? 'leaf' : 'sparkle'
        });
      }
    }

    addPopup(x, y, text, color, bg) {
      this.popups.push({
        x,
        y,
        text,
        color,
        bg,
        life: 1.15,
        maxLife: 1.15
      });
    }

    /* =========================================================
       11. LAYERED 2D CANVAS RENDERER
       ========================================================= */
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      this.drawBackground(ctx, w, h);
      this.drawFloatingLeaves(ctx);
      this.drawButterflies(ctx);

      const inActiveGameplay =
        this.state === STATES.PLAYING ||
        this.state === STATES.PAUSED ||
        this.state === STATES.LEVEL_COMPLETE ||
        this.state === STATES.GAME_OVER;

      if (inActiveGameplay) {
        this.drawStations(ctx);
        this.drawPedestal(ctx);
        this.drawEco(ctx);
        this.drawMaterialItem(ctx, this.activeItem);
        this.drawMaterialItem(ctx, this.thrownItem);
      } else {
        // Show Eco gently breathing in the living menu forest
        this.drawEco(ctx, w * 0.14, h * 0.72);
      }

      this.drawParticles(ctx);
      this.drawPopups(ctx);
    }

    drawBackground(ctx, w, h) {
      const isL2 = this.currentLevel === 2 && this.state !== STATES.MENU;
      const urgent = isL2 && this.state === STATES.PLAYING && this.timeLeft <= 10;

      // 1. Sky Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
      if (isL2) {
        sky.addColorStop(0, urgent ? '#2B4C38' : '#174D32');
        sky.addColorStop(0.55, urgent ? '#6E7F53' : '#3E8B55');
        sky.addColorStop(1, urgent ? '#F4C95D' : '#B7E4C7');
      } else {
        sky.addColorStop(0, '#A8DFBF');
        sky.addColorStop(0.55, '#FFF5DC');
        sky.addColorStop(1, '#E1F3D2');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 2. Sun & Volumetric Light Rays
      const sunX = w * 0.82;
      const sunY = h * 0.16;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 150);
      sunGlow.addColorStop(0, '#FFF5DC');
      sunGlow.addColorStop(0.35, 'rgba(244, 201, 93, 0.55)');
      sunGlow.addColorStop(1, 'rgba(244, 201, 93, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 150, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = isL2 ? 0.14 : 0.18;
      ctx.fillStyle = '#FFF5DC';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const base = w * (0.25 + i * 0.25);
        ctx.moveTo(sunX - 30, sunY);
        ctx.lineTo(base - 90, h * 0.72);
        ctx.lineTo(base + 70, h * 0.72);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Soft Clouds
      ctx.save();
      ctx.fillStyle = isL2 ? 'rgba(183, 228, 199, 0.28)' : 'rgba(255, 255, 255, 0.72)';
      this.clouds.forEach(c => {
        const cx = c.x * w;
        const cy = c.y * h;
        const s = c.s * 34;
        ctx.beginPath();
        ctx.arc(cx, cy, s, 0, Math.PI * 2);
        ctx.arc(cx + s * 0.9, cy + 4, s * 0.78, 0, Math.PI * 2);
        ctx.arc(cx - s * 0.9, cy + 6, s * 0.72, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // 4. Distant Layered Forest Hills
      ctx.fillStyle = isL2 ? '#1E5A3A' : '#8CCF7E';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.56);
      ctx.quadraticCurveTo(w * 0.25, h * 0.44, w * 0.52, h * 0.53);
      ctx.quadraticCurveTo(w * 0.8, h * 0.6, w, h * 0.47);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // 5. Illustrated Midground Trees
      const treePositions = isL2
        ? [0.05, 0.14, 0.28, 0.42, 0.62, 0.78, 0.90, 0.96]
        : [0.06, 0.17, 0.83, 0.94];
      treePositions.forEach((px, idx) => {
        this.drawTree(ctx, w * px, h * 0.57, 0.82 + (idx % 3) * 0.14, isL2);
      });

      // 6. Lush Meadow Ground
      const grassGrad = ctx.createLinearGradient(0, h * 0.54, 0, h);
      grassGrad.addColorStop(0, isL2 ? '#4D9B45' : '#7AD15D');
      grassGrad.addColorStop(0.55, isL2 ? '#2B6E3D' : '#65B84B');
      grassGrad.addColorStop(1, '#174D32');
      ctx.fillStyle = grassGrad;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.58);
      ctx.quadraticCurveTo(w * 0.5, h * 0.52, w, h * 0.58);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Warm Composting Clearing Dirt Path
      ctx.save();
      ctx.fillStyle = isL2 ? 'rgba(128, 85, 47, 0.4)' : 'rgba(183, 131, 79, 0.36)';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.68, w * 0.39, h * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 7. Decorative Rocks, Grass Tufts & Colorful Flowers
      this.drawRock(ctx, w * 0.08, h * 0.86, 1.0);
      this.drawRock(ctx, w * 0.91, h * 0.84, 0.85);

      const flowerSpots = [
        [0.08, 0.72, '#F4C95D'],
        [0.14, 0.79, '#FFF5DC'],
        [0.24, 0.90, '#F28B82'],
        [0.78, 0.89, '#F4C95D'],
        [0.88, 0.74, '#FFF5DC'],
        [0.93, 0.88, '#B7E4C7']
      ];
      flowerSpots.forEach(([fx, fy, col], i) => {
        this.drawFlower(ctx, w * fx, h * fy, col, i);
      });

      // 8. Level 2 glowing forest motes
      if (isL2) {
        ctx.save();
        this.fireflies.forEach(ff => {
          const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.globalTime * 2.5 + ff.phase));
          ctx.fillStyle = `rgba(244, 201, 93, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(ff.x, ff.y + Math.sin(this.globalTime + ff.phase) * 8, ff.radius, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }
    }

    drawTree(ctx, x, baseY, scale, dark) {
      ctx.save();
      ctx.translate(x, baseY);
      ctx.scale(scale, scale);

      // Trunk
      ctx.fillStyle = dark ? '#5A381D' : '#80552F';
      ctx.strokeStyle = '#174D32';
      ctx.lineWidth = 3.5;
      drawRoundedRect(ctx, -16, -95, 32, 110, 8);
      ctx.fill();
      ctx.stroke();

      // Layered Leafy Crown
      const c1 = dark ? '#1E5B39' : '#479C35';
      const c2 = dark ? '#2D7B4D' : '#65B84B';
      const c3 = dark ? '#4DA565' : '#8CD27A';

      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(0, -135, 58, 0, Math.PI * 2);
      ctx.arc(-40, -108, 42, 0, Math.PI * 2);
      ctx.arc(40, -108, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(-10, -142, 44, 0, Math.PI * 2);
      ctx.arc(24, -124, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = c3;
      ctx.beginPath();
      ctx.arc(-18, -155, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawRock(ctx, x, y, scale) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = '#8F9B8E';
      ctx.strokeStyle = '#174D32';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-28, 12);
      ctx.quadraticCurveTo(-24, -16, 0, -16);
      ctx.quadraticCurveTo(26, -14, 30, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#B7C4B6';
      ctx.beginPath();
      ctx.ellipse(-6, -6, 10, 5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawFlower(ctx, x, y, petalColor, idx) {
      const sway = Math.sin(this.globalTime * 2 + idx) * 3;
      ctx.save();
      ctx.translate(x, y);

      // Stem
      ctx.strokeStyle = '#174D32';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.quadraticCurveTo(sway * 0.5, 8, sway, 0);
      ctx.stroke();

      // Petals
      ctx.translate(sway, 0);
      ctx.fillStyle = petalColor;
      for (let i = 0; i < 5; i++) {
        const ang = (Math.PI * 2 * i) / 5;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * 7, Math.sin(ang) * 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#174D32';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.fillStyle = '#F4C95D';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawFloatingLeaves(ctx) {
      this.leaves.forEach(lf => {
        ctx.save();
        ctx.translate(lf.x, lf.y);
        ctx.rotate(lf.rot);
        ctx.fillStyle = lf.tint;
        ctx.strokeStyle = '#174D32';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-lf.size * 0.5, lf.size * 0.3);
        ctx.quadraticCurveTo(-lf.size * 0.3, -lf.size * 0.4, lf.size * 0.5, -lf.size * 0.25);
        ctx.quadraticCurveTo(lf.size * 0.3, lf.size * 0.4, -lf.size * 0.5, lf.size * 0.3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }

    drawButterflies(ctx) {
      this.butterflies.forEach(bf => {
        const flap = 0.45 + 0.55 * Math.abs(Math.sin(this.globalTime * 11 + bf.phase));
        ctx.save();
        ctx.translate(bf.x, bf.y);
        ctx.scale(1, flap);
        ctx.fillStyle = bf.wingColor;
        ctx.strokeStyle = '#174D32';
        ctx.lineWidth = 1.8;

        ctx.beginPath();
        ctx.ellipse(-7, -4, 8, 6, -0.35, 0, Math.PI * 2);
        ctx.ellipse(7, -4, 8, 6, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#174D32';
        ctx.fillRect(-1.5, -7, 3, 14);
        ctx.restore();
      });
    }

    /* =========================================================
       12. WOODEN COMPOST STATIONS RENDERER
       ========================================================= */
    drawStations(ctx) {
      this.stations.forEach(st => {
        const shakeX = st.shakeTimer > 0 ? Math.sin(st.shakeTimer * 48) * 9 : 0;
        const cx = st.x + shakeX;
        const cy = st.y;

        ctx.save();
        ctx.translate(cx, cy);

        // Hover / Feedback Halo
        const glowAmt = Math.max(st.hoverGlow, st.feedbackGlow);
        if (glowAmt > 0.02) {
          ctx.save();
          ctx.globalAlpha = glowAmt * 0.72;
          ctx.fillStyle = st.feedbackGlow > st.hoverGlow ? st.feedbackColor : st.glow;
          ctx.beginPath();
          ctx.ellipse(0, 0, st.w * 0.64, st.h * 0.64, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Ground shadow
        ctx.fillStyle = 'rgba(23, 77, 50, 0.25)';
        ctx.beginPath();
        ctx.ellipse(0, st.h * 0.45, st.w * 0.46, 11, 0, 0, Math.PI * 2);
        ctx.fill();

        // Draw SVG bin sprite with slight scale pop on hover
        const popScale = 1 + st.hoverGlow * 0.08;
        ctx.save();
        ctx.scale(popScale, popScale);
        const binImg = this.assets.get(st.imgSrc);
        if (binImg) {
          ctx.drawImage(binImg, -st.w / 2, -st.h / 2 - st.lidOpen * 5, st.w, st.h);
        } else {
          ctx.fillStyle = st.accent;
          drawRoundedRect(ctx, -st.w * 0.42, -st.h * 0.38, st.w * 0.84, st.h * 0.78, 14);
          ctx.fill();
        }

        // Visual fill indicator bar on side of bin
        const maxShow = this.currentLevel === 1 ? 4 : 6;
        const fillRatio = clamp(st.fillCount / maxShow, 0, 1);
        if (fillRatio > 0) {
          const barW = st.w * 0.54;
          const barX = -barW / 2;
          const barY = st.h * 0.29;
          ctx.fillStyle = 'rgba(23, 77, 50, 0.55)';
          drawRoundedRect(ctx, barX, barY, barW, 8, 4);
          ctx.fill();
          ctx.fillStyle = st.accent;
          drawRoundedRect(ctx, barX + 1, barY + 1, Math.max(6, (barW - 2) * fillRatio), 6, 3);
          ctx.fill();
        }
        ctx.restore();

        // Station Plaque Label below bin
        const labelW = Math.max(st.w * 1.08, 128);
        const labelH = 38;
        const labelY = st.h * 0.50;
        ctx.fillStyle = st.badgeBg;
        ctx.strokeStyle = PALETTE.forestGreen;
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, -labelW / 2, labelY, labelW, labelH, 12);
        ctx.fill();
        ctx.stroke();

        // Key Hint Pill
        ctx.fillStyle = st.accent;
        drawRoundedRect(ctx, -labelW / 2 + 6, labelY + 7, 22, 22, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.forestGreen;
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.keyHint, -labelW / 2 + 17, labelY + 18.5);

        ctx.fillStyle = PALETTE.forestGreen;
        ctx.font = `700 ${this.width < 700 ? 11 : 12.5}px Fredoka, sans-serif`;
        ctx.fillText(st.title, 11, labelY + 19);

        ctx.restore();
      });
    }

    drawPedestal(ctx) {
      const { x, y, r } = this.pedestal;
      ctx.save();
      ctx.translate(x, y);

      // Shadow
      ctx.fillStyle = 'rgba(23, 77, 50, 0.26)';
      ctx.beginPath();
      ctx.ellipse(0, 26, r * 1.15, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wooden Sorting Tray
      ctx.fillStyle = '#80552F';
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 12, r * 1.08, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFF5DC';
      ctx.beginPath();
      ctx.ellipse(0, 6, r * 0.94, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    drawMaterialItem(ctx, item) {
      if (!item) return;
      const cfg = LEVEL_CONFIGS[this.currentLevel];
      const bob = this.dragging ? 0 : Math.sin(this.globalTime * 4) * 3.5;
      const shakeX = item.shakeTimer > 0 ? Math.sin(item.shakeTimer * 44) * 7 : 0;

      ctx.save();
      ctx.translate(item.x + shakeX, item.y + bob);
      ctx.rotate(this.dragging ? this.dragTilt : 0);
      ctx.scale(item.scale, item.scale);

      // Floating card backing
      const cardR = this.pedestal.r * 0.78;
      ctx.shadowColor = 'rgba(23, 77, 50, 0.28)';
      ctx.shadowBlur = this.dragging ? 18 : 10;
      ctx.shadowOffsetY = this.dragging ? 12 : 5;

      ctx.fillStyle = '#FFFDF5';
      ctx.strokeStyle = this.dragging ? PALETTE.goldenYellow : PALETTE.forestGreen;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, cardR, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.stroke();

      // Illustrated Material SVG
      const img = this.assets.get(item.imgSrc);
      const imgSize = cardR * 1.5;
      if (img) {
        ctx.drawImage(img, -imgSize / 2, -imgSize / 2, imgSize, imgSize);
      }

      // Label pill below item
      if (item === this.activeItem) {
        const pillW = Math.max(168, item.name.length * 9.5 + 28);
        const pillY = cardR + 12;
        ctx.fillStyle = PALETTE.cream;
        ctx.strokeStyle = PALETTE.forestGreen;
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, -pillW / 2, pillY, pillW, cfg.showClues ? 44 : 28, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = PALETTE.forestGreen;
        ctx.font = '700 14px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.name, 0, pillY + 14);

        if (cfg.showClues) {
          ctx.fillStyle = PALETTE.earthBrown;
          ctx.font = '700 11px Nunito, sans-serif';
          ctx.fillText(item.clue, 0, pillY + 31);
        }
      }

      ctx.restore();
    }

    /* =========================================================
       13. ECO CHARACTER ARTICULATED ANIMATOR
       ========================================================= */
    drawEco(ctx, overrideX = null, overrideY = null) {
      const ex = overrideX !== null ? overrideX : this.eco.x;
      const ey = overrideY !== null ? overrideY : this.eco.y;
      const st = this.eco.animState;
      const t = this.globalTime;

      const isMoving = st === 'walk' || st === 'run';
      const stride = isMoving ? Math.sin(this.eco.walkPhase) : 0;
      const bounce = st === 'happy'
        ? -Math.abs(Math.sin(t * 9)) * 18
        : isMoving
          ? -Math.abs(stride) * 6
          : Math.sin(t * 2.6) * 2.5;
      const breathScaleY = st === 'idle' ? 1 + Math.sin(t * 2.6) * 0.025 : 1;
      const scale = clamp(this.width / 1280, 0.72, 1.05);

      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(scale, scale);

      // Ground Shadow
      ctx.fillStyle = 'rgba(23, 77, 50, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 62, 34 - bounce * 0.35, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(0, bounce);
      ctx.scale(this.eco.facing, 1);
      if (st === 'run') ctx.rotate(0.08);
      if (st === 'sad') ctx.rotate(-0.05);

      // Small Environmental Backpack
      ctx.fillStyle = '#B7834F';
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 3.5;
      drawRoundedRect(ctx, -32, -16, 22, 38, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.freshMint;
      ctx.beginPath();
      ctx.arc(-21, 2, 5, 0, Math.PI * 2);
      ctx.fill();

      // Articulated Legs & Detailed Boots
      const legSwing = isMoving ? stride * 14 : (st === 'happy' ? 8 : 0);
      this.drawEcoLeg(ctx, -10 - legSwing * 0.6, 24, legSwing * 0.03);
      this.drawEcoLeg(ctx, 10 + legSwing * 0.6, 24, -legSwing * 0.03);

      // Back Arm
      const armWave = st === 'happy'
        ? -1.25 + Math.sin(t * 14) * 0.25
        : st === 'pickup'
          ? 0.75
          : st === 'throw'
            ? -0.95
            : isMoving
              ? -stride * 0.55
              : Math.sin(t * 2.2) * 0.08;
      this.drawEcoArm(ctx, 20, -10, armWave);

      // Tunic Body
      ctx.save();
      ctx.scale(1, breathScaleY);
      const tunicGrad = ctx.createLinearGradient(0, -18, 0, 32);
      tunicGrad.addColorStop(0, '#7AD15D');
      tunicGrad.addColorStop(1, '#174D32');
      ctx.fillStyle = tunicGrad;
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-20, -14);
      ctx.quadraticCurveTo(0, -20, 20, -14);
      ctx.lineTo(24, 28);
      ctx.quadraticCurveTo(0, 33, -24, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Leaf Collar & Belt
      ctx.fillStyle = PALETTE.freshMint;
      ctx.beginPath();
      ctx.moveTo(-14, -15);
      ctx.lineTo(0, -3);
      ctx.lineTo(14, -15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#80552F';
      drawRoundedRect(ctx, -23, 12, 46, 8, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.goldenYellow;
      drawRoundedRect(ctx, -6, 10, 12, 12, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Front Arm
      const frontArmAng = st === 'happy'
        ? -1.4 + Math.cos(t * 14) * 0.25
        : st === 'pickup'
          ? 0.9
          : st === 'throw'
            ? -1.25
            : isMoving
              ? stride * 0.55
              : -0.25;
      this.drawEcoArm(ctx, -18, -10, frontArmAng);

      // Head
      ctx.save();
      ctx.translate(0, st === 'sad' ? -36 : -40);
      ctx.fillStyle = '#FFE0C2';
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Hair & Leaf Cap Accessory
      ctx.fillStyle = '#5E3A1E';
      ctx.beginPath();
      ctx.arc(0, -4, 27, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#65B84B';
      ctx.beginPath();
      ctx.ellipse(0, -21, 18, 9, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Top Leaf Sprout
      const leafDroop = st === 'sad' ? 0.35 : Math.sin(t * 3.5) * 0.08;
      ctx.save();
      ctx.translate(0, -28);
      ctx.rotate(leafDroop);
      ctx.fillStyle = '#65B84B';
      ctx.beginPath();
      ctx.ellipse(-9, -6, 10, 5, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = st === 'happy' ? PALETTE.goldenYellow : PALETTE.freshMint;
      ctx.beginPath();
      ctx.ellipse(9, -7, 10, 5, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Expressive Eyes & Mouth
      const blinking = this.eco.blinkTimer < 0;
      if (st === 'happy') {
        ctx.strokeStyle = PALETTE.forestGreen;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-8, 0, 5, Math.PI, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(10, 0, 5, Math.PI, 0);
        ctx.stroke();
      } else if (blinking) {
        ctx.strokeStyle = PALETTE.forestGreen;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-13, 0); ctx.lineTo(-4, 0);
        ctx.moveTo(5, 0); ctx.lineTo(14, 0);
        ctx.stroke();
      } else {
        ctx.fillStyle = PALETTE.forestGreen;
        ctx.beginPath();
        ctx.ellipse(-8, -1, 4.2, 5.2, 0, 0, Math.PI * 2);
        ctx.ellipse(10, -1, 4.2, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-9.5, -3, 1.8, 0, Math.PI * 2);
        ctx.arc(8.5, -3, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rosy cheeks
      ctx.fillStyle = 'rgba(242, 139, 130, 0.5)';
      ctx.beginPath();
      ctx.ellipse(-15, 7, 4.5, 2.5, 0, 0, Math.PI * 2);
      ctx.ellipse(16, 7, 4.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Mouth
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (st === 'sad') {
        ctx.arc(1, 14, 6, Math.PI * 1.15, Math.PI * 1.85);
      } else if (st === 'happy') {
        ctx.fillStyle = '#D9534F';
        ctx.arc(1, 8, 7, 0, Math.PI);
        ctx.fill();
      } else {
        ctx.arc(1, 7, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      }
      ctx.stroke();

      ctx.restore();
      ctx.restore();
    }

    drawEcoLeg(ctx, x, y, rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = '#80552F';
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, -7, 0, 14, 24, 6);
      ctx.fill();
      ctx.stroke();
      // Boot
      ctx.fillStyle = '#5E3A1E';
      drawRoundedRect(ctx, -9, 20, 20, 13, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.goldenYellow;
      ctx.fillRect(-8, 29, 18, 3);
      ctx.restore();
    }

    drawEcoArm(ctx, x, y, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, 18);
      ctx.stroke();

      ctx.strokeStyle = '#65B84B';
      ctx.lineWidth = 6.5;
      ctx.stroke();

      // Detailed Glove
      ctx.fillStyle = PALETTE.freshMint;
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(15, 20, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    /* =========================================================
       14. PARTICLES & POPUPS
       ========================================================= */
    drawParticles(ctx) {
      this.particles.forEach(p => {
        const alpha = clamp(p.life / 0.5, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.shape === 'leaf') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.3, -p.size * 0.3);
          ctx.lineTo(p.size, 0);
          ctx.lineTo(p.size * 0.3, p.size * 0.3);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.3, p.size * 0.3);
          ctx.lineTo(-p.size, 0);
          ctx.lineTo(-p.size * 0.3, -p.size * 0.3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      });
    }

    drawPopups(ctx) {
      this.popups.forEach(pop => {
        const alpha = clamp(pop.life / 0.45, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 17px Fredoka, sans-serif';
        const metrics = ctx.measureText(pop.text);
        const bw = metrics.width + 24;
        ctx.fillStyle = pop.bg;
        ctx.strokeStyle = pop.color;
        ctx.lineWidth = 2.5;
        drawRoundedRect(ctx, pop.x - bw / 2, pop.y - 16, bw, 32, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pop.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.compostMaster = new CompostMasterGame();
  });
})();
