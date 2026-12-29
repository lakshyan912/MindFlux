(function () {
  'use strict';

  const STORAGE_KEY = 'mindflux_studio_v4';
  const SPRINT_SECONDS = 15 * 60;

  const Engine = window.MindfluxEngine;
  const AudioFX = window.MindfluxAudio;

  const FONT_OPTIONS = [
    { id: 'fredoka', label: '🎈 Rounded Studio' },
    { id: 'quicksand', label: '🌸 Soft Pastel Sans' },
    { id: 'baloo', label: '🫧 Bubbly Playful' },
    { id: 'patrick', label: '✏️ Notebook Hand' },
    { id: 'nunito', label: '☁️ Friendly Cozy' },
    { id: 'space', label: '🚀 Explorer Bold' },
    { id: 'mono', label: '🤖 Robot Code' },
    { id: 'serif', label: '📖 Storybook Serif' },
  ];

  const BG_OPTIONS = [
    { id: 'glacier', label: '🧊 Sky Blue Room', swatch: '#dff0ff' },
    { id: 'lilac', label: '🦄 Unicorn Cloud', swatch: '#ede8fe' },
    { id: 'mint-matcha', label: '🦖 Dino Mint', swatch: '#e0f9ed' },
    { id: 'cream', label: '🍯 Sunny Butter', swatch: '#fbf4e4' },
    { id: 'rose-frost', label: '🍓 Berry Pink', swatch: '#fdeaf2' },
    { id: 'midnight', label: '🌌 Space Night', swatch: '#131620' },
  ];

  const TABLE_OPTIONS = [
    { id: 'warm-oak', label: '🪵 Maple Treehouse', swatch: '#e8cfa9' },
    { id: 'glacier-glass', label: '🧊 Ice Cream Desk', swatch: '#d6ecfe' },
    { id: 'frost-matte', label: '☁️ Cloud White', swatch: '#f7f9fc' },
    { id: 'sage-studio', label: '🌿 Meadow Green', swatch: '#cde7da' },
    { id: 'obsidian', label: '🚀 Space Slate', swatch: '#262b38' },
  ];

  const BOARD_OPTIONS = [
    { id: 'whiteboard', label: '⬜ Classroom Whiteboard', swatch: '#fcfeff' },
    { id: 'chalkboard', label: '🟩 School Chalkboard', swatch: '#1c3a2d' },
    { id: 'obsidian-board', label: '🌌 Galaxy Neon Board', swatch: '#161b26' },
    { id: 'cork-board', label: '🟫 Cork Pinboard', swatch: '#d9b07d' },
    { id: 'frost-board', label: '🧊 Frost Crystal', swatch: '#e4f2fe' },
  ];

  const CALENDAR_BG_OPTIONS = [
    { id: 'aurora-pastel', label: '🌈 Aurora Pastel', swatch: '#ede9fe' },
    { id: 'sky-clouds', label: '☁️ Sky Clouds', swatch: '#dff0ff' },
    { id: 'mint-graph', label: '📐 Mint Graph', swatch: '#d1fae5' },
    { id: 'sunset-peach', label: '🌅 Sunset Peach', swatch: '#ffedd5' },
    { id: 'butter-linen', label: '🍯 Butter Linen', swatch: '#fef3c7' },
    { id: 'clean-frost', label: '❄️ Crisp Frost', swatch: '#f8fafc' },
    { id: 'starlight-navy', label: '🌠 Starlight Night', swatch: '#172033' },
  ];

  const SCHEDULE_BG_OPTIONS = [
    { id: 'clean-paper', label: '🗒️ Warm Paper', swatch: '#fffdf7' },
    { id: 'sky-grid', label: '🧊 Sky Grid', swatch: '#e0f2fe' },
    { id: 'mint-breeze', label: '🌿 Mint Breeze', swatch: '#dcfce7' },
    { id: 'lavender-mist', label: '🔮 Lavender Mist', swatch: '#f3e8ff' },
    { id: 'sunny-cream', label: '☀️ Sunny Cream', swatch: '#fef9c3' },
    { id: 'peach-blush', label: '🍑 Peach Blush', swatch: '#ffe4e6' },
    { id: 'galaxy-dark', label: '🌌 Cosmic Dark', swatch: '#1e2433' },
  ];

  const UNIFORM_THEME_OPTIONS = [
    { id: 'none', label: '🌈 Multi-Color (Default)', swatch: '#e0f2fe' },
    { id: 'sky', label: '🌊 Ocean Sky Uniform', swatch: '#bae6fd' },
    { id: 'lavender', label: '🔮 Dreamy Lavender Uniform', swatch: '#ddd6fe' },
    { id: 'mint', label: '🌿 Matcha Mint Uniform', swatch: '#a7f3d0' },
    { id: 'peach', label: '🍑 Coral Peach Uniform', swatch: '#fecdd3' },
    { id: 'butter', label: '🍋 Warm Honey Uniform', swatch: '#fef08a' },
    { id: 'mono-cloud', label: '🤍 Studio Ice Uniform', swatch: '#e2e8f0' },
  ];

  const UNIFORM_THEME_RAMPS = {
    sky: {
      BUILD: '#E0F2FE', CONTENT: '#E6F7FF', PEOPLE: '#EAF4FF', MONEY: '#ECF8FF', LIFE: '#DFF2FE', IDEA: '#E5EDFF',
      accent: '#38BDF8',
    },
    lavender: {
      BUILD: '#F3E8FF', CONTENT: '#EDE9FE', PEOPLE: '#F5EEFF', MONEY: '#F8F2FF', LIFE: '#EAEBFF', IDEA: '#FAE8FF',
      accent: '#A78BFA',
    },
    mint: {
      BUILD: '#DCFCE7', CONTENT: '#DDF7EA', PEOPLE: '#E6FAF2', MONEY: '#ECFDF5', LIFE: '#EAFAE8', IDEA: '#D1FAE5',
      accent: '#34D399',
    },
    peach: {
      BUILD: '#FFE4E6', CONTENT: '#FFEDD5', PEOPLE: '#FFF0F1', MONEY: '#FFF4E8', LIFE: '#FCE7F3', IDEA: '#FEE2E2',
      accent: '#FB7185',
    },
    butter: {
      BUILD: '#FEF9C3', CONTENT: '#FEF3C7', PEOPLE: '#FFFBEB', MONEY: '#FFF7D6', LIFE: '#F3FAD2', IDEA: '#FDE68A',
      accent: '#F59E0B',
    },
    'mono-cloud': {
      BUILD: '#F1F5F9', CONTENT: '#F8FAFC', PEOPLE: '#EEF2F6', MONEY: '#F3F4F6', LIFE: '#F0F5FA', IDEA: '#E2E8F0',
      accent: '#64748B',
    },
  };

  const AMBIENT_TRACKS = [
    { id: 'off', icon: '🔇', label: 'Off (Quiet)', desc: 'Pause background audio' },
    { id: 'lofi', icon: '☕', label: 'Lofi Chords', desc: 'Dreamy synth & vinyl' },
    { id: 'fire', icon: '🔥', label: 'Fire Noise', desc: 'Warm crackling campfire' },
    { id: 'white', icon: '🌫️', label: 'White Noise', desc: 'Crisp smooth focus wash' },
    { id: 'pink', icon: '🌸', label: 'Relaxing Noise', desc: 'Soft warm pink hush' },
    { id: 'rain', icon: '🌧️', label: 'Raindrops', desc: 'Cozy window rain' },
    { id: 'ocean', icon: '🏖️', label: 'Ocean Waves', desc: 'Gentle rolling tides' },
    { id: 'forest', icon: '🦜', label: 'Jungle Sounds', desc: 'Tropical birds & rainforest' },
  ];

  const SEASON_OPTIONS = [
    { id: 'auto', label: '🗓️ Auto Season' },
    { id: 'winter', label: '❄️ Snowflakes' },
    { id: 'spring', label: '🌸 Flower Petals' },
    { id: 'summer', label: '☀️ Sunny Sparkles' },
    { id: 'fall', label: '🍂 Autumn Leaves' },
    { id: 'off', label: '🚫 Off' },
  ];

  function defaultColorsMap() {
    const map = {};
    Object.entries(Engine.DEFAULT_CATEGORY_COLORS).forEach(([k, v]) => {
      map[k] = v.hex;
    });
    return map;
  }

  const MOODS = [
    { label: '⚡ MEGA ENERGY', tip: 'Zoom into one fast <5 minute mission right now!' },
    { label: '🦄 CHILL MODE', tip: 'Super calm — awesome vibe for drawing Mindmaps & stickies.' },
    { label: '☁️ DAYDREAMING', tip: 'Try 🧘 Meditate Mind or type 1 sentence & hit FLUX IT!' },
    { label: '🚀 SUPER FOCUSED', tip: 'Mission mode ON! Set a timer and earn XP!' },
  ];

  function createDefaultSettings() {
    return {
      font: 'fredoka',
      dateFormat: 'iso',
      bg: 'glacier',
      table: 'warm-oak',
      board: 'whiteboard',
      calendarBg: 'aurora-pastel',
      scheduleBg: 'clean-paper',
      uniformTheme: 'none',
      reducedMotion: false,
      season: 'auto',
      autoCorrect: true,
      ambientTrack: 'off',
      ambientVol: 45,
      categoryColors: defaultColorsMap(),
    };
  }

  const state = {
    updatedAt: 0,
    rawText: '',
    pressCount: 0,
    xp: 0,
    twistDaily: { dateKey: '', count: 0 },
    moodIdx: 0,
    flashcardIdx: 0,
    flashcardFlipped: false,
    soundEnabled: true,
    viewMode: 'board', // 'board' | 'canvas' | 'mindmap' | 'flowchart' | 'infographic'
    activeTheme: 'ALL',
    activeProjectId: 'ALL',
    currentWorkingProjectId: '',
    projects: [],
    trash: [],
    xpLedger: [],
    aiMode: 'offline',
    mindmapScale: 1,
    mindmapPanX: 0,
    mindmapPanY: 0,
    flowScale: 1,
    flowPanX: 0,
    flowPanY: 0,
    activeStampTool: 'NONE',
    settings: createDefaultSettings(),
    result: null,
    reminders: [],
    onboardingDone: false,
    onboardingStep: 0,
    expandedTextIds: new Set(),
    deskExpanded: false,
    boardExpanded: false,
    fluxSaveMode: 'board', // 'board' | 'sticky' | 'priority'
    deskSearch: '',
    deskFilter: 'ALL',
    stickies: [],
    deskPositions: {},
    zCounter: 10,
    activityLog: [],
    timer: {
      duration: SPRINT_SECONDS,
      remaining: SPRINT_SECONDS,
      running: false,
      intervalId: null,
    },
  };

  let capsuleApi = null;
  let vaultApi = null;
  let togetherApi = null;
  let replayApi = null;
  let snapApi = null;
  let calendarApi = null;
  let authHomeApi = null;

  function recordActivity(kind, label) {
    if (!Array.isArray(state.activityLog)) state.activityLog = [];
    state.activityLog.unshift({
      kind: String(kind || 'event'),
      label: String(label || '').slice(0, 80),
      at: Date.now(),
    });
    if (state.activityLog.length > 400) state.activityLog.length = 400;
  }

  const el = {
    seasonCanvas: document.getElementById('seasonCanvas'),
    inputSeasonCap: document.getElementById('inputSeasonCap'),
    dumpInput: document.getElementById('dumpInput'),
    playgroundDateInput: document.getElementById('playgroundDateInput'),
    playgroundProjectSelect: document.getElementById('playgroundProjectSelect'),
    noteProjectSelect: document.getElementById('noteProjectSelect'),
    projectGroupsSection: document.getElementById('projectGroupsSection'),
    projectPillsRow: document.getElementById('projectPillsRow'),
    toggleProjectFormBtn: document.getElementById('toggleProjectFormBtn'),
    projectCreatorForm: document.getElementById('projectCreatorForm'),
    projectNameInput: document.getElementById('projectNameInput'),
    projectEmojiSelect: document.getElementById('projectEmojiSelect'),
    projectColorSelect: document.getElementById('projectColorSelect'),
    projectDueDateInput: document.getElementById('projectDueDateInput'),
    projectsView: document.getElementById('projectsView'),
    projectsViewMeta: document.getElementById('projectsViewMeta'),
    projectsViewNewBtn: document.getElementById('projectsViewNewBtn'),
    projectsCardsGrid: document.getElementById('projectsCardsGrid'),
    pressBtn: document.getElementById('pressBtn'),
    pressConsole: document.querySelector('.press-console'),
    clearInputBtn: document.getElementById('clearInputBtn'),
    voiceBtn: document.getElementById('voiceBtn'),
    charMeta: document.getElementById('charMeta'),
    rankLabel: document.getElementById('rankLabel'),
    xpValue: document.getElementById('xpValue'),
    clarityValue: document.getElementById('clarityValue'),
    twistBtn: document.getElementById('twistBtn'),
    moodBtn: document.getElementById('moodBtn'),
    breatheBtn: document.getElementById('breatheBtn'),
    toolsMenuBtn: document.getElementById('toolsMenuBtn'),
    toolsMenuPopover: document.getElementById('toolsMenuPopover'),
    cloudSyncBadge: document.getElementById('cloudSyncBadge'),
    breatheModal: document.getElementById('breatheModal'),
    closeBreatheBtn: document.getElementById('closeBreatheBtn'),
    breatheOrb: document.getElementById('breatheOrb'),
    breatheIcon: document.getElementById('breatheIcon'),
    breatheLabel: document.getElementById('breatheLabel'),
    ambientBtn: document.getElementById('ambientBtn'),
    ambientModal: document.getElementById('ambientModal'),
    closeAmbientBtn: document.getElementById('closeAmbientBtn'),
    ambientOptionsGrid: document.getElementById('ambientOptionsGrid'),
    ambientVolumeSlider: document.getElementById('ambientVolumeSlider'),
    ambientVolumePct: document.getElementById('ambientVolumePct'),
    ambientNextBtn: document.getElementById('ambientNextBtn'),
    settingsBtn: document.getElementById('settingsBtn'),
    exportMdBtn: document.getElementById('exportMdBtn'),
    colorLegendStrip: document.getElementById('colorLegendStrip'),
    emptyState: document.getElementById('emptyState'),
    askPromptSection: document.getElementById('askPromptSection'),
    priorityCountBadge: document.getElementById('priorityCountBadge'),
    notesGroupSection: document.getElementById('notesGroupSection'),
    boardWorkspacePane: document.getElementById('boardWorkspacePane'),
    expandBoardBtn: document.getElementById('expandBoardBtn'),
    copyAllDeskBtn: document.getElementById('copyAllDeskBtn'),
    copySprintBtn: document.getElementById('copySprintBtn'),
    funSparkBtn: document.getElementById('funSparkBtn'),
    funSparkHeaderBtn: document.getElementById('funSparkHeaderBtn'),
    expandDeskBtn: document.getElementById('expandDeskBtn'),
    deskExpandedToolbar: document.getElementById('deskExpandedToolbar'),
    deskSearchInput: document.getElementById('deskSearchInput'),
    deskMiniTimerBtn: document.getElementById('deskMiniTimerBtn'),
    clearDoneDeskBtn: document.getElementById('clearDoneDeskBtn'),
    deskFilterRow: document.getElementById('deskFilterRow'),
    openTableSettingsBtn: document.getElementById('openTableSettingsBtn'),
    addSmallStickyBtn: document.getElementById('addSmallStickyBtn'),
    addBigNoteBtn: document.getElementById('addBigNoteBtn'),
    noteComposerForm: document.getElementById('noteComposerForm'),
    modeSmallStickyBtn: document.getElementById('modeSmallStickyBtn'),
    modeBigNoteBtn: document.getElementById('modeBigNoteBtn'),
    noteTitleInput: document.getElementById('noteTitleInput'),
    noteBodyInput: document.getElementById('noteBodyInput'),
    noteCategorySelect: document.getElementById('noteCategorySelect'),
    noteSubmitBtn: document.getElementById('noteSubmitBtn'),
    priorityStickiesList: document.getElementById('priorityStickiesList'),
    regularNotesList: document.getElementById('regularNotesList'),
    sprintSection: document.getElementById('sprintSection'),
    sprintBadge: document.getElementById('sprintBadge'),
    sprintTitle: document.getElementById('sprintTitle'),
    sprintReason: document.getElementById('sprintReason'),
    timerDisplay: document.getElementById('timerDisplay'),
    timerToggleBtn: document.getElementById('timerToggleBtn'),
    sprintDoneBtn: document.getElementById('sprintDoneBtn'),
    timerProgressBar: document.getElementById('timerProgressBar'),
    themeBar: document.getElementById('themeBar'),
    themePills: document.getElementById('themePills'),
    keywordChips: document.getElementById('keywordChips'),
    boardView: document.getElementById('boardView'),
    canvasView: document.getElementById('canvasView'),
    mindmapView: document.getElementById('mindmapView'),
    flowchartView: document.getElementById('flowchartView'),
    flashcardsView: document.getElementById('flashcardsView'),
    infographicView: document.getElementById('infographicView'),
    actionsList: document.getElementById('actionsList'),
    hooksList: document.getElementById('hooksList'),
    parkingList: document.getElementById('parkingList'),
    actionCount: document.getElementById('actionCount'),
    hookCount: document.getElementById('hookCount'),
    parkingCount: document.getElementById('parkingCount'),
    actionProgress: document.getElementById('actionProgress'),
    quickActionForm: document.getElementById('quickActionForm'),
    quickActionInput: document.getElementById('quickActionInput'),
    remixHooksBtn: document.getElementById('remixHooksBtn'),
    stickerDesk: document.getElementById('stickerDesk'),
    stampKit: document.getElementById('stampKit'),
    stickyCategorySelect: document.getElementById('stickyCategorySelect'),
    addStickyBtn: document.getElementById('addStickyBtn'),
    tidyCanvasBtn: document.getElementById('tidyCanvasBtn'),
    mindmapSurface: document.getElementById('mindmapSurface'),
    mindmapPanStage: document.getElementById('mindmapPanStage'),
    mindmapSvg: document.getElementById('mindmapSvg'),
    mindmapNodesLayer: document.getElementById('mindmapNodesLayer'),
    mmZoomOutBtn: document.getElementById('mmZoomOutBtn'),
    mmZoomResetBtn: document.getElementById('mmZoomResetBtn'),
    mmZoomInBtn: document.getElementById('mmZoomInBtn'),
    mmZoomLabel: document.getElementById('mmZoomLabel'),
    addMindNodeBtn: document.getElementById('addMindNodeBtn'),
    reorgMindmapBtn: document.getElementById('reorgMindmapBtn'),
    flowchartViewport: document.getElementById('flowchartViewport'),
    flowchartTrack: document.getElementById('flowchartTrack'),
    flowZoomOutBtn: document.getElementById('flowZoomOutBtn'),
    flowZoomResetBtn: document.getElementById('flowZoomResetBtn'),
    flowZoomInBtn: document.getElementById('flowZoomInBtn'),
    flowZoomLabel: document.getElementById('flowZoomLabel'),
    undoBtn: document.getElementById('undoBtn'),
    redoBtn: document.getElementById('redoBtn'),
    openTrashBtn: document.getElementById('openTrashBtn'),
    trashNavCount: document.getElementById('trashNavCount'),
    trashModal: document.getElementById('trashModal'),
    closeTrashBtn: document.getElementById('closeTrashBtn'),
    emptyTrashBtn: document.getElementById('emptyTrashBtn'),
    trashItemsList: document.getElementById('trashItemsList'),
    reducedMotionToggleBtn: document.getElementById('reducedMotionToggleBtn'),
    notifPermissionBtn: document.getElementById('notifPermissionBtn'),
    notifTestBtn: document.getElementById('notifTestBtn'),
    remRecurrenceSelect: document.getElementById('remRecurrenceSelect'),
    remDurationSelect: document.getElementById('remDurationSelect'),
    reminderConflictWarning: document.getElementById('reminderConflictWarning'),
    notifStatusNote: document.getElementById('notifStatusNote'),
    megaColorSwatches: document.getElementById('megaColorSwatches'),
    megaBoardSurfaceBtn: document.getElementById('megaBoardSurfaceBtn'),
    megaAllColorsBtn: document.getElementById('megaAllColorsBtn'),
    aiModeBadge: document.getElementById('aiModeBadge'),
    pwaStatusBanner: document.getElementById('pwaStatusBanner'),
    pwaStatusText: document.getElementById('pwaStatusText'),
    pwaUpdateNowBtn: document.getElementById('pwaUpdateNowBtn'),
    copyMermaidBtn: document.getElementById('copyMermaidBtn'),
    addFlowStepBtn: document.getElementById('addFlowStepBtn'),
    resetFlowBtn: document.getElementById('resetFlowBtn'),
    flashcardCounter: document.getElementById('flashcardCounter'),
    flashcardStage: document.getElementById('flashcardStage'),
    fcPrevBtn: document.getElementById('fcPrevBtn'),
    fcFlipBtn: document.getElementById('fcFlipBtn'),
    fcGotItBtn: document.getElementById('fcGotItBtn'),
    fcNextBtn: document.getElementById('fcNextBtn'),
    infographicPoster: document.getElementById('infographicPoster'),
    copyInfographicBtn: document.getElementById('copyInfographicBtn'),
    printInfographicBtn: document.getElementById('printInfographicBtn'),
    settingsModal: document.getElementById('settingsModal'),
    closeSettingsBtn: document.getElementById('closeSettingsBtn'),
    fontOptions: document.getElementById('fontOptions'),
    dateFormatOptions: document.getElementById('dateFormatOptions'),
    bgOptions: document.getElementById('bgOptions'),
    calendarBgOptions: document.getElementById('calendarBgOptions'),
    scheduleBgOptions: document.getElementById('scheduleBgOptions'),
    uniformThemeOptions: document.getElementById('uniformThemeOptions'),
    tableOptions: document.getElementById('tableOptions'),
    boardOptions: document.getElementById('boardOptions'),
    openBoardSettingsBtn: document.getElementById('openBoardSettingsBtn'),
    remindersSection: document.getElementById('remindersSection'),
    remindersToggleBtn: document.getElementById('remindersToggleBtn'),
    remindersToolCount: document.getElementById('remindersToolCount'),
    collapseRemindersBtn: document.getElementById('collapseRemindersBtn'),
    remindersCount: document.getElementById('remindersCount'),
    remindersOverdueBadge: document.getElementById('remindersOverdueBadge'),
    clearDoneRemindersBtn: document.getElementById('clearDoneRemindersBtn'),
    toggleReminderFormBtn: document.getElementById('toggleReminderFormBtn'),
    reminderComposerForm: document.getElementById('reminderComposerForm'),
    remTitleInput: document.getElementById('remTitleInput'),
    remNoteInput: document.getElementById('remNoteInput'),
    remDateTimeInput: document.getElementById('remDateTimeInput'),
    remindersList: document.getElementById('remindersList'),
    seasonOptions: document.getElementById('seasonOptions'),
    pastelPresetStrip: document.getElementById('pastelPresetStrip'),
    categoryColorEditor: document.getElementById('categoryColorEditor'),
    resetColorsBtn: document.getElementById('resetColorsBtn'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    autoCorrectToggleBtn: document.getElementById('autoCorrectToggleBtn'),
    openGuideBtn: document.getElementById('openGuideBtn'),
    helpGuideBtn: document.getElementById('helpGuideBtn'),
    replayGuideBtn: document.getElementById('replayGuideBtn'),
    onboardingModal: document.getElementById('onboardingModal'),
    onboardBadge: document.getElementById('onboardBadge'),
    onboardEmoji: document.getElementById('onboardEmoji'),
    onboardTitle: document.getElementById('onboardTitle'),
    onboardSummary: document.getElementById('onboardSummary'),
    onboardDemoBox: document.getElementById('onboardDemoBox'),
    onboardPhaseBadge: document.getElementById('onboardPhaseBadge'),
    onboardRetypeBtn: document.getElementById('onboardRetypeBtn'),
    onboardTypedPreview: document.getElementById('onboardTypedPreview'),
    onboardPriorityChips: document.getElementById('onboardPriorityChips'),
    onboardHighlights: document.getElementById('onboardHighlights'),
    onboardAcYesBtn: document.getElementById('onboardAcYesBtn'),
    onboardAcNoBtn: document.getElementById('onboardAcNoBtn'),
    onboardDots: document.getElementById('onboardDots'),
    onboardOpenSettingsBtn: document.getElementById('onboardOpenSettingsBtn'),
    onboardBackBtn: document.getElementById('onboardBackBtn'),
    onboardNextBtn: document.getElementById('onboardNextBtn'),
    skipOnboardingBtn: document.getElementById('skipOnboardingBtn'),
    showcasePill: document.getElementById('showcasePill'),
    showcaseLabel: document.getElementById('showcaseLabel'),
    skipShowcaseBtn: document.getElementById('skipShowcaseBtn'),
    confettiLayer: document.getElementById('confettiLayer'),
    toast: document.getElementById('toast'),
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2300);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normKey(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function getCategoryColor(catId) {
    const uni = state.settings.uniformTheme;
    if (uni && uni !== 'none' && UNIFORM_THEME_RAMPS[uni]) {
      return UNIFORM_THEME_RAMPS[uni][catId] || UNIFORM_THEME_RAMPS[uni].BUILD;
    }
    return state.settings.categoryColors[catId]
      || Engine.DEFAULT_CATEGORY_COLORS[catId]?.hex
      || '#FBCFE8';
  }

  function getCategoryAccent(catId) {
    const uni = state.settings.uniformTheme;
    if (uni && uni !== 'none' && UNIFORM_THEME_RAMPS[uni]) {
      return UNIFORM_THEME_RAMPS[uni].accent;
    }
    return Engine.DEFAULT_CATEGORY_COLORS[catId]?.accent || '#DB2777';
  }

  function getCategoryLabel(catId) {
    return Engine.DEFAULT_CATEGORY_COLORS[catId]?.label || 'Wildcard';
  }

  function getRankTitle(xp) {
    if (xp < 40) return '🥚 SPARK HATCHLING';
    if (xp < 100) return '🛸 IDEA EXPLORER';
    if (xp < 200) return '🦖 DINO BRAINIAC';
    return '👑 SUPER INVENTOR';
  }

  let isShowcaseRunning = false;

  function hasMeaningfulStateData(obj) {
    if (!obj || typeof obj !== 'object') return false;
    return Boolean(
      (Array.isArray(obj.stickies) && obj.stickies.length > 0)
      || (Array.isArray(obj.reminders) && obj.reminders.length > 0)
      || (Array.isArray(obj.projects) && obj.projects.length > 0)
      || (obj.rawText && String(obj.rawText).trim())
      || obj.result
      || (Number(obj.xp) || 0) > 0
      || (Number(obj.pressCount) || 0) > 0
    );
  }

  function resetStateToDefaults() {
    state.updatedAt = 0;
    state.rawText = '';
    state.pressCount = 0;
    state.xp = 0;
    state.twistDaily = { dateKey: '', count: 0 };
    state.moodIdx = 0;
    state.flashcardIdx = 0;
    state.flashcardFlipped = false;
    state.soundEnabled = true;
    state.viewMode = 'board';
    state.activeTheme = 'ALL';
    state.activeProjectId = 'ALL';
    state.currentWorkingProjectId = '';
    state.projects = [];
    state.trash = [];
    state.xpLedger = [];
    state.activeStampTool = 'NONE';
    state.settings = createDefaultSettings();
    state.result = null;
    state.reminders = [];
    state.onboardingDone = false;
    state.onboardingStep = 0;
    state.expandedTextIds = new Set();
    state.deskExpanded = false;
    state.boardExpanded = false;
    state.fluxSaveMode = 'board';
    state.deskSearch = '';
    state.deskFilter = 'ALL';
    state.stickies = [];
    state.deskPositions = {};
    state.zCounter = 10;
    state.activityLog = [];
  }

  function serializeStatePayload() {
    return {
      updatedAt: Number(state.updatedAt) || 0,
      rawText: state.rawText,
      pressCount: state.pressCount,
      xp: state.xp,
      twistDaily: state.twistDaily,
      soundEnabled: state.soundEnabled,
      viewMode: state.viewMode,
      activeTheme: state.activeTheme,
      activeProjectId: state.activeProjectId,
      currentWorkingProjectId: state.currentWorkingProjectId,
      projects: Array.isArray(state.projects) ? state.projects : [],
      trash: window.MindfluxTrash?.list ? window.MindfluxTrash.list() : (Array.isArray(state.trash) ? state.trash : []),
      xpLedger: window.MindfluxXpLedger?.getEntries ? window.MindfluxXpLedger.getEntries() : (Array.isArray(state.xpLedger) ? state.xpLedger : []),
      settings: state.settings,
      result: state.result,
      reminders: state.reminders,
      stickies: state.stickies,
      onboardingDone: state.onboardingDone,
      deskPositions: state.deskPositions,
      activityLog: (state.activityLog || []).slice(0, 400),
    };
  }

  function writeStateRaw(payload) {
    const key = window.MindfluxCloud?.scopedStorageKey
      ? window.MindfluxCloud.scopedStorageKey(STORAGE_KEY)
      : STORAGE_KEY;
    localStorage.setItem(key, JSON.stringify(payload));
  }

  function applySavedStateObject(saved) {
    if (!saved || typeof saved !== 'object') return;
    state.rawText = saved.rawText || '';
    state.pressCount = Number(saved.pressCount) || 0;
    state.xp = Number(saved.xp) || 0;
    if (saved.twistDaily && typeof saved.twistDaily === 'object') {
      state.twistDaily = {
        dateKey: String(saved.twistDaily.dateKey || ''),
        count: Math.max(0, Number(saved.twistDaily.count) || 0),
      };
    }
    state.soundEnabled = saved.soundEnabled !== undefined ? Boolean(saved.soundEnabled) : true;
    state.viewMode = saved.viewMode === 'calendar' ? 'board' : (saved.viewMode || 'board');
    state.activeTheme = saved.activeTheme || 'ALL';
    state.activeProjectId = saved.activeProjectId || 'ALL';
    state.currentWorkingProjectId = saved.currentWorkingProjectId || '';
    state.projects = Array.isArray(saved.projects) ? saved.projects : [];
    state.trash = Array.isArray(saved.trash) ? saved.trash : [];
    state.xpLedger = Array.isArray(saved.xpLedger) ? saved.xpLedger : [];
    if (window.MindfluxCore?.createXpLedger) {
      window.MindfluxXpLedger = window.MindfluxCore.createXpLedger(state.xpLedger);
    }
    if (window.MindfluxCore?.createTrashStore) {
      window.MindfluxTrash = window.MindfluxCore.createTrashStore(state.trash);
    }
    if (saved.settings) {
      const validBgs = new Set(BG_OPTIONS.map((b) => b.id));
      const validTables = new Set(TABLE_OPTIONS.map((t) => t.id));
      const validBoards = new Set(BOARD_OPTIONS.map((b) => b.id));
      const validCalBgs = new Set(CALENDAR_BG_OPTIONS.map((c) => c.id));
      const validSchedBgs = new Set(SCHEDULE_BG_OPTIONS.map((s) => s.id));
      const validUniforms = new Set(UNIFORM_THEME_OPTIONS.map((u) => u.id));
      const legacyColors = { BUILD: '#CFE8FF', CONTENT: '#E3D5FF', PEOPLE: '#D4E4FF', MONEY: '#D9F9EC', LIFE: '#D8F6D0', IDEA: '#EAEAF8' };
      const loadedCols = saved.settings.categoryColors || {};
      const migratedCols = { ...defaultColorsMap() };
      Object.keys(migratedCols).forEach((k) => {
        if (loadedCols[k] && loadedCols[k].toUpperCase() !== legacyColors[k]) {
          migratedCols[k] = loadedCols[k];
        }
      });
      const validDateFmts = new Set((window.MindfluxCloud?.DATE_FORMAT_OPTIONS || []).map((x) => x.id));
      state.settings = {
        font: saved.settings.font || 'fredoka',
        dateFormat: validDateFmts.has(saved.settings.dateFormat) ? saved.settings.dateFormat : 'iso',
        bg: validBgs.has(saved.settings.bg) ? saved.settings.bg : 'glacier',
        table: validTables.has(saved.settings.table) ? saved.settings.table : 'warm-oak',
        board: validBoards.has(saved.settings.board) ? saved.settings.board : 'whiteboard',
        calendarBg: validCalBgs.has(saved.settings.calendarBg) ? saved.settings.calendarBg : 'aurora-pastel',
        scheduleBg: validSchedBgs.has(saved.settings.scheduleBg) ? saved.settings.scheduleBg : 'clean-paper',
        uniformTheme: validUniforms.has(saved.settings.uniformTheme) ? saved.settings.uniformTheme : 'none',
        reducedMotion: Boolean(saved.settings.reducedMotion),
        season: saved.settings.season || 'auto',
        autoCorrect: saved.settings.autoCorrect !== undefined ? Boolean(saved.settings.autoCorrect) : true,
        ambientTrack: saved.settings.ambientTrack || 'off',
        ambientVol: Number(saved.settings.ambientVol) || 45,
        categoryColors: migratedCols,
      };
    }
    state.result = saved.result || null;
    if (Array.isArray(state.result?.actions)) {
      state.result.actions.forEach((a) => {
        if (a && a.done && !a.archived && a.completedAt && (Date.now() - Number(a.completedAt) > 2400)) {
          a.archived = true;
        }
      });
    }
    if (Array.isArray(saved.reminders)) {
      state.reminders = saved.reminders;
    }
    if (Array.isArray(saved.stickies)) {
      state.stickies = saved.stickies;
    }
    state.onboardingDone = Boolean(saved.onboardingDone);
    state.deskPositions = saved.deskPositions || {};
    if (Array.isArray(saved.activityLog)) {
      state.activityLog = saved.activityLog;
    }
    const ts = Number(saved.updatedAt) || 0;
    state.updatedAt = ts > 0 ? ts : (hasMeaningfulStateData(saved) ? 1 : 0);
    if (window.MindfluxCloud?.setDateFormatStyle) {
      window.MindfluxCloud.setDateFormatStyle(state.settings.dateFormat || 'iso');
    }
  }

  let lastHistoryBaselineJson = '';

  function performHistoryStep(isRedo) {
    if (!window.MindfluxHistory) return false;
    const curJson = lastHistoryBaselineJson || JSON.stringify(serializeStatePayload());
    const snapJson = isRedo
      ? window.MindfluxHistory.redo(curJson)
      : window.MindfluxHistory.undo(curJson);
    if (!snapJson) return false;
    const parsed = window.MindfluxCore?.safeJsonParse(snapJson, null);
    if (!parsed) return false;
    missionFadeTimers.forEach((tid) => clearTimeout(tid));
    missionFadeTimers.clear();
    const prevXp = Number(state.xp) || 0;
    AudioFX.playSelect();
    applySavedStateObject(parsed);
    if (el.dumpInput) {
      el.dumpInput.value = state.rawText || '';
      updateWordCounter();
    }
    saveState({ skipHistory: true });
    renderAll();
    const delta = (Number(state.xp) || 0) - prevXp;
    const xpNote = delta !== 0 ? ` (${delta > 0 ? '+' : ''}${delta} XP)` : '';
    showToast(`${isRedo ? '↪️ Redid change' : '↩️ Undid last change'}${xpNote}`);
    return true;
  }

  function saveState(opts = {}) {
    if (isShowcaseRunning) return;
    try {
      if (window.MindfluxCore?.ensureCollectionIds) {
        window.MindfluxCore.ensureCollectionIds(state);
        window.MindfluxCore.reconcileLinkedRecords(state);
      }
      if (!opts.skipTimestampBump) {
        state.updatedAt = Date.now();
      }
      const payload = serializeStatePayload();
      const payloadJson = JSON.stringify(payload);
      if (!opts.skipHistory && window.MindfluxHistory) {
        if (lastHistoryBaselineJson && lastHistoryBaselineJson !== payloadJson) {
          window.MindfluxHistory.push(lastHistoryBaselineJson);
        }
        lastHistoryBaselineJson = payloadJson;
      } else if (!opts.preserveBaseline) {
        lastHistoryBaselineJson = payloadJson;
      }
      writeStateRaw(payload);
      if (!opts.skipCloudPush && window.MindfluxSync?.schedulePush) {
        window.MindfluxSync.schedulePush();
      }
    } catch (err) {
      window.MindfluxTelemetry?.recordError?.(err, 'saveState');
    }
  }

  function loadState() {
    resetStateToDefaults();
    try {
      let saved = null;
      if (window.MindfluxCloud?.readScopedJson) {
        const res = window.MindfluxCloud.readScopedJson(STORAGE_KEY, null);
        saved = res?.data || null;
        if (res?.fromLegacy && saved) {
          window.MindfluxCloud.markLegacyMigrated?.();
        }
      } else {
        const raw = localStorage.getItem(STORAGE_KEY);
        saved = raw ? JSON.parse(raw) : null;
      }
      applySavedStateObject(saved);
    } catch (_) {}
    lastHistoryBaselineJson = JSON.stringify(serializeStatePayload());
  }

  function resolveSeason() {
    if (state.settings.season !== 'auto') return state.settings.season;
    const month = new Date().getMonth() + 1;
    if (month === 12 || month <= 2) return 'winter';
    if (month <= 5) return 'spring';
    if (month <= 8) return 'summer';
    return 'fall';
  }

  // SEASONAL CANVAS & SEARCH/INPUT CAP
  const particles = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 0.091) % 1,
    y: (i * 0.137) % 1,
    size: 3.5 + (i % 5) * 1.4,
    speed: 0.45 + (i % 4) * 0.25,
    phase: i * 0.7,
    tint: i % 3,
  }));

  function renderSeasonCap() {
    const active = resolveSeason();
    if (active === 'off') {
      el.inputSeasonCap.innerHTML = '';
      return;
    }
    if (active === 'winter') {
      el.inputSeasonCap.innerHTML = `
        <svg class="snow-cap-svg" viewBox="0 0 800 22" preserveAspectRatio="none">
          <path d="M8,18 Q95,2 185,11 Q300,0 410,10 Q545,1 670,12 Q745,4 792,18 Q650,21 400,19 Q160,21 8,18 Z"
            fill="#ffffff" stroke="#111111" stroke-width="3" stroke-linejoin="round" />
        </svg>`;
      return;
    }
    const icons = active === 'spring'
      ? ['🌸', '🌱', '🌸']
      : active === 'summer'
        ? ['☀️', '✨', '🌴']
        : ['🍂', '🍁', '🍂'];
    el.inputSeasonCap.innerHTML = `<div class="season-cap-icons">${icons.map((ic) => `<span>${ic}</span>`).join('')}</div>`;
  }

  function startSeasonAnimation() {
    const canvas = el.seasonCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      canvas.style.display = 'none';
      return;
    }

    let rafId = null;
    let stopped = false;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = 260;
    }
    resize();
    window.addEventListener('resize', resize);

    function tick(now) {
      if (stopped || document.hidden) {
        rafId = null;
        return;
      }
      const t = now * 0.001;
      const active = resolveSeason();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (active !== 'off') {
        for (const p of particles) {
          const py = ((p.y + t * p.speed * 0.12) % 1) * (canvas.height + 16) - 8;
          const px = p.x * canvas.width + Math.sin(t * 1.2 + p.phase) * 14;

          ctx.save();
          if (active === 'winter') {
            ctx.fillStyle = 'rgba(255,255,255,0.92)';
            ctx.strokeStyle = 'rgba(17,17,17,0.22)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(px, py, p.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (active === 'spring') {
            ctx.fillStyle = p.tint === 0 ? 'rgba(255,180,214,0.88)' : 'rgba(255,214,232,0.88)';
            ctx.beginPath();
            ctx.ellipse(px, py, p.size * 0.75, p.size * 0.42, t + p.phase, 0, Math.PI * 2);
            ctx.fill();
          } else if (active === 'summer') {
            ctx.fillStyle = p.tint === 0 ? 'rgba(255,212,38,0.85)' : 'rgba(217,255,66,0.75)';
            ctx.beginPath();
            ctx.arc(px, py, p.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else if (active === 'fall') {
            ctx.fillStyle = ['#f97316', '#eab308', '#dc2626'][p.tint];
            ctx.translate(px, py);
            ctx.rotate(t + p.phase);
            ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
          }
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !stopped && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    });
    window.addEventListener('pagehide', () => {
      stopped = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    });
  }

  function applyAutoCorrect() {
    const enabled = state.settings.autoCorrect !== false;
    const fields = [
      el.dumpInput,
      el.quickActionInput,
      el.noteTitleInput,
      el.noteBodyInput,
      el.remTitleInput,
      el.remNoteInput,
      document.getElementById('capsuleTitleInput'),
      document.getElementById('capsuleBodyInput'),
      document.getElementById('capsuleFutureNoteInput'),
      document.getElementById('vaultTitleInput'),
      document.getElementById('vaultLessonInput'),
      document.getElementById('togetherNoteInput'),
      document.getElementById('snapExtractedTitle'),
      document.getElementById('snapExtractedLines'),
    ].filter(Boolean);

    fields.forEach((field) => {
      field.spellcheck = enabled;
      field.setAttribute('spellcheck', enabled ? 'true' : 'false');
      field.setAttribute('autocorrect', enabled ? 'on' : 'off');
      field.setAttribute('autocapitalize', enabled ? 'sentences' : 'off');
      if (window.MindfluxAutoCorrect) {
        window.MindfluxAutoCorrect.attach(field, {
          isEnabled: () => state.settings.autoCorrect !== false,
          onCorrected: (from, to) => {
            if (from.toLowerCase() !== to.toLowerCase()) {
              showToast(`✍️ Auto-corrected "${from}" → "${to}"`);
            }
          },
        });
      }
    });

    if (el.onboardAcYesBtn) el.onboardAcYesBtn.classList.toggle('active', enabled);
    if (el.onboardAcNoBtn) el.onboardAcNoBtn.classList.toggle('active', !enabled);
    if (el.autoCorrectToggleBtn) {
      el.autoCorrectToggleBtn.textContent = enabled ? '✍️ AUTO-CORRECT: ON' : '✍️ AUTO-CORRECT: OFF';
      el.autoCorrectToggleBtn.className = enabled ? 'btn btn-lime btn-sm' : 'btn btn-cream btn-sm';
    }
  }

  function renderAmbientModal() {
    if (!el.ambientOptionsGrid) return;
    const activeTrack = AudioFX.ambientActive ? AudioFX.ambientTrack : 'off';
    el.ambientOptionsGrid.innerHTML = AMBIENT_TRACKS.map((t) => `
      <button type="button" class="ambient-card ${activeTrack === t.id ? 'active' : ''}" data-ambient-track="${t.id}">
        <span class="ambient-card-icon">${t.icon}</span>
        <span class="ambient-card-title">${escapeHtml(t.label)}</span>
        <span class="ambient-card-sub">${escapeHtml(t.desc)}</span>
      </button>
    `).join('');

    el.ambientOptionsGrid.querySelectorAll('[data-ambient-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trackId = btn.dataset.ambientTrack;
        const volNorm = (Number(state.settings.ambientVol) || 45) / 100;
        const playing = AudioFX.setAmbientTrack(trackId, volNorm);
        state.settings.ambientTrack = playing ? trackId : 'off';
        saveState();
        updateAmbientButton();
        renderAmbientModal();
        const chosen = AMBIENT_TRACKS.find((x) => x.id === trackId);
        showToast(playing ? `${chosen.icon} ${chosen.label} playing!` : '🔇 Focus sound paused');
      });
    });

    if (el.ambientVolumeSlider) {
      el.ambientVolumeSlider.value = String(state.settings.ambientVol || 45);
    }
    if (el.ambientVolumePct) {
      el.ambientVolumePct.textContent = `${state.settings.ambientVol || 45}%`;
    }
  }

  function updateAmbientButton() {
    if (!el.ambientBtn) return;
    const playing = AudioFX.ambientActive && AudioFX.ambientTrack !== 'off';
    const meta = AMBIENT_TRACKS.find((t) => t.id === AudioFX.ambientTrack);
    el.ambientBtn.classList.toggle('btn-ambient-on', playing);
    el.ambientBtn.textContent = playing && meta ? `${meta.icon} ${meta.label.toUpperCase()} ▾` : '🎧 LOFI & SOUNDS ▾';
  }

  function applyAppearance() {
    document.body.dataset.font = state.settings.font;
    document.body.dataset.dateFormat = state.settings.dateFormat || 'iso';
    if (window.MindfluxCloud?.setDateFormatStyle) {
      window.MindfluxCloud.setDateFormatStyle(state.settings.dateFormat || 'iso');
    }
    document.body.dataset.bg = state.settings.bg;
    document.body.dataset.table = state.settings.table || 'warm-oak';
    document.body.dataset.board = state.settings.board || 'whiteboard';
    document.body.dataset.calendarBg = state.settings.calendarBg || 'aurora-pastel';
    document.body.dataset.scheduleBg = state.settings.scheduleBg || 'clean-paper';
    document.body.dataset.uniformTheme = state.settings.uniformTheme || 'none';
    document.body.classList.toggle('reduced-motion', Boolean(state.settings.reducedMotion));
    if (el.reducedMotionToggleBtn) {
      const rm = Boolean(state.settings.reducedMotion);
      el.reducedMotionToggleBtn.textContent = rm ? '🪶 REDUCED MOTION: ON' : '🪶 REDUCED MOTION: OFF';
      el.reducedMotionToggleBtn.className = rm ? 'btn btn-lime btn-sm' : 'btn btn-cream btn-sm';
    }
    if (el.aiModeBadge) {
      el.aiModeBadge.textContent = state.aiMode === 'ai' ? '🤖 AI ENGINE ACTIVE' : '📴 OFFLINE AI READY';
    }
    applyAutoCorrect();
    updateAmbientButton();
    if (el.openTableSettingsBtn) {
      const tbl = TABLE_OPTIONS.find((t) => t.id === (state.settings.table || 'warm-oak')) || TABLE_OPTIONS[0];
      el.openTableSettingsBtn.textContent = `${tbl.label.toUpperCase()} • CHANGE`;
    }
    if (el.openBoardSettingsBtn) {
      const brd = BOARD_OPTIONS.find((b) => b.id === (state.settings.board || 'whiteboard')) || BOARD_OPTIONS[0];
      el.openBoardSettingsBtn.textContent = `${brd.label.toUpperCase()} • CHANGE`;
    }
    if (el.megaBoardSurfaceBtn) {
      const isChalk = (state.settings.board || 'whiteboard') === 'chalkboard';
      el.megaBoardSurfaceBtn.textContent = isChalk ? '🟩 Chalkboard' : '🪧 Whiteboard';
    }
    AudioFX.setEnabled(state.soundEnabled);
    renderSeasonCap();
    renderColorLegend();
    renderMegaBoardColors();
  }

  function renderMegaBoardColors() {
    if (!el.megaColorSwatches) return;
    const curUni = state.settings.uniformTheme || 'none';
    el.megaColorSwatches.innerHTML = UNIFORM_THEME_OPTIONS.map((u) => {
      const shortName = u.label.replace(' Uniform', '').replace(' (Default)', '');
      return `
        <button type="button" class="mega-swatch-btn ${curUni === u.id ? 'active' : ''}" data-mega-theme="${escapeHtml(u.id)}" style="background:${escapeHtml(u.swatch)};">
          ${escapeHtml(shortName)}
        </button>
      `;
    }).join('');
    el.megaColorSwatches.querySelectorAll('[data-mega-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playSelect();
        state.settings.uniformTheme = btn.dataset.megaTheme || 'none';
        applyAppearance();
        saveState();
        renderAll();
        const chosen = UNIFORM_THEME_OPTIONS.find((u) => u.id === state.settings.uniformTheme);
        showToast(`🎨 Mega Board theme: ${chosen ? chosen.label : state.settings.uniformTheme}`);
      });
    });
  }

  const PASTEL_CATEGORY_CYCLE = ['#DCEEFF', '#EDE9FE', '#FFEAD5', '#DDF7EA', '#FEF6D8', '#FCE7F3', '#E0F7FA', '#FCE8D5'];

  function renderColorLegend() {
    el.colorLegendStrip.innerHTML = Object.entries(Engine.DEFAULT_CATEGORY_COLORS)
      .map(([catId, meta]) => {
        const hex = getCategoryColor(catId);
        const accent = getCategoryAccent(catId);
        return `<button type="button" class="legend-chip" data-legend-cat="${escapeHtml(catId)}" style="background:${escapeHtml(hex)}; border-left:5px solid ${escapeHtml(accent)};" title="Click to cycle ${escapeHtml(meta.label)} color">
          <span class="legend-swatch" style="background:${escapeHtml(accent)}"></span>
          ${escapeHtml(meta.label.split(' ')[0])}
        </button>`;
      })
      .join('');
    el.colorLegendStrip.querySelectorAll('[data-legend-cat]').forEach((chip) => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const catId = chip.dataset.legendCat;
        if (!catId) return;
        AudioFX.playSelect();
        state.settings.uniformTheme = 'none';
        const cur = String(state.settings.categoryColors?.[catId] || '').toUpperCase();
        const idx = PASTEL_CATEGORY_CYCLE.findIndex((c) => c.toUpperCase() === cur);
        const nextColor = PASTEL_CATEGORY_CYCLE[(idx + 1) % PASTEL_CATEGORY_CYCLE.length];
        state.settings.categoryColors[catId] = nextColor;
        applyAppearance();
        saveState();
        renderAll();
        showToast(`🎨 Changed ${getCategoryLabel(catId)} color to ${nextColor}`);
      });
    });
  }

  function updateWordCounter() {
    const text = el.dumpInput.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    el.charMeta.textContent = `${words} ${words === 1 ? 'word' : 'words'}`;
  }

  function copyText(text, toastMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(toastMsg || 'Copied!'),
        () => fallbackCopy(text, toastMsg)
      );
    } else {
      fallbackCopy(text, toastMsg);
    }
  }

  function fallbackCopy(text, toastMsg) {
    const tmp = document.createElement('textarea');
    tmp.value = text;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    tmp.remove();
    showToast(toastMsg || 'Copied!');
  }

  function launchConfetti(count = 28) {
    const colors = ['#d9ff42', '#cfe8ff', '#e3d5ff', '#d9f9ec', '#ffd426'];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.top = '-14px';
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.25}s`;
      el.confettiLayer.appendChild(piece);
      setTimeout(() => piece.remove(), 1700);
    }
  }

  function awardXpOnce(eventKey, points, reason) {
    const val = Math.max(0, Math.round(Number(points) || 0));
    if (!val) return false;
    if (eventKey && window.MindfluxXpLedger) {
      const res = window.MindfluxXpLedger.awardOnce(eventKey, val, reason || eventKey);
      if (!res.awarded) return false;
      state.xpLedger = window.MindfluxXpLedger.getEntries();
    }
    state.xp += val;
    return true;
  }

  function buildDiagramSnapshot(res) {
    if (!res || typeof res !== 'object') return null;
    return {
      hooks: Array.isArray(res.hooks) ? res.hooks.slice(0, 12) : [],
      parking: Array.isArray(res.parking) ? res.parking.slice(0, 12) : [],
      themes: Array.isArray(res.themes) ? res.themes.slice(0, 8) : [],
      keywords: Array.isArray(res.keywords) ? res.keywords.slice(0, 10) : [],
      mindmapNodes: Array.isArray(res.mindmapNodes) ? res.mindmapNodes.slice(0, 60) : [],
      flowchartSteps: Array.isArray(res.flowchartSteps) ? res.flowchartSteps.slice(0, 25) : [],
      microSprint: res.microSprint || null,
      stats: res.stats || { fragments: 0, clarityScore: 70, quickWins: 0 },
    };
  }

  function saveCurrentWorkspaceToProject() {
    const pid = state.currentWorkingProjectId;
    if (!pid) return;
    const proj = getProjectById(pid);
    if (!proj) return;
    if (el.dumpInput?.value?.trim()) proj.savedDump = el.dumpInput.value.trim();
    else if (state.rawText) proj.savedDump = state.rawText;
    if (state.result) proj.diagramSnapshot = buildDiagramSnapshot(state.result);
    proj.updatedAt = Date.now();
  }

  function deriveProjectTitle(rawText, synthOrAction) {
    if (Engine.derivePrimaryProjectName && synthOrAction && Array.isArray(synthOrAction.actions)) {
      return Engine.derivePrimaryProjectName(rawText, synthOrAction);
    }
    const firstLine = (synthOrAction?.title || String(rawText || '').split('\n')[0] || '').trim();
    const cleaned = firstLine.replace(/[^\w\s&'-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleaned) return 'Started Project';
    return cleaned.length > 32 ? `${cleaned.slice(0, 29).trim()}...` : cleaned;
  }

  function ensureStartedProjectForDump(rawText, synthOrAction, explicitProjectId) {
    if (!Array.isArray(state.projects)) state.projects = [];
    if (explicitProjectId) {
      const existing = getProjectById(explicitProjectId);
      if (existing) {
        existing.savedDump = rawText;
        existing.status = 'in_progress';
        existing.updatedAt = Date.now();
        return existing;
      }
    }
    const topAction = Array.isArray(synthOrAction?.actions) ? synthOrAction.actions[0] : synthOrAction;
    const derivedName = deriveProjectTitle(rawText, synthOrAction);
    const normDerived = normKey(derivedName);
    const matching = state.projects.find((p) => normKey(p.name) === normDerived && p.status !== 'completed');
    if (matching) {
      matching.savedDump = rawText;
      matching.status = 'in_progress';
      matching.updatedAt = Date.now();
      return matching;
    }
    const PROJECT_TINTS = ['#EDE9FE', '#DCEEFF', '#DDF7EA', '#FFEAD5', '#FEF6D8', '#FCE7F3'];
    const catId = topAction?.theme?.id || 'BUILD';
    const created = {
      id: Engine.uid('proj'),
      name: derivedName,
      emoji: Engine.smartEmoji(derivedName, catId) || '🚀',
      color: PROJECT_TINTS[state.projects.length % PROJECT_TINTS.length],
      dueDate: String(el.playgroundDateInput?.value || '').trim(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: 'in_progress',
      autoSaved: true,
      savedDump: rawText,
      diagramSnapshot: null,
    };
    state.projects.unshift(created);
    return created;
  }

  function hopBackIntoProject(projectId) {
    const proj = getProjectById(projectId);
    if (!proj) return;
    saveCurrentWorkspaceToProject();
    AudioFX.playSelect();
    state.currentWorkingProjectId = proj.id;
    state.activeProjectId = proj.id;
    if (el.playgroundProjectSelect) el.playgroundProjectSelect.value = proj.id;
    if (el.noteProjectSelect) el.noteProjectSelect.value = proj.id;
    if (proj.savedDump && el.dumpInput) {
      el.dumpInput.value = proj.savedDump;
      state.rawText = proj.savedDump;
      updateWordCounter();
    }
    const existingActions = (state.result && Array.isArray(state.result.actions)) ? state.result.actions : [];
    if (proj.diagramSnapshot) {
      state.result = {
        ...proj.diagramSnapshot,
        actions: existingActions,
      };
    } else if (proj.savedDump) {
      const fresh = Engine.synthesize(proj.savedDump);
      fresh.actions = existingActions;
      state.result = fresh;
    }
    state.viewMode = 'board';
    saveState();
    renderAll();
    document.getElementById('boardWorkspacePane')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    showToast(`🚀 Hopped back into "${proj.emoji || '📁'} ${proj.name}"!`);
  }

  function runPress() {
    const text = el.dumpInput.value.trim();
    if (!text) {
      showToast('Drop a few messy thoughts first!');
      el.dumpInput.focus();
      return;
    }

    AudioFX.playPress();
    el.pressBtn.classList.add('pressing');
    el.pressConsole.classList.remove('slam');
    void el.pressConsole.offsetWidth;
    el.pressConsole.classList.add('slam');
    setTimeout(() => el.pressBtn.classList.remove('pressing'), 180);

    // Preserve previous active project's snapshot and any incomplete project tasks before synthesizing new dump
    saveCurrentWorkspaceToProject();
    const prevIncompleteActions = (state.result && Array.isArray(state.result.actions))
      ? state.result.actions.filter((a) => !a.done && !a.archived && a.projectId)
      : [];

    state.rawText = text;
    const synthStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const synthesized = Engine.synthesize(text);
    const structured = window.MindfluxCore?.analyzePromptStructured
      ? window.MindfluxCore.analyzePromptStructured(text, new Date())
      : null;

    const pickedDateKey = String(el.playgroundDateInput?.value || '').trim();
    const explicitProjId = String(el.playgroundProjectSelect?.value || '').trim();
    const targetProject = ensureStartedProjectForDump(text, synthesized, explicitProjId);
    const targetProjectId = targetProject.id;
    state.currentWorkingProjectId = targetProjectId;
    if (el.playgroundProjectSelect) el.playgroundProjectSelect.value = targetProjectId;

    const currentProjectActions = Array.isArray(synthesized.actions) ? synthesized.actions : [];
    const autoLinkedReminderActionIds = new Set();
    currentProjectActions.forEach((a) => {
      a.taskId = a.taskId || Engine.uid('task');
      if (pickedDateKey) a.scheduledDate = pickedDateKey;
      a.projectId = targetProjectId;
      a.updatedAt = Date.now();
    });

    // Extract multi-intent reminders & link them to matching synthesized tasks via a single taskId
    if (structured && Array.isArray(structured.reminders)) {
      const tokenSet = (str) => new Set(normKey(str).split(/\s+/).filter((w) => w.length >= 3));
      structured.reminders.forEach((r) => {
        if (!r.dueAt) return;
        const rTokens = tokenSet(r.title);
        let matchedAct = currentProjectActions.find((a) => !a.linkedReminderId && normKey(a.title) === normKey(r.title));
        if (!matchedAct && rTokens.size > 0) {
          let bestScore = 0;
          currentProjectActions.forEach((a) => {
            if (a.linkedReminderId) return;
            const aTokens = tokenSet(`${a.title} ${a.raw || ''}`);
            let overlap = 0;
            rTokens.forEach((t) => { if (aTokens.has(t)) overlap += 1; });
            const ratio = overlap / Math.max(1, Math.min(rTokens.size, aTokens.size));
            if (overlap >= 1 && ratio >= 0.5 && ratio > bestScore) {
              bestScore = ratio;
              matchedAct = a;
            }
          });
        }
        const canonicalTaskId = matchedAct?.taskId || Engine.uid('task');
        const remTitle = matchedAct?.title || r.title;
        const remDateKey = window.MindfluxCore?.toLocalDateKey ? window.MindfluxCore.toLocalDateKey(r.dueAt) : '';
        if (matchedAct && remDateKey && !pickedDateKey) {
          matchedAct.scheduledDate = remDateKey;
        }
        const remRes = addReminderRecord({
          emoji: '⏰',
          title: remTitle,
          note: '',
          dueAt: new Date(r.dueAt),
          recurrence: r.recurrence || matchedAct?.recurrence || null,
          durationMinutes: matchedAct?.durationMinutes || r.durationMinutes || 30,
          taskId: canonicalTaskId,
          linkedActionId: matchedAct?.id || null,
          projectId: targetProjectId,
        });
        if (matchedAct) {
          matchedAct.taskId = canonicalTaskId;
          if (remRes?.reminder?.id) matchedAct.linkedReminderId = remRes.reminder.id;
          autoLinkedReminderActionIds.add(matchedAct.id);
        }
      });
    }

    // Merge incomplete actions from other projects so they remain accessible across switches
    const otherProjActions = prevIncompleteActions.filter((a) => a.projectId !== targetProjectId);
    synthesized.actions = [...currentProjectActions, ...otherProjActions];

    targetProject.diagramSnapshot = buildDiagramSnapshot(synthesized);
    targetProject.status = 'in_progress';
    targetProject.updatedAt = Date.now();

    state.result = synthesized;
    state.aiMode = 'offline';
    const parseMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - synthStart;
    window.MindfluxTelemetry?.recordPerf?.('runPress_synthesize', parseMs);

    state.pressCount += 1;
    awardXpOnce(`press_${targetProjectId}_${state.pressCount}`, 10, `Mindfluxed: ${targetProject.name}`);
    recordActivity('press', targetProject.name || text.split('\n')[0]);
    if (capsuleApi && typeof capsuleApi.checkConnectionsForText === 'function') {
      capsuleApi.checkConnectionsForText(text);
    }
    state.activeTheme = 'ALL';
    state.deskPositions = {};
    state.flashcardIdx = 0;
    state.flashcardFlipped = false;

    const firstTimedAct = currentProjectActions.find((a) => a.durationMinutes > 0);
    if (!state.timer.running) {
      if (firstTimedAct) {
        state.timer.duration = firstTimedAct.durationMinutes * 60;
      } else if (synthesized.studySession?.recommendedMinutes) {
        state.timer.duration = synthesized.studySession.recommendedMinutes * 60;
      }
    }
    resetTimer();
    let createdStickyId = null;
    if (state.fluxSaveMode === 'sticky' || state.fluxSaveMode === 'priority') {
      const isPriority = state.fluxSaveMode === 'priority';
      const projActions = state.result.actions.filter((a) => a.projectId === targetProjectId);
      const topAct = projActions[0] || state.result.actions[0];
      const title = (topAct && topAct.title) || text.split('\n')[0];
      const bodyLines = isPriority ? projActions.slice(1, 4).map((a) => `• ${a.title}`).join('\n') : '';
      const catId = (topAct && topAct.theme && topAct.theme.id) || (isPriority ? 'BUILD' : 'IDEA');
      const k = normKey(title);
      const existingSticky = k
        ? state.stickies.find((s) => Boolean(s.isBigNote) === isPriority && normKey(s.text) === k)
        : null;
      if (existingSticky) {
        createdStickyId = existingSticky.id;
        if (pickedDateKey && !existingSticky.scheduledDate) existingSticky.scheduledDate = pickedDateKey;
        if (topAct) {
          const sharedTid = topAct.taskId || existingSticky.taskId || Engine.uid('task');
          topAct.taskId = sharedTid;
          existingSticky.taskId = sharedTid;
          topAct.linkedStickyId = existingSticky.id;
          existingSticky.linkedActionId = topAct.id;
        }
        existingSticky.updatedAt = Date.now();
      } else {
        const sharedTid = (topAct && topAct.taskId) || Engine.uid('task');
        if (topAct) topAct.taskId = sharedTid;
        createdStickyId = Engine.uid('desk');
        state.stickies.unshift({
          id: createdStickyId,
          taskId: sharedTid,
          emoji: isPriority ? '🔥' : Engine.smartEmoji(title, catId),
          categoryId: catId,
          text: title,
          body: bodyLines || (isPriority ? text : ''),
          stamp: null,
          importance: isPriority ? 'high' : 'low',
          isPriority,
          isBigNote: isPriority,
          scheduledDate: pickedDateKey || topAct?.scheduledDate || undefined,
          projectId: targetProjectId,
          linkedActionId: topAct ? topAct.id : undefined,
          done: false,
          updatedAt: Date.now(),
        });
        if (topAct) topAct.linkedStickyId = createdStickyId;
        awardXpOnce(`desk_create_${createdStickyId}`, 5, isPriority ? 'Pinned Priority Note' : 'Pinned Sticky Note');
      }
    }

    // Non-blocking background cloud AI enhancement if server proxy exists
    if (window.MindfluxCloud?.analyzePromptWithAi) {
      window.MindfluxCloud.analyzePromptWithAi(text).then((aiRes) => {
        if (aiRes && aiRes.mode === 'ai') {
          state.aiMode = 'ai';
          applyAppearance();
        }
      }).catch(() => {});
    }

    const createdActionIds = currentProjectActions.map((a) => a.id);
    if (!Array.isArray(state.result.checkPrompts)) state.result.checkPrompts = [];
    state.result.checkPrompts.forEach((p) => {
      p.stickyId = createdStickyId;
      p.createdActionIds = createdActionIds;
      if (pickedDateKey && !p.suggestedDateKey) p.suggestedDateKey = pickedDateKey;
      if (p.actionId && autoLinkedReminderActionIds.has(p.actionId)) {
        p.resolved = true;
      }
    });

    if (!pickedDateKey && !state.result.checkPrompts.some((p) => !p.resolved)) {
      const topAct = currentProjectActions.find((a) => !autoLinkedReminderActionIds.has(a.id));
      if (topAct) {
        const fallbackTitle = (topAct.title || 'New Idea').trim().slice(0, 72);
        const todayStr = getLocalTodayKey();
        const inferredDate = Engine.inferSuggestedDateKey ? Engine.inferSuggestedDateKey(text) : todayStr;
        state.result.checkPrompts.push({
          id: Engine.uid('ask'),
          actionId: topAct.id,
          stickyId: createdStickyId,
          createdActionIds,
          emoji: '🗓️',
          kindLabel: 'PICK CALENDAR DATE',
          question: `What date should I put "${fallbackTitle}" on your Calendar?`,
          originalTitle: fallbackTitle,
          suggestedMinutes: 60,
          suggestedDateKey: inferredDate,
          resolved: false,
        });
      }
    }

    if (pickedDateKey && calendarApi && typeof calendarApi.selectDate === 'function') {
      calendarApi.selectDate(pickedDateKey);
    }

    saveState();
    renderAll();
    if (state.fluxSaveMode === 'sticky') {
      showToast('⚡ Fluxed + pinned Small Sticky (+15 XP)');
    } else if (state.fluxSaveMode === 'priority') {
      showToast('⚡ Fluxed + saved Priority Big Note (+15 XP)');
    } else {
      showToast(`⚡ Mindfluxed ${state.result.stats.fragments} ideas (+10 XP)`);
    }
  }

  // TIMER
  function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderTimer() {
    const clock = formatClock(state.timer.remaining);
    el.timerDisplay.textContent = clock;
    const pct = Math.max(0, (state.timer.remaining / Math.max(1, state.timer.duration)) * 100);
    el.timerProgressBar.style.width = `${pct}%`;
    el.timerToggleBtn.textContent = state.timer.running ? '⏸ PAUSE' : '▶ START';
    if (el.deskMiniTimerBtn) {
      el.deskMiniTimerBtn.textContent = `⏱️ ${clock} ${state.timer.running ? '⏸ PAUSE' : '▶ START'}`;
      el.deskMiniTimerBtn.className = state.timer.running ? 'btn btn-lime btn-xs' : 'btn btn-cream btn-xs';
    }
    document.querySelectorAll('.timer-preset-btn').forEach((btn) => {
      const active = Number(btn.dataset.mins) * 60 === state.timer.duration;
      btn.style.background = active ? 'var(--yellow)' : 'var(--surface)';
    });
  }

  function resetTimer() {
    clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
    state.timer.running = false;
    state.timer.remaining = state.timer.duration;
    renderTimer();
  }

  function setSprintMinutes(mins) {
    AudioFX.playClick();
    state.timer.duration = mins * 60;
    resetTimer();
  }

  function toggleTimer() {
    AudioFX.playClick();
    if (state.timer.running) {
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
      state.timer.running = false;
      renderTimer();
      return;
    }
    state.timer.running = true;
    renderTimer();
    state.timer.intervalId = setInterval(() => {
      state.timer.remaining -= 1;
      if (state.timer.remaining <= 0) {
        state.timer.remaining = 0;
        clearInterval(state.timer.intervalId);
        state.timer.intervalId = null;
        state.timer.running = false;
        AudioFX.playVictory();
        launchConfetti(26);
        awardXpOnce(`sprint_done_${Date.now()}`, 20, 'Timed study session completed');
        recordActivity('study_session', state.result?.microSprint?.title || 'Study Session');
        saveState();
        renderTopStats();
        showToast('🏆 Sprint complete! +20 XP');
      }
      renderTimer();
    }, 1000);
  }

  function getLocalTodayKey() {
    if (window.MindfluxCalendar?.todayKey) return window.MindfluxCalendar.todayKey();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getTodayTwistCount() {
    const tk = getLocalTodayKey();
    if (!state.twistDaily || state.twistDaily.dateKey !== tk) return 0;
    return Math.max(0, Number(state.twistDaily.count) || 0);
  }

  function triggerSparkBooster() {
    if (!state.result) {
      showToast('Flux a dump first to add a Spark Twist!');
      return;
    }
    const tk = getLocalTodayKey();
    const usedToday = getTodayTwistCount();
    if (usedToday >= 5) {
      AudioFX.playClick();
      showToast('🎰 Daily limit reached (5/5 Surprise Twists used today) — come back tomorrow!');
      return;
    }
    AudioFX.playPop();
    const twist = Engine.mintSparkBooster(state.result);
    const newAction = {
      id: Engine.uid('act'),
      emoji: twist.emoji,
      title: twist.text,
      raw: twist.text,
      theme: {
        id: twist.categoryId,
        emoji: Engine.smartEmoji(twist.text, twist.categoryId),
        label: getCategoryLabel(twist.categoryId),
        color: 'lilac',
      },
      badge: 'SPARK TWIST',
      tone: 'lavender',
      sprintScore: 88,
      done: false,
      stamp: null,
      branches: [],
    };
    state.result.actions.unshift(newAction);
    state.result.mindmapNodes.push({
      id: `mm_${newAction.id}`,
      parentId: 'root',
      kind: 'SPARK',
      categoryId: twist.categoryId,
      title: `${twist.emoji} ${twist.text}`,
      x: 24,
      y: 175,
    });
    reorganizeMindmap(true);
    state.twistDaily = { dateKey: tk, count: usedToday + 1 };
    awardXpOnce(`twist_${tk}_${usedToday + 1}`, 1, 'Surprise Twist');
    saveState();
    renderAll();
    showToast(`${twist.emoji} Surprise Twist added (+1 XP · ${usedToday + 1}/5 today)!`);
  }

  // EXPANDING IDEAS INTO SUB-BRANCHES
  function expandItem(kind, id) {
    if (!state.result) return;
    const list = kind === 'action' ? state.result.actions : state.result.hooks;
    const item = list.find((x) => x.id === id);
    if (!item) return;

    AudioFX.playPop();
    if (!Array.isArray(item.branches)) item.branches = [];
    if (item.branches.length > 0) {
      item.branches = []; // Toggle collapse
      saveState();
      renderAll();
      return;
    }

    const catId = item.theme ? item.theme.id : 'IDEA';
    item.branches = Engine.expandIdea(item.title, catId);

    // Also mirror expanded branches into Mindmap nodes!
    if (!Array.isArray(state.result.mindmapNodes)) {
      state.result.mindmapNodes = Engine.buildMindmap(state.result);
    }
    const parentNodeId = `mm_${item.id}`;
    let parentNode = state.result.mindmapNodes.find((n) => n.id === parentNodeId);
    if (!parentNode) {
      parentNode = {
        id: parentNodeId,
        parentId: 'root',
        kind: kind.toUpperCase(),
        categoryId: catId,
        title: item.title,
        x: 260,
        y: 220,
      };
      state.result.mindmapNodes.push(parentNode);
    }
    item.branches.forEach((br, idx) => {
      state.result.mindmapNodes.push({
        id: `mm_${br.id}`,
        parentId: parentNode.id,
        kind: br.label,
        categoryId: br.categoryId,
        title: br.text,
        x: parentNode.x,
        y: parentNode.y + 135 + idx * 125,
      });
    });
    reorganizeMindmap(true);

    saveState();
    renderAll();
    showToast('🌿 Expanded into 3 sub-branches (synced to Mindmap)!');
  }

  const missionFadeTimers = new Map();

  function triggerXpPop() {
    const heroPill = el.xpValue?.closest('.stat-pill-hero');
    if (!heroPill) return;
    heroPill.classList.remove('xp-pop');
    void heroPill.offsetWidth;
    heroPill.classList.add('xp-pop');
  }

  function scheduleMissionFade(actionId) {
    if (missionFadeTimers.has(actionId)) {
      clearTimeout(missionFadeTimers.get(actionId));
    }
    const tid = setTimeout(() => {
      missionFadeTimers.delete(actionId);
      const cur = state.result?.actions?.find((a) => a.id === actionId);
      if (cur && cur.done) {
        cur.archived = true;
        saveState({ skipHistory: true });
        renderAll();
      }
    }, 1900);
    missionFadeTimers.set(actionId, tid);
  }

  function spawnNextRecurringReminder(rem) {
    if (!rem || !rem.recurrence || !window.MindfluxCore?.computeNextRecurrence) return null;
    const nextIso = window.MindfluxCore.computeNextRecurrence(rem.dueAt, rem.recurrence);
    if (!nextIso) return null;
    const nextKey = window.MindfluxCore.toLocalDateKey(nextIso);
    const alreadyExists = state.reminders.some((x) => {
      if (x.done || x.title.trim().toLowerCase() !== rem.title.trim().toLowerCase()) return false;
      return window.MindfluxCore.toLocalDateKey(x.dueAt) === nextKey;
    });
    if (alreadyExists) return null;
    const nextRem = {
      id: Engine.uid('rem'),
      taskId: Engine.uid('task'),
      emoji: rem.emoji || '🔁',
      title: rem.title,
      note: rem.note || '',
      dueAt: nextIso,
      recurrence: rem.recurrence,
      durationMinutes: rem.durationMinutes || 30,
      parentReminderId: rem.id,
      projectId: rem.projectId || undefined,
      notifiedAt: null,
      done: false,
      updatedAt: Date.now(),
    };
    state.reminders.unshift(nextRem);
    showToast(`🔁 Next "${rem.title}" scheduled for ${formatExactDateTime(nextIso)}!`);
    return nextRem;
  }

  function syncTaskGroupCompletion(sourceRec, nextDone) {
    const now = Date.now();
    const tid = sourceRec?.taskId || '';
    const linkedActions = (state.result && Array.isArray(state.result.actions)) ? state.result.actions : [];
    const matchedActions = linkedActions.filter((a) => (tid && a.taskId === tid)
      || a.id === sourceRec?.id
      || a.id === sourceRec?.linkedActionId
      || a.linkedStickyId === sourceRec?.id
      || a.linkedReminderId === sourceRec?.id);
    const matchedStickies = (state.stickies || []).filter((s) => (tid && s.taskId === tid)
      || s.id === sourceRec?.id
      || s.id === sourceRec?.linkedStickyId
      || s.linkedActionId === sourceRec?.id);
    const matchedRems = (state.reminders || []).filter((r) => (tid && r.taskId === tid)
      || r.id === sourceRec?.id
      || r.id === sourceRec?.linkedReminderId
      || r.linkedActionId === sourceRec?.id);

    matchedActions.forEach((a) => {
      a.done = nextDone;
      a.updatedAt = now;
      if (nextDone) {
        a.completedAt = now;
        a.archived = false;
        scheduleMissionFade(a.id);
      } else {
        if (missionFadeTimers.has(a.id)) {
          clearTimeout(missionFadeTimers.get(a.id));
          missionFadeTimers.delete(a.id);
        }
        a.completedAt = null;
        a.archived = false;
      }
    });
    matchedStickies.forEach((s) => {
      s.done = nextDone;
      s.completedAt = nextDone ? now : null;
      s.updatedAt = now;
    });
    matchedRems.forEach((r) => {
      r.done = nextDone;
      r.updatedAt = now;
      if (nextDone) spawnNextRecurringReminder(r);
    });
    return { matchedActions, matchedStickies, matchedRems };
  }

  function toggleActionDone(actionId) {
    if (!state.result) return;
    const item = state.result.actions.find((a) => a.id === actionId);
    if (!item) return;
    const nextDone = !item.done;
    const { matchedActions } = syncTaskGroupCompletion(item, nextDone);

    if (nextDone) {
      const xpKey = item.taskId ? `task_done:${item.taskId}` : `mission_done:${item.id}`;
      const earned = !item.xpAwarded && awardXpOnce(xpKey, 15, `Mission: ${item.title}`);
      if (earned) matchedActions.forEach((a) => { a.xpAwarded = true; });
      recordActivity('mission_done', item.title);
      AudioFX.playPop();
      triggerXpPop();
      if (state.result.actions.length > 0 && state.result.actions.every((a) => a.done)) {
        AudioFX.playVictory();
        launchConfetti(34);
        showToast(earned ? '🚀 ALL MISSIONS CLEARED! +15 XP' : '🚀 ALL MISSIONS CLEARED!');
        if (vaultApi) vaultApi.suggestSaveCompleted(item.title);
      } else {
        showToast(earned ? '✅ Mission Complete! +15 XP!' : '✅ Mission Complete!');
      }
    } else {
      AudioFX.playClick();
    }

    if (state.result.microSprint && state.result.microSprint.actionId === actionId && item.done) {
      const nextOpen = state.result.actions.find((a) => !a.done && !a.archived);
      if (nextOpen) {
        state.result.microSprint = {
          actionId: nextOpen.id,
          title: nextOpen.title,
          badge: nextOpen.badge,
          durationMinutes: nextOpen.durationMinutes || undefined,
          reason: 'Next open step queued automatically!',
        };
      }
    }
    saveState();
    renderAll();
  }

  function promoteActionToSprint(actionId) {
    if (!state.result) return;
    const item = state.result.actions.find((a) => a.id === actionId);
    if (!item) return;
    AudioFX.playStamp();
    if (item.durationMinutes && item.durationMinutes > 0) {
      state.timer.duration = item.durationMinutes * 60;
      resetTimer();
    }
    state.result.microSprint = {
      actionId: item.id,
      title: item.title,
      badge: item.badge,
      durationMinutes: item.durationMinutes || undefined,
      reason: item.durationMinutes
        ? `⏱️ ${item.durationMinutes}-minute timed mission ready in Sprint Timer!`
        : 'Pinned by you as #1 focus right now.',
    };
    saveState();
    renderAll();
    document.getElementById('sprintSection')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    showToast(item.durationMinutes ? `⏱️ Loaded ${item.durationMinutes}m sprint: ${item.title}` : '⚡ Pinned to Micro-Sprint!');
  }

  function deleteStickyById(stickyId) {
    const st = state.stickies.find((s) => s.id === stickyId);
    if (!st) return false;
    if (window.MindfluxTrash) {
      window.MindfluxTrash.add('sticky', st);
      state.trash = window.MindfluxTrash.list();
    }
    const tid = st.taskId || '';
    state.stickies = state.stickies.filter((s) => s.id !== stickyId);
    if (state.result?.actions) {
      state.result.actions = state.result.actions.filter((a) => a.id !== st.linkedActionId && (!tid || a.taskId !== tid));
    }
    if (tid) {
      state.reminders = state.reminders.filter((r) => r.taskId !== tid && r.linkedActionId !== st.linkedActionId);
    }
    return true;
  }

  function syncStickyPriority(sticky, nextHigh) {
    if (!sticky) return;
    sticky.isPriority = Boolean(nextHigh);
    sticky.isBigNote = Boolean(nextHigh);
    sticky.importance = nextHigh ? 'high' : 'low';
    sticky.emoji = nextHigh ? '🔥' : Engine.smartEmoji(sticky.text || '', sticky.categoryId || 'IDEA');
    sticky.updatedAt = Date.now();
    if (sticky.linkedActionId && state.result?.actions) {
      const linkedAct = state.result.actions.find((a) => a.id === sticky.linkedActionId);
      if (linkedAct) {
        linkedAct.importance = nextHigh ? 'high' : 'medium';
        linkedAct.updatedAt = sticky.updatedAt;
      }
    }
  }

  function toggleStickyDone(stickyId) {
    const item = state.stickies.find((s) => s.id === stickyId);
    if (!item) return null;
    const nextDone = !item.done;
    const { matchedActions } = syncTaskGroupCompletion(item, nextDone);
    if (nextDone) {
      const linkedAct = matchedActions[0];
      const xpKey = item.taskId ? `task_done:${item.taskId}` : (linkedAct ? `mission_done:${linkedAct.id}` : `sticky_done:${item.id}`);
      const pts = linkedAct ? 15 : 4;
      const earned = !item.xpAwarded && (!linkedAct || !linkedAct.xpAwarded) && awardXpOnce(xpKey, pts, item.text || 'Note');
      if (earned) {
        item.xpAwarded = true;
        matchedActions.forEach((a) => { a.xpAwarded = true; });
      }
      recordActivity('desk_done', item.text || 'Note');
      if ((item.isBigNote || item.isPriority) && vaultApi && item.text) {
        vaultApi.suggestSaveCompleted(item.text);
      }
    }
    return item;
  }

  function deleteAction(actionId) {
    if (!state.result) return;
    AudioFX.playUncheck();
    const target = state.result.actions.find((a) => a.id === actionId);
    if (target && window.MindfluxTrash) {
      window.MindfluxTrash.add('mission', target);
      state.trash = window.MindfluxTrash.list();
    }
    const tid = target?.taskId || '';
    state.stickies = state.stickies.filter((s) => s.id !== target?.linkedStickyId && (!tid || s.taskId !== tid));
    state.reminders = state.reminders.filter((r) => r.id !== target?.linkedReminderId && r.linkedActionId !== actionId && (!tid || r.taskId !== tid));
    state.result.actions = state.result.actions.filter((a) => a.id !== actionId);
    saveState();
    renderAll();
    showToast('🗑️ Mission moved to Recoverable Trash');
  }

  function toggleHookStamp(hookId) {
    if (!state.result) return;
    const hook = state.result.hooks.find((h) => h.id === hookId);
    if (!hook) return;
    hook.stamped = !hook.stamped;
    AudioFX.playStamp();
    saveState();
    renderAll();
  }

  function remixHooks() {
    if (!state.result) return;
    AudioFX.playPop();
    const kws = state.result.keywords;
    const a = kws[0] || 'work';
    const b = kws[1] || 'chaos';
    const c = kws[2] || 'clarity';

    const templates = [
      { tag: 'SPICY CONTRARIAN', title: `Stop treating ${a} like a checklist — treat it like a ${b} filter.`, subline: 'Remixed contrarian opener.', color: 'coral' },
      { tag: 'MICRO-STORY', title: `What changed when I ditched ${b} and focused only on ${a} for 15 minutes.`, subline: 'Remixed case-study hook.', color: 'yellow' },
      { tag: 'BOLD PROMISE', title: `Turn raw ${a} ramble into ${c} before your tea cools down.`, subline: 'Remixed benefit-first pitch.', color: 'lime' },
    ];
    const pick = templates[Math.floor(Math.random() * templates.length)];
    state.result.hooks.unshift({
      id: Engine.uid('hook'),
      ...pick,
      theme: { id: 'CONTENT', label: 'Content & Hooks', color: 'lilac' },
      stamped: false,
      branches: [],
    });
    state.result.hooks = state.result.hooks.slice(0, 7);
    saveState();
    renderAll();
    showToast('🎲 Fresh hook minted!');
  }

  function promoteParkingToAction(parkId) {
    if (!state.result) return;
    const idx = state.result.parking.findIndex((p) => p.id === parkId);
    if (idx === -1) return;
    const [parked] = state.result.parking.splice(idx, 1);
    AudioFX.playPop();
    state.result.actions.unshift({
      id: Engine.uid('act'),
      title: `Resolve: ${parked.title.replace(/\?+$/, '')}`,
      raw: parked.title,
      theme: parked.theme,
      badge: 'NEXT UP',
      tone: 'yellow',
      sprintScore: 75,
      done: false,
      stamp: null,
      branches: [],
    });
    saveState();
    renderAll();
    showToast('→ Promoted to Action Card!');
  }

  function removeParking(parkId) {
    if (!state.result) return;
    AudioFX.playClick();
    state.result.parking = state.result.parking.filter((p) => p.id !== parkId);
    saveState();
    renderAll();
  }

  // TOP & THEME RENDERING
  function renderTopStats() {
    el.rankLabel.textContent = getRankTitle(state.xp);
    el.xpValue.textContent = `${state.xp} XP`;
    el.moodBtn.textContent = MOODS[state.moodIdx % MOODS.length].label;
    el.clarityValue.textContent = state.result ? `${state.result.stats.clarityScore}%` : '--%';
    if (el.twistBtn) {
      const remaining = Math.max(0, 5 - getTodayTwistCount());
      el.twistBtn.textContent = remaining > 0 ? `🎰 SURPRISE TWIST (${remaining}/5)` : '🎰 TWIST LIMIT (0/5)';
      el.twistBtn.style.opacity = remaining > 0 ? '1' : '0.6';
    }
    el.soundToggleBtn.textContent = state.soundEnabled ? '🔊 SFX: ON' : '🔇 SFX: OFF';

    document.querySelectorAll('.view-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.viewMode);
    });
  }

  function renderThemes() {
    if (!state.result || !state.result.themes.length) {
      el.themeBar.classList.add('hidden');
      return;
    }
    el.themeBar.classList.remove('hidden');
    const totalItems = state.result.actions.length + state.result.parking.length;

    let pillsHtml = `<button type="button" class="theme-filter-btn ${state.activeTheme === 'ALL' ? 'active' : ''}" data-theme="ALL">ALL (${totalItems})</button>`;
    state.result.themes.forEach((t) => {
      const active = state.activeTheme === t.id ? 'active' : '';
      pillsHtml += `<button type="button" class="theme-filter-btn ${active}" data-theme="${escapeHtml(t.id)}">${escapeHtml(t.label)} (${t.count})</button>`;
    });

    el.themePills.innerHTML = pillsHtml;
    el.themePills.querySelectorAll('.theme-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        state.activeTheme = btn.dataset.theme;
        saveState();
        renderAll();
      });
    });

    el.keywordChips.innerHTML = state.result.keywords
      .map((kw) => `<span class="keyword-chip">#${escapeHtml(kw)}</span>`)
      .join('');
  }

  function renderSprint() {
    if (!state.result || !state.result.microSprint) {
      el.sprintSection.classList.add('hidden');
      return;
    }
    el.sprintSection.classList.remove('hidden');
    el.sprintBadge.textContent = state.result.microSprint.badge;
    el.sprintTitle.textContent = state.result.microSprint.title;
    el.sprintReason.textContent = state.result.microSprint.reason;
    renderTimer();
  }

  function getProjectById(projectId) {
    if (!projectId) return null;
    return (state.projects || []).find((p) => p.id === projectId) || null;
  }

  function getProjectBadgeHtml(projectId) {
    const p = getProjectById(projectId);
    if (!p) return '';
    return `<span class="badge-brutal proj-inline-badge" style="background:${escapeHtml(p.color || '#EDE9FE')}; color:#111111; border-color:#111111;">${escapeHtml(p.emoji || '📁')} ${escapeHtml(p.name)}</span>`;
  }

  function ensureSynthResult(seedText) {
    if (state.result) return state.result;
    const shell = Engine.synthesize(seedText || 'My Quests');
    shell.actions = [];
    shell.microSprint = null;
    state.result = shell;
    return state.result;
  }

  function createSyncedTask({ title, categoryId, importance, dateKey, projectId }) {
    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) return null;
    const cat = categoryId || 'BUILD';
    const imp = importance || 'high';
    const isHigh = imp === 'high';
    const effectiveDate = dateKey || getLocalTodayKey();
    const effectiveProj = projectId !== undefined
      ? String(projectId || '').trim()
      : (state.activeProjectId !== 'ALL' ? state.activeProjectId : '');

    const res = ensureSynthResult(cleanTitle);
    const mini = Engine.synthesize(cleanTitle);
    const baseAction = (mini.actions && mini.actions[0]) || { tone: 'lime', badge: 'MISSION', sprintScore: 85 };
    const stickyId = Engine.uid('desk');
    const actionId = Engine.uid('act');
    const sharedTaskId = Engine.uid('task');
    const emoji = isHigh ? '🔥' : Engine.smartEmoji(cleanTitle, cat);

    const actionObj = {
      ...baseAction,
      id: actionId,
      taskId: sharedTaskId,
      title: cleanTitle,
      theme: { id: cat, label: getCategoryLabel(cat) },
      emoji,
      importance: imp,
      scheduledDate: effectiveDate,
      projectId: effectiveProj || undefined,
      linkedStickyId: stickyId,
      done: false,
      archived: false,
      branches: [],
    };
    res.actions.unshift(actionObj);
    if (!res.microSprint) {
      res.microSprint = {
        actionId: actionObj.id,
        title: cleanTitle,
        badge: actionObj.badge || 'MISSION',
        reason: 'Scheduled quest ready!',
      };
    }

    const stickyObj = {
      id: stickyId,
      taskId: sharedTaskId,
      linkedActionId: actionId,
      emoji,
      categoryId: cat,
      text: cleanTitle,
      body: '',
      stamp: null,
      importance: imp,
      isPriority: isHigh,
      isBigNote: isHigh,
      scheduledDate: effectiveDate,
      projectId: effectiveProj || undefined,
      done: false,
    };
    state.stickies.unshift(stickyObj);
    awardXpOnce(`synced_task:${actionObj.id}`, 6, `Scheduled task: ${cleanTitle}`);
    recordActivity('sticky', cleanTitle);
    return { actionObj, stickyObj, effectiveDate };
  }

  function collectProjectTasks(projectId) {
    const out = [];
    const seenStickyIds = new Set();
    ((state.result && state.result.actions) || []).forEach((a) => {
      if ((a.archived && !a.done) || a.projectId !== projectId) return;
      if (a.linkedStickyId) seenStickyIds.add(a.linkedStickyId);
      out.push({
        id: a.id,
        kind: 'mission',
        title: a.title,
        emoji: a.emoji || '⚡',
        dateKey: a.scheduledDate || '',
        done: Boolean(a.done),
      });
    });
    (state.stickies || []).forEach((s) => {
      if (s.projectId !== projectId || seenStickyIds.has(s.id)) return;
      out.push({
        id: s.id,
        kind: (s.isBigNote || s.isPriority) ? 'big' : 'sticky',
        title: s.text || 'Untitled Note',
        emoji: s.emoji || (s.isBigNote ? '🔥' : '📌'),
        dateKey: s.scheduledDate || '',
        done: Boolean(s.done),
      });
    });
    return out;
  }

  function createProjectGroup({ name, emoji, color, dueDate }) {
    const clean = String(name || '').trim();
    if (!clean) return null;
    const proj = {
      id: Engine.uid('proj'),
      name: clean,
      emoji: emoji || '🚀',
      color: color || '#EDE9FE',
      dueDate: String(dueDate || '').trim(),
      createdAt: Date.now(),
    };
    if (!Array.isArray(state.projects)) state.projects = [];
    state.projects.unshift(proj);
    awardXpOnce(`proj_group:${proj.id}`, 6, `Project created: ${clean}`);
    recordActivity('project_group', clean);
    saveState();
    renderAll();
    if (el.playgroundProjectSelect) el.playgroundProjectSelect.value = proj.id;
    if (el.noteProjectSelect) el.noteProjectSelect.value = proj.id;
    showToast(`📁 Project Group "${proj.emoji} ${proj.name}" created! (+6 XP)`);
    return proj;
  }

  function deleteProjectGroup(projectId) {
    const removed = getProjectById(projectId);
    if (removed && window.MindfluxTrash) {
      window.MindfluxTrash.add('project', removed);
      state.trash = window.MindfluxTrash.list();
    }
    state.projects = (state.projects || []).filter((p) => p.id !== projectId);
    (state.stickies || []).forEach((s) => { if (s.projectId === projectId) delete s.projectId; });
    if (state.result && Array.isArray(state.result.actions)) {
      state.result.actions.forEach((a) => { if (a.projectId === projectId) delete a.projectId; });
    }
    if (state.activeProjectId === projectId) state.activeProjectId = 'ALL';
    if (state.currentWorkingProjectId === projectId) state.currentWorkingProjectId = '';
    saveState();
    renderAll();
    showToast('🗑️ Project group moved to Recoverable Trash');
  }

  function syncProjectSelects() {
    const projects = state.projects || [];
    const playgroundOpts = `<option value="">✨ Auto-Save Project</option>${projects.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.emoji || '📁')} ${escapeHtml(p.name)}</option>`).join('')}`;
    const noteOpts = `<option value="">📁 No Project Group</option>${projects.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.emoji || '📁')} ${escapeHtml(p.name)}</option>`).join('')}`;
    if (el.playgroundProjectSelect) {
      const prev = el.playgroundProjectSelect.value;
      el.playgroundProjectSelect.innerHTML = playgroundOpts;
      if (prev && projects.some((p) => p.id === prev)) el.playgroundProjectSelect.value = prev;
      else if (state.currentWorkingProjectId && projects.some((p) => p.id === state.currentWorkingProjectId)) {
        el.playgroundProjectSelect.value = state.currentWorkingProjectId;
      }
    }
    if (el.noteProjectSelect) {
      const prev = el.noteProjectSelect.value;
      el.noteProjectSelect.innerHTML = noteOpts;
      if (prev && projects.some((p) => p.id === prev)) el.noteProjectSelect.value = prev;
      else if (state.activeProjectId !== 'ALL' && projects.some((p) => p.id === state.activeProjectId)) {
        el.noteProjectSelect.value = state.activeProjectId;
      }
    }
  }

  function renderProjectsBar() {
    if (!el.projectPillsRow) return;
    const projects = state.projects || [];
    const allActive = state.activeProjectId === 'ALL';
    let html = `<button type="button" class="proj-pill ${allActive ? 'active' : ''}" data-proj-filter="ALL">🌈 ALL PROJECTS</button>`;
    projects.forEach((p) => {
      const tasks = collectProjectTasks(p.id);
      const done = tasks.filter((t) => t.done).length;
      const isComplete = tasks.length > 0 && done === tasks.length;
      p.status = isComplete ? 'completed' : 'in_progress';
      const active = state.activeProjectId === p.id;
      const countTxt = tasks.length ? `${done}/${tasks.length}` : '0';
      const iconTag = isComplete ? '✅' : '🚧';
      html += `<button type="button" class="proj-pill ${active ? 'active' : ''}" data-proj-filter="${escapeHtml(p.id)}" style="background:${escapeHtml(p.color || '#EDE9FE')};">${escapeHtml(p.emoji || '📁')} ${escapeHtml(p.name)} <span class="proj-count-chip">${iconTag} ${countTxt}</span></button>`;
    });
    if (!projects.length) {
      html += `<span class="mono-meta" style="padding:2px 6px;">Started &amp; incomplete ideas auto-save here so you can hop back anytime!</span>`;
    }
    el.projectPillsRow.innerHTML = html;
    el.projectPillsRow.querySelectorAll('[data-proj-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playSelect();
        const pid = btn.dataset.projFilter || 'ALL';
        if (pid === 'ALL') {
          state.activeProjectId = 'ALL';
          saveState();
          renderAll();
        } else {
          hopBackIntoProject(pid);
        }
      });
    });
  }

  function renderProjectsView() {
    if (!el.projectsCardsGrid) return;
    const projects = state.projects || [];
    const unassignedOpen = [
      ...((state.result && state.result.actions) || []).filter((a) => !a.archived && !a.done && !a.projectId).map((a) => ({ kind: 'mission', id: a.id, title: a.title })),
      ...(state.stickies || []).filter((s) => !s.done && !s.projectId && !s.linkedActionId).map((s) => ({ kind: 'sticky', id: s.id, title: s.text })),
    ];

    const incompleteCount = projects.filter((p) => {
      const ts = collectProjectTasks(p.id);
      return ts.length === 0 || ts.some((t) => !t.done);
    }).length;
    if (el.projectsViewMeta) {
      el.projectsViewMeta.textContent = `${projects.length} saved project${projects.length === 1 ? '' : 's'} (${incompleteCount} active/incomplete) — hop back into any project anytime!`;
    }
    if (!projects.length && !unassignedOpen.length) {
      el.projectsCardsGrid.innerHTML = `
        <div class="col-empty-note" style="grid-column:1/-1; padding:26px;">
          📁 No Project Groups yet! Type an idea in Idea Playground and hit <b>FLUX IT!</b> or click <b>+ NEW PROJECT</b> above — every started project auto-saves right here.
        </div>`;
      return;
    }

    const unassignedBanner = unassignedOpen.length
      ? `
        <article class="project-group-card" style="background:#FEF6D8; grid-column:1/-1;">
          <div class="project-card-head">
            <div>
              <h3 class="project-card-title">⏳ Unassigned Incomplete Tasks (${unassignedOpen.length})</h3>
              <p class="mono-meta" style="margin:4px 0 0;">Turn these unfinished quests into a saved Project Group so nothing gets lost!</p>
            </div>
            <button type="button" id="saveUnassignedAsProjectBtn" class="btn btn-lime btn-xs">💾 SAVE AS PROJECT</button>
          </div>
        </article>
      `
      : '';

    const projSwatches = ['#EDE9FE', '#DCEEFF', '#DDF7EA', '#FFEAD5', '#FEF6D8', '#FCE7F3'];
    el.projectsCardsGrid.innerHTML = unassignedBanner + projects.map((p) => {
      const tasks = collectProjectTasks(p.id);
      const done = tasks.filter((t) => t.done).length;
      const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
      const isComplete = tasks.length > 0 && done === tasks.length;
      const dueBadge = p.dueDate ? `<span class="badge-brutal">📅 Due ${escapeHtml(formatUserDate(p.dueDate))}</span>` : '';
      const statusBadge = isComplete
        ? '<span class="badge-brutal badge-lime">✅ COMPLETED</span>'
        : '<span class="badge-brutal" style="background:#FFEAD5;">🚧 INCOMPLETE / ACTIVE</span>';
      const colorDots = projSwatches.map((hex) => `
        <button type="button" class="project-color-dot ${(p.color || '').toUpperCase() === hex ? 'active' : ''}" data-proj-color="${escapeHtml(p.id)}" data-color-hex="${escapeHtml(hex)}" style="background:${hex};" title="Change project color"></button>
      `).join('');
      const tasksHtml = tasks.length
        ? tasks.map((t) => `
          <div class="project-item-row ${t.done ? 'is-done' : ''}">
            <button type="button" class="mini-btn" data-proj-task-toggle="${escapeHtml(t.id)}" data-proj-task-kind="${escapeHtml(t.kind)}" style="background:${t.done ? 'var(--lime)' : '#fff'};">${t.done ? '✓' : '○'}</button>
            <span class="project-item-title">${escapeHtml(t.emoji || '📌')} ${escapeHtml(t.title)}</span>
            ${t.dateKey ? `<span class="mono-meta">${escapeHtml(formatUserDate(t.dateKey))}</span>` : ''}
          </div>
        `).join('')
        : '<div class="col-empty-note" style="padding:10px;">Started project draft saved — add tasks or hit Hop Back In!</div>';

      return `
        <article class="project-group-card" style="background:${escapeHtml(p.color || '#EDE9FE')};">
          <div class="project-card-head">
            <div>
              <h3 class="project-card-title">${escapeHtml(p.emoji || '📁')} ${escapeHtml(p.name)}</h3>
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-top:6px;">
                ${statusBadge}
                <span class="badge-brutal" style="background:#fff;">${done}/${tasks.length} Done (${pct}%)</span>
                ${dueBadge}
              </div>
              <div class="project-color-dots" style="margin-top:6px;">${colorDots}</div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-lime btn-xs" data-proj-hop="${escapeHtml(p.id)}" title="Hop right back into this project">🚀 HOP IN</button>
              <button type="button" class="mini-btn" data-proj-focus="${escapeHtml(p.id)}" title="Filter workspace to this project">🔍</button>
              <button type="button" class="mini-btn" data-proj-del="${escapeHtml(p.id)}" title="Move project to Trash">🗑️</button>
            </div>
          </div>
          <div class="project-card-progress"><div class="project-card-progress-fill" style="width:${pct}%;"></div></div>
          <div class="project-items-list">${tasksHtml}</div>
          <form class="project-quick-add" data-proj-quick-add="${escapeHtml(p.id)}">
            <input type="text" placeholder="+ Add task to ${escapeHtml(p.name)}..." maxlength="110" required />
            <button type="submit" class="btn btn-lime btn-xs">+ ADD</button>
          </form>
        </article>
      `;
    }).join('');

    document.getElementById('saveUnassignedAsProjectBtn')?.addEventListener('click', () => {
      AudioFX.playVictory();
      const firstTitle = unassignedOpen[0]?.title || 'Saved Incomplete Quests';
      const p = createProjectGroup({ name: firstTitle.slice(0, 32), emoji: '🚧', color: '#FEF6D8', dueDate: '' });
      if (!p) return;
      unassignedOpen.forEach((u) => {
        if (u.kind === 'mission') {
          const act = state.result?.actions?.find((a) => a.id === u.id);
          if (act) act.projectId = p.id;
        } else {
          const st = state.stickies.find((s) => s.id === u.id);
          if (st) st.projectId = p.id;
        }
      });
      saveState();
      renderAll();
    });

    el.projectsCardsGrid.querySelectorAll('[data-proj-hop]').forEach((btn) => {
      btn.addEventListener('click', () => hopBackIntoProject(btn.dataset.projHop));
    });

    el.projectsCardsGrid.querySelectorAll('[data-proj-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = getProjectById(btn.dataset.projColor);
        if (!p) return;
        AudioFX.playSelect();
        p.color = btn.dataset.colorHex || '#EDE9FE';
        p.updatedAt = Date.now();
        saveState();
        renderAll();
      });
    });

    el.projectsCardsGrid.querySelectorAll('[data-proj-task-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.projTaskToggle;
        const kind = btn.dataset.projTaskKind;
        buildCalendarAdapter().toggleItemDone(kind, id);
      });
    });

    el.projectsCardsGrid.querySelectorAll('[data-proj-focus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playSelect();
        state.activeProjectId = btn.dataset.projFocus || 'ALL';
        state.viewMode = 'board';
        saveState();
        renderAll();
      });
    });

    el.projectsCardsGrid.querySelectorAll('[data-proj-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        deleteProjectGroup(btn.dataset.projDel);
      });
    });

    el.projectsCardsGrid.querySelectorAll('[data-proj-quick-add]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const pid = form.dataset.projQuickAdd;
        const inp = form.querySelector('input');
        const txt = String(inp?.value || '').trim();
        if (!txt) return;
        const p = getProjectById(pid);
        const dateKey = p?.dueDate || (window.MindfluxCalendar ? window.MindfluxCalendar.todayKey() : new Date().toISOString().slice(0, 10));
        createSyncedTask({ title: txt, categoryId: 'BUILD', importance: 'high', dateKey, projectId: pid });
        inp.value = '';
        saveState();
        renderAll();
        showToast(`⚡ Added "${txt}" to ${p?.emoji || '📁'} ${p?.name || 'Project'}!`);
      });
    });
  }

  function matchesTheme(item) {
    if (state.activeTheme !== 'ALL' && (!item.theme || item.theme.id !== state.activeTheme)) return false;
    if (state.activeProjectId !== 'ALL' && item.projectId !== state.activeProjectId) return false;
    return true;
  }

  function renderBranchesTray(branches, actionId) {
    if (!branches || !branches.length) return '';
    return `<div class="branches-tray">
      ${branches.map((br) => `
        <div class="branch-leaf">
          <span class="branch-tag">${escapeHtml(br.emoji || '🌿')} ${escapeHtml(br.label)}</span>
          <span style="flex:1">${escapeHtml(br.text)}</span>
        </div>
      `).join('')}
      ${actionId ? `
        <form class="quick-add-form" data-custom-branch-form="${actionId}" style="margin-top:4px">
          <input type="text" placeholder="+ Add your own branch..." maxlength="110" />
          <button class="mini-btn" type="submit">+</button>
        </form>
      ` : ''}
    </div>`;
  }

  // VIEW 1: BOARD
  function renderBoard() {
    const res = state.result;
    const filteredActions = res.actions.filter((a) => !a.archived && matchesTheme(a));
    const filteredParking = res.parking.filter(matchesTheme);

    const doneCount = res.actions.filter((a) => a.done).length;
    el.actionCount.textContent = String(filteredActions.length);
    el.hookCount.textContent = String(res.hooks.length);
    el.parkingCount.textContent = String(filteredParking.length);
    el.actionProgress.textContent = `${doneCount}/${res.actions.length} done`;

    if (!filteredActions.length) {
      el.actionsList.innerHTML = (res.actions.length > 0 && doneCount === res.actions.length)
        ? '<div class="col-empty-note">🏆 All missions completed &amp; cleared! Drop a new idea above or add a step.</div>'
        : '<div class="col-empty-note">No actions in this filter — add one above!</div>';
    } else {
      el.actionsList.innerHTML = filteredActions
        .map((a, idx) => {
          const catBg = getCategoryColor(a.theme.id);
          const catAcc = getCategoryAccent(a.theme.id);
          const dateBadge = a.scheduledDate ? `🗓️ ${formatUserDate(a.scheduledDate)}` : '☀️ Unscheduled';
          const isLong = (a.title || '').length > 56 || (a.title || '').includes('\n');
          const isTextOpen = state.expandedTextIds.has(`act:${a.id}`);
          const fadeElapsed = a.done && a.completedAt ? Math.max(0, Date.now() - a.completedAt) : 0;
          const animStyle = a.done
            ? `animation-delay:-${fadeElapsed}ms`
            : `animation-delay:${idx * 0.025}s`;
          return `
          <article class="synth-card ${a.done ? 'is-done is-fading-away' : ''}" data-mission-card="${escapeHtml(a.id)}" style="background:${escapeHtml(catBg)}; border-left:7px solid ${escapeHtml(catAcc)}; ${animStyle}">
            ${a.done ? '<span class="stamp-mark">DONE! +15 XP</span><span class="mission-xp-float" aria-hidden="true">+15 XP ⭐</span>' : ''}
            <div class="card-top-row">
              <div class="card-badges">
                <span class="badge-brutal badge-${escapeHtml(a.tone)}">${escapeHtml(a.badge)}</span>
                <span class="badge-brutal" style="background:#ffffff; border-color:${escapeHtml(catAcc)}; color:${escapeHtml(catAcc)};">${escapeHtml(a.theme.label)}</span>
                <span class="badge-brutal">${escapeHtml(dateBadge)}</span>
                ${getProjectBadgeHtml(a.projectId)}
              </div>
            </div>
            <div class="card-main-row">
              <button type="button" class="check-box-btn" data-action="toggle" data-id="${a.id}" aria-label="Toggle done">${a.done ? '✓' : ''}</button>
              <p class="card-text ${isLong && !isTextOpen ? 'clamp-2' : ''}">${escapeHtml(a.emoji || '⚡')} ${escapeHtml(a.title)}</p>
            </div>
            ${renderBranchesTray(a.branches, a.id)}
            <div class="card-actions-bar">
              <div class="card-action-group">
                ${isLong ? `<button type="button" class="mini-btn" data-expand-text="act:${a.id}">${isTextOpen ? '▴ LESS' : '⤢ EXPAND'}</button>` : ''}
                <button type="button" class="mini-btn" data-action="expand" data-id="${a.id}">🌿 ${a.branches?.length ? 'HIDE' : 'STEPS'}</button>
                <button type="button" class="mini-btn" data-action="edit" data-id="${a.id}">✏️</button>
                <button type="button" class="mini-btn" data-action="sprint" data-id="${a.id}">${a.durationMinutes ? `⏱️ ${a.durationMinutes}m SPRINT` : '⚡ SPRINT'}</button>
                <button type="button" class="mini-btn" data-action="copy" data-id="${a.id}">COPY</button>
              </div>
              <button type="button" class="mini-btn" data-action="delete" data-id="${a.id}">✕</button>
            </div>
          </article>`;
        })
        .join('');
    }

    if (!res.hooks.length) {
      el.hooksList.innerHTML = '<div class="col-empty-note">Hit 🎲 REMIX to mint catchy hooks!</div>';
    } else {
      el.hooksList.innerHTML = res.hooks
        .map((h, idx) => {
          const catId = h.theme ? h.theme.id : 'CONTENT';
          const catBg = getCategoryColor(catId);
          const isLong = (h.title || '').length > 56 || (h.subline || '').length > 68 || (h.title || '').includes('\n');
          const isTextOpen = state.expandedTextIds.has(`hook:${h.id}`);
          return `
          <article class="synth-card" style="background:${escapeHtml(catBg)}; animation-delay:${idx * 0.03}s">
            ${h.stamped ? '<span class="stamp-mark">KEEPER ★</span>' : ''}
            <div class="card-top-row">
              <span class="badge-brutal badge-${escapeHtml(h.color)}">${escapeHtml(h.tag)}</span>
            </div>
            <p class="card-text ${isLong && !isTextOpen ? 'clamp-2' : ''}">“${escapeHtml(h.title)}”</p>
            <p class="card-subline ${isLong && !isTextOpen ? 'clamp-2' : ''}">${escapeHtml(h.subline)}</p>
            ${renderBranchesTray(h.branches)}
            <div class="card-actions-bar">
              <div class="card-action-group">
                ${isLong ? `<button type="button" class="mini-btn" data-expand-text="hook:${h.id}">${isTextOpen ? '▴ LESS' : '⤢ EXPAND'}</button>` : ''}
                <button type="button" class="mini-btn" data-hook-action="expand" data-id="${h.id}">🌿 ${h.branches?.length ? 'HIDE' : 'ANGLES'}</button>
                <button type="button" class="mini-btn" data-hook-action="copy" data-id="${h.id}">📋 COPY</button>
                <button type="button" class="mini-btn ${h.stamped ? 'is-stamped' : ''}" data-hook-action="stamp" data-id="${h.id}">★ KEEPER</button>
              </div>
            </div>
          </article>`;
        })
        .join('');
    }

    if (!filteredParking.length) {
      el.parkingList.innerHTML = '<div class="col-empty-note">Zero open fog — everything is clear!</div>';
    } else {
      el.parkingList.innerHTML = filteredParking
        .map((p, idx) => {
          const catBg = getCategoryColor(p.theme.id);
          const isLong = (p.title || '').length > 56 || (p.title || '').includes('\n');
          const isTextOpen = state.expandedTextIds.has(`park:${p.id}`);
          return `
          <article class="synth-card" style="background:${escapeHtml(catBg)}; animation-delay:${idx * 0.03}s">
            <div class="card-top-row">
              <div class="card-badges">
                <span class="badge-brutal badge-lavender">${escapeHtml(p.tag)}</span>
                <span class="badge-brutal">${escapeHtml(p.theme.label)}</span>
              </div>
            </div>
            <p class="card-text ${isLong && !isTextOpen ? 'clamp-2' : ''}">${escapeHtml(p.emoji || '🫧')} ${escapeHtml(p.title)}</p>
            <div class="card-actions-bar">
              ${isLong ? `<button type="button" class="mini-btn" data-expand-text="park:${p.id}">${isTextOpen ? '▴ LESS' : '⤢ EXPAND'}</button>` : ''}
              <button type="button" class="mini-btn" data-park-action="promote" data-id="${p.id}">→ MAKE ACTION</button>
              <button type="button" class="mini-btn" data-park-action="copy" data-id="${p.id}">📋 COPY</button>
              <button type="button" class="mini-btn" data-park-action="remove" data-id="${p.id}">DISMISS</button>
            </div>
          </article>`;
        })
        .join('');
    }

    document.querySelectorAll('#boardView [data-expand-text]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playPop();
        const key = btn.dataset.expandText;
        if (state.expandedTextIds.has(key)) state.expandedTextIds.delete(key);
        else state.expandedTextIds.add(key);
        renderBoard();
      });
    });

    el.actionsList.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const { id, action } = btn.dataset;
        if (action === 'toggle') toggleActionDone(id);
        if (action === 'expand') expandItem('action', id);
        if (action === 'edit') {
          const item = state.result.actions.find((a) => a.id === id);
          if (!item) return;
          const next = window.prompt('Edit action title:', item.title);
          if (next && next.trim()) {
            AudioFX.playClick();
            item.title = next.trim();
            item.emoji = Engine.smartEmoji(item.title, item.theme.id);
            saveState();
            renderAll();
          }
        }
        if (action === 'sprint') promoteActionToSprint(id);
        if (action === 'delete') deleteAction(id);
        if (action === 'copy') {
          const item = state.result.actions.find((a) => a.id === id);
          if (item) copyText(item.title, 'Action copied!');
        }
      });
    });

    el.actionsList.querySelectorAll('[data-custom-branch-form]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        const txt = input ? input.value.trim() : '';
        if (!txt) return;
        const item = state.result.actions.find((a) => a.id === form.dataset.customBranchForm);
        if (!item) return;
        AudioFX.playPop();
        const catId = item.theme ? item.theme.id : 'IDEA';
        const brId = Engine.uid('br');
        item.branches.push({
          id: brId,
          emoji: Engine.smartEmoji(txt, catId),
          label: 'CUSTOM',
          text: txt,
          categoryId: catId,
        });
        awardXpOnce(`branch_add:${brId}`, 5, `Added branch: ${txt}`);
        saveState();
        renderAll();
        showToast('🌿 Custom branch added (+5 XP)!');
      });
    });

    el.hooksList.querySelectorAll('[data-hook-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const { id, hookAction } = btn.dataset;
        if (hookAction === 'expand') expandItem('hook', id);
        if (hookAction === 'stamp') toggleHookStamp(id);
        if (hookAction === 'copy') {
          const hook = state.result.hooks.find((h) => h.id === id);
          if (hook) copyText(hook.title, 'Hook copied!');
        }
      });
    });

    el.parkingList.querySelectorAll('[data-park-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const { id, parkAction } = btn.dataset;
        if (parkAction === 'promote') promoteParkingToAction(id);
        if (parkAction === 'copy') {
          const item = state.result.parking.find((p) => p.id === id);
          if (item) copyText(item.title, '📋 Fog question copied!');
        }
        if (parkAction === 'remove') removeParking(id);
      });
    });
  }

  // VIEW 2: VIRTUAL STUDY DESK (STRAIGHT & NON-OVERFLOWING TIDY DESK + STAMPS + COLOR CODES)
  function makeCardDraggable(cardEl, id, onStampCallback) {
    let dragging = false;
    let startX = 0, startY = 0, origX = 0, origY = 0;

    cardEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, textarea, input, select')) return;

      // If a desk stamp tool is active, stamp the card on click instead of dragging!
      if (state.activeStampTool !== 'NONE') {
        onStampCallback(state.activeStampTool);
        return;
      }

      dragging = true;
      cardEl.setPointerCapture(e.pointerId);
      cardEl.classList.add('dragging');
      state.zCounter += 1;
      cardEl.style.zIndex = String(state.zCounter);

      startX = e.clientX;
      startY = e.clientY;
      origX = parseFloat(cardEl.style.left) || 0;
      origY = parseFloat(cardEl.style.top) || 0;
      AudioFX.playClick();
    });

    cardEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const deskW = el.stickerDesk.clientWidth || 900;
      const cardW = cardEl.offsetWidth || 264;
      const maxX = Math.max(12, deskW - cardW - 14);
      const nx = Math.min(maxX, Math.max(12, origX + (e.clientX - startX)));
      const ny = Math.max(12, origY + (e.clientY - startY));
      cardEl.style.left = `${nx}px`;
      cardEl.style.top = `${ny}px`;
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      cardEl.classList.remove('dragging');
      if (cardEl.hasPointerCapture(e.pointerId)) cardEl.releasePointerCapture(e.pointerId);
      const pos = state.deskPositions[id] || { tilt: 0, z: state.zCounter };
      pos.x = parseFloat(cardEl.style.left) || 16;
      pos.y = parseFloat(cardEl.style.top) || 16;
      pos.z = state.zCounter;
      state.deskPositions[id] = pos;
      saveState();
    }

    cardEl.addEventListener('pointerup', endDrag);
    cardEl.addEventListener('pointercancel', endDrag);
  }

  function renderCanvas() {
    const res = state.result;
    el.stickerDesk.innerHTML = '';

    const items = [
      ...res.actions.filter((a) => !a.archived).map((a) => ({
        id: a.id, kind: 'ACTION', catId: a.theme.id, badge: a.badge, title: a.title, done: a.done, stamp: a.stamp, completedAt: a.completedAt,
      })),
      ...res.hooks.map((h) => ({
        id: h.id, kind: 'HOOK', catId: h.theme ? h.theme.id : 'CONTENT', badge: h.tag, title: `“${h.title}”`, stamp: h.stamped ? '★ KEEPER' : null,
      })),
      ...res.parking.map((p) => ({
        id: p.id, kind: 'PARKING', catId: p.theme.id, badge: p.tag, title: p.title, stamp: null,
      })),
    ];

    const deskW = el.stickerDesk.clientWidth || 920;
    const pad = 16;
    const gap = 16;
    const cols = Math.max(1, Math.floor((deskW - pad * 2 + gap) / (264 + gap)));
    const cardWidth = cols === 1
      ? Math.max(220, deskW - pad * 2)
      : Math.min(280, Math.floor((deskW - pad * 2 - gap * (cols - 1)) / cols));

    const colHeights = new Array(cols).fill(pad);
    let maxBottom = 520;

    items.forEach((item, idx) => {
      const hasSaved = Boolean(state.deskPositions[item.id]);
      const col = idx % cols;
      const pos = hasSaved
        ? state.deskPositions[item.id]
        : {
            x: pad + col * (cardWidth + gap),
            y: colHeights[col],
            tilt: 0, // Straight & crisp by default!
            z: 10 + idx,
          };

      const clampedX = Math.min(Math.max(pad, pos.x), Math.max(pad, deskW - cardWidth - pad));
      const bgHex = getCategoryColor(item.catId);

      const card = document.createElement('div');
      card.className = `desk-card ${item.done ? 'is-done' : ''} ${item.kind === 'ACTION' && item.done ? 'is-fading-away' : ''}`;
      card.style.width = `${cardWidth}px`;
      card.style.background = bgHex;
      card.style.left = `${clampedX}px`;
      card.style.top = `${pos.y}px`;
      card.style.transform = `rotate(${pos.tilt || 0}deg)`;
      card.style.zIndex = String(pos.z || 10);

      card.innerHTML = `
        <div class="desk-pin"></div>
        ${item.stamp ? `<span class="stamp-mark">${escapeHtml(item.stamp)}</span>` : ''}
        <div class="card-top-row">
          <span class="badge-brutal">${escapeHtml(item.badge)}</span>
          <span class="mono-meta">${escapeHtml(getCategoryLabel(item.catId).split(' ')[0])} • ${escapeHtml(bgHex.toUpperCase())}</span>
        </div>
        <p class="desk-card-title">${escapeHtml(item.title)}</p>
        <div class="card-actions-bar">
          ${item.kind === 'ACTION'
            ? `<button type="button" class="mini-btn" data-desk-toggle="${item.id}">${item.done ? '✓ DONE' : '○ DONE'}</button>`
            : ''
          }
          <button type="button" class="mini-btn" data-desk-copy="${item.id}">📋 COPY</button>
          <span class="mono-meta">${escapeHtml(item.kind)}</span>
        </div>
      `;

      const toggleBtn = card.querySelector('[data-desk-toggle]');
      if (toggleBtn) toggleBtn.addEventListener('click', () => toggleActionDone(item.id));
      const copyBtn = card.querySelector('[data-desk-copy]');
      if (copyBtn) copyBtn.addEventListener('click', () => copyText(item.title.replace(/^“|”$/g, ''), 'Copied!'));

      makeCardDraggable(card, item.id, (stampText) => {
        AudioFX.playStamp();
        const act = state.result.actions.find((a) => a.id === item.id);
        if (act) {
          act.stamp = act.stamp === stampText ? null : stampText;
        }
        saveState();
        renderCanvas();
      });

      el.stickerDesk.appendChild(card);

      const h = card.offsetHeight || 165;
      if (!hasSaved) {
        pos.x = clampedX;
        colHeights[col] += h + gap;
        state.deskPositions[item.id] = pos;
      }
      maxBottom = Math.max(maxBottom, pos.y + h + 26);
    });

    // Stickies
    state.stickies.forEach((sticky, sIdx) => {
      const idx = items.length + sIdx;
      const col = idx % cols;
      const hasSaved = Boolean(state.deskPositions[sticky.id]);
      const pos = hasSaved
        ? state.deskPositions[sticky.id]
        : {
            x: pad + col * (cardWidth + gap),
            y: colHeights[col],
            tilt: 0,
            z: 15 + sIdx,
          };
      const clampedX = Math.min(Math.max(pad, pos.x), Math.max(pad, deskW - cardWidth - pad));
      const bgHex = getCategoryColor(sticky.categoryId || 'IDEA');

      const card = document.createElement('div');
      card.className = 'desk-card';
      card.style.width = `${cardWidth}px`;
      card.style.background = bgHex;
      card.style.left = `${clampedX}px`;
      card.style.top = `${pos.y}px`;
      card.style.transform = `rotate(${pos.tilt || 0}deg)`;
      card.style.zIndex = String(pos.z || 15);

      card.innerHTML = `
        <div class="desk-pin"></div>
        ${sticky.stamp ? `<span class="stamp-mark">${escapeHtml(sticky.stamp)}</span>` : ''}
        <div class="card-top-row">
          <span class="badge-brutal">${escapeHtml(getCategoryLabel(sticky.categoryId || 'IDEA'))}</span>
          <div style="display:flex; gap:4px;">
            <button type="button" class="mini-btn" data-copy-sticky="${sticky.id}">📋</button>
            <button type="button" class="mini-btn" data-prio-sticky="${sticky.id}">${sticky.isPriority ? '🔥' : '☆'}</button>
            <button type="button" class="mini-btn" data-del-sticky="${sticky.id}">✕</button>
          </div>
        </div>
        <textarea class="desk-sticky-input" rows="3" placeholder="Jot a study note...">${escapeHtml(sticky.text)}</textarea>
      `;

      const textarea = card.querySelector('.desk-sticky-input');
      textarea.addEventListener('input', () => {
        sticky.text = textarea.value;
        saveState();
      });
      card.querySelector('[data-copy-sticky]').addEventListener('click', () => {
        copyText([sticky.text, sticky.body].filter(Boolean).join('\n'), '📋 Sticky copied!');
      });
      card.querySelector('[data-prio-sticky]').addEventListener('click', () => {
        AudioFX.playPop();
        syncStickyPriority(sticky, !(sticky.isBigNote || sticky.isPriority));
        saveState();
        renderAll();
        showToast(sticky.isPriority ? '🔥 Pinned to Priority Stickies!' : 'Unpinned from Priority');
      });
      card.querySelector('[data-del-sticky]').addEventListener('click', () => {
        AudioFX.playUncheck();
        deleteStickyById(sticky.id);
        saveState();
        renderAll();
        showToast('🗑️ Note moved to Recoverable Trash');
      });

      makeCardDraggable(card, sticky.id, (stampText) => {
        AudioFX.playStamp();
        sticky.stamp = sticky.stamp === stampText ? null : stampText;
        saveState();
        renderCanvas();
      });

      el.stickerDesk.appendChild(card);

      const h = card.offsetHeight || 165;
      if (!hasSaved) {
        pos.x = clampedX;
        colHeights[col] += h + gap;
        state.deskPositions[sticky.id] = pos;
      }
      maxBottom = Math.max(maxBottom, pos.y + h + 26);
    });

    el.stickerDesk.style.minHeight = `${maxBottom}px`;
  }

  function tidyDesk() {
    AudioFX.playPop();
    state.deskPositions = {}; // Resets to straight 0deg, crisp bounded grid
    saveState();
    renderCanvas();
    showToast('▦ Desk tidied — straight, crisp & zero overflow!');
  }

  function addStickyNote() {
    AudioFX.playPop();
    const id = Engine.uid('sticky');
    const categoryId = el.stickyCategorySelect.value || 'IDEA';
    state.stickies.unshift({ id, categoryId, text: '', stamp: null });
    state.deskPositions = {}; // Snap straight into formation
    saveState();
    renderCanvas();
    showToast(`Added ${getCategoryLabel(categoryId)} sticky (${getCategoryColor(categoryId)})!`);
  }

  // VIEW 3: INTERACTIVE MINDMAP
  function drawMindmapEdges(nodes) {
    let maxW = 980;
    let maxH = 620;
    nodes.forEach((n) => {
      maxW = Math.max(maxW, n.x + 260);
      maxH = Math.max(maxH, n.y + 180);
    });
    el.mindmapNodesLayer.style.width = `${maxW}px`;
    el.mindmapNodesLayer.style.height = `${maxH}px`;
    el.mindmapSvg.setAttribute('width', String(maxW));
    el.mindmapSvg.setAttribute('height', String(maxH));

    const byId = new Map(nodes.map((n) => [n.id, n]));
    const strokeColor = state.settings.bg === 'midnight' ? '#d9ff42' : '#111111';

    let paths = '';
    nodes.forEach((node) => {
      if (!node.parentId) return;
      const parent = byId.get(node.parentId);
      if (!parent) return;
      const x1 = parent.x + (parent.id === 'root' ? 122 : 110);
      const y1 = parent.y + 48;
      const x2 = node.x + 110;
      const y2 = node.y + 36;
      const midY = (y1 + y2) / 2;
      paths += `<path d="M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}" fill="none" stroke="${strokeColor}" stroke-width="3" stroke-linecap="round" />`;
    });
    el.mindmapSvg.innerHTML = paths;
  }

  function renderMindmap() {
    const res = state.result;
    if (!Array.isArray(res.mindmapNodes) || !res.mindmapNodes.length) {
      res.mindmapNodes = Engine.buildMindmap(res);
    }
    const nodes = res.mindmapNodes;
    el.mindmapNodesLayer.innerHTML = '';

    const branchParents = nodes.filter((n) => n.id === 'root' || n.kind === 'BRANCH');

    nodes.forEach((node) => {
      const nodeEl = document.createElement('div');
      nodeEl.className = `mind-node ${node.id === 'root' ? 'is-root' : ''}`;
      nodeEl.style.left = `${node.x}px`;
      nodeEl.style.top = `${node.y}px`;
      if (node.id !== 'root') {
        nodeEl.style.background = getCategoryColor(node.categoryId);
      }

      nodeEl.innerHTML = `
        <div class="card-top-row" style="margin-bottom:4px">
          <span class="badge-brutal">${escapeHtml(node.kind)}</span>
          ${node.id !== 'root' ? `<button type="button" class="mini-btn" data-mm-del="${node.id}">✕</button>` : ''}
        </div>
        <p class="mind-node-title">${escapeHtml(node.title)}</p>
        <div class="mind-node-actions">
          <button type="button" class="mini-btn" data-mm-expand="${node.id}">🌿 EXPAND</button>
          ${node.id !== 'root' && branchParents.length > 1
            ? `<button type="button" class="mini-btn" data-mm-reparent="${node.id}" title="Move branch to next parent">🔀 MOVE</button>`
            : ''
          }
        </div>
      `;

      // Drag mindmap node
      let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
      nodeEl.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        dragging = true;
        nodeEl.setPointerCapture(e.pointerId);
        sx = e.clientX;
        sy = e.clientY;
        ox = node.x;
        oy = node.y;
        AudioFX.playClick();
      });
      nodeEl.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const sc = state.mindmapScale || 1;
        node.x = Math.max(16, ox + (e.clientX - sx) / sc);
        node.y = Math.max(16, oy + (e.clientY - sy) / sc);
        nodeEl.style.left = `${node.x}px`;
        nodeEl.style.top = `${node.y}px`;
        drawMindmapEdges(nodes);
      });
      const finish = (e) => {
        if (!dragging) return;
        dragging = false;
        if (nodeEl.hasPointerCapture(e.pointerId)) nodeEl.releasePointerCapture(e.pointerId);
        saveState();
      };
      nodeEl.addEventListener('pointerup', finish);
      nodeEl.addEventListener('pointercancel', finish);

      nodeEl.querySelector('[data-mm-expand]')?.addEventListener('click', () => {
        AudioFX.playPop();
        const children = Engine.expandIdea(node.title, node.categoryId);
        children.slice(0, 2).forEach((ch, i) => {
          nodes.push({
            id: Engine.uid('mm'),
            parentId: node.id,
            kind: ch.label,
            categoryId: ch.categoryId,
            title: ch.text,
            x: Math.max(20, node.x - 95 + i * 210),
            y: node.y + 135,
          });
        });
        saveState();
        renderMindmap();
        showToast('🌿 Sprouted new Mindmap branches!');
      });

      nodeEl.querySelector('[data-mm-reparent]')?.addEventListener('click', () => {
        AudioFX.playPop();
        const candidates = branchParents.filter((p) => p.id !== node.id);
        const curIdx = candidates.findIndex((p) => p.id === node.parentId);
        const nextParent = candidates[(curIdx + 1) % candidates.length];
        if (nextParent) {
          node.parentId = nextParent.id;
          if (nextParent.id !== 'root') node.categoryId = nextParent.categoryId;
          saveState();
          renderMindmap();
          showToast(`🔀 Reorganized under "${nextParent.title}"`);
        }
      });

      nodeEl.querySelector('[data-mm-del]')?.addEventListener('click', () => {
        AudioFX.playClick();
        res.mindmapNodes = nodes.filter((n) => n.id !== node.id && n.parentId !== node.id);
        saveState();
        renderMindmap();
      });

      el.mindmapNodesLayer.appendChild(nodeEl);
    });

    drawMindmapEdges(nodes);
  }

  function reorganizeMindmap(silent = false) {
    if (!state.result) return;
    if (!silent) AudioFX.playPop();
    const nodes = state.result.mindmapNodes || [];
    const level1 = nodes.filter((n) => n.parentId === 'root');
    const colWidth = 248;
    const totalW = Math.max(1, level1.length) * colWidth;

    const root = nodes.find((n) => n.id === 'root');
    if (root) {
      root.x = Math.max(24, Math.round(totalW / 2 - 122));
      root.y = 24;
    }

    level1.forEach((n, i) => {
      n.x = 24 + i * colWidth;
      n.y = 175;
      let curY = 315;
      const kids = nodes.filter((k) => k.parentId === n.id);
      kids.forEach((kid) => {
        kid.x = n.x;
        kid.y = curY;
        const estH = 120 + Math.ceil((kid.title || '').length / 26) * 20;
        curY += Math.max(178, estH + 26);
        const grandKids = nodes.filter((g) => g.parentId === kid.id);
        grandKids.forEach((gk) => {
          gk.x = n.x + 18;
          gk.y = curY;
          const gkH = 120 + Math.ceil((gk.title || '').length / 26) * 20;
          curY += Math.max(175, gkH + 24);
        });
      });
    });

    saveState();
    if (state.viewMode === 'mindmap') renderMindmap();
    if (!silent) showToast('↻ Mindmap branches reorganized cleanly!');
  }

  // VIEW 4: FLOWCHART BUILDER
  function renderFlowchart() {
    const res = state.result;
    if (!Array.isArray(res.flowchartSteps) || !res.flowchartSteps.length) {
      res.flowchartSteps = Engine.buildFlowchart(res);
    }

    el.flowchartTrack.innerHTML = res.flowchartSteps
      .map((step, idx) => {
        const bg = getCategoryColor(step.categoryId);
        const shapeClass = step.shape === 'pill'
          ? 'flow-shape-pill'
          : step.shape === 'decision'
            ? 'flow-shape-decision'
            : 'flow-shape-step';

        return `
          <div class="flow-node ${shapeClass}" style="background:${escapeHtml(bg)}">
            <div class="card-top-row" style="margin-bottom:2px">
              <span class="badge-brutal">${escapeHtml(step.role)}</span>
              <span class="mono-meta">${escapeHtml(getCategoryLabel(step.categoryId))}</span>
            </div>
            <p class="card-text">${escapeHtml(step.title)}</p>
            <div class="card-actions-bar">
              <div class="card-action-group">
                <button type="button" class="mini-btn" data-flow-shape="${step.id}">◇ SHAPE</button>
                ${idx > 0 ? `<button type="button" class="mini-btn" data-flow-up="${idx}">↑</button>` : ''}
                ${idx < res.flowchartSteps.length - 1 ? `<button type="button" class="mini-btn" data-flow-down="${idx}">↓</button>` : ''}
              </div>
              <button type="button" class="mini-btn" data-flow-del="${step.id}">✕</button>
            </div>
          </div>
          ${idx < res.flowchartSteps.length - 1 ? '<div class="flow-arrow">↓</div>' : ''}
        `;
      })
      .join('');

    el.flowchartTrack.querySelectorAll('[data-flow-shape]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        const s = res.flowchartSteps.find((x) => x.id === btn.dataset.flowShape);
        if (!s) return;
        const order = ['step', 'decision', 'pill'];
        s.shape = order[(order.indexOf(s.shape) + 1) % order.length];
        saveState();
        renderFlowchart();
      });
    });

    el.flowchartTrack.querySelectorAll('[data-flow-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        const idx = Number(btn.dataset.flowUp);
        [res.flowchartSteps[idx - 1], res.flowchartSteps[idx]] = [res.flowchartSteps[idx], res.flowchartSteps[idx - 1]];
        saveState();
        renderFlowchart();
      });
    });

    el.flowchartTrack.querySelectorAll('[data-flow-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        const idx = Number(btn.dataset.flowDown);
        [res.flowchartSteps[idx + 1], res.flowchartSteps[idx]] = [res.flowchartSteps[idx], res.flowchartSteps[idx + 1]];
        saveState();
        renderFlowchart();
      });
    });

    el.flowchartTrack.querySelectorAll('[data-flow-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        res.flowchartSteps = res.flowchartSteps.filter((x) => x.id !== btn.dataset.flowDel);
        saveState();
        renderFlowchart();
      });
    });
  }

  // VIEW 5: INFOGRAPHIC POSTER
  function renderInfographic() {
    const res = state.result;
    const doneCount = res.actions.filter((a) => a.done).length;
    const topHook = res.hooks[0] ? res.hooks[0].title : 'Turn messy ideas into clear motion.';
    const maxThemeCount = Math.max(1, ...res.themes.map((t) => t.count));

    el.infographicPoster.innerHTML = `
      <div class="info-hero">
        <div>
          <span class="step-stamp">MINDFLUX SNAPSHOT</span>
          <h2>${escapeHtml((res.keywords[0] || 'Idea').toUpperCase())} BRIEFING POSTER</h2>
        </div>
        <span class="badge-brutal badge-lime">${res.stats.clarityScore}% SIGNAL CLARITY</span>
      </div>

      <div class="info-kpi-row">
        <div class="info-kpi" style="background:${escapeHtml(getCategoryColor('BUILD'))}">
          <div class="info-kpi-num">${res.actions.length}</div>
          <div class="info-kpi-label">MINI MISSIONS</div>
        </div>
        <div class="info-kpi" style="background:${escapeHtml(getCategoryColor('CONTENT'))}">
          <div class="info-kpi-num">${res.hooks.length}</div>
          <div class="info-kpi-label">COOL TITLES</div>
        </div>
        <div class="info-kpi" style="background:${escapeHtml(getCategoryColor('MONEY'))}">
          <div class="info-kpi-num">${res.stats.quickWins}</div>
          <div class="info-kpi-label">QUICK WINS (&lt;5M)</div>
        </div>
        <div class="info-kpi" style="background:${escapeHtml(getCategoryColor('LIFE'))}">
          <div class="info-kpi-num">${doneCount}/${res.actions.length}</div>
          <div class="info-kpi-label">COMPLETED</div>
        </div>
      </div>

      <div class="info-bento-grid">
        <div class="info-panel">
          <h3>CATEGORY LOAD &amp; COLOR CODES</h3>
          ${res.themes.map((t) => {
            const pct = Math.round((t.count / maxThemeCount) * 100);
            const hex = getCategoryColor(t.id);
            return `
              <div class="info-bar-row">
                <div class="info-bar-head">
                  <span>${escapeHtml(t.label)} (${escapeHtml(hex.toUpperCase())})</span>
                  <span>${t.count} items</span>
                </div>
                <div class="info-bar-track">
                  <div class="info-bar-fill" style="width:${pct}%; background:${escapeHtml(hex)}"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="info-panel" style="background:${escapeHtml(getCategoryColor('CONTENT'))}">
          <h3>HEADLINE SPOTLIGHT</h3>
          <p style="font-size:1.22rem; font-weight:700; line-height:1.3; margin:8px 0 12px;">“${escapeHtml(topHook)}”</p>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${res.keywords.map((kw) => `<span class="badge-brutal">#${escapeHtml(kw)}</span>`).join('')}
          </div>
        </div>
      </div>

      <div class="info-panel">
        <h3>EXECUTION ROADMAP</h3>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:10px;">
          ${res.actions.slice(0, 4).map((a, i) => `
            <div style="border:2px solid #111; border-radius:8px; padding:10px; background:${escapeHtml(getCategoryColor(a.theme.id))}">
              <div style="font-family:var(--font-mono); font-size:0.68rem; font-weight:700;">STEP 0${i + 1} • ${escapeHtml(a.badge)}</div>
              <div style="font-weight:700; margin-top:4px;">${escapeHtml(a.title)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // SETTINGS MODAL RENDERING
  function renderSettingsModal() {
    el.fontOptions.innerHTML = FONT_OPTIONS.map((f) => `
      <button type="button" class="opt-btn ${state.settings.font === f.id ? 'active' : ''}" data-font-opt="${f.id}">
        ${escapeHtml(f.label)}
      </button>
    `).join('');
    el.fontOptions.querySelectorAll('[data-font-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        state.settings.font = btn.dataset.fontOpt;
        applyAppearance();
        saveState();
        renderSettingsModal();
      });
    });

    if (el.dateFormatOptions && window.MindfluxCloud?.DATE_FORMAT_OPTIONS) {
      const curFmt = state.settings.dateFormat || 'iso';
      el.dateFormatOptions.innerHTML = window.MindfluxCloud.DATE_FORMAT_OPTIONS.map((opt) => `
        <button type="button" class="opt-btn ${curFmt === opt.id ? 'active' : ''}" data-date-fmt-opt="${opt.id}">
          ${escapeHtml(opt.label)}
        </button>
      `).join('');
      el.dateFormatOptions.querySelectorAll('[data-date-fmt-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          AudioFX.playClick();
          const fmtId = btn.dataset.dateFmtOpt;
          state.settings.dateFormat = fmtId;
          applyAppearance();
          saveState();
          renderSettingsModal();
          renderAll();
          capsuleApi?.reloadFromStorage?.();
          vaultApi?.reloadFromStorage?.();
          const meta = window.MindfluxCloud.DATE_FORMAT_OPTIONS.find((x) => x.id === fmtId);
          showToast(`🌍 Date style updated: ${meta ? meta.label : fmtId}`);
        });
      });
    }

    el.bgOptions.innerHTML = BG_OPTIONS.map((b) => `
      <button type="button" class="opt-btn ${state.settings.bg === b.id ? 'active' : ''}" data-bg-opt="${b.id}">
        <span class="legend-swatch" style="background:${b.swatch}; width:16px; height:16px;"></span>
        ${escapeHtml(b.label)}
      </button>
    `).join('');
    el.bgOptions.querySelectorAll('[data-bg-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        state.settings.bg = btn.dataset.bgOpt;
        applyAppearance();
        saveState();
        renderSettingsModal();
        if (state.result && state.viewMode === 'mindmap') renderMindmap();
      });
    });

    if (el.calendarBgOptions) {
      const curCalBg = state.settings.calendarBg || 'aurora-pastel';
      el.calendarBgOptions.innerHTML = CALENDAR_BG_OPTIONS.map((c) => `
        <button type="button" class="opt-btn ${curCalBg === c.id ? 'active' : ''}" data-cal-bg-opt="${c.id}">
          <span class="legend-swatch" style="background:${c.swatch}; width:16px; height:16px;"></span>
          ${escapeHtml(c.label)}
        </button>
      `).join('');
      el.calendarBgOptions.querySelectorAll('[data-cal-bg-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          AudioFX.playClick();
          state.settings.calendarBg = btn.dataset.calBgOpt;
          applyAppearance();
          saveState();
          renderSettingsModal();
        });
      });
    }

    if (el.scheduleBgOptions) {
      const curSchedBg = state.settings.scheduleBg || 'clean-paper';
      el.scheduleBgOptions.innerHTML = SCHEDULE_BG_OPTIONS.map((s) => `
        <button type="button" class="opt-btn ${curSchedBg === s.id ? 'active' : ''}" data-sched-bg-opt="${s.id}">
          <span class="legend-swatch" style="background:${s.swatch}; width:16px; height:16px;"></span>
          ${escapeHtml(s.label)}
        </button>
      `).join('');
      el.scheduleBgOptions.querySelectorAll('[data-sched-bg-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          AudioFX.playClick();
          state.settings.scheduleBg = btn.dataset.schedBgOpt;
          applyAppearance();
          saveState();
          renderSettingsModal();
        });
      });
    }

    if (el.uniformThemeOptions) {
      const curUni = state.settings.uniformTheme || 'none';
      el.uniformThemeOptions.innerHTML = UNIFORM_THEME_OPTIONS.map((u) => `
        <button type="button" class="opt-btn ${curUni === u.id ? 'active' : ''}" data-uniform-opt="${u.id}">
          <span class="legend-swatch" style="background:${u.swatch}; width:16px; height:16px;"></span>
          ${escapeHtml(u.label)}
        </button>
      `).join('');
      el.uniformThemeOptions.querySelectorAll('[data-uniform-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          AudioFX.playPop();
          const chosen = UNIFORM_THEME_OPTIONS.find((u) => u.id === btn.dataset.uniformOpt);
          state.settings.uniformTheme = btn.dataset.uniformOpt;
          applyAppearance();
          saveState();
          renderSettingsModal();
          renderAll();
          showToast(btn.dataset.uniformOpt === 'none'
            ? '🌈 Restored multi-color studio & sticky codes!'
            : `🎨 Whole dashboard now follows "${chosen?.label || btn.dataset.uniformOpt}"!`);
        });
      });
    }

    if (el.tableOptions) {
      el.tableOptions.innerHTML = TABLE_OPTIONS.map((t) => `
        <button type="button" class="opt-btn ${state.settings.table === t.id ? 'active' : ''}" data-table-opt="${t.id}">
          <span class="legend-swatch" style="background:${t.swatch}; width:16px; height:16px;"></span>
          ${escapeHtml(t.label)}
        </button>
      `).join('');
      el.tableOptions.querySelectorAll('[data-table-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          AudioFX.playClick();
          state.settings.table = btn.dataset.tableOpt;
          applyAppearance();
          saveState();
          renderSettingsModal();
        });
      });
    }

    if (el.boardOptions) {
      el.boardOptions.innerHTML = BOARD_OPTIONS.map((b) => `
        <button type="button" class="opt-btn ${state.settings.board === b.id ? 'active' : ''}" data-board-opt="${b.id}">
          <span class="legend-swatch" style="background:${b.swatch}; width:16px; height:16px;"></span>
          ${escapeHtml(b.label)}
        </button>
      `).join('');
      el.boardOptions.querySelectorAll('[data-board-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          AudioFX.playPop();
          state.settings.board = btn.dataset.boardOpt;
          applyAppearance();
          saveState();
          renderSettingsModal();
        });
      });
    }

    el.seasonOptions.innerHTML = SEASON_OPTIONS.map((s) => `
      <button type="button" class="opt-btn ${state.settings.season === s.id ? 'active' : ''}" data-season-opt="${s.id}">
        ${escapeHtml(s.label)}
      </button>
    `).join('');
    el.seasonOptions.querySelectorAll('[data-season-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playPop();
        state.settings.season = btn.dataset.seasonOpt;
        applyAppearance();
        saveState();
        renderSettingsModal();
      });
    });

    el.pastelPresetStrip.innerHTML = Engine.PASTEL_COMBO_PRESETS.map((preset) => `
      <button type="button" class="preset-pill" data-pastel-preset="${preset.id}">
        🎨 ${escapeHtml(preset.name)}
      </button>
    `).join('');
    el.pastelPresetStrip.querySelectorAll('[data-pastel-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playPop();
        const found = Engine.PASTEL_COMBO_PRESETS.find((p) => p.id === btn.dataset.pastelPreset);
        if (!found) return;
        state.settings.categoryColors = { ...found.colors };
        applyAppearance();
        saveState();
        renderSettingsModal();
        renderAll();
        showToast(`Applied "${found.name}" sticky combo!`);
      });
    });

    el.categoryColorEditor.innerHTML = Object.entries(Engine.DEFAULT_CATEGORY_COLORS)
      .map(([catId, meta]) => {
        const currentHex = getCategoryColor(catId);
        return `
          <div class="cat-color-row">
            <div class="cat-color-top">
              <span>${escapeHtml(meta.label)}</span>
              <span class="mono-meta">${escapeHtml(meta.combo)}</span>
            </div>
            <div class="cat-color-controls">
              <input type="color" class="cat-color-picker" data-cat-picker="${catId}" value="${escapeHtml(currentHex)}" />
              <input type="text" class="cat-hex-input" data-cat-hex="${catId}" value="${escapeHtml(currentHex.toUpperCase())}" maxlength="7" />
            </div>
          </div>
        `;
      })
      .join('');

    el.categoryColorEditor.querySelectorAll('[data-cat-picker]').forEach((picker) => {
      picker.addEventListener('input', () => {
        const catId = picker.dataset.catPicker;
        state.settings.categoryColors[catId] = picker.value;
        const hexInput = el.categoryColorEditor.querySelector(`[data-cat-hex="${catId}"]`);
        if (hexInput) hexInput.value = picker.value.toUpperCase();
        applyAppearance();
        saveState();
        renderAll();
      });
    });

    el.categoryColorEditor.querySelectorAll('[data-cat-hex]').forEach((input) => {
      input.addEventListener('change', () => {
        const catId = input.dataset.catHex;
        const val = input.value.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(val)) {
          state.settings.categoryColors[catId] = val;
          const picker = el.categoryColorEditor.querySelector(`[data-cat-picker="${catId}"]`);
          if (picker) picker.value = val;
          applyAppearance();
          saveState();
          renderAll();
        } else {
          input.value = getCategoryColor(catId).toUpperCase();
          showToast('Enter a valid 6-digit hex like #CFE8FF');
        }
      });
    });
  }

  // VIEW 5: STUDY FLASHCARDS & BREATHE 4-4-4
  function buildFlashcardDeck() {
    if (!state.result) return [];
    const hasFreshCards = Array.isArray(state.result.flashcards)
      && state.result.flashcards.length > 0
      && state.result.flashcards.some((c) => c.cardKind === 'fact' || c.cardKind === 'method');
    const academicCards = hasFreshCards
      ? state.result.flashcards
      : (Engine.buildAcademicFlashcards ? Engine.buildAcademicFlashcards(state.result, state.rawText) : []);
    const deck = [];
    const seenFront = new Set();
    academicCards.forEach((fc) => {
      const k = normKey(fc.frontText);
      if (!k || seenFront.has(k)) return;
      seenFront.add(k);
      deck.push({
        emoji: fc.emoji || '🧠',
        catId: fc.catId || 'BUILD',
        cardKind: fc.cardKind || 'fact',
        frontTag: fc.frontTag || '📖 STUDY QUESTION',
        frontText: fc.frontText,
        backTag: fc.backTag || '✅ ANSWER',
        backText: fc.backText,
      });
    });
    if (deck.length < 2) {
      const subj = state.result.subjectProfile || Engine.detectSubjectProfile?.(state.rawText, state.result.actions, state.result.keywords);
      const topic = state.result.academicTopic || Engine.extractAcademicTopic?.(state.rawText, state.result.actions, state.result.keywords);
      (state.result.actions || []).forEach((a) => {
        const mc = Engine.buildTaskMethodCard ? Engine.buildTaskMethodCard(a, subj, topic) : null;
        if (!mc) return;
        const k = normKey(mc.frontText);
        if (!k || seenFront.has(k)) return;
        seenFront.add(k);
        deck.push(mc);
      });
    }
    return deck;
  }

  function formatFlashcardBackHtml(backText) {
    const raw = String(backText || '').trim();
    const lines = raw.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    if (lines.length > 1 || /^\d+[.)]\s+/.test(raw)) {
      const itemsHtml = lines.map((line) => `<li>${escapeHtml(line.replace(/^\d+[.)]\s+/, ''))}</li>`).join('');
      return `<ol class="flashcard-steps">${itemsHtml}</ol>`;
    }
    return `<div class="flashcard-body flashcard-answer-text">${escapeHtml(raw)}</div>`;
  }

  function renderFlashcards() {
    const deck = buildFlashcardDeck();
    if (!deck.length) {
      el.flashcardCounter.textContent = '0 / 0';
      if (el.fcFlipBtn) el.fcFlipBtn.classList.add('hidden');
      el.flashcardStage.innerHTML = '<div class="col-empty-note">Flux a study topic or task first to build traditional Q&amp;A and step-by-step Method flashcards!</div>';
      return;
    }
    if (el.fcFlipBtn) {
      el.fcFlipBtn.classList.remove('hidden');
      el.fcFlipBtn.textContent = state.flashcardFlipped ? '🔄 SHOW QUESTION' : '🔄 SHOW ANSWER';
    }
    const idx = ((state.flashcardIdx % deck.length) + deck.length) % deck.length;
    const card = deck[idx];
    el.flashcardCounter.textContent = `CARD ${idx + 1} OF ${deck.length}`;
    const flipped = Boolean(state.flashcardFlipped);
    const bg = flipped ? '#FFFDF7' : getCategoryColor(card.catId);

    el.flashcardStage.innerHTML = `
      <div id="activeFlashcard" class="flashcard-3d index-flashcard ${flipped ? 'is-flipped' : 'is-front'}" style="background:${escapeHtml(bg)}">
        <div class="flashcard-index-header">
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <span class="badge-brutal ${flipped ? 'badge-lime' : ''}">${flipped ? 'SIDE B • ANSWER / METHOD' : 'SIDE A • QUESTION'}</span>
            <span class="badge-brutal">${escapeHtml(flipped ? card.backTag : card.frontTag)}</span>
          </div>
          <span style="font-size:1.35rem">${escapeHtml(flipped ? '✅' : card.emoji)}</span>
        </div>
        <div class="flashcard-content-wrap">
          ${flipped
            ? formatFlashcardBackHtml(card.backText)
            : `<div class="flashcard-body flashcard-question-text">${escapeHtml(card.frontText)}</div>`
          }
        </div>
        <div class="flashcard-index-footer mono-meta">
          <span>${flipped ? 'CLICK CARD TO FLIP BACK TO QUESTION ↺' : 'THINK FIRST — THEN CLICK CARD OR "SHOW ANSWER" ↻'}</span>
        </div>
      </div>
    `;
    document.getElementById('activeFlashcard')?.addEventListener('click', () => {
      AudioFX.playClick();
      state.flashcardFlipped = !state.flashcardFlipped;
      renderFlashcards();
    });
  }

  let breatheInterval = null;
  function startBreatheCycle() {
    let step = 0;
    const phases = [
      { icon: '🫧', label: 'INHALE SLOWLY', bg: '#cfe8ff', scale: 'scale(1.08)' },
      { icon: '✨', label: 'HOLD STEADY', bg: '#e3d5ff', scale: 'scale(1.08)' },
      { icon: '🍃', label: 'EXHALE & RESET', bg: '#d9f9ec', scale: 'scale(0.68)' },
    ];
    function applyPhase() {
      const p = phases[step % phases.length];
      el.breatheIcon.textContent = p.icon;
      el.breatheLabel.textContent = p.label;
      el.breatheOrb.style.background = p.bg;
      el.breatheOrb.style.transform = p.scale;
      step += 1;
    }
    applyPhase();
    clearInterval(breatheInterval);
    breatheInterval = setInterval(applyPhase, 4000);
  }

  function toLocalDatetimeValue(d) {
    const dt = d instanceof Date ? d : new Date(d);
    const pad = (n) => String(n).padStart(2, '0');
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
  }

  function formatUserDate(isoOrKey) {
    if (!isoOrKey) return '';
    if (window.MindfluxCloud?.formatDateDisplay) {
      return window.MindfluxCloud.formatDateDisplay(isoOrKey);
    }
    return String(isoOrKey);
  }

  function formatExactDateTime(isoOrDate) {
    if (window.MindfluxCloud?.formatDateTimeDisplay) {
      return window.MindfluxCloud.formatDateTimeDisplay(isoOrDate);
    }
    const dt = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
    if (Number.isNaN(dt.getTime())) return 'Scheduled';
    return dt.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  async function dispatchWebNotification(rem, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const tag = `mf_rem_${rem.id}_${rem.dueAt || ''}`;
    try {
      const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(`${rem.emoji || '⏰'} MindFlux Reminder`, { body, tag, renotify: false });
        window.MindfluxTelemetry?.recordNotification?.(true, `SW Notification sent: ${rem.title}`);
        return;
      }
      new Notification(`${rem.emoji || '⏰'} MindFlux Reminder`, { body, tag });
      window.MindfluxTelemetry?.recordNotification?.(true, `Web Notification sent: ${rem.title}`);
    } catch (err) {
      window.MindfluxTelemetry?.recordNotification?.(false, err?.message || 'Notification dispatch failed');
    }
  }

  function sweepDueReminders() {
    const now = Date.now();
    let changed = false;
    (state.reminders || []).forEach((rem) => {
      if (!rem || rem.done) return;
      const dueMs = new Date(rem.dueAt).getTime();
      if (!Number.isFinite(dueMs) || dueMs > now) return;
      if (rem.notifiedAt && rem.notifiedAt >= dueMs) return;
      rem.notifiedAt = now;
      changed = true;
      AudioFX.playVictory();
      const body = rem.note ? `${rem.title} — ${rem.note}` : rem.title;
      showToast(`🔔 Reminder (${formatExactDateTime(rem.dueAt)}): ${body}`);
      dispatchWebNotification(rem, body);
    });
    if (changed) saveState({ skipHistory: true });
  }

  function snoozeReminder(remId, minutes) {
    const rem = state.reminders.find((r) => r.id === remId);
    if (!rem) return;
    const nextMs = Math.max(Date.now(), new Date(rem.dueAt).getTime()) + minutes * 60000;
    rem.dueAt = new Date(nextMs).toISOString();
    rem.notifiedAt = null;
    rem.updatedAt = Date.now();
    AudioFX.playPop();
    saveState();
    renderAll();
    showToast(`😴 Snoozed "${rem.title}" until ${formatExactDateTime(rem.dueAt)}`);
  }

  function addReminderRecord({ emoji = '⏰', title, note = '', dueAt, recurrence = null, durationMinutes = 30, taskId = null, linkedActionId = null, projectId = '' }) {
    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) return { added: false, duplicate: false };
    const dueDate = dueAt instanceof Date ? dueAt : new Date(dueAt || Date.now() + 3600000);
    const dueIso = dueDate.toISOString();
    const dueDateKey = window.MindfluxCore?.toLocalDateKey ? window.MindfluxCore.toLocalDateKey(dueDate) : getLocalTodayKey();
    const normTitle = cleanTitle.toLowerCase();
    const duplicate = state.reminders.find((r) => {
      if (r.done || r.title.trim().toLowerCase() !== normTitle) return false;
      const rKey = window.MindfluxCore?.toLocalDateKey ? window.MindfluxCore.toLocalDateKey(r.dueAt) : '';
      return !recurrence || rKey === dueDateKey;
    });
    if (duplicate) return { added: false, duplicate: true, reminder: duplicate };
    const rem = {
      id: Engine.uid('rem'),
      taskId: taskId || Engine.uid('task'),
      linkedActionId: linkedActionId || undefined,
      projectId: projectId || undefined,
      emoji,
      title: cleanTitle,
      note: String(note || '').trim(),
      dueAt: dueIso,
      recurrence: recurrence || null,
      durationMinutes: Math.max(5, Number(durationMinutes) || 30),
      notifiedAt: null,
      done: false,
      updatedAt: Date.now(),
    };

    const conflicts = window.MindfluxCore?.detectConflicts
      ? window.MindfluxCore.detectConflicts([...(state.reminders || []), rem]).filter((c) => c.a.id === rem.id || c.b.id === rem.id)
      : [];
    state.reminders.unshift(rem);

    if (conflicts.length && el.reminderConflictWarning && window.MindfluxCore?.suggestTimeSlots) {
      const dk = window.MindfluxCore.toLocalDateKey(rem.dueAt);
      const slots = window.MindfluxCore.suggestTimeSlots(dk, rem.durationMinutes, state.reminders);
      const btns = slots.map((iso) => `<button type="button" class="mini-btn" data-slot-rem="${escapeHtml(rem.id)}" data-slot-iso="${escapeHtml(iso)}">${escapeHtml(formatExactDateTime(iso))}</button>`).join('');
      el.reminderConflictWarning.classList.remove('hidden');
      el.reminderConflictWarning.innerHTML = `<div><strong>⚠️ Overlaps "${escapeHtml(conflicts[0].a.id === rem.id ? conflicts[0].b.title : conflicts[0].a.title)}"</strong> — Move to free slot:</div><div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;">${btns}</div>`;
      el.reminderConflictWarning.querySelectorAll('[data-slot-iso]').forEach((b) => {
        b.addEventListener('click', () => {
          const target = state.reminders.find((x) => x.id === b.dataset.slotRem);
          if (target) {
            target.dueAt = b.dataset.slotIso;
            target.notifiedAt = null;
            el.reminderConflictWarning.classList.add('hidden');
            saveState();
            renderAll();
            showToast(`⏰ Moved "${target.title}" to ${formatExactDateTime(target.dueAt)}`);
          }
        });
      });
    } else if (el.reminderConflictWarning) {
      el.reminderConflictWarning.classList.add('hidden');
    }

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
    return { added: true, duplicate: false, reminder: rem };
  }

  function applyPromptDateToTargets(promptObj, dateKey) {
    if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
    if (promptObj.stickyId) {
      const st = state.stickies.find((s) => s.id === promptObj.stickyId);
      if (st) st.scheduledDate = dateKey;
    }
    if (promptObj.actionId && state.result?.actions) {
      const act = state.result.actions.find((a) => a.id === promptObj.actionId);
      if (act) act.scheduledDate = dateKey;
    }
    if (Array.isArray(promptObj.createdActionIds) && state.result?.actions) {
      promptObj.createdActionIds.forEach((aid) => {
        const act = state.result.actions.find((a) => a.id === aid);
        if (act && !act.scheduledDate) act.scheduledDate = dateKey;
      });
    }
  }

  function scheduleWebReminder(promptObj, exactDate, note, chosenDateKey, chosenRecurrence) {
    const fallbackMs = Math.max(5, promptObj.suggestedMinutes || 30) * 60000;
    const targetDate = exactDate instanceof Date && !Number.isNaN(exactDate.getTime())
      ? exactDate
      : (promptObj.suggestedDueAt ? new Date(promptObj.suggestedDueAt) : new Date(Date.now() + fallbackMs));
    const formatted = formatExactDateTime(targetDate);
    const finalDateKey = chosenDateKey || (window.MindfluxCalendar ? window.MindfluxCalendar.dateKeyFromDate(targetDate) : getLocalTodayKey());

    applyPromptDateToTargets(promptObj, finalDateKey);

    const linkedAct = promptObj.actionId ? state.result?.actions.find((a) => a.id === promptObj.actionId) : null;
    if (note && linkedAct) {
      linkedAct.title = `${linkedAct.title} (${note})`;
    }
    const sharedTaskId = linkedAct?.taskId || Engine.uid('task');
    if (linkedAct && !linkedAct.taskId) linkedAct.taskId = sharedTaskId;

    const rec = chosenRecurrence !== undefined ? (chosenRecurrence || null) : (promptObj.suggestedRecurrence || null);
    const addRes = addReminderRecord({
      emoji: promptObj.emoji || '⏰',
      title: promptObj.originalTitle,
      note,
      dueAt: targetDate,
      recurrence: rec,
      durationMinutes: linkedAct?.durationMinutes || 30,
      taskId: sharedTaskId,
      linkedActionId: linkedAct?.id || null,
      projectId: linkedAct?.projectId || '',
    });
    if (linkedAct && addRes?.reminder?.id) {
      linkedAct.linkedReminderId = addRes.reminder.id;
    }

    promptObj.resolved = true;
    awardXpOnce(`ask_rem_${promptObj.id}`, 5, `Scheduled: ${promptObj.originalTitle}`);
    saveState();
    renderAll();
    if (calendarApi?.selectDate) calendarApi.selectDate(finalDateKey);
    showToast(`🔔 Scheduled on Calendar (${finalDateKey})${rec ? ` • 🔁 ${rec}` : ''} (+5 XP)!`);
  }

  function renderAskPrompts() {
    const prompts = (state.result?.checkPrompts || []).filter((p) => !p.resolved);
    if (!prompts.length) {
      el.askPromptSection.classList.add('hidden');
      el.askPromptSection.innerHTML = '';
      return;
    }

    const cur = prompts[0];
    const suggestedDateObj = cur.suggestedDueAt ? new Date(cur.suggestedDueAt) : null;
    const defaultDate = (suggestedDateObj && !Number.isNaN(suggestedDateObj.getTime()))
      ? suggestedDateObj
      : new Date(Date.now() + (cur.suggestedMinutes || 30) * 60000);
    const todayKeyStr = getLocalTodayKey();
    const defaultDateKey = cur.suggestedDateKey || todayKeyStr;
    const defaultTimeStr = `${String(defaultDate.getHours()).padStart(2, '0')}:${String(defaultDate.getMinutes()).padStart(2, '0')}`;
    const defaultRec = cur.suggestedRecurrence || '';

    el.askPromptSection.classList.remove('hidden');
    el.askPromptSection.innerHTML = `
      <div class="ask-prompt-top">
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          <span class="badge-brutal badge-cobalt">${escapeHtml(cur.emoji)} MINDFLUX ASKS (${prompts.length} LEFT)</span>
          <span class="badge-brutal badge-yellow">${escapeHtml(cur.kindLabel)}</span>
        </div>
        <button id="askSkipBtn" type="button" class="mini-btn">SKIP →</button>
      </div>
      <p class="ask-prompt-question">${escapeHtml(cur.question)}</p>
      <div class="ask-datetime-row">
        <label class="ask-datetime-label" for="askTitleInput">📝 TASK TITLE:</label>
        <input id="askTitleInput" class="ask-prompt-input" type="text" value="${escapeHtml(cur.originalTitle)}" maxlength="90" />
      </div>
      <div class="ask-datetime-row">
        <label class="ask-datetime-label" for="askDateInput">🗓️ DATE:</label>
        <input id="askDateInput" class="ask-prompt-input ask-date-only-input" type="date" value="${escapeHtml(defaultDateKey)}" />
        <label class="ask-datetime-label" for="askTimeInput">⏰ TIME:</label>
        <input id="askTimeInput" class="ask-prompt-input ask-time-only-input" type="time" value="${escapeHtml(defaultTimeStr)}" />
        <label class="ask-datetime-label" for="askRecurrenceSelect">🔁 REPEAT:</label>
        <select id="askRecurrenceSelect" class="ask-prompt-input" style="max-width:130px;">
          <option value=""${defaultRec === '' ? ' selected' : ''}>One-time</option>
          <option value="daily"${defaultRec === 'daily' ? ' selected' : ''}>Daily</option>
          <option value="weekdays"${defaultRec === 'weekdays' ? ' selected' : ''}>Weekdays</option>
          <option value="weekly"${defaultRec === 'weekly' ? ' selected' : ''}>Weekly</option>
          <option value="monthly"${defaultRec === 'monthly' ? ' selected' : ''}>Monthly</option>
        </select>
        <div class="ask-quick-pills">
          <button type="button" class="mini-btn" data-quick-day-offset="0">☀️ Today</button>
          <button type="button" class="mini-btn" data-quick-day-offset="1">🌅 Tomorrow</button>
          <button type="button" class="mini-btn" data-quick-weekend="1">🗓️ Weekend</button>
          <button type="button" class="mini-btn" data-quick-mins="60">+1h</button>
        </div>
      </div>
      <input id="askDetailInput" class="ask-prompt-input" type="text" placeholder="Optional: exact address, link, or extra detail..." maxlength="120" />
      <div class="ask-prompt-actions">
        <button id="askSaveDateBtn" type="button" class="btn btn-lime btn-xs">📅 SAVE DATE ON CALENDAR</button>
        <button id="askRemindBtn" type="button" class="btn btn-yellow btn-xs">🔔 SAVE DATE &amp; REMINDER</button>
        <button id="askSprintBtn" type="button" class="btn btn-cream btn-xs">⚡ SPRINT NOW</button>
      </div>
    `;

    const dateInput = document.getElementById('askDateInput');
    const timeInput = document.getElementById('askTimeInput');
    const titleInput = document.getElementById('askTitleInput');
    const recSelect = document.getElementById('askRecurrenceSelect');
    const getCleanTitle = () => (titleInput?.value.trim() || cur.originalTitle);
    const getNote = () => document.getElementById('askDetailInput')?.value.trim() || '';
    const getRecurrence = () => String(recSelect?.value || '').trim();
    const getChosenDateKey = () => {
      const val = String(dateInput?.value || '').trim();
      return /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : defaultDateKey;
    };
    const getTargetDate = () => {
      const dk = getChosenDateKey();
      const tm = String(timeInput?.value || defaultTimeStr || '09:00');
      const [yy, mm, dd] = dk.split('-').map(Number);
      const [hh, min] = tm.split(':').map(Number);
      const parsed = new Date(yy, (mm || 1) - 1, dd || 1, Number.isFinite(hh) ? hh : 9, Number.isFinite(min) ? min : 0, 0, 0);
      return Number.isNaN(parsed.getTime()) ? new Date(Date.now() + (cur.suggestedMinutes || 30) * 60000) : parsed;
    };

    el.askPromptSection.querySelectorAll('[data-quick-day-offset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const off = Number(btn.dataset.quickDayOffset || 0);
        const dk = window.MindfluxCalendar ? window.MindfluxCalendar.addDaysKey(todayKeyStr, off) : todayKeyStr;
        if (dateInput) dateInput.value = dk;
        AudioFX.playClick();
      });
    });

    el.askPromptSection.querySelector('[data-quick-weekend]')?.addEventListener('click', () => {
      const now = new Date();
      const diff = (6 - now.getDay() + 7) % 7 || 7;
      const dk = window.MindfluxCalendar ? window.MindfluxCalendar.addDaysKey(todayKeyStr, diff) : todayKeyStr;
      if (dateInput) dateInput.value = dk;
      if (timeInput) timeInput.value = '10:00';
      AudioFX.playClick();
    });

    el.askPromptSection.querySelectorAll('[data-quick-mins]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mins = Number(btn.dataset.quickMins || 60);
        const dt = new Date(Date.now() + mins * 60000);
        if (dateInput && window.MindfluxCalendar) dateInput.value = window.MindfluxCalendar.dateKeyFromDate(dt);
        if (timeInput) timeInput.value = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
        AudioFX.playClick();
      });
    });

    document.getElementById('askSkipBtn')?.addEventListener('click', () => {
      AudioFX.playClick();
      cur.resolved = true;
      saveState();
      renderAll();
    });

    document.getElementById('askSaveDateBtn')?.addEventListener('click', () => {
      AudioFX.playVictory();
      const chosenDate = getChosenDateKey();
      const cleanT = getCleanTitle();
      const note = getNote();
      if (cur.stickyId) {
        const st = state.stickies.find((s) => s.id === cur.stickyId);
        if (st && cleanT) st.text = note ? `${cleanT} (${note})` : cleanT;
      }
      if (cur.actionId && state.result?.actions) {
        const act = state.result.actions.find((a) => a.id === cur.actionId);
        if (act && cleanT) act.title = note ? `${cleanT} (${note})` : cleanT;
      }
      applyPromptDateToTargets(cur, chosenDate);
      cur.resolved = true;
      awardXpOnce(`ask_date_${cur.id}`, 5, `Scheduled: ${cleanT}`);
      saveState();
      renderAll();
      if (calendarApi?.selectDate) calendarApi.selectDate(chosenDate);
      showToast(`📅 Added "${cleanT}" to Calendar for ${chosenDate} (+5 XP)!`);
    });

    document.getElementById('askRemindBtn')?.addEventListener('click', () => {
      AudioFX.playPop();
      cur.originalTitle = getCleanTitle();
      scheduleWebReminder(cur, getTargetDate(), getNote(), getChosenDateKey(), getRecurrence());
    });

    document.getElementById('askSprintBtn')?.addEventListener('click', () => {
      const note = getNote();
      applyPromptDateToTargets(cur, getChosenDateKey());
      if (note) {
        const act = state.result?.actions.find((a) => a.id === cur.actionId);
        if (act) act.title = `${act.title} (${note})`;
      }
      cur.resolved = true;
      promoteActionToSprint(cur.actionId);
    });
  }

  let remindersPanelOpen = false;

  function setRemindersPanelOpen(open) {
    remindersPanelOpen = Boolean(open);
    if (el.remindersSection) {
      el.remindersSection.classList.toggle('hidden', !remindersPanelOpen);
    }
    if (el.remindersToggleBtn) {
      el.remindersToggleBtn.setAttribute('aria-expanded', remindersPanelOpen ? 'true' : 'false');
      el.remindersToggleBtn.classList.toggle('is-open', remindersPanelOpen);
      const arrow = remindersPanelOpen ? '▲' : '▾';
      const cnt = el.remindersToolCount ? el.remindersToolCount.textContent : '0';
      el.remindersToggleBtn.innerHTML = `⏰ REMINDERS (<span id="remindersToolCount">${escapeHtml(cnt)}</span>) ${arrow}`;
      el.remindersToolCount = document.getElementById('remindersToolCount');
    }
  }

  function toggleReminderDone(remId) {
    const baseId = String(remId || '').includes('__rec_') ? String(remId).split('__rec_')[0] : remId;
    const rem = state.reminders.find((r) => r.id === baseId);
    if (!rem) return null;
    const nextDone = !rem.done;
    const { matchedActions } = syncTaskGroupCompletion(rem, nextDone);
    if (nextDone) {
      AudioFX.playPop();
      const linkedAct = matchedActions[0];
      const xpKey = rem.taskId ? `task_done:${rem.taskId}` : `rem_done:${rem.id}`;
      const earned = !rem.xpAwarded && awardXpOnce(xpKey, 10, `Reminder done: ${rem.title}`);
      if (earned) {
        rem.xpAwarded = true;
        if (linkedAct) linkedAct.xpAwarded = true;
      }
      recordActivity('reminder_done', rem.title);
    } else {
      AudioFX.playUncheck();
    }
    saveState();
    renderAll();
    return rem;
  }

  function renderReminders() {
    if (!el.remindersList || !el.remindersCount) return;

    const doneCount = state.reminders.filter((r) => r.done).length;
    const activeCount = state.reminders.length - doneCount;
    const overdueCount = state.reminders.filter((r) => !r.done && new Date(r.dueAt).getTime() < Date.now()).length;
    el.remindersCount.textContent = `${activeCount} ACTIVE`;
    if (el.remindersToolCount) {
      el.remindersToolCount.textContent = String(activeCount);
    }
    if (el.remindersToggleBtn) {
      el.remindersToggleBtn.classList.toggle('has-overdue', overdueCount > 0);
    }

    if (el.remindersOverdueBadge) {
      el.remindersOverdueBadge.classList.toggle('hidden', overdueCount === 0);
      el.remindersOverdueBadge.textContent = `⚠️ ${overdueCount} OVERDUE`;
    }

    if (el.clearDoneRemindersBtn) {
      el.clearDoneRemindersBtn.classList.toggle('hidden', doneCount === 0);
      el.clearDoneRemindersBtn.textContent = `🧹 REMOVE DONE (${doneCount})`;
      el.clearDoneRemindersBtn.disabled = doneCount === 0;
      el.clearDoneRemindersBtn.style.opacity = doneCount === 0 ? '0.45' : '1';
    }

    if (el.remDateTimeInput && !el.remDateTimeInput.value) {
      el.remDateTimeInput.value = toLocalDatetimeValue(new Date(Date.now() + 60 * 60000));
    }

    if (!state.reminders.length) {
      el.remindersList.innerHTML = '<div class="empty-mini">No reminders yet — add one with exact date &amp; time or let MINDFLUX ASKS catch time-sensitive tasks!</div>';
      return;
    }

    const sortedReminders = [...state.reminders].sort((a, b) => {
      if (Boolean(a.done) !== Boolean(b.done)) return a.done ? 1 : -1;
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    });

    if (el.notifStatusNote) {
      const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
      el.notifStatusNote.textContent = perm === 'granted'
        ? '🔔 Browser alerts ON (fires while browser/PWA runs — no closed-app push server).'
        : (perm === 'denied'
          ? '🔕 Browser alerts blocked in browser settings — in-app toast & chimes still active.'
          : '💡 Tip: Click "Enable Alerts" in Colors & Room settings for desktop/PWA notifications.');
    }

    el.remindersList.innerHTML = sortedReminders.map((rem) => {
      const exactText = formatExactDateTime(rem.dueAt);
      const isPast = !rem.done && new Date(rem.dueAt).getTime() < Date.now();
      const recBadge = rem.recurrence ? `<span class="badge-brutal" style="background:#EDE9FE;">🔁 ${escapeHtml(rem.recurrence)}</span>` : '';
      const overdueTag = isPast ? '<span class="badge-brutal badge-coral">⚠️ OVERDUE</span>' : '';
      return `
        <article class="reminder-card ${rem.done ? 'done' : ''} ${isPast ? 'overdue' : ''}" data-rem-id="${rem.id}">
          <button type="button" class="reminder-check-btn ${rem.done ? 'checked' : ''}" data-rem-toggle="${rem.id}" aria-label="Toggle reminder done">
            ${rem.done ? '✓' : '○'}
          </button>
          <div class="reminder-body">
            <div class="reminder-title-row">
              <span class="reminder-title">${escapeHtml(rem.emoji || '⏰')} ${escapeHtml(rem.title)}</span>
              <span class="reminder-time-badge ${isPast ? 'overdue' : ''}">🗓️ ${escapeHtml(exactText)}</span>
              ${overdueTag}
              ${recBadge}
            </div>
            ${rem.note ? `<div class="reminder-note">${escapeHtml(rem.note)}</div>` : ''}
          </div>
          <div class="reminder-actions">
            ${!rem.done ? `<button type="button" class="mini-btn" data-rem-snooze="${rem.id}:15" title="Snooze 15 min">😴 +15m</button>` : ''}
            ${isPast ? `<button type="button" class="mini-btn" data-rem-snooze="${rem.id}:1440" title="Snooze to Tomorrow">🌅 +1d</button>` : ''}
            <button type="button" class="mini-btn" data-rem-copy="${rem.id}" title="Copy reminder">📋</button>
            <button type="button" class="mini-btn mini-btn-danger" data-rem-del="${rem.id}" title="Move to Trash">✕</button>
          </div>
        </article>
      `;
    }).join('');

    el.remindersList.querySelectorAll('[data-rem-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleReminderDone(btn.dataset.remToggle);
      });
    });

    el.remindersList.querySelectorAll('[data-rem-snooze]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [id, mins] = btn.dataset.remSnooze.split(':');
        snoozeReminder(id, Number(mins) || 15);
      });
    });

    el.remindersList.querySelectorAll('[data-rem-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rem = state.reminders.find((r) => r.id === btn.dataset.remCopy);
        if (!rem) return;
        copyText(`${rem.emoji || '⏰'} ${rem.title} — ${formatExactDateTime(rem.dueAt)}${rem.note ? ` (${rem.note})` : ''}`, '📋 Reminder copied!');
      });
    });

    el.remindersList.querySelectorAll('[data-rem-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playUncheck();
        const rem = state.reminders.find((r) => r.id === btn.dataset.remDel);
        if (rem && window.MindfluxTrash) {
          window.MindfluxTrash.add('reminder', rem);
          state.trash = window.MindfluxTrash.list();
        }
        if (rem?.taskId && state.result?.actions) {
          state.result.actions = state.result.actions.filter((a) => a.taskId !== rem.taskId && a.id !== rem.linkedActionId);
        }
        if (rem?.taskId) {
          state.stickies = state.stickies.filter((s) => s.taskId !== rem.taskId && s.linkedActionId !== rem.linkedActionId);
        }
        state.reminders = state.reminders.filter((r) => r.id !== btn.dataset.remDel);
        saveState();
        renderAll();
        showToast('🗑️ Reminder moved to Trash');
      });
    });
  }

  let composerIsBigNote = false;

  function setComposerMode(big) {
    composerIsBigNote = Boolean(big);
    if (el.modeSmallStickyBtn) {
      el.modeSmallStickyBtn.className = composerIsBigNote ? 'btn btn-cream btn-xs' : 'btn btn-lime btn-xs';
    }
    if (el.modeBigNoteBtn) {
      el.modeBigNoteBtn.className = composerIsBigNote ? 'btn btn-coral btn-xs' : 'btn btn-cream btn-xs';
    }
    if (el.noteBodyInput) {
      el.noteBodyInput.classList.toggle('hidden', !composerIsBigNote);
    }
    if (el.noteTitleInput) {
      el.noteTitleInput.placeholder = composerIsBigNote ? 'Important note headline...' : 'Short sticky note...';
    }
    if (el.noteSubmitBtn) {
      el.noteSubmitBtn.textContent = composerIsBigNote ? 'SAVE BIG NOTE' : 'STICK TO DESK';
    }
  }

  function renderNotesGroup() {
    const q = (state.deskSearch || '').trim().toLowerCase();
    const filteredAll = state.stickies.filter((s) => {
      const catOk = !state.deskExpanded || state.deskFilter === 'ALL' || (s.categoryId || 'IDEA') === state.deskFilter;
      const projOk = state.activeProjectId === 'ALL' || s.projectId === state.activeProjectId;
      const txtOk = !state.deskExpanded || !q || (s.text || '').toLowerCase().includes(q) || (s.body || '').toLowerCase().includes(q);
      return catOk && projOk && txtOk;
    });

    const bigNotes = filteredAll.filter((s) => Boolean(s.isBigNote || s.isPriority));
    const smallStickies = filteredAll.filter((s) => !s.isBigNote && !s.isPriority);
    const doneCount = state.stickies.filter((s) => s.done).length;

    el.priorityCountBadge.textContent = `🔥 ${bigNotes.length} BIG NOTES`;
    const calExpanded = Boolean(calendarApi && calendarApi.isExpanded && calendarApi.isExpanded());
    document.body.style.overflow = (state.deskExpanded || state.boardExpanded || calExpanded) ? 'hidden' : '';
    if (el.notesGroupSection) {
      el.notesGroupSection.classList.toggle('desk-expanded', Boolean(state.deskExpanded));
    }

    const expandSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px; margin-right:4px;"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
    const unexpandSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px; margin-right:4px;"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="10" y1="14" x2="3" y2="21"/></svg>';

    if (el.boardWorkspacePane) {
      el.boardWorkspacePane.classList.toggle('board-expanded', Boolean(state.boardExpanded));
    }
    if (el.expandBoardBtn) {
      el.expandBoardBtn.innerHTML = state.boardExpanded ? `${unexpandSvg} UNEXPAND BOARD` : `${expandSvg} EXPAND BOARD`;
      el.expandBoardBtn.className = state.boardExpanded ? 'btn btn-lime btn-sm' : 'btn btn-yellow btn-sm';
    }

    if (el.expandDeskBtn) {
      el.expandDeskBtn.innerHTML = state.deskExpanded ? `${unexpandSvg} UNEXPAND DESK` : `${expandSvg} EXPAND DESK`;
      el.expandDeskBtn.className = state.deskExpanded ? 'btn btn-lime btn-xs' : 'btn btn-yellow btn-xs';
    }

    if (el.deskExpandedToolbar) {
      el.deskExpandedToolbar.classList.toggle('hidden', !state.deskExpanded);
      if (el.clearDoneDeskBtn) {
        el.clearDoneDeskBtn.classList.toggle('hidden', doneCount === 0);
        el.clearDoneDeskBtn.textContent = `🧹 CLEAR DONE (${doneCount})`;
      }
      if (el.deskFilterRow) {
        const cats = [['ALL', '🌈 ALL'], ...Object.entries(Engine.DEFAULT_CATEGORY_COLORS).map(([k, v]) => [k, v.label.split(' ')[0]])];
        el.deskFilterRow.innerHTML = cats.map(([id, label]) => {
          const active = state.deskFilter === id;
          const bg = id === 'ALL' ? '#ffffff' : getCategoryColor(id);
          return `<button type="button" class="mini-btn" data-desk-cat-filter="${id}" style="background:${active ? '#111111' : escapeHtml(bg)}; color:${active ? 'var(--lime)' : '#111111'};">${escapeHtml(label)}</button>`;
        }).join('');
        el.deskFilterRow.querySelectorAll('[data-desk-cat-filter]').forEach((btn) => {
          btn.addEventListener('click', () => {
            AudioFX.playClick();
            state.deskFilter = btn.dataset.deskCatFilter;
            renderNotesGroup();
          });
        });
      }
    }

    const bigNoteHtml = (s) => {
      const isLong = (s.text || '').length > 48 || (s.body || '').length > 68 || (s.body || '').includes('\n');
      const isOpen = Boolean(state.deskExpanded) || state.expandedTextIds.has(`note:${s.id}`);
      const contentBody = (isLong && !isOpen)
        ? `
          <p class="long-note-preview-title clamp-2">${escapeHtml(s.text || 'Untitled Priority Note')}</p>
          ${s.body ? `<p class="long-note-preview-body clamp-2">${escapeHtml(s.body)}</p>` : ''}
        `
        : `
          <textarea class="desk-sticky-input" rows="2" data-desk-sticky-edit="${s.id}" placeholder="Important headline...">${escapeHtml(s.text || '')}</textarea>
          <textarea class="big-note-body-input" rows="2" data-desk-body-edit="${s.id}" placeholder="Details, formulas, deadlines...">${escapeHtml(s.body || '')}</textarea>
        `;
      const bgCol = getCategoryColor(s.categoryId || 'IDEA');
      const accCol = getCategoryAccent(s.categoryId || 'IDEA');
      return `
      <article class="study-note-card ${s.done ? 'done-card' : ''}" style="background:${escapeHtml(bgCol)}; border-left:7px solid ${escapeHtml(accCol)};">
        <div class="card-top-row" style="margin-bottom:4px">
          <div style="display:flex; align-items:center; gap:5px;">
            <button type="button" class="mini-btn" data-desk-done="${s.id}" style="background:${s.done ? 'var(--lime)' : '#ffffff'}">${s.done ? '✓' : '○'}</button>
            <span class="badge-brutal badge-coral">🔥 IMPORTANT</span>
          </div>
          <span class="badge-brutal" style="background:#ffffff; color:${escapeHtml(accCol)}; border-color:${escapeHtml(accCol)};">${escapeHtml(getCategoryLabel(s.categoryId || 'IDEA').split(' ')[0])}${s.scheduledDate ? ` · 📅 ${escapeHtml(formatUserDate(s.scheduledDate))}` : ''}</span>
        </div>
        ${getProjectBadgeHtml(s.projectId) ? `<div style="margin-bottom:4px;">${getProjectBadgeHtml(s.projectId)}</div>` : ''}
        ${contentBody}
        <div class="card-actions-bar" style="margin-top:4px; padding-top:6px;">
          <div class="card-action-group">
            ${(isLong && !state.deskExpanded) ? `<button type="button" class="mini-btn" data-note-expand="note:${s.id}">${isOpen ? '▴ LESS' : '⤢ EXPAND'}</button>` : ''}
            <button type="button" class="mini-btn" data-note-toggle="${s.id}">📌 STICKY</button>
            <button type="button" class="mini-btn" data-note-flux="${s.id}">⚡ FLUX</button>
            <button type="button" class="mini-btn" data-note-copy="${s.id}">📋</button>
          </div>
          <button type="button" class="mini-btn" data-note-del="${s.id}">✕</button>
        </div>
      </article>
      `;
    };

    el.priorityStickiesList.innerHTML = bigNotes.length
      ? bigNotes.map(bigNoteHtml).join('')
      : '<div class="col-empty-note">Tap 📄 + BIG NOTE above to create a large important note.</div>';

    const tilts = ['-2deg', '1.6deg', '-1.1deg', '2.1deg'];
    if (!state.deskExpanded) {
      el.regularNotesList.className = '';
      if (!smallStickies.length) {
        el.regularNotesList.innerHTML = '<div class="col-empty-note">Tap 📌 + SMALL STICKY above to stick quick square post-its here.</div>';
      } else {
        const thumbs = smallStickies.map((s, idx) => `
          <button type="button" class="compact-sticky-thumb ${s.done ? 'done-card' : ''}" data-quick-expand="true" style="background:${escapeHtml(getCategoryColor(s.categoryId || 'IDEA'))}; transform:rotate(${tilts[idx % tilts.length]});">
            <div style="display:flex; justify-content:space-between; width:100%; font-size:0.7rem;">
              <span>${s.done ? '✅' : escapeHtml(s.emoji || '📌')}</span>
              <span class="mono-meta" style="font-size:0.6rem;">${escapeHtml(getCategoryColor(s.categoryId || 'IDEA').toUpperCase())}</span>
            </div>
            <div class="compact-sticky-thumb-title">${escapeHtml(s.text || 'Sticky note')}</div>
          </button>
        `).join('');
        el.regularNotesList.innerHTML = `
          <div class="compact-stickies-row">${thumbs}</div>
          <button type="button" class="btn btn-yellow btn-xs" data-quick-expand="true" style="margin-top:12px; width:100%; background:#111111; color:var(--lime);">
            ${expandSvg} EXPAND DESK TO SEE &amp; EDIT ALL ${smallStickies.length} SMALL STICKIES
          </button>
        `;
      }
    } else {
      el.regularNotesList.className = 'real-stickies-grid';
      el.regularNotesList.innerHTML = smallStickies.length
        ? smallStickies.map((s, idx) => `
            <article class="real-sticky-note ${s.done ? 'done-card' : ''}" style="background:${escapeHtml(getCategoryColor(s.categoryId || 'IDEA'))}; border-left:7px solid ${escapeHtml(getCategoryAccent(s.categoryId || 'IDEA'))}; transform:rotate(${tilts[idx % tilts.length]});">
              <div class="card-top-row" style="margin-bottom:2px">
                <div style="display:flex; align-items:center; gap:4px;">
                  <button type="button" class="mini-btn" data-desk-done="${s.id}" style="background:${s.done ? 'var(--lime)' : '#ffffff'}">${s.done ? '✓' : '○'}</button>
                  <span class="mono-meta" style="font-weight:700;">${escapeHtml(s.emoji || '📌')} ${escapeHtml(getCategoryLabel(s.categoryId || 'IDEA').split(' ')[0])}</span>
                </div>
                <button type="button" class="mini-btn" data-note-del="${s.id}">✕</button>
              </div>
              ${getProjectBadgeHtml(s.projectId) ? `<div style="margin-bottom:2px;">${getProjectBadgeHtml(s.projectId)}</div>` : ''}
              <textarea class="desk-sticky-input" rows="3" data-desk-sticky-edit="${s.id}" placeholder="Jot sticky note...">${escapeHtml(s.text || '')}</textarea>
              <div class="card-actions-bar" style="margin-top:2px; padding-top:5px; padding-right:16px;">
                <button type="button" class="mini-btn" data-note-toggle="${s.id}">📄 BIG</button>
                <button type="button" class="mini-btn" data-note-flux="${s.id}">⚡ FLUX</button>
                <button type="button" class="mini-btn" data-note-copy="${s.id}">📋</button>
              </div>
            </article>
          `).join('')
        : '<div class="col-empty-note">Tap 📌 + SMALL STICKY above to stick square post-its onto your expanded table.</div>';
    }

    document.querySelectorAll('[data-quick-expand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playPop();
        state.deskExpanded = true;
        renderAll();
      });
    });

    document.querySelectorAll('[data-desk-done]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = toggleStickyDone(btn.dataset.deskDone);
        if (!item) return;
        AudioFX[item.done ? 'playPop' : 'playClick']();
        saveState();
        renderAll();
        showToast(item.done ? '✅ Checked off!' : 'Reopened desk item');
      });
    });

    document.querySelectorAll('[data-note-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.stickies.find((s) => s.id === btn.dataset.noteCopy);
        if (!item) return;
        copyText([item.text, item.body].filter(Boolean).join('\n'), '📋 Note copied!');
      });
    });

    document.querySelectorAll('[data-desk-sticky-edit]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const item = state.stickies.find((s) => s.id === ta.dataset.deskStickyEdit);
        if (!item) return;
        item.text = ta.value;
        saveState();
      });
    });

    document.querySelectorAll('[data-desk-body-edit]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const item = state.stickies.find((s) => s.id === ta.dataset.deskBodyEdit);
        if (!item) return;
        item.body = ta.value;
        saveState();
      });
    });

    document.querySelectorAll('[data-note-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playPop();
        const item = state.stickies.find((s) => s.id === btn.dataset.noteToggle);
        if (!item) return;
        syncStickyPriority(item, !(item.isBigNote || item.isPriority));
        saveState();
        renderAll();
      });
    });

    document.querySelectorAll('[data-note-flux]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.stickies.find((s) => s.id === btn.dataset.noteFlux);
        if (!item) return;
        const combined = [item.text, item.body].filter((t) => t && t.trim()).join('\n');
        if (!combined) return;
        state.deskExpanded = false;
        el.dumpInput.value = combined;
        updateWordCounter();
        runPress();
      });
    });

    document.querySelectorAll('[data-note-expand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playPop();
        const key = btn.dataset.noteExpand;
        if (state.expandedTextIds.has(key)) state.expandedTextIds.delete(key);
        else state.expandedTextIds.add(key);
        renderNotesGroup();
      });
    });

    document.querySelectorAll('[data-note-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playUncheck();
        deleteStickyById(btn.dataset.noteDel);
        saveState();
        renderAll();
        showToast('🗑️ Note moved to Recoverable Trash');
      });
    });
  }

  function renderRecoveryUiControls() {
    if (el.undoBtn && window.MindfluxHistory) {
      el.undoBtn.disabled = !window.MindfluxHistory.canUndo();
    }
    if (el.redoBtn && window.MindfluxHistory) {
      el.redoBtn.disabled = !window.MindfluxHistory.canRedo();
    }
    if (el.trashNavCount && window.MindfluxTrash) {
      el.trashNavCount.textContent = String(window.MindfluxTrash.list().length);
    }
  }

  function renderTrashModal() {
    if (!el.trashItemsList || !window.MindfluxTrash) return;
    const list = window.MindfluxTrash.list();
    if (!list.length) {
      el.trashItemsList.innerHTML = '<div class="empty-mini">✨ Trash is empty — deleted items appear here for 1-click restore!</div>';
      return;
    }
    el.trashItemsList.innerHTML = list.map((tr) => `
      <article class="reminder-card" data-trash-row="${escapeHtml(tr.trashId)}">
        <div class="reminder-body">
          <div class="reminder-title-row">
            <span class="badge-brutal">${escapeHtml(tr.kind.toUpperCase())}</span>
            <span class="reminder-title">${escapeHtml(tr.title)}</span>
          </div>
          <div class="mono-meta" style="font-size:0.68rem;">Deleted ${escapeHtml(formatExactDateTime(tr.deletedAt))}</div>
        </div>
        <div class="reminder-actions">
          <button type="button" class="btn btn-lime btn-xs" data-trash-restore="${escapeHtml(tr.trashId)}">♻️ RESTORE</button>
          <button type="button" class="mini-btn mini-btn-danger" data-trash-purge="${escapeHtml(tr.trashId)}">✕</button>
        </div>
      </article>
    `).join('');

    el.trashItemsList.querySelectorAll('[data-trash-restore]').forEach((b) => {
      b.addEventListener('click', () => {
        const entry = window.MindfluxTrash.restore(b.dataset.trashRestore);
        if (!entry) return;
        AudioFX.playVictory();
        const p = entry.payload;
        if (entry.kind === 'project') {
          if (!state.projects.some((x) => x.id === p.id)) state.projects.unshift(p);
        } else if (entry.kind === 'reminder') {
          if (!state.reminders.some((x) => x.id === p.id)) state.reminders.unshift(p);
        } else if (entry.kind === 'mission') {
          const res = ensureSynthResult(p.title);
          if (!res.actions.some((x) => x.id === p.id)) res.actions.unshift(p);
        } else {
          if (!state.stickies.some((x) => x.id === p.id)) state.stickies.unshift(p);
        }
        state.trash = window.MindfluxTrash.list();
        saveState();
        renderAll();
        renderTrashModal();
        showToast(`♻️ Restored "${entry.title}"!`);
      });
    });

    el.trashItemsList.querySelectorAll('[data-trash-purge]').forEach((b) => {
      b.addEventListener('click', () => {
        AudioFX.playUncheck();
        window.MindfluxTrash.purge(b.dataset.trashPurge);
        state.trash = window.MindfluxTrash.list();
        saveState();
        renderRecoveryUiControls();
        renderTrashModal();
      });
    });
  }

  function renderAll() {
    renderTopStats();
    applyAppearance();
    renderRecoveryUiControls();
    syncProjectSelects();
    renderProjectsBar();
    renderNotesGroup();
    renderReminders();

    const views = [el.boardView, el.canvasView, el.mindmapView, el.flowchartView, el.flashcardsView, el.infographicView, el.projectsView].filter(Boolean);
    views.forEach((v) => v.classList.add('hidden'));

    document.querySelectorAll('.view-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.viewMode);
    });

    if (state.viewMode === 'projects') {
      el.emptyState.classList.add('hidden');
      el.askPromptSection.classList.add('hidden');
      el.sprintSection.classList.add('hidden');
      el.themeBar.classList.add('hidden');
      el.projectsView?.classList.remove('hidden');
      renderProjectsView();
      if (calendarApi) calendarApi.renderAll();
      return;
    }

    if (!state.result) {
      el.emptyState.classList.remove('hidden');
      el.askPromptSection.classList.add('hidden');
      el.sprintSection.classList.add('hidden');
      el.themeBar.classList.add('hidden');
      if (calendarApi) calendarApi.renderAll();
      return;
    }

    el.emptyState.classList.add('hidden');
    renderAskPrompts();
    renderSprint();
    renderThemes();

    if (state.viewMode === 'board') {
      el.boardView.classList.remove('hidden');
      renderBoard();
    } else if (state.viewMode === 'canvas') {
      el.canvasView.classList.remove('hidden');
      renderCanvas();
    } else if (state.viewMode === 'mindmap') {
      el.mindmapView.classList.remove('hidden');
      renderMindmap();
    } else if (state.viewMode === 'flowchart') {
      el.flowchartView.classList.remove('hidden');
      renderFlowchart();
    } else if (state.viewMode === 'flashcards') {
      el.flashcardsView.classList.remove('hidden');
      renderFlashcards();
    } else if (state.viewMode === 'infographic') {
      el.infographicView.classList.remove('hidden');
      renderInfographic();
    }
    if (calendarApi) calendarApi.renderAll();
  }

  function setupVoiceInput() {
    if (!el.voiceBtn) return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      el.voiceBtn.addEventListener('click', () => showToast('🎙️ Mic needs Chrome, Safari, or Edge speech support.'));
      return;
    }
    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    let recording = false;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) transcript += event.results[i][0].transcript + ' ';
      }
      if (transcript.trim() && el.dumpInput) {
        const sep = el.dumpInput.value && !el.dumpInput.value.endsWith('\n') ? '\n' : '';
        el.dumpInput.value += sep + transcript.trim();
        state.rawText = el.dumpInput.value;
        updateWordCounter();
      }
    };
    recognition.onerror = (event) => {
      recording = false;
      el.voiceBtn.classList.remove('btn-recording');
      el.voiceBtn.textContent = '🎙️ TALK TO TYPE';
      if (event.error === 'not-allowed') {
        showToast('🎙️ Allow microphone permission in your browser to dictate.');
      } else if (event.error && event.error !== 'aborted') {
        showToast(`🎙️ Mic stopped (${event.error})`);
      }
    };
    recognition.onend = () => {
      recording = false;
      el.voiceBtn.classList.remove('btn-recording');
      el.voiceBtn.textContent = '🎙️ TALK TO TYPE';
    };
    el.voiceBtn.addEventListener('click', () => {
      AudioFX.playClick();
      if (recording) { recognition.stop(); return; }
      try {
        recognition.start();
        recording = true;
        el.voiceBtn.classList.add('btn-recording');
        el.voiceBtn.textContent = '⏹ STOP MIC';
        showToast('🎙️ Listening — speak your ideas!');
      } catch (_) {
        showToast('🎙️ Could not start microphone.');
      }
    });
  }

  function exportMarkdown() {
    AudioFX.playClick();
    const lines = ['# ⚡ Mindflux Desk & Studio Copy', ''];
    const bigs = state.stickies.filter((s) => s.isBigNote || s.isPriority);
    const smalls = state.stickies.filter((s) => !s.isBigNote && !s.isPriority);
    if (bigs.length) {
      lines.push('## Important Big Notes');
      bigs.forEach((b) => lines.push(`- [${b.done ? 'x' : ' '}] ${b.text}${b.body ? ` — ${b.body}` : ''}`));
      lines.push('');
    }
    if (smalls.length) {
      lines.push('## Small Sticky Notes');
      smalls.forEach((s) => lines.push(`- [${s.done ? 'x' : ' '}] ${s.text}`));
      lines.push('');
    }
    if (state.result) {
      if (state.result.microSprint) lines.push(`**#1 Next Move:** ${state.result.microSprint.title}`, '');
      lines.push('## Action Cards');
      state.result.actions.forEach((a) => lines.push(`- [${a.done ? 'x' : ' '}] ${a.title} *(${a.theme.label})*`));
      lines.push('', '## Catchy Hooks');
      state.result.hooks.forEach((h) => lines.push(`- **${h.tag}:** "${h.title}"`));
      if (state.result.parking?.length) {
        lines.push('', '## Questions & Fog');
        state.result.parking.forEach((p) => lines.push(`- ${p.title}`));
      }
      if (state.result.flowchartSteps?.length) {
        lines.push('', '## Flowchart Steps');
        state.result.flowchartSteps.forEach((s, i) => lines.push(`${i + 1}. [${s.role}] ${s.title}`));
      }
    }
    const out = lines.join('\n').trim();
    if (!out || out === '# ⚡ Mindflux Desk & Studio Copy') {
      showToast('Add a sticky or flux a dump first!');
      return;
    }
    copyText(out, '📋 Copied all boards & notes!');
  }

  function bindEvents() {
    el.dumpInput.addEventListener('input', () => {
      state.rawText = el.dumpInput.value;
      updateWordCounter();
      saveState({ skipHistory: true, preserveBaseline: true });
    });
    el.dumpInput.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        runPress();
      }
    });

    el.pressBtn.addEventListener('click', runPress);
    el.clearInputBtn.addEventListener('click', () => {
      AudioFX.playClick();
      saveCurrentWorkspaceToProject();
      el.dumpInput.value = '';
      state.rawText = '';
      state.currentWorkingProjectId = '';
      if (el.playgroundProjectSelect) el.playgroundProjectSelect.value = '';
      resetTimer();
      updateWordCounter();
      saveState();
      renderAll();
      showToast('🧹 Cleared Playground — unfinished projects stay saved!');
    });

    document.querySelectorAll('.view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        state.viewMode = btn.dataset.view;
        saveState();
        renderAll();
      });
    });

    if (el.openTableSettingsBtn) {
      el.openTableSettingsBtn.addEventListener('click', () => {
        AudioFX.playClick();
        renderSettingsModal();
        el.settingsModal.classList.remove('hidden');
      });
    }

    if (el.openBoardSettingsBtn) {
      el.openBoardSettingsBtn.addEventListener('click', () => {
        AudioFX.playClick();
        renderSettingsModal();
        el.settingsModal.classList.remove('hidden');
      });
    }

    if (el.remindersToggleBtn) {
      el.remindersToggleBtn.addEventListener('click', () => {
        AudioFX.playClick();
        setRemindersPanelOpen(!remindersPanelOpen);
      });
    }

    if (el.collapseRemindersBtn) {
      el.collapseRemindersBtn.addEventListener('click', () => {
        AudioFX.playClick();
        setRemindersPanelOpen(false);
      });
    }

    if (el.toggleReminderFormBtn && el.reminderComposerForm) {
      el.toggleReminderFormBtn.addEventListener('click', () => {
        AudioFX.playClick();
        el.reminderComposerForm.classList.toggle('hidden');
        if (!el.reminderComposerForm.classList.contains('hidden') && el.remDateTimeInput && !el.remDateTimeInput.value) {
          el.remDateTimeInput.value = toLocalDatetimeValue(new Date(Date.now() + 60 * 60000));
        }
      });
    }

    if (el.reminderComposerForm) {
      el.reminderComposerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = el.remTitleInput?.value.trim() || '';
        const note = el.remNoteInput?.value.trim() || '';
        const dtVal = el.remDateTimeInput?.value;
        const dueAt = dtVal ? new Date(dtVal) : new Date(Date.now() + 60 * 60000);
        const recurrence = el.remRecurrenceSelect?.value || null;
        const durationMinutes = Number(el.remDurationSelect?.value) || 30;
        const res = addReminderRecord({ emoji: '⏰', title, note, dueAt, recurrence, durationMinutes });
        if (res.duplicate) {
          showToast('🛑 Already in your active reminders — no duplicates!');
          return;
        }
        if (!res.added) return;
        AudioFX.playPop();
        if (el.remTitleInput) el.remTitleInput.value = '';
        if (el.remNoteInput) el.remNoteInput.value = '';
        el.reminderComposerForm.classList.add('hidden');
        awardXpOnce(`rem_add:${res.reminder.id}`, 5, `Reminder set: ${title}`);
        recordActivity('reminder_added', title);
        saveState();
        renderAll();
        showToast(`🔔 Reminder set for ${formatExactDateTime(dueAt)} (+5 XP)!`);
      });
    }

    if (el.clearDoneRemindersBtn) {
      el.clearDoneRemindersBtn.addEventListener('click', () => {
        const doneCount = state.reminders.filter((r) => r.done).length;
        if (!doneCount) return;
        AudioFX.playClick();
        state.reminders = state.reminders.filter((r) => !r.done);
        saveState();
        renderAll();
        showToast(`🧹 Removed ${doneCount} completed reminder${doneCount === 1 ? '' : 's'}!`);
      });
    }

    if (el.expandBoardBtn) {
      el.expandBoardBtn.addEventListener('click', () => {
        AudioFX.playPop();
        state.boardExpanded = !state.boardExpanded;
        renderAll();
      });
    }

    if (el.copyAllDeskBtn) {
      el.copyAllDeskBtn.addEventListener('click', () => {
        const all = state.stickies.map((s) => `${s.isBigNote ? '[IMPORTANT]' : '[STICKY]'} ${s.text}${s.body ? ` — ${s.body}` : ''}`).join('\n');
        if (!all) { showToast('Nothing on desk yet!'); return; }
        copyText(all, '📋 Copied all stickies & notes!');
      });
    }

    if (el.copySprintBtn) {
      el.copySprintBtn.addEventListener('click', () => {
        if (state.result?.microSprint) copyText(state.result.microSprint.title, '📋 Sprint task copied!');
      });
    }

    const triggerSpark = () => {
      const sparks = [
        '🦖 Dino Challenge: Draw or sketch your idea like a comic book cover!',
        '🚀 Astronaut Quest: Pick ONE tiny sticky and beat it in 3 minutes!',
        '🎨 Rainbow Mix: Combine two ideas into a cool invention!',
        '🏆 High-Five Mission: Teach what you learned to someone else in 30 seconds!',
      ];
      const pick = sparks[Math.floor(Math.random() * sparks.length)];
      AudioFX.playPop();
      launchConfetti(28);
      awardXpOnce(`spark_fun_${Date.now()}`, 5, 'Spark Challenge');
      saveState();
      renderTopStats();
      showToast(`${pick} (+5 XP)`);
    };

    if (el.funSparkBtn) el.funSparkBtn.addEventListener('click', triggerSpark);
    if (el.funSparkHeaderBtn) el.funSparkHeaderBtn.addEventListener('click', triggerSpark);
    if (el.openGuideBtn) el.openGuideBtn.addEventListener('click', () => { AudioFX.playPop(); openOnboarding(0); });
    if (el.helpGuideBtn) el.helpGuideBtn.addEventListener('click', () => { AudioFX.playPop(); openOnboarding(0); });
    if (el.onboardRetypeBtn) el.onboardRetypeBtn.addEventListener('click', () => { AudioFX.playPop(); startWebDemoTypewriter(); });
    if (el.replayGuideBtn) el.replayGuideBtn.addEventListener('click', () => {
      AudioFX.playPop();
      el.settingsModal.classList.add('hidden');
      openOnboarding(0);
    });
    if (el.skipOnboardingBtn) el.skipOnboardingBtn.addEventListener('click', () => { AudioFX.playClick(); finishOnboarding(false); });
    if (el.skipShowcaseBtn) el.skipShowcaseBtn.addEventListener('click', stopWebShowcase);
    if (el.onboardAcYesBtn) el.onboardAcYesBtn.addEventListener('click', () => {
      AudioFX.playPop();
      state.settings.autoCorrect = true;
      applyAutoCorrect();
      saveState();
      showToast('✍️ Auto-Correct & Spellcheck turned ON!');
    });
    if (el.onboardAcNoBtn) el.onboardAcNoBtn.addEventListener('click', () => {
      AudioFX.playClick();
      state.settings.autoCorrect = false;
      applyAutoCorrect();
      saveState();
      showToast('✍️ Auto-Correct & Spellcheck turned OFF.');
    });
    if (el.autoCorrectToggleBtn) el.autoCorrectToggleBtn.addEventListener('click', () => {
      AudioFX.playClick();
      state.settings.autoCorrect = !(state.settings.autoCorrect !== false);
      applyAutoCorrect();
      saveState();
      showToast(state.settings.autoCorrect ? '✍️ Auto-Correct: ON' : '✍️ Auto-Correct: OFF');
    });
    if (el.onboardBackBtn) el.onboardBackBtn.addEventListener('click', () => {
      AudioFX.playClick();
      state.onboardingStep = Math.max(0, state.onboardingStep - 1);
      renderOnboardingModal();
    });
    if (el.onboardNextBtn) el.onboardNextBtn.addEventListener('click', () => {
      if (state.onboardingStep < ONBOARDING_STEPS.length - 1) {
        AudioFX.playPop();
        state.onboardingStep += 1;
        renderOnboardingModal();
      } else {
        AudioFX.playVictory();
        finishOnboarding(true);
      }
    });
    if (el.onboardOpenSettingsBtn) el.onboardOpenSettingsBtn.addEventListener('click', () => {
      AudioFX.playPop();
      finishOnboarding(false);
      renderSettingsModal();
      el.settingsModal.classList.remove('hidden');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && (state.deskExpanded || state.boardExpanded || (calendarApi && calendarApi.isExpanded && calendarApi.isExpanded()))) {
        state.deskExpanded = false;
        state.boardExpanded = false;
        if (calendarApi && calendarApi.isExpanded && calendarApi.isExpanded()) {
          calendarApi.setExpanded(false);
        }
        renderAll();
      }
    });

    const syncPlaygroundDateChips = (mode) => {
      document.querySelectorAll('[data-flux-date-mode]').forEach((b) => {
        b.classList.toggle('active', b.dataset.fluxDateMode === mode);
      });
    };

    document.querySelectorAll('[data-flux-date-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        const mode = btn.dataset.fluxDateMode || 'ask';
        syncPlaygroundDateChips(mode);
        if (!el.playgroundDateInput) return;
        const tk = window.MindfluxCalendar ? window.MindfluxCalendar.todayKey() : new Date().toISOString().slice(0, 10);
        if (mode === 'today') {
          el.playgroundDateInput.value = tk;
        } else if (mode === 'tomorrow') {
          el.playgroundDateInput.value = window.MindfluxCalendar ? window.MindfluxCalendar.addDaysKey(tk, 1) : tk;
        } else {
          el.playgroundDateInput.value = '';
        }
      });
    });

    if (el.playgroundDateInput) {
      el.playgroundDateInput.addEventListener('change', () => {
        const val = el.playgroundDateInput.value;
        const tk = window.MindfluxCalendar ? window.MindfluxCalendar.todayKey() : new Date().toISOString().slice(0, 10);
        const tmr = window.MindfluxCalendar ? window.MindfluxCalendar.addDaysKey(tk, 1) : '';
        if (!val) syncPlaygroundDateChips('ask');
        else if (val === tk) syncPlaygroundDateChips('today');
        else if (val === tmr) syncPlaygroundDateChips('tomorrow');
        else syncPlaygroundDateChips('custom');
      });
    }

    if (el.expandDeskBtn) {
      el.expandDeskBtn.addEventListener('click', () => {
        AudioFX.playPop();
        state.deskExpanded = !state.deskExpanded;
        renderAll();
      });
    }

    document.querySelectorAll('[data-flux-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        state.fluxSaveMode = btn.dataset.fluxTarget || 'board';
        document.querySelectorAll('[data-flux-target]').forEach((b) => {
          b.classList.toggle('active', b.dataset.fluxTarget === state.fluxSaveMode);
        });
      });
    });

    if (el.deskSearchInput) {
      el.deskSearchInput.addEventListener('input', () => {
        state.deskSearch = el.deskSearchInput.value;
        renderNotesGroup();
      });
    }

    if (el.deskMiniTimerBtn) {
      el.deskMiniTimerBtn.addEventListener('click', () => {
        el.timerToggleBtn.click();
      });
    }

    if (el.clearDoneDeskBtn) {
      el.clearDoneDeskBtn.addEventListener('click', () => {
        AudioFX.playPop();
        const before = state.stickies.length;
        state.stickies = state.stickies.filter((s) => !s.done);
        const removed = before - state.stickies.length;
        saveState();
        renderAll();
        if (removed > 0) showToast(`🧹 Swept ${removed} completed item(s) off desk!`);
      });
    }

    if (el.addSmallStickyBtn) {
      el.addSmallStickyBtn.addEventListener('click', () => {
        AudioFX.playClick();
        const wasHidden = el.noteComposerForm.classList.contains('hidden');
        if (!wasHidden && !composerIsBigNote) {
          el.noteComposerForm.classList.add('hidden');
        } else {
          setComposerMode(false);
          el.noteComposerForm.classList.remove('hidden');
          el.noteTitleInput.focus();
        }
      });
    }

    if (el.addBigNoteBtn) {
      el.addBigNoteBtn.addEventListener('click', () => {
        AudioFX.playClick();
        const wasHidden = el.noteComposerForm.classList.contains('hidden');
        if (!wasHidden && composerIsBigNote) {
          el.noteComposerForm.classList.add('hidden');
        } else {
          setComposerMode(true);
          el.noteComposerForm.classList.remove('hidden');
          el.noteTitleInput.focus();
        }
      });
    }

    if (el.modeSmallStickyBtn) {
      el.modeSmallStickyBtn.addEventListener('click', () => {
        AudioFX.playClick();
        setComposerMode(false);
      });
    }
    if (el.modeBigNoteBtn) {
      el.modeBigNoteBtn.addEventListener('click', () => {
        AudioFX.playClick();
        setComposerMode(true);
      });
    }

    el.noteComposerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = el.noteTitleInput.value.trim();
      const body = composerIsBigNote && el.noteBodyInput ? el.noteBodyInput.value.trim() : '';
      if (!text && !body) return;
      const catId = el.noteCategorySelect.value || 'IDEA';
      const isBig = composerIsBigNote;
      const finalText = text || body;
      const k = normKey(finalText);
      if (k && state.stickies.some((s) => Boolean(s.isBigNote) === Boolean(isBig) && normKey(s.text) === k)) {
        AudioFX.playClick();
        showToast('⚠️ Already on your desk — no duplicates!');
        return;
      }
      AudioFX.playPop();
      const pickedProj = String(el.noteProjectSelect?.value || '').trim();
      const newStickyId = Engine.uid('desk');
      state.stickies.unshift({
        id: newStickyId,
        emoji: isBig ? '🔥' : Engine.smartEmoji(finalText, catId),
        categoryId: catId,
        text: finalText,
        body: isBig ? body : '',
        stamp: null,
        isPriority: isBig,
        isBigNote: isBig,
        projectId: pickedProj || undefined,
        done: false,
      });
      state.deskPositions = {};
      awardXpOnce(`desk_note_${newStickyId}`, 5, isBig ? `Priority note: ${finalText}` : `Sticky note: ${finalText}`);
      recordActivity(isBig ? 'bignote' : 'sticky', finalText);
      el.noteTitleInput.value = '';
      if (el.noteBodyInput) el.noteBodyInput.value = '';
      el.noteComposerForm.classList.add('hidden');
      saveState();
      renderAll();
      showToast(isBig ? '📄 Big important note added (+5 XP)!' : '📌 Small sticky stuck to desk (+5 XP)!');
    });

    if (el.toggleProjectFormBtn && el.projectCreatorForm) {
      el.toggleProjectFormBtn.addEventListener('click', () => {
        AudioFX.playClick();
        const hidden = el.projectCreatorForm.classList.toggle('hidden');
        if (!hidden && el.projectNameInput) el.projectNameInput.focus();
      });
    }
    if (el.projectsViewNewBtn && el.projectCreatorForm) {
      el.projectsViewNewBtn.addEventListener('click', () => {
        AudioFX.playClick();
        el.projectCreatorForm.classList.remove('hidden');
        el.projectCreatorForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => el.projectNameInput?.focus(), 180);
      });
    }
    if (el.projectCreatorForm) {
      el.projectCreatorForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = String(el.projectNameInput?.value || '').trim();
        if (!name) return;
        const emoji = el.projectEmojiSelect?.value || '🚀';
        const color = el.projectColorSelect?.value || '#EDE9FE';
        const dueDate = el.projectDueDateInput?.value || '';
        AudioFX.playPop();
        createProjectGroup({ name, emoji, color, dueDate });
        if (el.projectNameInput) el.projectNameInput.value = '';
        if (el.projectDueDateInput) el.projectDueDateInput.value = '';
        el.projectCreatorForm.classList.add('hidden');
      });
    }

    el.twistBtn.addEventListener('click', triggerSparkBooster);
    el.moodBtn.addEventListener('click', () => {
      AudioFX.playClick();
      state.moodIdx = (state.moodIdx + 1) % MOODS.length;
      renderTopStats();
      showToast(`${MOODS[state.moodIdx].label}: ${MOODS[state.moodIdx].tip}`);
    });
    el.breatheBtn.addEventListener('click', () => {
      AudioFX.playClick();
      el.breatheModal.classList.remove('hidden');
      startBreatheCycle();
    });
    el.closeBreatheBtn.addEventListener('click', () => {
      AudioFX.playClick();
      clearInterval(breatheInterval);
      el.breatheModal.classList.add('hidden');
    });
    el.fcPrevBtn.addEventListener('click', () => {
      AudioFX.playClick();
      state.flashcardIdx -= 1;
      state.flashcardFlipped = false;
      renderFlashcards();
    });
    el.fcFlipBtn?.addEventListener('click', () => {
      AudioFX.playClick();
      state.flashcardFlipped = !state.flashcardFlipped;
      renderFlashcards();
    });
    el.fcNextBtn.addEventListener('click', () => {
      AudioFX.playClick();
      state.flashcardIdx += 1;
      state.flashcardFlipped = false;
      renderFlashcards();
    });
    el.fcGotItBtn.addEventListener('click', () => {
      const deck = buildFlashcardDeck();
      const idx = deck.length ? ((state.flashcardIdx % deck.length) + deck.length) % deck.length : 0;
      const curCard = deck[idx];
      const fcKey = curCard ? `fc_master:${normKey(curCard.frontText || idx)}` : `fc_master_${idx}`;
      const gained = awardXpOnce(fcKey, 10, `Mastered card: ${curCard?.frontText || idx + 1}`);
      if (gained) AudioFX.playPop();
      else AudioFX.playClick();
      state.flashcardIdx += 1;
      state.flashcardFlipped = false;
      saveState();
      renderTopStats();
      renderFlashcards();
      showToast(gained ? '✅ Mastered card! +10 XP' : '✅ Card reviewed (XP already claimed once)');
    });

    if (el.megaBoardSurfaceBtn) {
      el.megaBoardSurfaceBtn.addEventListener('click', () => {
        AudioFX.playSelect();
        state.settings.board = state.settings.board === 'chalkboard' ? 'whiteboard' : 'chalkboard';
        applyAppearance();
        saveState();
        showToast(state.settings.board === 'chalkboard' ? '🟩 Chalkboard enabled!' : '⬜ Whiteboard enabled!');
      });
    }
    if (el.megaAllColorsBtn) {
      el.megaAllColorsBtn.addEventListener('click', () => {
        AudioFX.playClick();
        renderSettingsModal();
        el.settingsModal.classList.remove('hidden');
      });
    }

    if (el.undoBtn) {
      el.undoBtn.addEventListener('click', () => {
        performHistoryStep(false);
      });
    }
    if (el.redoBtn) {
      el.redoBtn.addEventListener('click', () => {
        performHistoryStep(true);
      });
    }
    if (el.openTrashBtn && el.trashModal) {
      el.openTrashBtn.addEventListener('click', () => {
        AudioFX.playClick();
        renderTrashModal();
        el.trashModal.classList.remove('hidden');
      });
    }
    el.closeTrashBtn?.addEventListener('click', () => {
      AudioFX.playClick();
      el.trashModal?.classList.add('hidden');
    });
    el.trashModal?.addEventListener('click', (e) => {
      if (e.target === el.trashModal) el.trashModal.classList.add('hidden');
    });
    el.emptyTrashBtn?.addEventListener('click', () => {
      if (!window.MindfluxTrash) return;
      AudioFX.playUncheck();
      window.MindfluxTrash.empty();
      state.trash = [];
      saveState();
      renderRecoveryUiControls();
      renderTrashModal();
      showToast('🧹 Emptied Trash');
    });

    if (el.reducedMotionToggleBtn) {
      el.reducedMotionToggleBtn.addEventListener('click', () => {
        AudioFX.playSelect();
        state.settings.reducedMotion = !state.settings.reducedMotion;
        applyAppearance();
        saveState();
        showToast(state.settings.reducedMotion ? '🪶 Reduced motion enabled' : '✨ Full playful motion enabled');
      });
    }
    el.notifPermissionBtn?.addEventListener('click', async () => {
      if (!('Notification' in window)) {
        showToast('🔔 This browser does not support Notification API');
        return;
      }
      const res = await Notification.requestPermission();
      renderReminders();
      showToast(res === 'granted' ? '🔔 Alerts enabled!' : `🔔 Notification status: ${res}`);
    });
    el.notifTestBtn?.addEventListener('click', () => {
      AudioFX.playVictory();
      dispatchWebNotification({ id: 'test', emoji: '🧪', title: 'Test Notification', dueAt: new Date().toISOString() }, 'MindFlux desktop alerts are working!');
      showToast('🧪 Triggered test reminder alert!');
    });

    function setupDiagramPanZoom({ viewportEl, stageEl, zoomOutBtn, zoomInBtn, zoomResetBtn, zoomLabelEl, getScale, setScale, getPan, setPan }) {
      if (!viewportEl || !stageEl) return;
      const applyTransform = () => {
        const sc = getScale();
        const [px, py] = getPan();
        stageEl.style.transform = `translate(${px}px, ${py}px) scale(${sc})`;
        if (zoomLabelEl) zoomLabelEl.textContent = `${Math.round(sc * 100)}%`;
      };
      zoomOutBtn?.addEventListener('click', () => { setScale(Math.max(0.55, getScale() - 0.15)); applyTransform(); });
      zoomInBtn?.addEventListener('click', () => { setScale(Math.min(2.0, getScale() + 0.15)); applyTransform(); });
      zoomResetBtn?.addEventListener('click', () => { setScale(1); setPan(0, 0); applyTransform(); });

      const pointers = new Map();
      let startDist = 0;
      let startScale = 1;
      let panStart = null;

      viewportEl.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, .mind-node, input, textarea, select')) return;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 1) {
          const [px, py] = getPan();
          panStart = { x: e.clientX, y: e.clientY, px, py };
        } else if (pointers.size === 2) {
          const pts = [...pointers.values()];
          startDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          startScale = getScale();
          panStart = null;
        }
      });
      viewportEl.addEventListener('pointermove', (e) => {
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2 && startDist > 0) {
          const pts = [...pointers.values()];
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          setScale(Math.max(0.55, Math.min(2.0, startScale * (dist / startDist))));
          applyTransform();
        } else if (pointers.size === 1 && panStart) {
          setPan(panStart.px + (e.clientX - panStart.x), panStart.py + (e.clientY - panStart.y));
          applyTransform();
        }
      });
      const endPtr = (e) => {
        pointers.delete(e.pointerId);
        if (pointers.size < 2) startDist = 0;
        if (pointers.size === 0) panStart = null;
      };
      viewportEl.addEventListener('pointerup', endPtr);
      viewportEl.addEventListener('pointercancel', endPtr);
      applyTransform();
    }

    setupDiagramPanZoom({
      viewportEl: el.mindmapSurface,
      stageEl: el.mindmapPanStage,
      zoomOutBtn: el.mmZoomOutBtn,
      zoomInBtn: el.mmZoomInBtn,
      zoomResetBtn: el.mmZoomResetBtn,
      zoomLabelEl: el.mmZoomLabel,
      getScale: () => state.mindmapScale,
      setScale: (v) => { state.mindmapScale = v; },
      getPan: () => [state.mindmapPanX, state.mindmapPanY],
      setPan: (x, y) => { state.mindmapPanX = x; state.mindmapPanY = y; },
    });
    setupDiagramPanZoom({
      viewportEl: el.flowchartViewport,
      stageEl: el.flowchartTrack,
      zoomOutBtn: el.flowZoomOutBtn,
      zoomInBtn: el.flowZoomInBtn,
      zoomResetBtn: el.flowZoomResetBtn,
      zoomLabelEl: el.flowZoomLabel,
      getScale: () => state.flowScale,
      setScale: (v) => { state.flowScale = v; },
      getPan: () => [state.flowPanX, state.flowPanY],
      setPan: (x, y) => { state.flowPanX = x; state.flowPanY = y; },
    });
    el.copyMermaidBtn.addEventListener('click', () => {
      if (!state.result?.flowchartSteps?.length) return;
      const lines = ['flowchart TD'];
      state.result.flowchartSteps.forEach((s, i) => {
        const clean = s.title.replace(/["[\](){}]/g, '');
        const node = s.shape === 'pill' ? `N${i}(["${clean}"])` : s.shape === 'decision' ? `N${i}{"${clean}"}` : `N${i}["${clean}"]`;
        lines.push(`  ${node}`);
        if (i > 0) lines.push(`  N${i - 1} --> N${i}`);
      });
      copyText(lines.join('\n'), '📊 Mermaid flowchart copied!');
    });

    el.ambientBtn.addEventListener('click', () => {
      AudioFX.playClick();
      renderAmbientModal();
      if (el.ambientModal) el.ambientModal.classList.remove('hidden');
    });
    if (el.closeAmbientBtn) {
      el.closeAmbientBtn.addEventListener('click', () => {
        AudioFX.playClick();
        el.ambientModal.classList.add('hidden');
      });
    }
    if (el.ambientModal) {
      el.ambientModal.addEventListener('click', (e) => {
        if (e.target === el.ambientModal) el.ambientModal.classList.add('hidden');
      });
    }
    if (el.ambientVolumeSlider) {
      el.ambientVolumeSlider.addEventListener('input', () => {
        const val = Number(el.ambientVolumeSlider.value) || 45;
        state.settings.ambientVol = val;
        if (el.ambientVolumePct) el.ambientVolumePct.textContent = `${val}%`;
        AudioFX.setAmbientVolume(val / 100);
        saveState();
      });
    }
    if (el.ambientNextBtn) {
      el.ambientNextBtn.addEventListener('click', () => {
        AudioFX.playClick();
        const playable = AMBIENT_TRACKS.filter((t) => t.id !== 'off');
        const curIdx = playable.findIndex((t) => t.id === (AudioFX.ambientActive ? AudioFX.ambientTrack : ''));
        const next = playable[(curIdx + 1) % playable.length];
        const volNorm = (Number(state.settings.ambientVol) || 45) / 100;
        const playing = AudioFX.setAmbientTrack(next.id, volNorm);
        state.settings.ambientTrack = playing ? next.id : 'off';
        saveState();
        updateAmbientButton();
        renderAmbientModal();
        showToast(playing ? `${next.icon} ${next.label} playing!` : '🔇 Focus sound paused');
      });
    }

    if (el.toolsMenuBtn && el.toolsMenuPopover) {
      const setToolsMenuOpen = (open) => {
        el.toolsMenuPopover.classList.toggle('hidden', !open);
        el.toolsMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
      el.toolsMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        AudioFX.playClick();
        setToolsMenuOpen(el.toolsMenuPopover.classList.contains('hidden'));
      });
      document.addEventListener('click', (e) => {
        if (!el.toolsMenuPopover.classList.contains('hidden')
          && !el.toolsMenuPopover.contains(e.target)
          && !el.toolsMenuBtn.contains(e.target)) {
          setToolsMenuOpen(false);
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setToolsMenuOpen(false);
      });
      [el.moodBtn, el.breatheBtn, el.settingsBtn].forEach((btn) => {
        btn?.addEventListener('click', () => setToolsMenuOpen(false));
      });
    }

    el.settingsBtn.addEventListener('click', () => {
      AudioFX.playClick();
      renderSettingsModal();
      el.settingsModal.classList.remove('hidden');
    });
    el.colorLegendStrip.addEventListener('click', () => {
      AudioFX.playClick();
      renderSettingsModal();
      el.settingsModal.classList.remove('hidden');
    });
    el.closeSettingsBtn.addEventListener('click', () => {
      AudioFX.playClick();
      el.settingsModal.classList.add('hidden');
    });
    el.settingsModal.addEventListener('click', (e) => {
      if (e.target === el.settingsModal) el.settingsModal.classList.add('hidden');
    });
    el.resetColorsBtn.addEventListener('click', () => {
      AudioFX.playPop();
      state.settings.categoryColors = defaultColorsMap();
      state.settings.uniformTheme = 'none';
      applyAppearance();
      saveState();
      renderSettingsModal();
      renderAll();
      showToast('↺ Restored cool-toned multi-color defaults');
    });

    el.soundToggleBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      AudioFX.setEnabled(state.soundEnabled);
      if (state.soundEnabled) AudioFX.playPop();
      saveState();
      renderTopStats();
    });

    el.exportMdBtn.addEventListener('click', exportMarkdown);
    el.timerToggleBtn.addEventListener('click', toggleTimer);
    document.querySelectorAll('.timer-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => setSprintMinutes(Number(btn.dataset.mins)));
    });
    el.sprintDoneBtn.addEventListener('click', () => {
      if (state.result?.microSprint) {
        resetTimer();
        toggleActionDone(state.result.microSprint.actionId);
      }
    });

    el.quickActionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = el.quickActionInput.value.trim();
      if (!val || !state.result) return;
      const k = normKey(val);
      if (k && state.result.actions.some((a) => normKey(a.title) === k)) {
        AudioFX.playClick();
        showToast('⚠️ Action already on board — no duplicates!');
        return;
      }
      AudioFX.playPop();
      state.result.actions.unshift({
        id: Engine.uid('act'),
        emoji: Engine.smartEmoji(val, 'IDEA'),
        title: val.charAt(0).toUpperCase() + val.slice(1),
        raw: val,
        theme: { id: 'IDEA', emoji: '🔮', label: 'Wildcard', color: 'frost' },
        badge: 'QUICK ADD',
        tone: 'lime',
        sprintScore: 85,
        done: false,
        stamp: null,
        branches: [],
      });
      el.quickActionInput.value = '';
      saveState();
      renderAll();
    });

    el.remixHooksBtn.addEventListener('click', remixHooks);
    el.addStickyBtn.addEventListener('click', addStickyNote);
    el.tidyCanvasBtn.addEventListener('click', tidyDesk);

    el.stampKit.querySelectorAll('.stamp-tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        state.activeStampTool = btn.dataset.stamp;
        el.stampKit.querySelectorAll('.stamp-tool-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (state.activeStampTool !== 'NONE') {
          showToast(`Tap any desk card to stamp "${state.activeStampTool}"!`);
        }
      });
    });

    el.addMindNodeBtn.addEventListener('click', () => {
      if (!state.result) return;
      AudioFX.playPop();
      const text = window.prompt('New branch idea:', 'Explore a bold angle');
      if (!text || !text.trim()) return;
      if (state.result.mindmapNodes.some((n) => normKey(n.title) === normKey(text))) {
        showToast('⚠️ Mindmap branch already exists!');
        return;
      }
      state.result.mindmapNodes.push({
        id: Engine.uid('mm'),
        parentId: 'root',
        kind: 'BRANCH',
        categoryId: 'IDEA',
        title: text.trim(),
        x: 160 + Math.floor(Math.random() * 480),
        y: 220,
      });
      saveState();
      renderMindmap();
    });
    el.reorgMindmapBtn.addEventListener('click', () => reorganizeMindmap(false));

    el.addFlowStepBtn.addEventListener('click', () => {
      if (!state.result) return;
      AudioFX.playPop();
      const text = window.prompt('Flowchart step:', 'Verify output with user');
      if (!text || !text.trim()) return;
      if (state.result.flowchartSteps.some((s) => normKey(s.title) === normKey(text))) {
        showToast('⚠️ Flow step already exists!');
        return;
      }
      state.result.flowchartSteps.splice(Math.max(1, state.result.flowchartSteps.length - 1), 0, {
        id: Engine.uid('flow'),
        shape: 'step',
        role: 'CUSTOM STEP',
        categoryId: 'BUILD',
        title: text.trim(),
      });
      saveState();
      renderFlowchart();
    });

    el.resetFlowBtn.addEventListener('click', () => {
      if (!state.result) return;
      AudioFX.playPop();
      state.result.flowchartSteps = Engine.buildFlowchart(state.result);
      saveState();
      renderFlowchart();
      showToast('↺ Rebuilt flowchart from brain dump!');
    });

    el.copyInfographicBtn.addEventListener('click', exportMarkdown);
    el.printInfographicBtn.addEventListener('click', () => window.print());
  }

  const ONBOARDING_DEMO_PROMPT = [
    '🌱 LOW PRIORITY → Sticky Note: Feed puppy & organize desk',
    '⭐ MEDIUM PRIORITY → Big Note: Build science volcano poster Friday',
    '🔥 HIGH PRIORITY → Mega Board: Finish math workbook pages at 5pm',
  ].join('\n');

  let demoTypingTimer = null;
  let demoHoldTimer = null;
  let stashedDumpBeforeDemo = null;

  function setDemoPhaseBadge(text) {
    if (el.onboardPhaseBadge) el.onboardPhaseBadge.textContent = text;
  }

  function syncDemoPreview(text) {
    if (el.onboardTypedPreview) {
      el.onboardTypedPreview.textContent = text ? `${text}▌` : 'Clean blank slate — click ↺ REPLAY or continue...';
    }
    const lineCount = String(text || '').split('\n').filter((l) => l.trim().length > 0).length;
    if (el.onboardPriorityChips) {
      el.onboardPriorityChips.querySelectorAll('[data-prio-chip]').forEach((chip) => {
        const req = Number(chip.dataset.prioChip || 99);
        chip.classList.toggle('active', lineCount >= req || !text);
      });
    }
  }

  function clearDemoTimers() {
    if (demoTypingTimer) { clearInterval(demoTypingTimer); demoTypingTimer = null; }
    if (demoHoldTimer) { clearTimeout(demoHoldTimer); demoHoldTimer = null; }
  }

  function startWebDemoTypewriter() {
    clearDemoTimers();
    const curVal = el.dumpInput?.value || '';
    if (stashedDumpBeforeDemo === null && curVal && !ONBOARDING_DEMO_PROMPT.startsWith(curVal)) {
      stashedDumpBeforeDemo = curVal;
    }
    let idx = 0;
    setDemoPhaseBadge('TYPING DEMO...');
    if (el.dumpInput) el.dumpInput.value = '';
    updateWordCounter();
    syncDemoPreview('');

    demoTypingTimer = setInterval(() => {
      idx = Math.min(ONBOARDING_DEMO_PROMPT.length, idx + 3);
      const slice = ONBOARDING_DEMO_PROMPT.slice(0, idx);
      if (el.dumpInput) el.dumpInput.value = slice;
      updateWordCounter();
      syncDemoPreview(slice);
      if (idx >= ONBOARDING_DEMO_PROMPT.length) {
        clearInterval(demoTypingTimer);
        demoTypingTimer = null;
        setDemoPhaseBadge('HOLDING PREVIEW...');
        demoHoldTimer = setTimeout(() => {
          setDemoPhaseBadge('BACKSPACE CLEARING...');
          demoTypingTimer = setInterval(() => {
            const val = el.dumpInput?.value || '';
            if (!val.length) {
              clearDemoTimers();
              const restore = stashedDumpBeforeDemo !== null ? stashedDumpBeforeDemo : '';
              stashedDumpBeforeDemo = null;
              if (el.dumpInput) el.dumpInput.value = restore;
              state.rawText = restore;
              updateWordCounter();
              syncDemoPreview('');
              setDemoPhaseBadge('CLEAN SLATE READY');
              return;
            }
            const next = val.slice(0, Math.max(0, val.length - 3));
            if (el.dumpInput) el.dumpInput.value = next;
            updateWordCounter();
            syncDemoPreview(next);
          }, 16);
        }, 2200);
      }
    }, 22);
  }

  function eraseWebDemoBackwards() {
    clearDemoTimers();
    const restoreVal = stashedDumpBeforeDemo !== null ? stashedDumpBeforeDemo : '';
    stashedDumpBeforeDemo = null;
    const curVal = el.dumpInput?.value || '';
    const isDemoText = curVal && (ONBOARDING_DEMO_PROMPT.startsWith(curVal) || curVal === ONBOARDING_DEMO_PROMPT);
    if (!isDemoText) {
      if (restoreVal && el.dumpInput) el.dumpInput.value = restoreVal;
      state.rawText = el.dumpInput?.value || '';
      updateWordCounter();
      syncDemoPreview('');
      setDemoPhaseBadge('CLEAN SLATE READY');
      saveState();
      return;
    }

    setDemoPhaseBadge('BACKSPACE CLEARING...');
    demoTypingTimer = setInterval(() => {
      const val = el.dumpInput?.value || '';
      if (!val.length) {
        clearDemoTimers();
        if (el.dumpInput) el.dumpInput.value = restoreVal;
        state.rawText = restoreVal;
        updateWordCounter();
        syncDemoPreview('');
        setDemoPhaseBadge('CLEAN SLATE READY');
        saveState();
        showToast('⚡ Let\'s Flux It! Blank studio ready.');
        return;
      }
      const next = val.slice(0, Math.max(0, val.length - 4));
      if (el.dumpInput) el.dumpInput.value = next;
      updateWordCounter();
      syncDemoPreview(next);
    }, 15);
  }

  const ONBOARDING_STEPS = [
    {
      badge: '01 / 04 · PRIORITY POWER-UPS',
      emoji: '⚡',
      accent: '#D9FF42',
      title: 'Turn Big Ideas Into Fun Quests!',
      summary: 'Mindflux sorts your ideas by how urgent they are: Low Priority becomes a Sticky Note, Medium Priority becomes a Big Note, and High Priority lands on your Mega Quest Board!',
      highlights: [],
    },
    {
      badge: '02 / 04 · STICKIES & BIG NOTES',
      emoji: '📌',
      accent: '#CFE8FF',
      title: 'Neat Cards That Never Get Messy!',
      summary: 'Short notes show up right away, while super long ideas cut off cleanly at two lines with an Expand button only on long ones so your desk stays easy to read.',
      highlights: [
        'Quick reminders stick to mini squares until you click Expand Desk.',
        'Big goals live on 2-column Big Notes with color codes for School, Games, Pets & Friends!'
      ],
    },
    {
      badge: '03 / 04 · DESIGN YOUR ROOM',
      emoji: '🎨',
      accent: '#E3D5FF',
      title: 'Pick Chalkboards, Desk Woods & Colors',
      summary: 'Tap 🎨 COLORS & ROOM (top right) or the tray under your board to swap between Whiteboard, School Chalkboard, or Galaxy Neon, plus snowy winters & favorite pastel colors!',
      highlights: [
        'Try ⬜ Classroom Whiteboard, 🟩 School Chalkboard, or 🌌 Galaxy Neon Board.',
        'Tap ? in the top bar anytime to replay this walkthrough!'
      ],
    },
    {
      badge: '04 / 04 · TIMERS & MINI GAMES',
      emoji: '🚀',
      accent: '#D9F9EC',
      title: 'Never Forget Chores, Sports or Homework!',
      summary: 'Mention a time or place (like "soccer at 5pm") and Mindflux sets an exact timer reminder with 🧹 REMOVE DONE cleanup. Hit LETS FLUX IT to watch all 3 demo tiers in action!',
      highlights: [
        'Explore Missions, Mindmap, Step Path, Flash Cards, and Posters!',
        'Watch Low, Medium, and High examples play live & backwards-erase clean!'
      ],
    },
  ];

  function renderOnboardingModal() {
    if (!el.onboardingModal) return;
    const step = ONBOARDING_STEPS[state.onboardingStep] || ONBOARDING_STEPS[0];
    el.onboardBadge.textContent = step.badge;
    el.onboardBadge.style.background = step.accent;
    el.onboardBadge.style.color = '#111111';
    el.onboardBadge.style.border = '1.8px solid #111111';
    el.onboardEmoji.textContent = step.emoji;
    el.onboardEmoji.style.background = step.accent;
    el.onboardTitle.textContent = step.title;
    el.onboardSummary.textContent = step.summary;
    const isDemoStep = state.onboardingStep === 0;
    if (el.onboardDemoBox) el.onboardDemoBox.classList.toggle('hidden', !isDemoStep);
    if (el.onboardHighlights) {
      el.onboardHighlights.classList.toggle('hidden', isDemoStep);
      el.onboardHighlights.innerHTML = step.highlights.map((h) => `<div>✦ ${escapeHtml(h)}</div>`).join('');
    }
    el.onboardDots.innerHTML = ONBOARDING_STEPS.map((_, idx) => `<span class="onboard-dot ${idx === state.onboardingStep ? 'active' : ''}" data-onboard-dot="${idx}"></span>`).join('');
    el.onboardDots.querySelectorAll('[data-onboard-dot]').forEach((dot) => {
      dot.addEventListener('click', () => {
        AudioFX.playClick();
        state.onboardingStep = Number(dot.dataset.onboardDot || 0);
        renderOnboardingModal();
      });
    });
    if (el.onboardBackBtn) el.onboardBackBtn.classList.toggle('hidden', state.onboardingStep === 0);
    if (el.onboardOpenSettingsBtn) el.onboardOpenSettingsBtn.classList.toggle('hidden', state.onboardingStep !== 2);
    if (el.onboardNextBtn) {
      el.onboardNextBtn.textContent = state.onboardingStep === ONBOARDING_STEPS.length - 1 ? '⚡ LETS FLUX IT' : 'NEXT STEP →';
    }
    applyAutoCorrect();
  }

  function openOnboarding(stepIdx = 0) {
    if (!el.onboardingModal) return;
    state.onboardingStep = stepIdx;
    renderOnboardingModal();
    el.onboardingModal.classList.remove('hidden');
    startWebDemoTypewriter();
  }

  let showcaseCancelToken = 0;
  let stashedResultBeforeShowcase = undefined;

  const sleepMs = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function stopWebShowcase() {
    showcaseCancelToken += 1;
    isShowcaseRunning = false;
    state.stickies = state.stickies.filter((s) => s.id !== 'demo_showcase_item');
    if (stashedResultBeforeShowcase !== undefined) {
      state.result = stashedResultBeforeShowcase;
      stashedResultBeforeShowcase = undefined;
    }
    const restoreVal = stashedDumpBeforeDemo !== null ? stashedDumpBeforeDemo : '';
    stashedDumpBeforeDemo = null;
    if (el.dumpInput) el.dumpInput.value = restoreVal;
    state.rawText = restoreVal;
    updateWordCounter();
    if (el.showcasePill) el.showcasePill.classList.add('hidden');
    saveState();
    renderAll();
    showToast('⚡ Blank studio ready!');
  }

  async function runWebPostTutorialShowcase() {
    clearDemoTimers();
    showcaseCancelToken += 1;
    const token = showcaseCancelToken;
    isShowcaseRunning = true;

    const restoreRaw = stashedDumpBeforeDemo !== null ? stashedDumpBeforeDemo : '';
    stashedDumpBeforeDemo = null;
    if (stashedResultBeforeShowcase === undefined) {
      stashedResultBeforeShowcase = state.result;
    }
    const restoreResult = stashedResultBeforeShowcase;

    state.stickies = state.stickies.filter((s) => s.id !== 'demo_showcase_item');
    if (el.dumpInput) el.dumpInput.value = '';
    updateWordCounter();

    const tiers = [
      {
        label: '🎬 DEMO 1/3 · 🌱 LOW PRIORITY → STICKY NOTE',
        text: '🌱 LOW PRIORITY: Feed puppy & organize desk',
        mode: 'sticky',
        title: 'Feed puppy & organize desk',
        catId: 'MONEY',
      },
      {
        label: '🎬 DEMO 2/3 · ⭐ MEDIUM PRIORITY → BIG NOTE',
        text: '⭐ MEDIUM PRIORITY: Build science volcano poster Friday',
        mode: 'bignote',
        title: 'Build science volcano poster Friday',
        catId: 'BUILD',
      },
      {
        label: '🎬 DEMO 3/3 · 🔥 HIGH PRIORITY → MEGA BOARD',
        text: '🔥 HIGH PRIORITY: Finish math workbook pages at 5pm',
        mode: 'board',
        title: 'Finish math workbook pages at 5pm',
        catId: 'BUILD',
      },
    ];

    if (el.showcasePill) el.showcasePill.classList.remove('hidden');

    for (const tier of tiers) {
      if (showcaseCancelToken !== token) return;
      if (el.showcaseLabel) el.showcaseLabel.textContent = tier.label;

      // 1. Forward typewriter into Brain Dump input
      for (let i = 3; i <= tier.text.length; i += 3) {
        if (showcaseCancelToken !== token) return;
        if (el.dumpInput) el.dumpInput.value = tier.text.slice(0, i);
        updateWordCounter();
        await sleepMs(22);
      }
      if (showcaseCancelToken !== token) return;
      if (el.dumpInput) el.dumpInput.value = tier.text;
      updateWordCounter();

      // 2. Materialize onto Sticky / Big Note / Studio Board
      AudioFX.playPop();
      if (tier.mode === 'sticky') {
        state.stickies.unshift({
          id: 'demo_showcase_item', emoji: '🍵', categoryId: tier.catId,
          text: tier.title, body: '', stamp: null, isPriority: false, isBigNote: false, done: false,
        });
        renderNotesGroup();
      } else if (tier.mode === 'bignote') {
        state.stickies.unshift({
          id: 'demo_showcase_item', emoji: '⚡', categoryId: tier.catId,
          text: tier.title, body: 'Medium tasks appear as ruled 2-column Big Notes.',
          stamp: null, isPriority: true, isBigNote: true, done: false,
        });
        renderNotesGroup();
      } else {
        const synth = Engine.synthesize(tier.title);
        synth.checkPrompts = [];
        if (!synth.actions.length) {
          const fallbackAction = {
            id: 'demo_board_action',
            emoji: '🔥',
            title: tier.title,
            tone: 'coral',
            badge: 'HIGH PRIORITY',
            theme: { id: 'BUILD', label: '🛠️ Build & Ship' },
            done: false,
            branches: [],
          };
          synth.actions = [fallbackAction];
          synth.microSprint = fallbackAction;
        }
        state.result = synth;
        renderAll();
      }

      // 3. Hold visibly so user sees each tier land & hold briefly
      await sleepMs(1050);
      if (showcaseCancelToken !== token) return;

      // 4. Backwards typewriter erase + clean removal
      while (el.dumpInput && el.dumpInput.value.length > 0) {
        if (showcaseCancelToken !== token) return;
        const cur = el.dumpInput.value;
        el.dumpInput.value = cur.slice(0, Math.max(0, cur.length - 4));
        updateWordCounter();
        await sleepMs(16);
      }
      state.stickies = state.stickies.filter((s) => s.id !== 'demo_showcase_item');
      if (tier.mode === 'board') {
        state.result = restoreResult;
      }
      renderAll();
      await sleepMs(160);
    }

    if (showcaseCancelToken !== token) return;
    isShowcaseRunning = false;
    state.stickies = state.stickies.filter((s) => s.id !== 'demo_showcase_item');
    state.result = restoreResult;
    stashedResultBeforeShowcase = undefined;
    if (el.dumpInput) el.dumpInput.value = restoreRaw;
    state.rawText = restoreRaw;
    updateWordCounter();
    if (el.showcasePill) el.showcasePill.classList.add('hidden');
    saveState();
    renderAll();
    AudioFX.playVictory();
    showToast('⚡ Low, Medium & High demoed & cleared!');
  }

  function finishOnboarding(runShowcase = false) {
    if (!el.onboardingModal) return;
    state.onboardingDone = true;
    el.onboardingModal.classList.add('hidden');
    if (runShowcase) {
      saveState();
      runWebPostTutorialShowcase();
    } else {
      saveState();
      eraseWebDemoBackwards();
    }
  }

  function exposeAgentBridge() {
    window.MindfluxAppBridge = {
      getSnapshot() {
        const actions = (state.result && state.result.actions) || [];
        const stickiesCount = state.stickies.filter((s) => !s.isBigNote).length;
        const bigNotesCount = state.stickies.filter((s) => Boolean(s.isBigNote)).length;
        const doneStickiesCount = state.stickies.filter((s) => s.done).length;
        const pendingReminders = (state.reminders || []).filter((r) => !r.done);
        const doneRemindersCount = (state.reminders || []).filter((r) => r.done).length;
        return {
          xp: state.xp,
          rank: getRankTitle(state.xp),
          stickiesCount,
          bigNotesCount,
          doneStickiesCount,
          missionsTotal: actions.length,
          missionsDone: actions.filter((a) => a.done).length,
          pendingReminders,
          doneRemindersCount,
          unfinishedMissions: actions.filter((a) => !a.done).map((a) => a.title),
          topKeywords: (state.result && state.result.keywords) || [],
          activityLog: state.activityLog || [],
          xpLedger: window.MindfluxXpLedger?.getEntries?.() || state.xpLedger || [],
          projects: state.projects || [],
          ambientTrack: state.settings.ambientTrack || 'off',
        };
      },
      isAutoCorrectEnabled() {
        return state.settings.autoCorrect !== false;
      },
      onAutoCorrected(from, to) {
        showToast(`✍️ Auto-corrected "${from}" → "${to}"`);
      },
      awardXp(points, label, eventKey) {
        const val = Number(points) || 0;
        if (val <= 0) return false;
        const ledger = window.MindfluxXpLedger;
        if (eventKey && ledger) {
          const res = ledger.awardOnce(eventKey, val, label || eventKey);
          if (!res.awarded) return false; // Prevent repeated XP farming
          state.xpLedger = ledger.getEntries();
        }
        state.xp += val;
        if (label) showToast(`⭐ +${val} XP — ${label}`);
        saveState();
        renderTopStats();
        return true;
      },
      recordActivity(kind, label) {
        recordActivity(kind, label);
        saveState();
      },
      showToast(msg) {
        showToast(msg);
      },
      copyText(text, msg) {
        copyText(text, msg);
      },
      addReminder(cleanTitle, rawHint, extra = {}) {
        const dtParsed = window.MindfluxCore?.parseDateTimeInput
          ? window.MindfluxCore.parseDateTimeInput(String(rawHint || cleanTitle), new Date())
          : null;
        const dueAt = extra.dueAt
          || (dtParsed?.ok && dtParsed.dueAt ? new Date(dtParsed.dueAt) : new Date(Date.now() + 60 * 60000));
        const res = addReminderRecord({
          emoji: '🔔',
          title: cleanTitle,
          note: '',
          dueAt,
          recurrence: extra.recurrence || dtParsed?.recurrence || null,
          durationMinutes: extra.durationMinutes || dtParsed?.durationMinutes || 30,
        });
        if (res.added) {
          recordActivity('reminder_added', cleanTitle);
          awardXpOnce(`rem_add:${res.reminder.id}`, 5, `Reminder added: ${cleanTitle}`);
          saveState();
          renderAll();
        }
        return res;
      },
      addNote(rawText, isBig) {
        const clean = String(rawText || '').trim();
        if (!clean) return;
        const title = clean.split('\n')[0].trim();
        const catId = 'IDEA';
        const k = normKey(title);
        if (k && state.stickies.some((s) => Boolean(s.isBigNote) === Boolean(isBig) && normKey(s.text) === k)) {
          showToast('Note already on desk (no duplicate)');
          return;
        }
        const deskId = Engine.uid('desk');
        state.stickies.unshift({
          id: deskId,
          emoji: isBig ? '🔥' : Engine.smartEmoji(title, catId),
          categoryId: isBig ? 'BUILD' : catId,
          text: title,
          body: isBig ? clean : '',
          stamp: null,
          isPriority: Boolean(isBig),
          isBigNote: Boolean(isBig),
          done: false,
        });
        recordActivity(isBig ? 'bignote' : 'sticky', title);
        awardXpOnce(`bridge_note_${deskId}`, 5, title);
        saveState();
        renderAll();
      },
      fluxText(rawText) {
        const clean = String(rawText || '').trim();
        if (!clean || !el.dumpInput) return { count: 0 };
        el.dumpInput.value = clean;
        updateWordCounter();
        state.fluxSaveMode = 'board';
        runPress();
        return { count: (state.result && state.result.actions ? state.result.actions.length : 0) };
      },
      setAmbientTrack(trackId) {
        const volNorm = (Number(state.settings.ambientVol) || 45) / 100;
        const playing = AudioFX.setAmbientTrack(trackId, volNorm);
        state.settings.ambientTrack = playing ? trackId : 'off';
        saveState();
        updateAmbientButton();
        renderAmbientModal();
        const chosen = AMBIENT_TRACKS.find((x) => x.id === trackId);
        showToast(playing && chosen ? `${chosen.icon} ${chosen.label} playing!` : '🔇 Focus sound paused');
      },
      setBoardStyle(boardId) {
        state.settings.board = boardId === 'chalkboard' ? 'chalkboard' : 'whiteboard';
        saveState();
        applyAppearance();
      },
      setView(viewName) {
        state.viewMode = viewName || 'board';
        saveState();
        renderAll();
      },
      openModal(kind) {
        if (kind === 'breathe' && el.breatheBtn) el.breatheBtn.click();
        else if (kind === 'ambient' && el.ambientBtn) el.ambientBtn.click();
        else if (kind === 'settings' && el.settingsBtn) el.settingsBtn.click();
        else if (kind === 'capsule' && capsuleApi) capsuleApi.openModal();
        else if (kind === 'vault' && vaultApi) vaultApi.openModal('');
        else if (kind === 'together' && togetherApi) togetherApi.openModal();
        else if (kind === 'replay' && replayApi) replayApi.openModal();
        else if (kind === 'snap' && snapApi) snapApi.openModal(false);
        else if (kind === 'calendar' && calendarApi) calendarApi.openModal();
      },
    };
  }

  function setupCloudModal() {
    const openBtn = document.getElementById('cloudSetupBtn');
    const modal = document.getElementById('cloudSetupModal');
    const closeBtn = document.getElementById('closeCloudSetupBtn');
    const form = document.getElementById('cloudSetupForm');
    const memberIn = document.getElementById('cloudMemberInput');
    const supaUrlIn = document.getElementById('cloudSupabaseUrlInput');
    const supaKeyIn = document.getElementById('cloudSupabaseKeyInput');
    const googleCidIn = document.getElementById('cloudGoogleClientIdInput');
    const fbKeyIn = document.getElementById('cloudFirebaseKeyInput');
    const fbDomIn = document.getElementById('cloudFirebaseDomainInput');
    const fbIn = document.getElementById('cloudFirebaseInput');
    const proxyIn = document.getElementById('cloudProxyInput');
    const keyIn = document.getElementById('cloudGeminiKeyInput');
    if (!openBtn || !modal || !form || !window.MindfluxCloud) return;

    openBtn.addEventListener('click', () => {
      const cfg = window.MindfluxCloud.getCloudConfig();
      if (memberIn) memberIn.value = cfg.memberName || 'Explorer';
      if (supaUrlIn) supaUrlIn.value = cfg.supabaseUrl || '';
      if (supaKeyIn) supaKeyIn.value = cfg.supabaseAnonKey || '';
      if (googleCidIn) googleCidIn.value = cfg.googleClientId || '';
      if (fbKeyIn) fbKeyIn.value = cfg.firebaseApiKey || '';
      if (fbDomIn) fbDomIn.value = cfg.firebaseAuthDomain || '';
      if (fbIn) fbIn.value = cfg.firebaseDbUrl || '';
      if (proxyIn) proxyIn.value = cfg.aiProxyUrl || '';
      if (keyIn) keyIn.value = cfg.sessionGeminiKey || '';
      modal.classList.remove('hidden');
      AudioFX.playClick();
    });
    closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      window.MindfluxCloud.saveCloudConfig({
        memberName: memberIn?.value,
        supabaseUrl: supaUrlIn?.value,
        supabaseAnonKey: supaKeyIn?.value,
        googleClientId: googleCidIn?.value,
        firebaseApiKey: fbKeyIn?.value,
        firebaseAuthDomain: fbDomIn?.value,
        firebaseDbUrl: fbIn?.value,
        aiProxyUrl: proxyIn?.value,
        sessionGeminiKey: keyIn?.value,
      });
      modal.classList.add('hidden');
      AudioFX.playPop();
      showToast('☁️ Cloud, Auth & AI preferences saved safely!');
    });
  }

  function buildCalendarAdapter() {
    const tk = window.MindfluxCalendar ? window.MindfluxCalendar.todayKey() : new Date().toISOString().slice(0, 10);
    return {
      getProjects() {
        return (state.projects || []).slice();
      },
      getActiveProjectId() {
        return state.activeProjectId || 'ALL';
      },
      collectWorkItems() {
        const out = [];
        const activeActions = (state.result && state.result.actions) || [];
        const activeActionIds = new Set(activeActions.map((a) => a.id));
        const remById = new Map((state.reminders || []).map((r) => [r.id, r]));
        const taskItemMap = new Map();
        const projLabelFor = (pid) => {
          const p = getProjectById(pid);
          return p ? `${p.emoji || '📁'} ${p.name}` : '';
        };
        const projOk = (pid) => state.activeProjectId === 'ALL' || pid === state.activeProjectId;

        activeActions.forEach((a) => {
          if ((a.archived && !a.done) || !projOk(a.projectId)) return;
          const cat = a.theme?.id || 'BUILD';
          const imp = a.importance || (a.sprintScore >= 85 ? 'high' : 'medium');
          const linkedRem = a.linkedReminderId ? remById.get(a.linkedReminderId) : null;
          const durLabel = a.durationMinutes ? `⏱️ ${a.durationMinutes}m` : '';
          const recLabel = linkedRem?.recurrence || a.recurrence || '';
          const itemObj = {
            id: a.id,
            taskId: a.taskId || '',
            kind: 'mission',
            title: a.title,
            categoryId: cat,
            catLabel: [getCategoryLabel(cat).split(' ')[0], durLabel].filter(Boolean).join(' • '),
            bgHex: getCategoryColor(cat),
            accentHex: getCategoryAccent(cat),
            importance: imp,
            dateKey: a.scheduledDate || tk,
            projectId: a.projectId || '',
            projectLabel: projLabelFor(a.projectId),
            recurrence: recLabel,
            emoji: linkedRem ? '⏰' : (a.emoji || '⚡'),
            done: Boolean(a.done),
          };
          out.push(itemObj);
          if (a.taskId) taskItemMap.set(a.taskId, itemObj);
        });

        state.stickies.forEach((s) => {
          if (s.linkedActionId && activeActionIds.has(s.linkedActionId)) return;
          if (s.taskId && taskItemMap.has(s.taskId)) return;
          if (!projOk(s.projectId)) return;
          const cat = s.categoryId || 'IDEA';
          const imp = (s.isBigNote || s.isPriority) ? 'high' : (s.importance || 'low');
          const itemObj = {
            id: s.id,
            taskId: s.taskId || '',
            kind: (s.isBigNote || s.isPriority) ? 'big' : 'sticky',
            title: s.text || 'Untitled Sticky',
            categoryId: cat,
            catLabel: getCategoryLabel(cat).split(' ')[0],
            bgHex: getCategoryColor(cat),
            accentHex: getCategoryAccent(cat),
            importance: imp,
            dateKey: s.scheduledDate || tk,
            projectId: s.projectId || '',
            projectLabel: projLabelFor(s.projectId),
            emoji: s.emoji || (s.isBigNote ? '🔥' : '📌'),
            done: Boolean(s.done),
          };
          out.push(itemObj);
          if (s.taskId && !taskItemMap.has(s.taskId)) taskItemMap.set(s.taskId, itemObj);
        });

        if (state.activeProjectId === 'ALL') {
          const seenRemKeys = new Set();
          (state.reminders || []).forEach((r) => {
            const dKey = r.dueAt
              ? (window.MindfluxCalendar ? window.MindfluxCalendar.dateKeyFromDate(r.dueAt) : getLocalTodayKey())
              : tk;
            seenRemKeys.add(`${normKey(r.title)}:${dKey}`);
            const existingTaskItem = (r.taskId && taskItemMap.get(r.taskId))
              || (r.linkedActionId ? out.find((x) => x.kind === 'mission' && x.id === r.linkedActionId) : null);
            if (existingTaskItem) {
              if (r.recurrence && !existingTaskItem.recurrence) existingTaskItem.recurrence = r.recurrence;
              if (r.done) existingTaskItem.done = true;
              existingTaskItem.emoji = '⏰';
            } else {
              const remItem = {
                id: r.id,
                taskId: r.taskId || '',
                kind: 'reminder',
                title: r.title,
                categoryId: 'BUILD',
                catLabel: r.recurrence ? `🔁 ${r.recurrence}` : 'Reminder',
                bgHex: '#FEF08A',
                accentHex: '#CA8A04',
                importance: 'high',
                dateKey: dKey,
                recurrence: r.recurrence || '',
                emoji: r.emoji || '⏰',
                done: Boolean(r.done),
              };
              out.push(remItem);
              if (r.taskId) taskItemMap.set(r.taskId, remItem);
            }
            if (!r.done && r.recurrence && window.MindfluxCore?.computeNextRecurrence) {
              let cursorIso = r.dueAt;
              for (let occ = 0; occ < 4; occ += 1) {
                const nextIso = window.MindfluxCore.computeNextRecurrence(cursorIso, r.recurrence);
                if (!nextIso || nextIso === cursorIso) break;
                const projKey = window.MindfluxCore.toLocalDateKey(nextIso);
                const dedupeSig = `${normKey(r.title)}:${projKey}`;
                if (projKey && !seenRemKeys.has(dedupeSig)) {
                  seenRemKeys.add(dedupeSig);
                  out.push({
                    id: `${r.id}__rec_${projKey}`,
                    sourceId: r.id,
                    taskId: r.taskId || '',
                    isProjected: true,
                    kind: 'reminder',
                    title: r.title,
                    categoryId: 'BUILD',
                    catLabel: `🔁 ${r.recurrence}`,
                    bgHex: '#FEF9C3',
                    accentHex: '#CA8A04',
                    importance: 'high',
                    dateKey: projKey,
                    recurrence: r.recurrence,
                    emoji: r.emoji || '🔁',
                    done: false,
                  });
                }
                cursorIso = nextIso;
              }
            }
          });
        }
        const uniqueOut = [];
        const seenItemIds = new Set();
        const seenTaskIds = new Set();
        out.forEach((item) => {
          const uniq = `${item.kind}:${item.id}`;
          if (seenItemIds.has(uniq)) return;
          if (!item.isProjected && item.taskId) {
            if (seenTaskIds.has(item.taskId)) return;
            seenTaskIds.add(item.taskId);
          }
          seenItemIds.add(uniq);
          uniqueOut.push(item);
        });
        return uniqueOut;
      },
      autoScheduleAllWork(today, addDays) {
        if (window.MindfluxCore?.autoPlanWithConstraints) {
          const combined = [
            ...(state.stickies || []).map((s) => ({
              ...s,
              kind: 'sticky',
              deadline: getProjectById(s.projectId)?.dueDate || s.deadline || '',
              importance: (s.isBigNote || s.isPriority) ? 'high' : (s.importance || 'low'),
            })),
            ...((state.result && state.result.actions) || []).map((a) => ({
              ...a,
              kind: 'mission',
              deadline: getProjectById(a.projectId)?.dueDate || a.deadline || '',
              importance: a.importance || (a.sprintScore >= 85 ? 'high' : 'medium'),
            })),
          ];
          const planRes = window.MindfluxCore.autoPlanWithConstraints(combined, today, { maxPerDay: 3 });
          const byId = new Map(planRes.tasks.map((t) => [`${t.kind}:${t.id}`, t]));
          (state.stickies || []).forEach((s) => {
            const p = byId.get(`sticky:${s.id}`);
            if (p && p.scheduledDate) s.scheduledDate = p.scheduledDate;
          });
          ((state.result && state.result.actions) || []).forEach((a) => {
            const p = byId.get(`mission:${a.id}`);
            if (p && p.scheduledDate) a.scheduledDate = p.scheduledDate;
          });
          saveState();
          renderAll();
          return planRes.changed;
        }
        let count = 0;
        let slot = 0;
        const nextKey = () => {
          const dayOffset = Math.floor(slot / 2) % 7;
          slot += 1;
          return addDays(today, dayOffset);
        };
        state.stickies.forEach((s) => {
          if (!s.done && !s.scheduledDate) {
            s.scheduledDate = nextKey();
            count += 1;
          }
        });
        ((state.result && state.result.actions) || []).forEach((a) => {
          if (!a.done && !a.scheduledDate) {
            a.scheduledDate = nextKey();
            count += 1;
          }
        });
        saveState();
        renderAll();
        return count;
      },
      toggleItemDone(kind, id) {
        if (kind === 'mission') {
          toggleActionDone(id);
          return;
        }
        if (kind === 'reminder') {
          toggleReminderDone(id);
          return;
        }
        const item = toggleStickyDone(id);
        if (item) {
          AudioFX[item.done ? 'playPop' : 'playClick']();
          saveState();
          renderAll();
        }
      },
      setItemSchedule(kind, id, dateKey, importance) {
        const now = Date.now();
        const moveRemDate = (rem, dk) => {
          if (!rem || !dk) return;
          const old = rem.dueAt ? new Date(rem.dueAt) : null;
          const hh = old && !Number.isNaN(old.getTime()) ? old.getHours() : 12;
          const mm = old && !Number.isNaN(old.getTime()) ? old.getMinutes() : 0;
          const [y, m, d] = dk.split('-').map(Number);
          const moved = new Date(y, (m || 1) - 1, d || 1, hh, mm, 0, 0);
          if (!Number.isNaN(moved.getTime())) rem.dueAt = moved.toISOString();
          rem.notifiedAt = null;
          rem.updatedAt = now;
        };
        const syncByTaskId = (taskId, linkedActionId, linkedStickyId, linkedRemId) => {
          if (taskId) {
            (state.result?.actions || []).forEach((a) => {
              if (a.taskId === taskId || a.id === linkedActionId) {
                if (dateKey) a.scheduledDate = dateKey;
                if (importance) a.importance = importance;
                a.updatedAt = now;
              }
            });
            (state.stickies || []).forEach((s) => {
              if (s.taskId === taskId || s.id === linkedStickyId || (linkedActionId && s.linkedActionId === linkedActionId)) {
                if (dateKey) s.scheduledDate = dateKey;
                if (importance) {
                  s.importance = importance;
                  s.isBigNote = importance === 'high';
                  s.isPriority = importance === 'high';
                }
                s.updatedAt = now;
              }
            });
            (state.reminders || []).forEach((r) => {
              if (r.taskId === taskId || r.id === linkedRemId || (linkedActionId && r.linkedActionId === linkedActionId)) {
                if (dateKey) moveRemDate(r, dateKey);
              }
            });
          }
        };

        if (kind === 'mission') {
          const a = state.result?.actions?.find((x) => x.id === id);
          if (a) {
            if (dateKey) a.scheduledDate = dateKey;
            if (importance) a.importance = importance;
            a.updatedAt = now;
            syncByTaskId(a.taskId, a.id, a.linkedStickyId, a.linkedReminderId);
          }
        } else if (kind === 'reminder') {
          const baseId = String(id || '').includes('__rec_') ? String(id).split('__rec_')[0] : id;
          const r = state.reminders.find((x) => x.id === baseId);
          if (r) {
            if (dateKey) moveRemDate(r, dateKey);
            syncByTaskId(r.taskId, r.linkedActionId, null, r.id);
          }
        } else {
          const s = state.stickies.find((x) => x.id === id);
          if (s) {
            if (dateKey) s.scheduledDate = dateKey;
            if (importance) {
              s.importance = importance;
              s.isBigNote = importance === 'high';
              s.isPriority = importance === 'high';
            }
            s.updatedAt = now;
            syncByTaskId(s.taskId, s.linkedActionId, s.id, null);
          }
        }
        saveState();
        renderAll();
      },
      createScheduledNote({ title, categoryId, importance, dateKey, projectId }) {
        const created = createSyncedTask({ title, categoryId, importance, dateKey, projectId });
        if (!created) return;
        saveState();
        renderAll();
        showToast(`🗓️ Added "${created.actionObj.title}" to ${formatUserDate(created.effectiveDate)}!`);
      },
      claimDailyClearBonus(dateKey) {
        if (!awardXpOnce(`cal_day_clear:${dateKey}`, 15, `Daily Quest Mastered (${dateKey})`)) {
          showToast(`👑 Daily bonus for ${formatUserDate(dateKey)} already claimed!`);
          return;
        }
        recordActivity('calendar_clear', dateKey);
        saveState();
        renderTopStats();
        AudioFX.playVictory();
        launchConfetti(34);
        showToast(`👑 Daily Quest Mastered (${formatUserDate(dateKey)})! +15 Bonus XP!`);
      },
      onExpandChange(expanded) {
        document.body.style.overflow = (expanded || state.deskExpanded || state.boardExpanded) ? 'hidden' : '';
      },
    };
  }

  let activeCloudAuth = null;
  let initialPullCompletedUid = '';
  let cloudSyncTimer = null;
  let activeSyncPromise = null;

  function updateCloudSyncBadge(label, titleText, mode = 'local') {
    if (!el.cloudSyncBadge) return;
    el.cloudSyncBadge.textContent = label;
    if (titleText) el.cloudSyncBadge.title = titleText;
    el.cloudSyncBadge.dataset.syncState = mode;
  }

  function collectFullCloudSnapshot() {
    const appPayload = serializeStatePayload();
    const capsules = capsuleApi?.exportData ? capsuleApi.exportData() : [];
    const vault = vaultApi?.exportData ? vaultApi.exportData() : [];
    const snaps = snapApi?.exportData ? snapApi.exportData() : [];
    const updatedAt = Math.max(Number(state.updatedAt) || 0, Number(appPayload.updatedAt) || 0);
    return {
      schemaVersion: 1,
      updatedAt,
      appState: appPayload,
      capsules: Array.isArray(capsules) ? capsules : [],
      vault: Array.isArray(vault) ? vault : [],
      snaps: Array.isArray(snaps) ? snaps : [],
    };
  }

  function hasMeaningfulCloudSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return false;
    return Boolean(
      hasMeaningfulStateData(snap.appState)
      || (Array.isArray(snap.capsules) && snap.capsules.length > 0)
      || (Array.isArray(snap.vault) && snap.vault.length > 0)
      || (Array.isArray(snap.snaps) && snap.snaps.length > 0)
    );
  }

  function applyFullCloudSnapshot(snap, email) {
    if (!snap || typeof snap !== 'object') return;
    const cloud = window.MindfluxCloud;
    if (cloud?.setActiveAccount && email) cloud.setActiveAccount(email);

    if (snap.appState && typeof snap.appState === 'object') {
      const mergedApp = {
        ...snap.appState,
        updatedAt: Math.max(Number(snap.updatedAt) || 0, Number(snap.appState.updatedAt) || 0) || Date.now(),
      };
      writeStateRaw(mergedApp);
      loadState();
      if (el.dumpInput) el.dumpInput.value = state.rawText;
      updateWordCounter();
      applyAutoCorrect();
    }
    if (Array.isArray(snap.capsules) && capsuleApi?.importData) {
      capsuleApi.importData(snap.capsules);
    }
    if (Array.isArray(snap.vault) && vaultApi?.importData) {
      vaultApi.importData(snap.vault);
    }
    if (Array.isArray(snap.snaps) && snapApi?.importData) {
      snapApi.importData(snap.snaps);
    }
    renderAll();
    calendarApi?.render?.();
  }

  async function runCloudSyncCycle(mode = 'pull_or_push') {
    const authUser = activeCloudAuth;
    const cloud = window.MindfluxCloud;
    if (!authUser || !cloud?.firestoreGetUserDoc) return { ok: false, reason: 'no_auth' };

    const cfg = cloud.getCloudConfig();
    const projectId = cloud.extractFirebaseProjectId(cfg.firebaseAuthDomain, cfg.firebaseProjectId);
    const apiKey = cfg.firebaseApiKey;
    if (!projectId || !apiKey) return { ok: false, reason: 'no_firebase_config' };

    let idToken = authUser.idToken || '';
    try {
      if (typeof authUser.getToken === 'function') {
        idToken = await authUser.getToken();
      }
    } catch (_) {}
    if (!idToken) return { ok: false, reason: 'no_token' };

    updateCloudSyncBadge('☁️ SYNCING...', `Syncing saved workspace for ${authUser.email}`, 'syncing');

    const localSnap = collectFullCloudSnapshot();
    const localHas = hasMeaningfulCloudSnapshot(localSnap);
    const localUpdated = Number(localSnap.updatedAt) || (localHas ? 1 : 0);

    if (mode === 'push') {
      if (initialPullCompletedUid !== authUser.uid) {
        mode = 'pull_or_push';
      } else {
        const ts = Math.max(localUpdated, Date.now());
        state.updatedAt = ts;
        writeStateRaw(serializeStatePayload());
        const pushSnap = collectFullCloudSnapshot();
        pushSnap.updatedAt = ts;
        const savedRes = await cloud.firestoreSaveUserDoc({
          projectId,
          apiKey,
          uid: authUser.uid,
          idToken,
          email: authUser.email,
          updatedAt: ts,
          payload: pushSnap,
        });
        if (savedRes.ok) {
          updateCloudSyncBadge('☁️ SYNCED', `Saved to ${authUser.email} across all your devices`, 'synced');
        } else {
          updateCloudSyncBadge('⚠️ RETRY SYNC', `Cloud sync failed (${savedRes.reason}) — saved locally`, 'error');
        }
        return savedRes;
      }
    }

    const remote = await cloud.firestoreGetUserDoc({
      projectId,
      apiKey,
      uid: authUser.uid,
      idToken,
    });
    if (!remote.ok) {
      updateCloudSyncBadge('⚠️ SYNC OFFLINE', `Could not reach cloud for ${authUser.email} (${remote.reason})`, 'error');
      return remote;
    }

    initialPullCompletedUid = authUser.uid;
    const remoteHas = remote.exists && hasMeaningfulCloudSnapshot(remote.payload);
    if (remote.exists && remote.payload && localHas && window.MindfluxCore?.mergeVersionedPayload) {
      const mergedSnap = window.MindfluxCore.mergeVersionedPayload(localSnap, remote.payload);
      applyFullCloudSnapshot(mergedSnap, authUser.email);
      if (mergedSnap.updatedAt > remote.updatedAt) {
        const savedRes = await cloud.firestoreSaveUserDoc({
          projectId,
          apiKey,
          uid: authUser.uid,
          idToken,
          email: authUser.email,
          updatedAt: mergedSnap.updatedAt,
          payload: mergedSnap,
        });
        updateCloudSyncBadge(
          savedRes.ok ? '☁️ SYNCED' : '⚠️ RETRY SYNC',
          savedRes.ok ? `Merged & synced for ${authUser.email}` : `Saved locally (${savedRes.reason})`,
          savedRes.ok ? 'synced' : 'error'
        );
      } else {
        updateCloudSyncBadge('☁️ SYNCED', `Merged & restored for ${authUser.email}`, 'synced');
      }
      return { ok: true, action: 'merged', updatedAt: mergedSnap.updatedAt };
    }

    const shouldPullRemote = remote.exists && remote.payload && (
      remote.updatedAt > localUpdated || (!localHas && remoteHas)
    );

    if (shouldPullRemote) {
      applyFullCloudSnapshot(remote.payload, authUser.email);
      updateCloudSyncBadge('☁️ SYNCED', `Synced & restored for ${authUser.email}`, 'synced');
      if (!localHas) {
        showToast(`☁️ Restored saved workspace for ${authUser.email}!`);
      }
      return { ok: true, action: 'pulled', updatedAt: remote.updatedAt };
    }

    if (localHas && (!remote.exists || localUpdated > remote.updatedAt)) {
      const ts = Math.max(localUpdated, Date.now());
      state.updatedAt = ts;
      writeStateRaw(serializeStatePayload());
      const pushSnap = collectFullCloudSnapshot();
      pushSnap.updatedAt = ts;
      const savedRes = await cloud.firestoreSaveUserDoc({
        projectId,
        apiKey,
        uid: authUser.uid,
        idToken,
        email: authUser.email,
        updatedAt: ts,
        payload: pushSnap,
      });
      if (savedRes.ok) {
        updateCloudSyncBadge('☁️ SYNCED', `Saved to ${authUser.email} across all your devices`, 'synced');
      } else {
        updateCloudSyncBadge('⚠️ RETRY SYNC', `Cloud save failed (${savedRes.reason}) — saved locally`, 'error');
      }
      return savedRes;
    }

    updateCloudSyncBadge('☁️ SYNCED', `Cloud sync active for ${authUser.email}`, 'synced');
    return { ok: true, action: 'up_to_date' };
  }

  function queueCloudSyncRun(mode) {
    activeSyncPromise = (activeSyncPromise || Promise.resolve())
      .catch(() => {})
      .then(() => runCloudSyncCycle(mode));
    return activeSyncPromise;
  }

  window.MindfluxSync = {
    onFirebaseUser(fbAuthInfo) {
      if (!fbAuthInfo?.uid || !fbAuthInfo?.email) return Promise.resolve({ ok: false });
      const normalized = window.MindfluxCloud?.normalizeAccountEmail
        ? window.MindfluxCloud.normalizeAccountEmail(fbAuthInfo.email)
        : fbAuthInfo.email.toLowerCase();
      window.MindfluxCloud?.setActiveAccount?.(normalized);
      activeCloudAuth = {
        uid: fbAuthInfo.uid,
        email: normalized,
        idToken: fbAuthInfo.idToken || '',
        getToken: fbAuthInfo.getToken,
      };
      return queueCloudSyncRun('pull_or_push');
    },
    onSignedOut() {
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer = null;
      activeCloudAuth = null;
      initialPullCompletedUid = '';
      updateCloudSyncBadge('💾 LOCAL', 'Sign in to sync your desk across devices', 'local');
    },
    schedulePush() {
      if (!activeCloudAuth) return;
      clearTimeout(cloudSyncTimer);
      updateCloudSyncBadge('☁️ SAVING...', `Saving to ${activeCloudAuth.email}...`, 'syncing');
      cloudSyncTimer = setTimeout(() => {
        cloudSyncTimer = null;
        queueCloudSyncRun('push');
      }, 650);
    },
    flushNow() {
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer = null;
      if (!activeCloudAuth) return Promise.resolve({ ok: false });
      return queueCloudSyncRun('push');
    },
    onNoFirebaseAuth(sess) {
      if (activeCloudAuth) return;
      const email = sess?.email || '';
      if (!email) {
        updateCloudSyncBadge('💾 LOCAL', 'Sign in to sync your desk across devices', 'local');
      } else if (sess?.provider === 'guest' || email.endsWith('@mindflux.local')) {
        updateCloudSyncBadge('💾 GUEST LOCAL', 'Guest saves in this browser only — Sign in with Google/Email for cross-device sync', 'local');
      } else {
        updateCloudSyncBadge('💾 ACCOUNT LOCAL', `Saved locally for ${email} — Sign in with Google or Password to sync across devices`, 'local');
      }
    },
  };

  function reloadWorkspaceForAccountChange() {
    loadState();
    if (el.dumpInput) el.dumpInput.value = state.rawText;
    updateWordCounter();
    applyAutoCorrect();
    capsuleApi?.reloadFromStorage?.();
    vaultApi?.reloadFromStorage?.();
    snapApi?.reloadFromStorage?.();
    renderAll();
    calendarApi?.render?.();
  }

  function init() {
    loadState();
    bindEvents();
    setupVoiceInput();
    startSeasonAnimation();
    el.dumpInput.value = state.rawText;
    updateWordCounter();
    exposeAgentBridge();
    if (window.MindfluxCapsule) capsuleApi = window.MindfluxCapsule.init();
    if (window.MindfluxVault) vaultApi = window.MindfluxVault.init();
    if (window.MindfluxTogether) togetherApi = window.MindfluxTogether.init();
    if (window.MindfluxReplay) replayApi = window.MindfluxReplay.init();
    if (window.MindfluxSnap) snapApi = window.MindfluxSnap.init();
    if (window.MindfluxCalendar) calendarApi = window.MindfluxCalendar.init(buildCalendarAdapter());
    renderAll();
    setupCloudModal();
    applyAutoCorrect();

    // Initialize Core Telemetry, XP Ledger, Undo/Redo History & Recoverable Trash
    if (window.MindfluxCore) {
      window.MindfluxTelemetry = window.MindfluxTelemetry || window.MindfluxCore.createTelemetry(80);
      window.MindfluxXpLedger = window.MindfluxXpLedger || window.MindfluxCore.createXpLedger(state.xpLedger || []);
      window.MindfluxHistory = window.MindfluxHistory || window.MindfluxCore.createHistoryStack(40);
      window.MindfluxTrash = window.MindfluxTrash || window.MindfluxCore.createTrashStore(state.trash || []);

      window.addEventListener('error', (ev) => {
        window.MindfluxTelemetry?.recordError?.(ev.error || ev.message, 'window_error');
      });
      window.addEventListener('unhandledrejection', (ev) => {
        window.MindfluxTelemetry?.recordError?.(ev.reason, 'unhandled_rejection');
      });

      // Undo/Redo keyboard shortcuts (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z)
      window.addEventListener('keydown', (ev) => {
        const mod = ev.metaKey || ev.ctrlKey;
        if (!mod || ev.key.toLowerCase() !== 'z') return;
        const tag = (ev.target && ev.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || ev.target?.isContentEditable) return;
        ev.preventDefault();
        performHistoryStep(Boolean(ev.shiftKey));
      });

      // Diagnostics summary button inside Cloud Setup Modal
      const renderDiag = () => {
        const elDiag = document.getElementById('diagnosticsSummary');
        const elLogs = document.getElementById('diagnosticsLogList');
        const elXpLog = document.getElementById('xpLedgerPanel');
        if (!elDiag || !window.MindfluxTelemetry) return;
        const sum = window.MindfluxTelemetry.getSummary();
        const c = sum.counters;
        const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
        elDiag.textContent =
          `AI: ${c.aiSuccess} ok / ${c.aiFailure} fallback · ` +
          `Sync: ${c.syncSuccess} ok / ${c.syncFailure} err · ` +
          `Alerts (${perm}): ${c.notifSent} sent / ${c.notifFailure} err · ` +
          `JS Errs: ${c.jsErrors} · ` +
          `Online: ${navigator.onLine ? 'Yes' : 'No'}`;
        if (elLogs) {
          elLogs.innerHTML = sum.recent.length
            ? sum.recent.slice(0, 8).map((ev) => `<div class="diag-log-row">[${escapeHtml(ev.level.toUpperCase())}] ${escapeHtml(ev.category)}: ${escapeHtml(ev.message)}</div>`).join('')
            : '<div class="diag-log-row">No issues recorded yet.</div>';
        }
        if (elXpLog && window.MindfluxXpLedger) {
          const entries = window.MindfluxXpLedger.getEntries().slice(-6).reverse();
          elXpLog.innerHTML = entries.length
            ? `<strong style="font-size:0.75rem;">⭐ Verified XP Ledger (${window.MindfluxXpLedger.getEntries().length} entries)</strong>` +
              entries.map((x) => `<div class="diag-log-row">+${x.amount} XP — ${escapeHtml(x.reason)}</div>`).join('')
            : '<div class="diag-log-row">Complete unique tasks/cards to record verified XP transactions.</div>';
        }
      };
      document.getElementById('refreshDiagnosticsBtn')?.addEventListener('click', renderDiag);
      document.getElementById('cloudSetupBtn')?.addEventListener('click', renderDiag);
      renderRecoveryUiControls();
    }

    // Periodic Notification & Missed-Reminder Sweep Engine
    sweepDueReminders();
    const remSweepId = setInterval(sweepDueReminders, 15000);
    window.addEventListener('visibilitychange', () => {
      if (!document.hidden) sweepDueReminders();
    });
    window.addEventListener('pagehide', () => clearInterval(remSweepId));

    // Offline banner & Service Worker update management
    const updateOnlineBanner = () => {
      if (!el.pwaStatusBanner || !el.pwaStatusText) return;
      if (!navigator.onLine) {
        el.pwaStatusBanner.classList.remove('hidden');
        el.pwaStatusText.textContent = '📴 OFFLINE MODE — Edits save locally & auto-sync when connection returns.';
      } else if (el.pwaUpdateNowBtn?.classList.contains('hidden')) {
        el.pwaStatusBanner.classList.add('hidden');
      }
    };
    updateOnlineBanner();
    window.addEventListener('online', updateOnlineBanner);
    window.addEventListener('offline', updateOnlineBanner);

    // Register PWA Service Worker with 1-click safe SKIP_WAITING reload
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (window.__mfReloading) return;
        window.__mfReloading = true;
        window.location.reload();
      });
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        const promptUpdate = (sw) => {
          if (el.pwaStatusBanner && el.pwaStatusText && el.pwaUpdateNowBtn) {
            el.pwaStatusBanner.classList.remove('hidden');
            el.pwaStatusText.textContent = '🆕 New MindFlux version ready!';
            el.pwaUpdateNowBtn.classList.remove('hidden');
            el.pwaUpdateNowBtn.onclick = () => {
              sw?.postMessage({ type: 'SKIP_WAITING' });
            };
          }
          showToast('🆕 MindFlux update ready — click UPDATE NOW above!');
        };
        if (reg.waiting) promptUpdate(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              promptUpdate(nw);
            }
          });
        });
      }).catch(() => {});
    }

    // Retry cloud sync automatically when coming back online
    window.addEventListener('online', () => {
      window.MindfluxTelemetry?.log?.('sync', 'info', 'Connection restored — flushing sync');
      window.MindfluxSync?.flushNow?.();
    });

    const bootSession = window.MindfluxAuthHome?.loadSession?.() || null;
    let lastSessionEmail = window.MindfluxCloud?.getActiveAccountEmail?.() || bootSession?.email || '';
    if (!lastSessionEmail) {
      updateCloudSyncBadge('💾 LOCAL', 'Sign in to save & sync across devices', 'local');
    } else if (bootSession?.uid || String(bootSession?.provider || '').startsWith('firebase')) {
      updateCloudSyncBadge('☁️ CONNECTING...', `Connecting cloud sync for ${lastSessionEmail}`, 'syncing');
    } else {
      window.MindfluxSync?.onNoFirebaseAuth?.(bootSession || { email: lastSessionEmail });
    }

    let capMatchTimer = null;
    if (el.dumpInput && capsuleApi) {
      el.dumpInput.addEventListener('input', () => {
        clearTimeout(capMatchTimer);
        capMatchTimer = setTimeout(() => {
          capsuleApi.checkConnectionsForText(el.dumpInput.value);
        }, 280);
      });
    }

    window.addEventListener('pagehide', () => {
      window.MindfluxSync?.flushNow?.();
    });

    if (window.MindfluxAuthHome) {
      authHomeApi = window.MindfluxAuthHome.init((session, isWorkVisible) => {
        const nextEmail = window.MindfluxCloud?.normalizeAccountEmail
          ? window.MindfluxCloud.normalizeAccountEmail(session?.email || '')
          : String(session?.email || '').trim().toLowerCase();
        if (nextEmail !== lastSessionEmail) {
          lastSessionEmail = nextEmail;
          window.MindfluxCloud?.setActiveAccount?.(nextEmail);
          reloadWorkspaceForAccountChange();
          if (!nextEmail) {
            window.MindfluxSync?.onSignedOut?.();
          } else if (!activeCloudAuth || activeCloudAuth.email !== nextEmail) {
            if (session?.uid || String(session?.provider || '').startsWith('firebase')) {
              updateCloudSyncBadge('☁️ CONNECTING...', `Connecting cloud sync for ${nextEmail}`, 'syncing');
            } else {
              window.MindfluxSync?.onNoFirebaseAuth?.(session);
            }
          }
        }
        if (isWorkVisible && !state.onboardingDone) {
          openOnboarding(0);
        }
      });
    } else if (!state.onboardingDone) {
      openOnboarding(0);
    }
  }

  init();
})();
