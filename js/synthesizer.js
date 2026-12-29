/**
 * Mindflux Synthesizer Engine
 * Transforms messy brain dumps into Action Cards, Catchy Hooks, Parking Lot items,
 * expandable Mindmap trees, Flowchart steps, and Infographic stats.
 */
(function (global) {
  'use strict';

  // Soft, soothing pastel color codes divided by project, class & life category
  const DEFAULT_CATEGORY_COLORS = {
    BUILD:   { label: 'School & Study',   hex: '#DCEEFF', accent: '#3B82F6', ink: '#1E293B', combo: 'Soft Cloud Blue' },
    CONTENT: { label: 'Games & Crafts',   hex: '#EDE9FE', accent: '#8B5CF6', ink: '#1E293B', combo: 'Dreamy Lavender' },
    PEOPLE:  { label: 'Friends & Sports', hex: '#FFEAD5', accent: '#F97316', ink: '#1E293B', combo: 'Peach Sherbet' },
    MONEY:   { label: 'Pets & Chores',    hex: '#DDF7EA', accent: '#10B981', ink: '#1E293B', combo: 'Matcha Mint' },
    LIFE:    { label: 'Snacks & Breaks',  hex: '#FEF6D8', accent: '#D97706', ink: '#1E293B', combo: 'Buttercream Lemon' },
    IDEA:    { label: 'Wild Ideas',       hex: '#FCE7F3', accent: '#EC4899', ink: '#1E293B', combo: 'Cotton Rose' },
  };

  const PASTEL_COMBO_PRESETS = [
    {
      id: 'cool-studio',
      name: '☁️ Soft Cloud Pastels (Default)',
      colors: {
        BUILD: '#DCEEFF',
        CONTENT: '#EDE9FE',
        PEOPLE: '#FFEAD5',
        MONEY: '#DDF7EA',
        LIFE: '#FEF6D8',
        IDEA: '#FCE7F3',
      },
    },
    {
      id: 'candy-unicorn',
      name: '🦄 Cotton Candy Mist',
      colors: {
        BUILD: '#DBEAFE',
        CONTENT: '#F3E8FF',
        PEOPLE: '#FFEDD5',
        MONEY: '#DCFCE7',
        LIFE: '#FEF9C3',
        IDEA: '#FCE7F3',
      },
    },
    {
      id: 'dino-space',
      name: '🌿 Cozy Sage & Lilac',
      colors: {
        BUILD: '#E0F2FE',
        CONTENT: '#EAE6FF',
        PEOPLE: '#FFE4E6',
        MONEY: '#D1FAE5',
        LIFE: '#FEF3C7',
        IDEA: '#F5E1FF',
      },
    },
    {
      id: 'mermaid-ice',
      name: '🧊 Glacier Sorbet',
      colors: {
        BUILD: '#E0F7FA',
        CONTENT: '#EDE9FE',
        PEOPLE: '#FFF1F2',
        MONEY: '#ECFDF5',
        LIFE: '#F7FEE7',
        IDEA: '#FDF2F8',
      },
    },
  ];

  const EMOJI_RULES = [
    { words: ['homework', 'math', 'reading', 'spell', 'spelling', 'quiz', 'test', 'book', 'report', 'class', 'school', 'science', 'study'], emoji: '📚' },
    { words: ['lego', 'minecraft', 'roblox', 'game', 'gaming', 'play', 'puzzle'], emoji: '🎮' },
    { words: ['draw', 'paint', 'art', 'craft', 'sketch', 'comic', 'origami', 'sticker', 'color', 'poster'], emoji: '🎨' },
    { words: ['dog', 'puppy', 'cat', 'kitten', 'pet', 'hamster', 'fish', 'feed'], emoji: '🐶' },
    { words: ['soccer', 'basketball', 'swim', 'bike', 'karate', 'dance', 'practice', 'sport', 'team'], emoji: '⚽' },
    { words: ['birthday', 'party', 'friend', 'friends', 'mom', 'dad', 'brother', 'sister', 'sleepover'], emoji: '🎉' },
    { words: ['rocket', 'space', 'planet', 'mars', 'dino', 'dinosaur', 'volcano', 'robot'], emoji: '🚀' },
    { words: ['juice', 'snack', 'apple', 'lunch', 'pizza', 'ice cream', 'water', 'cookie'], emoji: '🧃' },
    { words: ['clean', 'room', 'bed', 'chore', 'chores', 'backpack', 'trash', 'tidy', 'organize'], emoji: '🧹' },
    { words: ['music', 'piano', 'guitar', 'sing', 'song', 'band'], emoji: '🎵' },
    { words: ['movie', 'video', 'youtube', 'camera', 'photo'], emoji: '🎬' },
    { words: ['allowance', 'piggy', 'save', 'coins', 'buy', 'toy'], emoji: '🪙' },
    { words: ['dentist', 'doctor', 'checkup', 'call'], emoji: '🩺' },
  ];

  const CATEGORY_EMOJI = {
    BUILD: '🏫',
    CONTENT: '🎮',
    PEOPLE: '🤝',
    MONEY: '🐶',
    LIFE: '🧃',
    IDEA: '🌟',
  };

  function smartEmoji(text, fallbackCat) {
    const lower = (text || '').toLowerCase();
    for (const rule of EMOJI_RULES) {
      if (rule.words.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower) || lower.includes(w))) {
        return rule.emoji;
      }
    }
    return CATEGORY_EMOJI[fallbackCat] || '✨';
  }

  function mintSparkBooster(result) {
    const kws = result?.keywords || [];
    const a = kws[0] || 'project';
    const b = kws[1] || 'adventure';
    const options = [
      { emoji: '🛸', text: `Space Mode: Imagine your ${a} as an awesome outer-space mission!`, categoryId: 'IDEA' },
      { emoji: '🧩', text: `Turn ${a} and ${b} into a super fun 5-minute mini game!`, categoryId: 'CONTENT' },
      { emoji: '🎨', text: `Draw a quick doodle or funny superhero poster for ${a}!`, categoryId: 'CONTENT' },
      { emoji: '⏱️', text: `Speed Quest: How much of ${a} can you beat before a 5-min timer ends?`, categoryId: 'BUILD' },
      { emoji: '🤝', text: `Teammate Boost: Ask a friend, sibling, or parent to help with ${a}!`, categoryId: 'PEOPLE' },
    ];
    return options[Math.floor(Math.random() * options.length)];
  }

  const THEME_RULES = [
    {
      id: 'BUILD',
      label: 'School & Study',
      color: 'ice',
      words: [
        'homework', 'math', 'mathematics', 'algebra', 'geometry', 'calculus', 'trigonometry',
        'fractions', 'science', 'biology', 'microorganism', 'microorganisms', 'microbe',
        'bacteria', 'virus', 'fungi', 'protozoa', 'photosynthesis', 'chlorophyll', 'cell',
        'mitochondria', 'osmosis', 'enzyme', 'dna', 'chemistry', 'atom', 'molecule',
        'reaction', 'covalent', 'ionic', 'stoichiometry', 'acid', 'base', 'problems',
        'physics', 'gravity', 'circuit', 'thermodynamics', 'tectonics', 'history', 'civilization', 'revolution', 'essay',
        'thesis', 'literature', 'grammar', 'vocabulary', 'spanish', 'french', 'reading',
        'spelling', 'project', 'quiz', 'test', 'exam', 'midterm', 'final', 'report',
        'study', 'studying', 'slides', 'class', 'school', 'volcano', 'solar system',
        'planet', 'robot', 'coding', 'python', 'algorithm', 'recursion', 'lab',
        'experiment', 'research', 'build', 'finish',
      ],
    },
    {
      id: 'CONTENT',
      label: 'Games & Crafts',
      color: 'lilac',
      words: [
        'lego', 'minecraft', 'roblox', 'game', 'play', 'draw', 'paint', 'comic',
        'craft', 'art', 'music', 'piano', 'guitar', 'story', 'origami', 'sticker',
        'sketch', 'design', 'thumbnail', 'animation', 'video',
      ],
    },
    {
      id: 'PEOPLE',
      label: 'Friends & Sports',
      color: 'periwinkle',
      words: [
        'friend', 'friends', 'mom', 'dad', 'brother', 'sister', 'grandma',
        'birthday', 'party', 'soccer', 'basketball', 'swim', 'karate', 'dance',
        'practice', 'team', 'club', 'sleepover', 'playdate', 'ask', 'text',
      ],
    },
    {
      id: 'MONEY',
      label: 'Pets & Chores',
      color: 'seafoam',
      words: [
        'dog', 'puppy', 'cat', 'kitten', 'pet', 'feed', 'clean', 'room', 'bed',
        'backpack', 'chore', 'chores', 'dishes', 'trash', 'piggy', 'save',
        'allowance', 'buy', 'pack', 'tidy',
      ],
    },
    {
      id: 'LIFE',
      label: 'Snacks & Breaks',
      color: 'sage',
      words: [
        'water', 'snack', 'juice', 'apple', 'lunch', 'recess', 'bike', 'park',
        'stretch', 'nap', 'sleep', 'outside', 'breathe', 'rest', 'walk', 'matcha',
      ],
    },
  ];

  const ACTION_VERBS = [
    'fix', 'ship', 'send', 'email', 'mail', 'call', 'text', 'dm', 'ping',
    'message', 'reply', 'write', 'draft', 'build', 'make', 'create', 'sketch',
    'design', 'test', 'check', 'update', 'clean', 'buy', 'book', 'order',
    'record', 'trim', 'edit', 'back up', 'backup', 'reschedule', 'finish',
    'publish', 'post', 'launch', 'ask', 'review', 'prep', 'prepare', 'organize',
    'pick', 'pay', 'upload', 'refactor', 'add', 'remove', 'install', 'setup',
    'set up', 'study', 'practice', 'read', 'solve', 'complete', 'attend',
    'memorize', 'outline', 'submit', 'research', 'learn', 'pack', 'feed',
    'work', 'visit', 'bring', 'take', 'walk', 'run', 'go',
  ];

  const QUICK_WIN_VERBS = new Set([
    'email', 'mail', 'call', 'text', 'dm', 'ping', 'message', 'reply',
    'book', 'buy', 'order', 'check', 'clean', 'ask', 'send', 'reschedule',
  ]);

  const STOPWORDS = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'if', 'then', 'so', 'to', 'of',
    'in', 'on', 'at', 'for', 'with', 'from', 'by', 'about', 'into', 'this',
    'that', 'these', 'those', 'it', 'its', 'i', 'me', 'my', 'we', 'our',
    'you', 'your', 'they', 'their', 'is', 'are', 'was', 'were', 'be', 'been',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'can', 'just', 'really', 'very', 'actually', 'right', 'now',
    'need', 'gotta', 'want', 'make', 'thing', 'things', 'stuff', 'something',
    'some', 'more', 'less', 'also', 'plus', 'wait', 'what', 'why', 'how',
    'when', 'where', 'who', 'not', 'no', 'yes', 'ok', 'okay', 'ugh', 'oh',
    'man', 'before', 'after', 'until', 'every', 'never', 'always', 'still',
    'yet', 'maybe', 'feels', 'feel', 'like', 'keep', 'get', 'getting',
    'remember', 'forget', 'tomorrow', 'tommorow', 'tonight', 'today', 'morning',
    'afternoon', 'evening', 'night', 'later', 'first', 'second', 'already',
    'around', 'pretty', 'super', 'little', 'next', 'weekend', 'weekdays', 'weekday',
    'daily', 'weekly', 'monthly', 'monday', 'tuesday', 'wednesday', 'thursday',
    'friday', 'saturday', 'sunday', 'january', 'february', 'march', 'april',
    'june', 'july', 'august', 'september', 'october', 'november', 'december',
    'minute', 'minutes', 'min', 'mins', 'hour', 'hours', 'hr', 'hrs',
    'second', 'seconds', 'week', 'weeks', 'month', 'months', 'year', 'years',
    'day', 'days', 'session', 'sessions', 'studio', 'block', 'sprint', 'timed',
    'study', 'studying', 'studied', 'learn', 'learning', 'review', 'reviewing',
    'practice', 'practicing', 'finish', 'finishing', 'start', 'starting',
    'complete', 'completing', 'prepare', 'preparing', 'work', 'working',
    'read', 'reading', 'solve', 'solving', 'write', 'writing', 'attend',
    'attending', 'meeting', 'appointment', 'remind', 'reminder', 'schedule',
    'scheduled', 'project', 'task', 'mission', 'note', 'notes', 'homework',
    'assignment', 'quiz', 'test', 'exam', 'midterm', 'final', 'focus', 'class',
    'chapter', 'pages', 'problems', 'questions', 'section', 'topic', 'unit',
  ]);

  function uid(prefix) {
    return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
  }

  function splitIntoFragments(rawText) {
    if (!rawText || !rawText.trim()) return [];
    const normalized = rawText
      .replace(/\r\n/g, '\n')
      .replace(/[•▪◦‣]/g, '\n')
      .replace(/^\s*[-*+]\s+/gm, '\n')
      .replace(/^\s*\d+[.)]\s+/gm, '\n');

    const lines = normalized.split('\n').map((l) => l.trim()).filter(Boolean);
    const fragments = [];
    const seenFrags = new Set();

    for (const line of lines) {
      const sentenceParts = line
        .split(/(?<=[.!?])\s+|;\s+|\s+—\s+|\s+\|\s+/)
        .map((p) => p.trim())
        .filter(Boolean);

      for (const part of sentenceParts) {
        const pivots = part
          .split(/\s+(?:and also|oh and|also gotta|also need to|plus|and then|then also)\s+|,\s*(?=(?:also|then|remind|make|set|add|go|buy|finish|study|studying|review|reviewing|practice|practicing|read|reading|write|writing|solve|solving|complete|completing|prepare|call|email|text|clean|pack|feed|bring|\d+(?:\.\d+)?\s*(?:mins?|minutes?|hrs?|hours?)\b))/i)
          .map((s) => s.trim())
          .filter(Boolean);

        for (const piece of pivots) {
          const verbSplit = splitPairedActions(piece);
          for (const v of verbSplit) {
            const cleaned = v.replace(/^[,.\s]+|[,.\s]+$/g, '').trim();
            const key = cleaned.toLowerCase().replace(/\s+/g, ' ');
            if (cleaned.length >= 3 && !seenFrags.has(key)) {
              seenFrags.add(key);
              fragments.push(cleaned);
            }
          }
        }
      }
    }
    return fragments;
  }

  function splitPairedActions(text) {
    const out = [];
    let rest = text.trim();
    const pairRx = /^(.{8,}?)(?:,\s*|\s+)and\s+(?:to\s+)?((?:\d+(?:\.\d+)?\s*(?:mins?|minutes?|hrs?|hours?)\b|[a-z]+\s+).{3,})$/i;
    for (let i = 0; i < 4; i += 1) {
      const match = rest.match(pairRx);
      if (!match) break;
      const secondPart = match[2].trim();
      const secondFirstWord = secondPart.split(/\s+/)[0].toLowerCase();
      const isDurationStart = /^\d+(?:\.\d+)?\s*(?:mins?|minutes?|hrs?|hours?)\b/i.test(secondPart);
      if (!isDurationStart && !ACTION_VERBS.includes(secondFirstWord) && !/^(?:remind|remember|go|study|studying|practice|practicing|prepare|pack|pick|bring|review|reviewing|read|reading|solve|solving|attend|complete|completing)\b/i.test(secondPart)) {
        break;
      }
      out.push(match[1].trim());
      rest = secondPart;
    }
    out.push(rest);
    return out;
  }

  function cleanGrammarAndCase(text) {
    let out = String(text || '').trim().replace(/\s+/g, ' ');
    const quickFixes = [
      [/\bteh\b/gi, 'the'],
      [/\badn\b/gi, 'and'],
      [/\bremidner\b|\bremainder\b|\bremnder\b/gi, 'reminder'],
      [/\btommorow\b|\btommorrow\b|\btomrw\b/gi, 'tomorrow'],
      [/\bhomewrk\b|\bhomewrok\b/gi, 'homework'],
      [/\bscince\b/gi, 'science'],
      [/\bbiolgy\b/gi, 'biology'],
      [/\bchemstry\b/gi, 'chemistry'],
      [/\bmathmatics\b/gi, 'mathematics'],
      [/\bprojcet\b|\bprojct\b/gi, 'project'],
      [/\bprioty\b/gi, 'priority'],
      [/\bi\b/g, 'I'],
      [/\bim\b/gi, "I'm"],
      [/\bdont\b/gi, "don't"],
      [/\bcant\b/gi, "can't"],
      [/\bwont\b/gi, "won't"],
      [/\bdidnt\b/gi, "didn't"],
      [/\bdoesnt\b/gi, "doesn't"],
      [/\b(\w+)\s+\1\b/gi, '$1'],
    ];
    for (const [rx, rep] of quickFixes) {
      out = out.replace(rx, rep);
    }
    out = out.replace(/^(?:to|and|so|also|then)\s+/i, '');
    out = out.replace(/[,;:\s]+(?:and|to|at|for|with)?$/i, '');
    out = out.replace(/[.!]+$/g, '').trim();
    if (!out) return '';
    return out.charAt(0).toUpperCase() + out.slice(1);
  }

  function stripActionFluff(text) {
    if (global.MindfluxCore?.cleanTaskTitle) {
      const cleaned = global.MindfluxCore.cleanTaskTitle(text, { asAction: true });
      if (cleaned) return makeActionableVerbTitle(cleaned, text);
    }
    let out = cleanGrammarAndCase(text);
    const prefixes = [
      /^(?:ok|okay|ugh|oh|wait|hey|man|so|please|plz)[,\s]+/i,
      /^(?:make|create|add|set|put|schedule)\s+(?:a\s+|an\s+)?reminder\s*(?:for|about|to|:)?\s*/i,
      /^(?:remind\s+me)\s*(?:to|about|for|that|:)?\s*/i,
      /^(?:i\s+)?(?:really\s+)?(?:need to|have to|gotta|got to|must|should|want to|wanna|am going to|going to)\s+/i,
      /^(?:don'?t forget to|remember to|make sure to|try to)\s+/i,
      /^(?:also|then|next)[,\s]+/i,
    ];
    let changed = true;
    while (changed) {
      changed = false;
      for (const re of prefixes) {
        const next = out.replace(re, '').trim();
        if (next !== out && next.length >= 3) {
          out = next;
          changed = true;
        }
      }
    }
    out = out
      .replace(/\b(?:for\s+)?\d+(?:\.\d+)?\s*(?:hours?|hrs?|minutes?|mins?)\s*(?:of|on|about|session)?\b/gi, ' ')
      .replace(/\b(?:day after tomorrow|tommorow|tomorrow|today|tonight|monday|tuesday|wednesday|thursday|friday|saturday|sunday|daily|weekly|monthly|weekdays)\b/gi, ' ')
      .replace(/\b(?:at|by|around|@)\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?\b/gi, ' ')
      .replace(/[.,;:!?–—]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return makeActionableVerbTitle(cleanGrammarAndCase(out) || cleanGrammarAndCase(text), text);
  }

  function makeActionableVerbTitle(cleaned, raw) {
    const t = String(cleaned || '').trim().replace(/[.,;:!?]+$/g, '').trim();
    if (!t) return '';
    // Fix gerunds ("Studying microorganisms" -> "Study microorganisms")
    const gerundFixed = t
      .replace(/^studying\b/i, 'Study')
      .replace(/^reviewing\b/i, 'Review')
      .replace(/^practicing\b/i, 'Practice')
      .replace(/^reading\b/i, 'Read')
      .replace(/^writing\b/i, 'Write')
      .replace(/^solving\b/i, 'Solve')
      .replace(/^completing\b/i, 'Complete')
      .replace(/^finishing\b/i, 'Finish')
      .replace(/^preparing\b/i, 'Prepare');
    const firstWord = gerundFixed.split(/\s+/)[0].toLowerCase();
    const startsWithTwoWordVerb = /^(?:set\s+up|back\s+up|turn\s+in|work\s+on|pick\s+up|go\s+to)\b/i.test(gerundFixed);
    if (ACTION_VERBS.includes(firstWord) || startsWithTwoWordVerb) {
      return gerundFixed.charAt(0).toUpperCase() + gerundFixed.slice(1);
    }
    const lower = `${gerundFixed} ${raw || ''}`.toLowerCase();
    if (/\b(?:practice|rehearsal|appointment|dentist|doctor|clinic|meeting|class|tutoring|club|game|match|lesson|training|session)\b/.test(lower)) {
      if (/\bstudy\s+session\b/i.test(lower)) {
        const core = gerundFixed.replace(/\bstudy\s+session\b/gi, '').replace(/\s+/g, ' ').trim();
        return core ? `Study ${core.charAt(0).toLowerCase() + core.slice(1)}` : 'Complete study session';
      }
      return `Attend ${gerundFixed.charAt(0).toLowerCase() + gerundFixed.slice(1)}`;
    }
    if (/\b(?:flashcards?|notes?|chapter|slides?|vocab|vocabulary|summary|concept|concepts)\b/.test(lower)) {
      return `Review ${gerundFixed.charAt(0).toLowerCase() + gerundFixed.slice(1)}`;
    }
    if (/\b(?:homework|assignment|worksheet|lab|report|essay|project|problem|problems|exercises?)\b/.test(lower)) {
      return `Complete ${gerundFixed.charAt(0).toLowerCase() + gerundFixed.slice(1)}`;
    }
    if (/\b(?:exam|quiz|test|midterm|final)\b/.test(lower) || /\b(?:study|study\s+session)\b/i.test(raw || '')) {
      return `Study ${gerundFixed.charAt(0).toLowerCase() + gerundFixed.slice(1)}`;
    }
    return `Work on ${gerundFixed.charAt(0).toLowerCase() + gerundFixed.slice(1)}`;
  }

  function extractDurationMinutes(text) {
    if (global.MindfluxCore?.parseDateTimeInput) {
      const p = global.MindfluxCore.parseDateTimeInput(text, new Date());
      if (p?.hasExplicitDuration && p.durationMinutes) return p.durationMinutes;
    }
    const lower = String(text || '').toLowerCase();
    const hr = lower.match(/\b(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b/);
    if (hr) return Math.max(5, Math.min(720, Math.round(Number(hr[1]) * 60)));
    const min = lower.match(/\b(\d{1,3})\s*(?:m|min|mins|minute|minutes)\b/);
    if (min) return Math.max(5, Math.min(720, Number(min[1])));
    return null;
  }

  function detectTheme(text) {
    const lower = String(text || '').toLowerCase();
    let bestTheme = { id: 'IDEA', label: 'Wildcard', color: 'frost' };
    let bestHits = 0;

    for (const rule of THEME_RULES) {
      let hits = 0;
      for (const word of rule.words) {
        const re = new RegExp(`\\b${word.replace(/\s+/g, '\\s+')}\\b`, 'i');
        if (re.test(lower)) hits += 1;
      }
      if (hits > bestHits) {
        bestHits = hits;
        bestTheme = { id: rule.id, label: rule.label, color: rule.color };
      }
    }
    return bestTheme;
  }

  function classifyFragment(raw) {
    const lower = raw.toLowerCase();
    const cleaned = raw.trim();

    const hasQuestion = /\?$/.test(cleaned) || /^(?:should i|what if|why does|why do|how do|can we|could we|is it|define|explain)/i.test(lower);
    const hasExplicitHookPrefix = /^(?:hook|idea|angle|headline|pitch|hot take|thesis)\s*:/i.test(lower);
    const hasBlockerOrDoubt = /\b(?:not sure|unsure|maybe|someday|blocked on|stuck on|drowning|scattered|worried|feeling)\b/i.test(lower);

    const colonListMatch = cleaned.match(/^([a-z\s]{3,20}):\s*(.+)$/i);
    if (colonListMatch && !/^(?:hook|idea|angle|headline|pitch|note)\b/i.test(colonListMatch[1])) {
      return { kind: 'action', score: 4, raw: cleaned };
    }

    const dtParsed = global.MindfluxCore?.parseDateTimeInput
      ? global.MindfluxCore.parseDateTimeInput(cleaned, new Date())
      : null;
    const hasDuration = Boolean(extractDurationMinutes(cleaned));
    const hasScheduleCue = Boolean(dtParsed?.dateKey || dtParsed?.hasTime || dtParsed?.recurrence)
      || /\b(?:today|tonight|tomorrow|tommorow|noon|midnight|before|monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekday|weekend|\d{1,2}(?::\d{2})?\s?(?:am|pm)|morning|afternoon|evening)\b/i.test(lower);
    const hasActivityCue = /\b(?:study|studying|practice|practicing|review|reviewing|read|reading|solve|solving|write|writing|attend|complete|completing|remind|reminder|session|appointment|meeting|rehearsal|tutoring|class|homework|assignment|quiz|test|exam|midterm|final|lab|report|project|worksheet|flashcards?|club|lesson|presentation)\b/i.test(lower);

    let actionScore = 0;
    const actionScoreHints = /\b(?:remind|reminder|need to|have to|gotta|got to|must|remember to|don'?t forget|make sure|ping|email|call|text|fix|ship|book|buy|clean|record|message|reply|test|update|sketch|finish|study|practice|review|prepare|submit|turn in|pack|feed|walk)\b/i;
    if (actionScoreHints.test(lower)) actionScore += 3;
    if (hasDuration) actionScore += 3;
    if (hasScheduleCue) actionScore += 3;
    if (hasActivityCue) actionScore += 2;
    const firstWord = cleaned.replace(/^[^a-z]+/i, '').split(/\s+/)[0]?.toLowerCase() || '';
    if (ACTION_VERBS.includes(firstWord)) actionScore += 2;

    const isDeclarativeFact = !hasDuration && !hasScheduleCue && actionScore === 0
      && (/^[A-Za-z0-9_()\s]{1,28}\s*=\s*[^=]{2,48}$/.test(cleaned)
        || /\b(?:is|are|means|refers to|includes?|consists? of|contains?|absorbs?|releases?|converts?|produces?|transfers?|causes?|forms?|catalyzes?|regulates?)\b/i.test(lower));

    if (hasExplicitHookPrefix && actionScore < 3) return { kind: 'hook', score: 4, raw: cleaned };
    if (hasBlockerOrDoubt && actionScore <= 2) return { kind: 'parking', score: 3, raw: cleaned };
    if (hasQuestion && actionScore <= 1) return { kind: 'parking', score: 2, raw: cleaned };
    if (isDeclarativeFact) return { kind: 'fact', score: 3, raw: cleaned };
    if (actionScore >= 2) return { kind: 'action', score: actionScore, raw: cleaned };
    if (hasQuestion || cleaned.endsWith('?')) return { kind: 'parking', score: 2, raw: cleaned };
    // Non-question fragments with actionable or project nouns become concrete tasks, not fluff hooks
    if (cleaned.split(/\s+/).length >= 2) return { kind: 'action', score: 2, raw: cleaned };
    return { kind: 'hook', score: 1, raw: cleaned };
  }

  function scoreActionEffort(title, raw, durationMinutes) {
    const lower = `${title} ${raw}`.toLowerCase();
    const firstWord = title.split(/\s+/)[0].toLowerCase();

    if (durationMinutes && durationMinutes > 0) {
      return {
        badge: `⏱️ ${durationMinutes}M TIMED`,
        sprintScore: durationMinutes <= 20 ? 94 : 88,
        tone: durationMinutes >= 30 ? 'cobalt' : 'lime',
      };
    }

    const urgent = /\b(?:today|tonight|noon|before|asap|now|5pm|8pm|!!|test|quiz|homework|due|deadline)\b/.test(lower);
    const isQuick = QUICK_WIN_VERBS.has(firstWord)
      || /\b(?:5\s*min|quick|feed|pack|clean|ask|buy|tidy)\b/.test(lower)
      || title.split(/\s+/).length <= 4;

    if (urgent && isQuick) return { badge: '⚡ SUPER FAST • MUST DO', sprintScore: 98, tone: 'coral' };
    if (urgent) return { badge: '🔥 DO TODAY', sprintScore: 90, tone: 'coral' };
    if (isQuick) return { badge: '🌟 QUICK WIN <5M', sprintScore: 84, tone: 'lime' };
    if (/\b(?:build|sketch|draw|paint|read|write|practice|study|finish|project|review|solve|complete|attend)\b/.test(lower)) {
      return { badge: '🎯 FOCUS QUEST', sprintScore: 72, tone: 'cobalt' };
    }
    return { badge: '✨ NEXT MISSION', sprintScore: 62, tone: 'yellow' };
  }

  function extractKeywords(text, limit = 6) {
    const counts = new Map();
    const tokens = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOPWORDS.has(w) && !/^\d+$/.test(w));

    for (const token of tokens) {
      counts.set(token, (counts.get(token) || 0) + 1);
    }

    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
      .slice(0, limit)
      .map(([word]) => word);
  }

  function synthesizeCatchyHooks(rawIdeas, actions, keywords, themes) {
    const hooks = [];
    const seen = new Set();

    function pushHook(tag, title, subline, color, theme) {
      const key = title.toLowerCase().slice(0, 48);
      if (seen.has(key)) return;
      seen.add(key);
      hooks.push({
        id: uid('hook'),
        tag,
        title,
        subline,
        color,
        theme: theme || detectTheme(title),
        stamped: false,
        branches: [],
      });
    }

    for (const raw of rawIdeas) {
      const cleaned = raw
        .replace(/^(?:hook|idea|angle|headline|pitch)(?:\s+idea)?\s*:\s*/i, '')
        .replace(/^["“]|["”]$/g, '')
        .trim();
      const cap = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      const isContrast = /\b(?:nobody|everyone|stop|instead|than|slow|fast|taxes)\b/i.test(cleaned);
      pushHook(
        isContrast ? 'CONTRAST HOOK' : 'SPARK REFINED',
        cap,
        'Distilled straight from your raw thought.',
        isContrast ? 'coral' : 'yellow',
        detectTheme(cleaned)
      );
    }

    const topicA = keywords[0] || 'quest';
    const topicB = keywords[1] || 'adventure';
    const topAction = actions[0] ? actions[0].title : `start ${topicA}`;
    const primaryTheme = themes[0] || { id: 'CONTENT', label: 'Games & Crafts', color: 'lilac' };

    if (keywords.length >= 1) {
      pushHook(
        'AWESOME TITLE',
        `Super ${topicA.charAt(0).toUpperCase() + topicA.slice(1)} + ${topicB.charAt(0).toUpperCase() + topicB.slice(1)} Adventure!`,
        `Fun title built from your "${primaryTheme.label}" ideas.`,
        'lime',
        primaryTheme
      );
    }

    if (actions.length >= 1) {
      pushHook(
        'QUEST STARTER',
        `Step 1 is easy — just ${topAction.charAt(0).toLowerCase() + topAction.slice(1)}!`,
        'Friendly bite-sized starter for your top mission.',
        'cobalt',
        actions[0].theme
      );
    }

    if (keywords.length >= 2 && hooks.length < 4) {
      pushHook(
        'CREATIVE SPIN',
        `What if your ${topicA} was the coolest ${topicB} challenge of the week?`,
        'Cool title idea for a poster, comic, or class project.',
        'lavender',
        { id: 'CONTENT', label: 'Games & Crafts', color: 'lilac' }
      );
    }

    return hooks.slice(0, 6);
  }

  /**
   * Expand any idea text into 3 fun kid-friendly sub-steps (Cool Spin, Mini Build, Buddy Check)
   */
  function expandIdea(seedText, categoryId) {
    const clean = (seedText || 'This idea').replace(/^["“]|["”]$/g, '').trim();
    const kws = extractKeywords(clean, 3);
    const focus = kws[0] || 'idea';

    return [
      {
        id: uid('br'),
        emoji: '🎨',
        label: 'COOL SPIN',
        text: `Give "${focus}" a fun theme, nickname, or comic doodle!`,
        categoryId: categoryId || 'CONTENT',
      },
      {
        id: uid('br'),
        emoji: '🛠️',
        label: '5-MIN START',
        text: `Try a tiny 5-min mini version of "${clean.slice(0, 38)}${clean.length > 38 ? '…' : ''}"`,
        categoryId: categoryId || 'BUILD',
      },
      {
        id: uid('br'),
        emoji: '🏆',
        label: 'BUDDY CHECK',
        text: `Show your idea to a friend, sibling, or parent to level it up!`,
        categoryId: categoryId || 'PEOPLE',
      },
    ];
  }

  /**
   * Detect academic subject & domain structure for tailored Mindmaps, Flashcards & Timed Study Sessions
   */
  const SUBJECT_PROFILES = [
    {
      id: 'biology',
      label: 'Biology & Life Science',
      emoji: '🧬',
      rx: /\b(biology|biolgy|microorganism|microorganisms|microbe|microbes|microbiology|bacteria|bacterium|virus|viruses|fungi|fungus|protozoa|yeast|algae|prokaryote|eukaryote|microscope|pathogen|immune|enzyme|protein|photosynthesis|chlorophyll|cell|cells|cellular|mitochondria|mitosis|meiosis|dna|rna|genetics|allele|ecosystem|food\s+web|organism|respiration|osmosis|diffusion|anatomy|biome|evolution)\b/i,
      branches: ['Core Organisms & Cell Structures', 'Biological Mechanisms & Roles', 'Key Comparisons & Examples'],
      conceptTerms: ['Cell Structure', 'Energy & Metabolism', 'Classification & Function'],
    },
    {
      id: 'chemistry',
      label: 'Chemistry',
      emoji: '⚗️',
      rx: /\b(chemistry|chemstry|atom|atoms|molecule|molecules|reaction|reactions|acid|acids|base|bases|ph|compound|compounds|element|elements|periodic|covalent|ionic|metallic|mole|moles|stoichiometry|equation|exothermic|endothermic|solution|solvent|solute|baking\s+soda|vinegar)\b/i,
      branches: ['Atomic Structure & Bonding', 'Reactions & Conservation of Mass', 'Properties, pH & States'],
      conceptTerms: ['Electron Configuration', 'Chemical Bonding', 'Reaction Stoichiometry'],
    },
    {
      id: 'physics_space',
      label: 'Physics & Earth/Space',
      emoji: '🔭',
      rx: /\b(physics|force|forces|gravity|motion|velocity|acceleration|momentum|friction|newton|circuit|voltage|current|resistance|ohm|energy|kinetic|potential|wave|wavelength|frequency|light|refraction|reflection|volcano|planet|solar\s+system|earth|tectonic|plate\s+tectonics|magma|lava|orbit|magnet|thermodynamics|water\s+cycle|weathering|erosion)\b/i,
      branches: ['Laws, Forces & Equations', 'Energy Transfer & Systems', 'Observations & Real Models'],
      conceptTerms: ['Force & Motion Laws', 'Conservation of Energy', 'Units & System Interactions'],
    },
    {
      id: 'math',
      label: 'Mathematics',
      emoji: '📐',
      rx: /\b(math|mathematics|mathmatics|algebra|geometry|calculus|trigonometry|sine|cosine|tangent|fraction|fractions|decimal|percent|equation|equations|quadratic|linear|triangle|pythagorean|slope|derivative|integral|logarithm|matrix|polynomial|probability|statistics|ratio)\b/i,
      branches: ['Theorems & Formulas', 'Solution Steps & Invariants', 'Worked Examples & Verification'],
      conceptTerms: ['Core Formula / Identity', 'Stepwise Solution Method', 'Domain & Boundary Checks'],
    },
    {
      id: 'history',
      label: 'History & Civics',
      emoji: '🏛️',
      rx: /\b(history|civilization|revolution|constitution|mesopotamia|egypt|rome|greece|renaissance|industrial|world\s+war|cold\s+war|democracy|monarchy|treaty|explorer|timeline|geography|economy|supply|demand|government|branches\s+of\s+government|empire|amendment)\b/i,
      branches: ['Chronology & Historical Context', 'Root Causes & Key Figures', 'Outcomes & Primary Evidence'],
      conceptTerms: ['Causal Drivers', 'Chronological Turning Points', 'Short & Long-Term Impact'],
    },
    {
      id: 'literature',
      label: 'Literature & Writing',
      emoji: '✍️',
      rx: /\b(essay|thesis|paragraph|outline|novel|chapter|poem|poetry|grammar|rhetoric|story|book\s+report|character|metaphor|simile|irony|imagery|literature|writing|reading|comprehension|persuasive)\b/i,
      branches: ['Thesis & Literary Argument', 'Devices, Tone & Structure', 'Textual Evidence & Revision'],
      conceptTerms: ['Central Claim / Theme', 'Literary Devices & Evidence', 'Organization & Coherence'],
    },
    {
      id: 'coding',
      label: 'Computer Science',
      emoji: '💻',
      rx: /\b(coding|programming|python|javascript|java|c\+\+|html|css|algorithm|algorithms|recursion|recursive|loop|function|variable|array|hash\s*map|binary\s*search|sorting|complexity|big\s*o|database|debug|software|api|robotics)\b/i,
      branches: ['Data Structures & Core Logic', 'Algorithmic Steps & Complexity', 'Edge Cases & Testing'],
      conceptTerms: ['Base State & Invariant', 'Time / Space Tradeoffs', 'Edge Cases & Assertions'],
    },
    {
      id: 'languages',
      label: 'World Languages',
      emoji: '🗣️',
      rx: /\b(spanish|french|german|latin|mandarin|japanese|korean|italian|vocabulary|vocab|conjugat|translate|pronunciation|tense|subjunctive|phrase)\b/i,
      branches: ['Core Vocabulary & Roots', 'Grammar & Verb Conjugation', 'Context & Usage Patterns'],
      conceptTerms: ['Stem & Pattern Recognition', 'Tense & Agreement Rules', 'Idiomatic Usage'],
    },
  ];

  // Curated factual micro-concept bank providing concrete testable Q&A for core school concepts.
  const FACTUAL_CONCEPT_BANK = [
    {
      rx: /\bmicro-?organisms?|microbes?|microbiology\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '🦠 CLASSIFICATION', q: 'What are the 5 major groups of microorganisms?', a: 'Bacteria, viruses, fungi (yeasts & molds), protozoa, and microscopic algae.' },
        { tag: '🔬 CELL COMPARISON', q: 'How do bacteria differ structurally from viruses?', a: 'Bacteria are single-celled living prokaryotes (no nucleus, reproduce independently via binary fission); viruses are acellular genetic particles that must hijack a living host cell to replicate.' },
        { tag: '🌱 ECOLOGICAL ROLES', q: 'Name two beneficial roles and one harmful role of microorganisms.', a: 'Beneficial: decomposing dead organic matter & recycling nitrogen; fermenting yogurt/bread or aiding gut digestion. Harmful: pathogens causing infections such as strep throat or influenza.' },
        { tag: '🧪 LAB CONTROL', q: 'How do antibiotics differ from vaccines when fighting microbial disease?', a: 'Antibiotics directly kill or inhibit living bacteria (ineffective against viruses), while vaccines train the immune system beforehand to recognize and neutralize specific pathogens.' },
      ],
    },
    {
      rx: /\bbacteria|prokaryote|eukaryote\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '🧫 CELL STRUCTURE', q: 'What distinguishes prokaryotic cells (like bacteria) from eukaryotic cells?', a: 'Prokaryotes lack a membrane-bound nucleus and organelles—their circular DNA floats in the nucleoid—whereas eukaryotes store linear DNA inside a true nucleus.' },
        { tag: '⚗️ REPRODUCTION', q: 'How do bacteria reproduce rapidly, and what limits growth?', a: 'Through asexual binary fission (one cell splits into two genetically identical clones), limited by nutrients, waste buildup, temperature, and competition.' },
      ],
    },
    {
      rx: /\bvirus|viruses\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '🧬 VIRAL STRUCTURE', q: 'What are the two universal structural components of every virus?', a: 'Genetic material (either DNA or RNA) enclosed inside a protective protein coat called a capsid.' },
        { tag: '🦠 REPLICATION', q: 'Why are antibiotics ineffective against viral illnesses?', a: 'Antibiotics target bacterial cell walls or bacterial ribosomes; viruses lack cell walls and metabolism because they use host cell machinery.' },
      ],
    },
    {
      rx: /\bfungi|fungus|yeast|mold\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '🍄 KINGDOM FUNGI', q: 'How do fungi obtain nutrients compared to plants?', a: 'Unlike photosynthetic plants, fungi are heterotrophic decomposers: they secrete digestive enzymes externally onto dead matter and absorb the broken-down nutrients.' },
      ],
    },
    {
      rx: /\bphotosynthesis|chloroplast|chlorophyll\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '☀️ EQUATION', q: 'What is the balanced chemical equation and purpose of photosynthesis?', a: '6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ (glucose) + 6O₂; plants convert solar energy into chemical energy inside chloroplasts.' },
        { tag: '🌿 TWO STAGES', q: 'Contrast light-dependent reactions with the Calvin cycle in photosynthesis.', a: 'Light reactions (in thylakoid membranes) split water to release O₂ and generate ATP/NADPH; the Calvin cycle (in the stroma) uses ATP/NADPH to fix CO₂ into glucose.' },
      ],
    },
    {
      rx: /\bcellular respiration|mitochondria|atp\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '🔋 ENERGY CONVERSION', q: 'Where does aerobic cellular respiration occur, and what are its inputs & outputs?', a: 'Glycolysis begins in the cytosol, while the Krebs cycle and electron transport chain occur in mitochondria: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ~36–38 ATP.' },
      ],
    },
    {
      rx: /\bmitosis|meiosis|cell division\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '🧬 CELL DIVISION', q: 'How do the products of mitosis differ from meiosis?', a: 'Mitosis produces 2 genetically identical diploid (2n) body cells for growth/repair; meiosis produces 4 genetically unique haploid (n) gametes through two divisions and crossing over.' },
      ],
    },
    {
      rx: /\bdna|rna|genetics|allele|mutation\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '🧬 BASE PAIRING', q: 'What are the base-pairing rules in DNA vs. RNA?', a: 'In DNA: Adenine pairs with Thymine (A-T) and Cytosine pairs with Guanine (C-G). In RNA: Uracil replaces Thymine (A-U).' },
      ],
    },
    {
      rx: /\bosmosis|diffusion|membrane\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '💧 TRANSPORT', q: 'Distinguish diffusion from osmosis across a selectively permeable membrane.', a: 'Diffusion moves solute molecules down a concentration gradient (high → low) without energy; osmosis is specifically the passive movement of water from high water potential to low water potential.' },
      ],
    },
    {
      rx: /\becosystem|food\s+web|trophic|ecology|symbiosis\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '🌿 ENERGY FLOW', q: 'Why does roughly only 10% of energy transfer to each higher trophic level?', a: 'Organisms consume ~90% of captured energy for cellular respiration, movement, growth, and heat loss, leaving ~10% stored in biomass for the next consumer.' },
      ],
    },
    {
      rx: /\bcovalent|ionic|bond|atom|proton|electron|molecule\b/i,
      subject: 'Chemistry',
      cards: [
        { tag: '⚗️ BONDING', q: 'How do ionic and covalent bonds differ in electron behavior?', a: 'Ionic bonds form when a metal transfers valence electrons to a nonmetal, creating oppositely charged ions; covalent bonds form when nonmetals share pairs of valence electrons.' },
        { tag: '⚛️ SUBATOMIC PARTICLES', q: 'What determines an atom’s identity (atomic number) vs. its chemical reactivity?', a: 'The number of protons in the nucleus defines the element (atomic number), whereas valence electrons in the outermost shell govern chemical bonding and reactivity.' },
      ],
    },
    {
      rx: /\bacid|acids|base|bases|ph\b/i,
      subject: 'Chemistry',
      cards: [
        { tag: '🧪 PH SCALE', q: 'How do acids and bases differ in H⁺ ion concentration and pH range?', a: 'Acids donate H⁺ (hydronium) ions and have pH < 7; bases accept H⁺ or release OH⁻ ions with pH > 7; pure water is neutral at pH 7 (each pH step = 10× concentration change).' },
      ],
    },
    {
      rx: /\bnewton|force|inertia|acceleration|momentum|gravity\b/i,
      subject: 'Physics & Earth/Space',
      cards: [
        { tag: '🔭 NEWTONIAN MECHANICS', q: 'State Newton’s Second Law and its SI units.', a: 'F = m × a (net force equals mass times acceleration): 1 Newton (N) = 1 kg·m/s²; net force directly accelerates mass in the direction of the force.' },
        { tag: '🪐 ACTION-REACTION', q: 'Why don’t action-reaction force pairs cancel out?', a: 'According to Newton’s Third Law, equal and opposite forces act on two different interacting objects, not on the same single body.' },
      ],
    },
    {
      rx: /\bcircuit|voltage|current|ohm|resistance\b/i,
      subject: 'Physics & Earth/Space',
      cards: [
        { tag: '⚡ OHM’S LAW', q: 'How are voltage, current, and resistance related in an electric circuit?', a: 'V = I × R (Voltage in Volts = Current in Amperes × Resistance in Ohms). In series circuits current stays constant; in parallel circuits voltage stays equal across branches.' },
      ],
    },
    {
      rx: /\bplate tectonics|volcano|magma|lava|earthquake\b/i,
      subject: 'Physics & Earth/Space',
      cards: [
        { tag: '🌋 GEODYNAMICS', q: 'What are the 3 types of tectonic plate boundaries and their typical landforms?', a: 'Divergent (plates pull apart forming rift valleys/mid-ocean ridges), Convergent (subduction trenches, mountains, volcanoes), and Transform (sliding faults like San Andreas causing earthquakes).' },
      ],
    },
    {
      rx: /\bpythagorean|triangle|right triangle\b/i,
      subject: 'Mathematics',
      cards: [
        { tag: '📐 THEOREM', q: 'What is the Pythagorean Theorem and when does it apply?', a: 'For any right triangle with legs a, b and hypotenuse c: a² + b² = c². Its converse proves a triangle is right-angled when this equality holds.' },
      ],
    },
    {
      rx: /\bquadratic|parabola|factoring|discriminant\b/i,
      subject: 'Mathematics',
      cards: [
        { tag: '📐 QUADRATIC FORMULA', q: 'State the Quadratic Formula and what the discriminant (b² − 4ac) tells you.', a: 'x = (−b ± √(b² − 4ac)) / (2a). If b² − 4ac > 0 → 2 real roots; = 0 → 1 repeated real root; < 0 → 2 complex conjugate roots.' },
      ],
    },
    {
      rx: /\btrigonometry|sine|cosine|tangent|soh\s*cah\s*toa\b/i,
      subject: 'Mathematics',
      cards: [
        { tag: '📐 RIGHT TRIANGLE RATIOS', q: 'Define sin(θ), cos(θ), and tan(θ) using SOH-CAH-TOA and the unit circle.', a: 'sin(θ) = Opposite/Hypotenuse (y-coord), cos(θ) = Adjacent/Hypotenuse (x-coord), tan(θ) = Opposite/Adjacent = sin(θ)/cos(θ).' },
      ],
    },
    {
      rx: /\bderivative|calculus|integral\b/i,
      subject: 'Mathematics',
      cards: [
        { tag: '📐 FUNDAMENTAL CONCEPTS', q: 'What geometric quantity does a derivative measure vs. a definite integral?', a: 'The derivative f′(x) measures instantaneous rate of change (tangent slope), whereas the definite integral ∫ₐᵇ f(x)dx computes signed net area accumulated under f(x).' },
      ],
    },
    {
      rx: /\brecursion|recursive|base case\b/i,
      subject: 'Computer Science',
      cards: [
        { tag: '💻 RECURSION INVARIANTS', q: 'What two mandatory parts must every valid recursive function contain?', a: '1) At least one base case that returns directly without recursing, and 2) a recursive step that moves inputs strictly closer to the base case to avoid stack overflow.' },
      ],
    },
    {
      rx: /\balgorithm|sorting|binary search|big\s*o|hash\s*map\b/i,
      subject: 'Computer Science',
      cards: [
        { tag: '💻 COMPLEXITY', q: 'Why does binary search achieve O(log n) time compared to linear search O(n)?', a: 'Binary search requires sorted input and eliminates half the remaining search space on every comparison (1,000,000 items take ≤ 20 steps).' },
      ],
    },
    {
      rx: /\bstoichiometry|molar\s+mass|chemical\s+equation|balancing\s+equations?\b/i,
      subject: 'Chemistry',
      cards: [
        { tag: '⚗️ STOICHIOMETRY', q: 'What are the 4 standard steps to solve any stoichiometry mass-to-mass problem?', a: '1. Write & balance the chemical equation.\n2. Convert given grams → moles (mass ÷ molar mass).\n3. Multiply by the mole ratio from balanced coefficients (target ÷ given).\n4. Convert target moles → grams (moles × target molar mass).' },
      ],
    },
    {
      rx: /\benzymes?|catalyst|activation\s+energy\b/i,
      subject: 'Biology & Life Science',
      cards: [
        { tag: '🧬 ENZYME ACTION', q: 'How do enzymes speed up chemical reactions without being consumed?', a: 'Enzymes bind specific substrates at their active site and lower activation energy; extreme heat or pH shifts can denature the active site shape.' },
      ],
    },
    {
      rx: /\bthermodynamics|entropy|conduction|convection|radiation|heat\s+transfer\b/i,
      subject: 'Physics & Earth/Space',
      cards: [
        { tag: '🔥 HEAT & THERMODYNAMICS', q: 'How do conduction, convection, and radiation differ in how heat transfers?', a: 'Conduction transfers heat via direct particle collisions in solids; convection circulates warmer/cooler fluids; radiation transmits infrared electromagnetic waves through empty space.' },
      ],
    },
    {
      rx: /\bslope|linear\s+equation|y\s*=\s*mx\s*\+\s*b\b/i,
      subject: 'Mathematics',
      cards: [
        { tag: '📐 LINEAR EQUATIONS', q: 'How do you find the slope and equation of a line from two points (x₁, y₁) and (x₂, y₂)?', a: '1. Compute slope m = (y₂ − y₁) / (x₂ − x₁).\n2. Substitute m and one point into y = mx + b (or point-slope y − y₁ = m(x − x₁)) to solve for y-intercept b.' },
      ],
    },
    {
      rx: /\bfractions?|decimals?|percentages?|ratios?\b/i,
      subject: 'Mathematics',
      cards: [
        { tag: '📐 CONVERSIONS', q: 'How do you convert reliably between fractions, decimals, and percentages?', a: 'Fraction → Decimal: divide numerator ÷ denominator. Decimal → Percent: multiply by 100 (shift decimal 2 places right). Percent → Fraction: place over 100 and simplify.' },
      ],
    },
    {
      rx: /\bclimate\s+change|greenhouse\s+effect|carbon\s+cycle\b/i,
      subject: 'Earth & Environmental Science',
      cards: [
        { tag: '🌍 GREENHOUSE EFFECT', q: 'How do greenhouse gases warm Earth’s atmosphere?', a: 'Shortwave sunlight passes through the atmosphere to warm Earth’s surface, while CO₂, CH₄, and H₂O vapor absorb and re-emit outgoing longwave infrared heat.' },
      ],
    },
    {
      rx: /\bfrench revolution|american revolution|industrial revolution|constitution|democracy\b/i,
      subject: 'History & Civics',
      cards: [
        { tag: '🏛️ HISTORICAL DRIVERS', q: 'Compare major structural causes of modern revolutions & constitutional government.', a: 'Financial crises, unequal taxation without representation, Enlightenment ideas (popular sovereignty & natural rights), and separation of powers into legislative, executive, and judicial checks.' },
      ],
    },
  ];

  // Discipline-level factual anchors for truly unseen topics not yet in FACTUAL_CONCEPT_BANK
  const SUBJECT_FACTUAL_CARDS = {
    biology: (topic) => [
      {
        tag: '🧬 STRUCTURE & FUNCTION',
        q: `What biological principle links structure to function when analyzing ${topic}?`,
        a: `In biology, microscopic shape, membrane compartmentalization, and specialized molecules (proteins/enzymes) determine what biochemical role ${topic} performs inside cells or organisms.`,
      },
      {
        tag: '🌱 ORGANIZATION LEVELS',
        q: `Trace ${topic} across biological levels of organization.`,
        a: `Molecules → Organelles → Cells → Tissues → Organs → Organism → Population/Ecosystem; properties at each higher scale emerge from interactions below.`,
      },
    ],
    chemistry: (topic) => [
      {
        tag: '⚗️ CONSERVATION & VALENCE',
        q: `Which fundamental law governs every chemical process in ${topic}?`,
        a: `Law of Conservation of Mass & Charge: atoms and total electric charge are conserved across reactions; valence electron interactions drive bond breaking and formation.`,
      },
    ],
    physics_space: (topic) => [
      {
        tag: '🔭 CONSERVATION LAWS',
        q: `How do conservation laws simplify analysis of systems in ${topic}?`,
        a: `Total energy and momentum remain constant in isolated systems (ΔE = W), allowing before/after states to be solved with SI units (kg, m, s, N, J) even when intermediate paths are complex.`,
      },
    ],
    math: (topic) => [
      {
        tag: '📐 MATHEMATICAL VERIFICATION',
        q: `What invariant checks prevent algebraic mistakes when solving ${topic}?`,
        a: `Track domain restrictions (zero denominators, negative square roots), apply inverse operations identically to both sides, and substitute solutions back into the original equation.`,
      },
    ],
    history: (topic) => [
      {
        tag: '🏛️ HISTORICAL CAUSATION',
        q: `How do historians distinguish immediate triggers from long-term causes in ${topic}?`,
        a: `Long-term causes span social, economic, and political structures built over decades; triggers spark immediate events whose consequences are verified via primary vs. secondary sources.`,
      },
    ],
    literature: (topic) => [
      {
        tag: '✍️ RHETORICAL STRUCTURE',
        q: `What separates strong analytical writing from plot summary when studying ${topic}?`,
        a: `Analytical paragraphs pair an arguable claim with specific textual quotation and explain how literary choices (diction, imagery, structure) advance the author’s theme.`,
      },
    ],
    coding: (topic) => [
      {
        tag: '💻 CORRECTNESS & EDGE CASES',
        q: `What boundary conditions should be verified for implementations involving ${topic}?`,
        a: `Test empty inputs, size-1 inputs, duplicate values, boundary indices, and Big-O time/space scaling under worst-case input size.`,
      },
    ],
    languages: (topic) => [
      {
        tag: '🗣️ MORPHOLOGY & SYNTAX',
        q: `What two grammar axes must agree in target-language sentences about ${topic}?`,
        a: `Subject-verb person/tense conjugation and noun/adjective gender-number agreement, reinforced through active recall translation both ways.`,
      },
    ],
  };

  function detectSubjectProfile(rawText, actions, keywords) {
    const corpus = `${rawText || ''} ${(actions || []).map((a) => a.title).join(' ')} ${(keywords || []).join(' ')}`;
    let bestProf = null;
    let bestHits = 0;
    for (const prof of SUBJECT_PROFILES) {
      const globalRx = new RegExp(prof.rx.source, 'gi');
      const matches = corpus.match(globalRx);
      const uniqueHits = matches ? new Set(matches.map((m) => m.toLowerCase())).size : 0;
      if (uniqueHits > bestHits) {
        bestHits = uniqueHits;
        bestProf = prof;
      }
    }
    if (bestProf) return bestProf;
    return {
      id: 'general',
      label: actions?.[0]?.theme?.label || 'Focused Study',
      emoji: '🧠',
      branches: ['Core Concepts', 'Action Plan & Milestones', 'Review & Key Evidence'],
      conceptTerms: ['Core Definition', 'Key Mechanism', 'Practical Application'],
    };
  }

  function extractAcademicTopic(rawText, actions, keywords) {
    const cleanTopic = (candidate) => {
      if (!candidate) return '';
      const beforeClause = String(candidate)
        .split(/(?:,|\b(?:for\s+\d|tomorrow\b|today\b|tonight\b|every\b|on\s+(?:mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|\band\s+(?:also|then|study|studying|solve|solving|practice|practicing|review|reviewing|read|reading|write|writing|submit|remind|finish|complete|attend|make|build|work|\d+)))/i)[0];
      let t = global.MindfluxCore?.cleanTaskTitle
        ? global.MindfluxCore.cleanTaskTitle(beforeClause, { asProject: true })
        : String(beforeClause);
      t = t
        .replace(/^(?:study|studying|learn|learning|review|reviewing|practice|practicing|read|reading|write|writing|solve|solving|complete|completing|finish|finishing|attend|attending|prepare|preparing|work\s+on|chapter\s+on|notes\s+on|quiz\s+on|test\s+on|exam\s+on|project\s+on|project\s+about)\s+/i, '')
        .replace(/\b(?:study\s+session|practice\s+session|review\s+session|homework|assignment)\b/gi, '')
        .replace(/^(?:on|for|about|of|the|a|an|my)\s+/i, '')
        .replace(/\s+(?:on|for|about|of)$/i, '')
        .replace(/[.,;:!?]+$/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!t || /^(?:minutes?|mins?|hours?|hrs?|studio|session|today|tomorrow|yesterday|daily|weekly)$/i.test(t)) return '';
      // Title Case meaningful words while preserving short lowercase prepositions in middle
      const small = new Set(['of', 'and', 'in', 'on', 'the', 'to', 'for', 'a', 'an']);
      const formatted = t.split(/\s+/).map((w, idx) => {
        if (idx > 0 && small.has(w.toLowerCase())) return w.toLowerCase();
        if (/^(?:DNA|RNA|ATP|PH|WWII|CSS|HTML|SQL|API)$/i.test(w)) return w.toUpperCase();
        return w.charAt(0).toUpperCase() + w.slice(1);
      }).join(' ');
      return formatted.length > 34 ? `${formatted.slice(0, 31).trim()}...` : formatted;
    };

    // 1. Check explicit study/topic phrase patterns in raw text
    const lines = String(rawText || '').split(/[\n.!?;]+/).map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const m = line.match(/\b(?:studying|study|learn|learning|review|reviewing|practice|practicing|notes\s+on|chapter\s+on|quiz\s+on|test\s+on|exam\s+on|report\s+on|project\s+(?:on|about)|topic\s*:)\s+(.+)/i);
      if (m && m[1]) {
        const picked = cleanTopic(m[1]);
        if (picked && picked.length >= 3) return picked;
      }
      const prefixTopic = line.match(/^([a-z][a-z\s-]{2,32}?)\s+(?:study\s+session|review|practice|homework|project|lab|exam|quiz|test)\b/i);
      if (prefixTopic && prefixTopic[1]) {
        const picked = cleanTopic(prefixTopic[1]);
        if (picked && picked.length >= 3) return picked;
      }
    }

    // 2. Score action candidates & keywords cleanly
    const richAction = (actions || []).find((a) => a.theme?.id === 'BUILD') || (actions || [])[0];
    if (richAction) {
      const fromAct = cleanTopic(richAction.title);
      if (fromAct && fromAct.length >= 4) return fromAct;
    }

    if (Array.isArray(keywords) && keywords.length) {
      const top = cleanTopic(keywords[0]);
      if (top) return top;
    }
    return 'Study Plan';
  }

  function extractPromptFactualCards(rawText, subject, catId) {
    const cards = [];
    const text = String(rawText || '');
    const sentences = text.split(/[\n.!?;]+/).map((s) => s.trim()).filter((s) => s.length >= 6);

    for (const s of sentences) {
      // Pattern A: Definition / Identity ("Prokaryotes are single-celled organisms without a nucleus")
      const defMatch = s.match(/^([A-Z0-9][^,:;]{2,42}?)\s+(?:is|are|means|refers to)\s+([^]{6,160})$/i);
      if (defMatch && !/^(?:i|we|you|today|tomorrow|there|this|it)\b/i.test(defMatch[1].trim())) {
        const term = cleanGrammarAndCase(defMatch[1]);
        const def = defMatch[2].trim().replace(/[.,;]+$/, '');
        cards.push({
          emoji: subject.emoji || '📘',
          catId,
          frontTag: `📘 DEFINITION · ${subject.label}`,
          frontText: `What is/are ${term}?`,
          backTag: '✅ FACTUAL ANSWER',
          backText: `${term}: ${def.charAt(0).toUpperCase() + def.slice(1)}.`,
        });
        continue;
      }
      // Pattern B: Inclusion / Examples ("Types of microorganisms include bacteria, viruses, fungi")
      const incMatch = s.match(/^([^]{4,55}?)\s+(?:includes?|consists? of|contains?)\s+([^]{6,150})$/i);
      if (incMatch) {
        const lhs = cleanGrammarAndCase(incMatch[1]);
        cards.push({
          emoji: subject.emoji || '🧪',
          catId,
          frontTag: `🧩 COMPONENTS · ${subject.label}`,
          frontText: `What does ${lhs} include or consist of?`,
          backTag: '✅ FACTUAL ANSWER',
          backText: `${lhs} includes ${incMatch[2].trim().replace(/[.]+$/, '')}.`,
        });
        continue;
      }
      // Pattern C: Formula ("F = m * a", "pH = -log[H+]")
      const eqMatch = s.match(/^([A-Za-z0-9_()\s]{1,28}\s*=\s*[^=]{2,48})$/);
      if (eqMatch) {
        const eq = eqMatch[1].trim();
        const lhs = eq.split('=')[0].trim();
        cards.push({
          emoji: '📐',
          catId,
          frontTag: `📐 FORMULA · ${subject.label}`,
          frontText: `State the equation for ${lhs}.`,
          backTag: '✅ EQUATION',
          backText: eq,
        });
        continue;
      }
      // Pattern D: Causal / Process statement ("Endothermic reactions absorb heat energy from surroundings")
      const procMatch = s.match(/^([A-Z0-9][^,:;]{2,44}?)\s+(absorbs?|releases?|converts?|produces?|transfers?|causes?|forms?|requires?|creates?|generates?|prevents?|reduces?|increases?|regulates?|catalyzes?|breaks? down)\s+([^]{6,160})$/i);
      if (procMatch && !/^(?:i|we|you|today|tomorrow|please)\b/i.test(procMatch[1].trim())) {
        const subj = cleanGrammarAndCase(procMatch[1]);
        cards.push({
          emoji: subject.emoji || '🔬',
          catId,
          frontTag: `🔬 MECHANISM · ${subject.label}`,
          frontText: `How does ${subj} act in this process?`,
          backTag: '✅ FACTUAL ANSWER',
          backText: `${subj} ${procMatch[2].toLowerCase()} ${procMatch[3].trim().replace(/[.]+$/, '')}.`,
        });
      }
    }
    return cards;
  }

  function buildTaskMethodFlashcard(action, subject, topicTitle) {
    const cleanTitle = cleanGrammarAndCase(action?.title || topicTitle || 'Complete task');
    const raw = String(action?.raw || cleanTitle);
    const lower = `${cleanTitle} ${raw}`.toLowerCase();
    const catId = action?.theme?.id || 'BUILD';
    const subjLabel = subject?.label || 'Study Guide';
    const qBase = cleanTitle.charAt(0).toLowerCase() + cleanTitle.slice(1);

    let steps = [];
    if (/\b(?:stoichiometry|molar|balancing|titration|chemical)\b/.test(lower)) {
      steps = [
        'Write and balance the full chemical equation with state symbols.',
        'Convert given mass or volume to moles (moles = mass ÷ molar mass).',
        'Apply the mole-to-mole coefficient ratio (moles wanted ÷ moles given).',
        'Convert resulting moles into grams, liters, or molarity and verify sig figs.',
      ];
    } else if (/\b(?:quadratic|algebra|equation|solve|trigonometry|calculus|derivative|integral|geometry|pythagorean|fraction|ratio|math|problems?)\b/.test(lower)) {
      steps = [
        'Write down given quantities, unknowns, and the governing theorem or formula.',
        'Simplify expressions cleanly and apply inverse operations equally to both sides.',
        'Solve carefully checking signs, order of operations, and domain restrictions.',
        'Substitute your final value back into the original problem with correct units.',
      ];
    } else if (/\b(?:essay|report|write|writing|draft|outline|paragraph|thesis|story|summary)\b/.test(lower)) {
      steps = [
        'Write a clear 1-sentence thesis stating your central claim or answer.',
        'Group 2–3 supporting points—each pairing evidence/quote with explicit reasoning.',
        'Draft intro context, body paragraphs, and a conclusion tying evidence to the thesis.',
        'Revise for clear transitions, grammar accuracy, and prompt requirements.',
      ];
    } else if (/\b(?:model|volcano|build|create|make|poster|slides|presentation|diagram|craft|draw|sketch|design|project)\b/.test(lower)) {
      steps = [
        'Sketch a quick labeled layout showing all required parts and key concepts.',
        'Gather materials or slide data and assemble the core base structure first.',
        'Add clear visual labels, captions, or cause-and-effect arrows explaining how it works.',
        'Check against rubric items and test or rehearse a 60-second walkthrough.',
      ];
    } else if (/\b(?:code|program|python|javascript|debug|function|algorithm|recursion|sort|array|app|robotics)\b/.test(lower)) {
      steps = [
        'Define exact inputs, return types, and boundary/edge constraints.',
        'Trace the logic on 1 normal case and 1 empty/boundary input before coding.',
        'Implement cleanly in small functions without duplicating state logic.',
        'Run tests covering normal inputs, invalid values, and boundary cases.',
      ];
    } else if (/\b(?:spanish|french|german|latin|mandarin|japanese|vocab|vocabulary|conjugat|translate)\b/.test(lower)) {
      steps = [
        'Separate each word into its root/stem and tense, gender, or number ending.',
        'Write out key conjugations or meanings without looking, then check mistakes.',
        'Build 3 original sentences using the target vocabulary/tense aloud.',
      ];
    } else if (/\b(?:lab|experiment|microscope|physics|biology|chemistry|circuit|hypothesis|data)\b/.test(lower)) {
      steps = [
        'State the scientific question, hypothesis, independent/dependent variables, and controls.',
        'Follow procedural steps safely and record raw measurements with exact SI units.',
        'Analyze trends or equations linking your observations back to the underlying principle.',
      ];
    } else if (/\b(?:study|review|memorize|learn|read|chapters?|flashcards?|quiz|test|exam|midterm|final)\b/.test(lower)) {
      const domainFocus = (subject?.conceptTerms && subject.conceptTerms.length)
        ? ` (${subject.conceptTerms.join(', ')})`
        : '';
      steps = [
        `Write down everything you recall about ${topicTitle || qBase}${domainFocus} before opening notes.`,
        'Fill missing gaps directly from your study notes, diagrams, or definitions.',
        'Test yourself with contrast questions (e.g., how related terms or causes differ).',
        'Work 2–3 practice problems or explain the concept aloud from memory.',
      ];
    } else if (/\b(?:practice|rehearsal|violin|piano|guitar|music|soccer|basketball|swim|sport)\b/.test(lower)) {
      steps = [
        'Spend 5 minutes warming up fundamentals slowly with clean form or pitch.',
        'Isolate the hardest section/drill and repeat cleanly 3 times before full speed.',
        'Run through at full tempo and note 1 concrete detail to refine next session.',
      ];
    } else if (/\b(?:submit|turn in|email|call|send|attend|appointment|dentist|doctor|pack|clean|buy|feed)\b/.test(lower)) {
      steps = [
        'Gather all required files, supplies, or details ahead of time.',
        `Execute "${cleanTitle}" completely without partial steps left undone.`,
        'Double-check confirmation, calendar/location accuracy, or final handoff.',
      ];
    } else {
      steps = [
        `Break "${cleanTitle}" into 2–3 concrete physical or digital deliverables.`,
        'Finish the core milestone first without multitasking.',
        'Verify the output works completely and mark done.',
      ];
    }

    return {
      id: uid('fc'),
      emoji: action?.emoji || subject?.emoji || '📋',
      catId,
      cardKind: 'method',
      frontTag: `🛠️ METHOD • ${subjLabel}`,
      frontText: `How do you complete: ${qBase}?`,
      backTag: '📋 STEP-BY-STEP METHOD',
      backText: steps.map((st, idx) => `${idx + 1}. ${st}`).join('\n'),
    };
  }

  function buildAcademicFlashcards(result, rawText) {
    const subject = result.subjectProfile || detectSubjectProfile(rawText, result.actions, result.keywords);
    const topicTitle = result.academicTopic || extractAcademicTopic(rawText, result.actions, result.keywords);
    const primaryCat = result.themes?.[0]?.id || 'BUILD';
    const corpus = `${rawText || ''} ${(result.actions || []).map((a) => a.title).join(' ')} ${topicTitle}`;
    const deck = [];
    const seenFront = new Set();

    const pushCard = (c) => {
      const k = String(c.frontText || '').toLowerCase().trim();
      if (!k || seenFront.has(k)) return;
      seenFront.add(k);
      deck.push({ id: c.id || uid('fc'), ...c });
    };

    // Layer 1: Factual definitions, components, formulas & processes from user notes
    extractPromptFactualCards(rawText, subject, primaryCat).forEach((fc) => pushCard({ ...fc, cardKind: 'fact' }));

    // Layer 2: Curated factual concept Q&A with real answers
    for (const bankEntry of FACTUAL_CONCEPT_BANK) {
      if (bankEntry.rx.test(corpus)) {
        bankEntry.cards.forEach((fc) => {
          pushCard({
            emoji: subject.emoji || '📚',
            catId: primaryCat,
            cardKind: 'fact',
            frontTag: `${fc.tag} · ${bankEntry.subject}`,
            frontText: fc.q,
            backTag: '✅ ANSWER',
            backText: fc.a,
          });
        });
      }
    }

    // Layer 3: Discipline-level factual Q&A cards when fewer than 2 concept cards matched
    if (deck.length < 2) {
      const genFn = SUBJECT_FACTUAL_CARDS[subject.id];
      if (typeof genFn === 'function') {
        genFn(topicTitle).forEach((fc) => {
          pushCard({
            emoji: subject.emoji || '📚',
            catId: primaryCat,
            cardKind: 'fact',
            frontTag: `${fc.tag} · ${subject.label}`,
            frontText: fc.q,
            backTag: '✅ KEY PRINCIPLE & ANSWER',
            backText: fc.a,
          });
        });
      }
    }

    // Layer 4: Step-by-step Method cards for the user's specific actionable tasks
    (result.actions || []).slice(0, 4).forEach((a) => {
      const actionSubject = detectSubjectProfile(`${a.title} ${a.raw || ''}`, [a], []);
      pushCard(buildTaskMethodFlashcard(a, actionSubject.id !== 'general' ? actionSubject : subject, topicTitle));
    });

    // Layer 5: Open questions matched against factual knowledge or answered with concrete investigation steps
    (result.parking || []).forEach((q) => {
      const qClean = cleanGrammarAndCase(q.title);
      const qText = qClean.endsWith('?') ? qClean : `${qClean}?`;
      const matchingBank = FACTUAL_CONCEPT_BANK.find((b) => b.rx.test(qText));
      const matchedAnswer = matchingBank?.cards?.[0]?.a;
      pushCard({
        emoji: '❓',
        catId: q.theme?.id || primaryCat,
        cardKind: matchedAnswer ? 'fact' : 'method',
        frontTag: `❓ STUDY QUESTION · ${subject.label}`,
        frontText: qText,
        backTag: matchedAnswer ? '✅ ANSWER' : '📋 HOW TO ANSWER',
        backText: matchedAnswer || [
          `1. Define the main term or subject asked in "${qClean.replace(/\?$/, '')}".`,
          `2. Check the exact formula, causal rule, or materials list needed for ${topicTitle}.`,
          '3. Verify the concrete answer using class notes or test observations before proceeding.',
        ].join('\n'),
      });
    });

    return deck.slice(0, 12);
  }

  function estimateStudySession(rawText, actions, flashcards, subject) {
    const explicitMissions = (actions || []).filter((a) => a.durationMinutes > 0);
    const totalExplicit = explicitMissions.reduce((sum, a) => sum + a.durationMinutes, 0);
    if (explicitMissions.length > 0) {
      return {
        recommendedMinutes: explicitMissions[0].durationMinutes,
        totalPlannedMinutes: totalExplicit,
        timedMissionCount: explicitMissions.length,
        focusStyle: explicitMissions.length > 1
          ? `${explicitMissions.length} Timed Missions (${totalExplicit}m total planned)`
          : `${explicitMissions[0].durationMinutes}-Min Focused Study Block`,
        subjectLabel: `${subject.emoji} ${subject.label}`,
        cardCount: (flashcards || []).length,
      };
    }

    const lower = `${rawText || ''} ${(actions || []).map((a) => a.title).join(' ')}`.toLowerCase();
    const count = (actions || []).length;
    let recommendedMinutes = 15;
    let focusStyle = 'Focused Study Sprint';

    if (/\b(exam|midterm|final|big project|research paper|model|presentation)\b/.test(lower) || count >= 5) {
      recommendedMinutes = 25;
      focusStyle = 'Deep Pomodoro Study Block (25m focus + 5m recall break)';
    } else if (/\b(essay|lab|chapters?|biology|microorganisms|chemistry|physics|calculus|algebra|history)\b/.test(lower) || count >= 3) {
      recommendedMinutes = 20;
      focusStyle = 'Active Recall + Practice Block';
    } else if (/\b(flashcard|vocab|quiz|quick review)\b/.test(lower) || count <= 1) {
      recommendedMinutes = 10;
      focusStyle = 'Quick Active-Recall Drill';
    }

    return {
      recommendedMinutes,
      totalPlannedMinutes: recommendedMinutes,
      timedMissionCount: 0,
      focusStyle,
      subjectLabel: `${subject.emoji} ${subject.label}`,
      cardCount: (flashcards || []).length,
    };
  }

  function derivePrimaryProjectName(rawText, result) {
    const kws = result?.keywords || [];
    const actions = result?.actions || [];
    const topic = extractAcademicTopic(rawText, actions, kws);
    if (topic && topic !== 'Study Plan') return topic;

    const cleanFirst = global.MindfluxCore?.cleanTaskTitle
      ? global.MindfluxCore.cleanTaskTitle(String(rawText || '').split(/[\n.!?;]+/)[0] || '', { asProject: true })
      : '';
    if (cleanFirst && cleanFirst.length >= 4) {
      return cleanFirst.length > 34 ? `${cleanFirst.slice(0, 31).trim()}...` : cleanFirst;
    }
    return 'Study Project';
  }

  /**
   * Build subject-specific Mindmap nodes & edges from synthesis result
   */
  function buildMindmap(result, rawText = '') {
    const subject = result.subjectProfile || detectSubjectProfile(rawText, result.actions, result.keywords);
    const topicTitle = result.academicTopic || extractAcademicTopic(rawText, result.actions, result.keywords);
    const subjectShort = subject.label.split('&')[0].trim();
    const rootTitle = (topicTitle && topicTitle.toLowerCase() !== subjectShort.toLowerCase() && subject.id !== 'general')
      ? `${subject.emoji} ${topicTitle} (${subjectShort})`
      : `${subject.emoji} ${topicTitle}`;

    const nodes = [
      {
        id: 'root',
        parentId: null,
        kind: 'ROOT',
        categoryId: 'BUILD',
        title: rootTitle,
        x: 420,
        y: 24,
      },
    ];

    const branchTitles = subject.branches || ['Core Concepts', 'Tasks & Deliverables', 'Key Recall'];
    const actionsByTheme = result.actions || [];
    const conceptChildren = [];
    (result.flashcards || []).slice(0, 3).forEach((fc, i) => {
      conceptChildren.push({
        id: `mm_fc_${i}`,
        kind: 'FACT',
        title: `${fc.frontText.slice(0, 58)}${fc.frontText.length > 58 ? '…' : ''}`,
        categoryId: fc.catId || 'BUILD',
      });
    });
    if (!conceptChildren.length) {
      (result.keywords || []).slice(0, 3).forEach((kw, i) => {
        conceptChildren.push({
          id: `mm_kw_${i}`,
          kind: 'CONCEPT',
          title: kw.charAt(0).toUpperCase() + kw.slice(1),
          categoryId: 'BUILD',
        });
      });
    }

    const branchGroups = [
      {
        id: 'theme_CORE',
        categoryId: 'BUILD',
        title: `${subject.emoji} ${branchTitles[0]}`,
        children: conceptChildren,
      },
      {
        id: 'theme_STEPS',
        categoryId: actionsByTheme[0]?.theme?.id || 'CONTENT',
        title: `🛠️ ${branchTitles[1]}`,
        children: actionsByTheme.slice(0, 4).map((a) => ({
          id: `mm_${a.id}`,
          kind: a.durationMinutes ? `⏱️ ${a.durationMinutes}M` : 'MISSION',
          title: a.title,
          categoryId: a.theme?.id || 'BUILD',
        })),
      },
      {
        id: 'theme_RECALL',
        categoryId: 'LIFE',
        title: `🧠 ${branchTitles[2]}`,
        children: [
          ...(result.parking || []).slice(0, 2).map((p) => ({
            id: `mm_${p.id}`,
            kind: 'QUESTION',
            title: p.title,
            categoryId: p.theme?.id || 'IDEA',
          })),
          ...(result.flashcards || []).slice(0, 2).map((fc, i) => ({
            id: `mm_ans_${i}`,
            kind: 'ANSWER',
            title: `${fc.backText.slice(0, 62)}${fc.backText.length > 62 ? '…' : ''}`,
            categoryId: fc.catId || 'LIFE',
          })),
        ],
      },
    ].filter((g) => g.children.length > 0);

    if (!branchGroups.length) {
      branchGroups.push({
        id: 'theme_BUILD',
        categoryId: 'BUILD',
        title: `${subject.emoji} ${topicTitle}`,
        children: [{ id: 'mm_seed', kind: 'TOPIC', title: topicTitle, categoryId: 'BUILD' }],
      });
    }

    const colWidth = 258;
    const totalW = branchGroups.length * colWidth;
    nodes[0].x = Math.max(24, Math.round(totalW / 2 - 122));
    nodes[0].y = 24;

    branchGroups.forEach((grp, gIdx) => {
      const gx = 24 + gIdx * colWidth;
      nodes.push({
        id: grp.id,
        parentId: 'root',
        kind: 'BRANCH',
        categoryId: grp.categoryId,
        title: grp.title,
        x: gx,
        y: 175,
      });

      grp.children.slice(0, 4).forEach((child, cIdx) => {
        nodes.push({
          id: child.id,
          parentId: grp.id,
          kind: child.kind,
          categoryId: child.categoryId,
          title: child.title,
          x: gx,
          y: 315 + cIdx * 185,
        });
      });
    });

    return nodes;
  }

  /**
   * Build Flowchart process steps from synthesis result
   */
  function buildFlowchart(result) {
    const steps = [];
    const topic = result.keywords[0] || 'brain dump';

    steps.push({
      id: uid('flow'),
      shape: 'pill',
      role: 'TRIGGER',
      categoryId: 'IDEA',
      title: `Raw ${topic} captured`,
    });

    if (result.parking[0]) {
      steps.push({
        id: uid('flow'),
        shape: 'decision',
        role: 'DECISION GATE',
        categoryId: result.parking[0].theme.id,
        title: result.parking[0].title,
      });
    } else {
      steps.push({
        id: uid('flow'),
        shape: 'decision',
        role: 'FILTER',
        categoryId: 'BUILD',
        title: 'Quick win (<5m) or Deep focus?',
      });
    }

    result.actions.slice(0, 4).forEach((a, idx) => {
      steps.push({
        id: uid('flow'),
        shape: 'step',
        role: `STEP 0${idx + 1}`,
        categoryId: a.theme.id,
        title: a.title,
      });
    });

    steps.push({
      id: uid('flow'),
      shape: 'pill',
      role: 'OUTCOME',
      categoryId: 'LIFE',
      title: result.hooks[0] ? `Ship: "${result.hooks[0].title.slice(0, 44)}${result.hooks[0].title.length > 44 ? '…' : ''}"` : 'Clear desk & celebrate win!',
    });

    return steps;
  }

  function extractCleanReminderTitle(title, timeCue) {
    let clean = stripActionFluff(title);
    if (timeCue) {
      const escCue = timeCue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const strippedCue = clean
        .replace(new RegExp(`\\s*(?:by|at|on|before|for|until|around)?\\s*\\b${escCue}\\b\\s*`, 'i'), ' ')
        .trim();
      if (strippedCue.length >= 4) clean = strippedCue;
    }
    clean = cleanGrammarAndCase(clean);
    if (clean.length > 72) {
      clean = `${clean.slice(0, 69).trim()}…`;
    }
    return clean;
  }

  function inferSuggestedMinutes(text, timeCue) {
    if (global.MindfluxCore?.parseDateTimeInput) {
      const parsed = global.MindfluxCore.parseDateTimeInput(`${text || ''} ${timeCue || ''}`, new Date());
      if (parsed.ok && parsed.dueAt) {
        const mins = Math.round((new Date(parsed.dueAt).getTime() - Date.now()) / 60000);
        if (mins > 0) return Math.max(5, mins);
      }
    }
    const lower = text.toLowerCase();
    const clockMatch = (timeCue || lower).match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
    if (clockMatch) {
      let hr = Number(clockMatch[1]) % 12;
      if (clockMatch[3].toLowerCase() === 'pm') hr += 12;
      const min = Number(clockMatch[2] || 0);
      const now = new Date();
      const target = new Date(now);
      target.setHours(hr, min, 0, 0);
      if (lower.includes('tomorrow') || target.getTime() <= now.getTime() + 60000) {
        target.setDate(target.getDate() + 1);
      }
      return Math.max(5, Math.round((target.getTime() - now.getTime()) / 60000));
    }
    const inMinMatch = lower.match(/\bin\s+(\d{1,3})\s*(?:mins?|minutes?)\b/);
    if (inMinMatch) return Math.max(5, Number(inMinMatch[1]));
    const inHrMatch = lower.match(/\bin\s+(\d{1,2})\s*(?:hrs?|hours?)\b/);
    if (inHrMatch) return Math.max(15, Number(inHrMatch[1]) * 60);
    if (lower.includes('tomorrow') || lower.includes('morning')) return 720;
    if (lower.includes('tonight')) return 180;
    return 30;
  }

  function formatLocalDateKey(d) {
    if (global.MindfluxCore?.toLocalDateKey) {
      return global.MindfluxCore.toLocalDateKey(d);
    }
    if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.trim())) return d.trim();
    const dt = d instanceof Date ? d : new Date(d);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function inferSuggestedDateKey(text, timeCue) {
    if (global.MindfluxCore?.parseDateTimeInput) {
      const parsed = global.MindfluxCore.parseDateTimeInput(`${text || ''} ${timeCue || ''}`, new Date());
      if (parsed.ok && parsed.dateKey) return parsed.dateKey;
    }
    const lower = `${text || ''} ${timeCue || ''}`.toLowerCase();
    const now = new Date();
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const slash = lower.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
    if (slash) {
      const mo = Math.max(1, Math.min(12, Number(slash[1]))) - 1;
      const dy = Math.max(1, Math.min(31, Number(slash[2])));
      let yr = slash[3] ? Number(slash[3]) : base.getFullYear();
      if (yr < 100) yr += 2000;
      const cand = new Date(yr, mo, dy);
      if (!slash[3] && cand < base) cand.setFullYear(yr + 1);
      return formatLocalDateKey(cand);
    }

    const months = { jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3, may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7, sep: 8, sept: 8, september: 8, oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11 };
    const monMatch = lower.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})\b/);
    if (monMatch && monMatch[1] in months) {
      const mo = months[monMatch[1]];
      const dy = Math.max(1, Math.min(31, Number(monMatch[2])));
      const cand = new Date(base.getFullYear(), mo, dy);
      if (cand < base) cand.setFullYear(base.getFullYear() + 1);
      return formatLocalDateKey(cand);
    }

    if (/\btomorrow\b/.test(lower)) {
      base.setDate(base.getDate() + 1);
      return formatLocalDateKey(base);
    }
    if (/\bnext week\b/.test(lower)) {
      base.setDate(base.getDate() + 7);
      return formatLocalDateKey(base);
    }
    if (/\bweekend\b/.test(lower)) {
      const diff = (6 - base.getDay() + 7) % 7 || 7;
      base.setDate(base.getDate() + diff);
      return formatLocalDateKey(base);
    }

    const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    for (let i = 0; i < weekdays.length; i += 1) {
      if (new RegExp(`\\b${weekdays[i]}\\b`).test(lower)) {
        let diff = (i - base.getDay() + 7) % 7;
        if (diff === 0 && /\bnext\b/.test(lower)) diff = 7;
        base.setDate(base.getDate() + diff);
        return formatLocalDateKey(base);
      }
    }

    return formatLocalDateKey(base);
  }

  function detectTimePlaceThingPrompts(actions) {
    const timeRe = /\b(today|tonight|tomorrow|noon|morning|evening|afternoon|monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend|next week|(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|in\s+\d+\s*(?:mins?|minutes?|hrs?|hours?)|\d{1,2}(?::\d{2})?\s?(?:am|pm)|before\s+\w+)\b/i;
    const placeRe = /\b(at\s+(?:the\s+)?(?![0-9]{1,2}(?::[0-9]{2})?\s?(?:am|pm)\b|noon\b|midnight\b|night\b)[a-z][a-z0-9\s-]{2,18}|dentist|doctor|gym|office|studio|airport|station|cafe|coffee shop|store|clinic|library|school|home)\b/i;
    const thingRe = /\b(buy|book|bring|pack|pick up|order|tickets?|espresso|groceries|invoice|figma|keys|laptop|photos|chair)\b/i;

    const prompts = [];
    for (const action of actions) {
      const text = `${action.title} ${action.raw}`;
      const timeCue = text.match(timeRe)?.[0] || null;
      const placeCue = text.match(placeRe)?.[0] || null;
      const thingCue = text.match(thingRe)?.[0] || null;

      if (!timeCue && !placeCue && !thingCue && !/\bremind(?:er)?\b/i.test(action.raw)) continue;

      const tags = [];
      const cues = [];
      if (timeCue) { tags.push('TIME'); cues.push(`🕒 ${timeCue}`); }
      if (placeCue) { tags.push('PLACE'); cues.push(`📍 ${placeCue.trim()}`); }
      if (thingCue && tags.length < 2) { tags.push('ITEM'); cues.push(`🎒 ${thingCue}`); }
      if (!tags.length) { tags.push('REMINDER'); cues.push('⏰ Reminder'); }

      const cleanReminderTitle = extractCleanReminderTitle(action.title, timeCue);
      const kindLabel = tags.join(' • ');
      const cueSummary = cues.join(' ');
      let question = '';
      if (timeCue && placeCue) {
        question = `I spotted a time and place (${cueSummary}) for "${cleanReminderTitle}". Want to set a reminder for it?`;
      } else if (timeCue) {
        question = `This has a specific time (${cueSummary}) for "${cleanReminderTitle}". Want to schedule a reminder?`;
      } else if (placeCue) {
        question = `Looks like a trip or location (${cueSummary}) for "${cleanReminderTitle}". Want a reminder or checklist?`;
      } else {
        question = `Want to save a clean reminder for "${cleanReminderTitle}"?`;
      }

      const dtParsed = global.MindfluxCore?.parseDateTimeInput
        ? global.MindfluxCore.parseDateTimeInput(text, new Date())
        : null;
      const suggestedMinutes = inferSuggestedMinutes(text, timeCue);
      const suggestedDateKey = (dtParsed?.ok && dtParsed.dateKey) ? dtParsed.dateKey : inferSuggestedDateKey(text, timeCue);

      prompts.push({
        id: uid('ask'),
        actionId: action.id,
        emoji: timeCue ? '🗓️' : (placeCue ? '📍' : '🎒'),
        kindLabel,
        detectedCue: cueSummary,
        question,
        originalTitle: cleanReminderTitle,
        suggestedMinutes,
        suggestedDateKey,
        suggestedDueAt: dtParsed?.ok ? dtParsed.dueAt : null,
        suggestedRecurrence: dtParsed?.recurrence || null,
        resolved: false,
      });
    }
    return prompts.slice(0, 5);
  }

  function synthesize(rawText) {
    const trimmed = (rawText || '').trim();
    if (!trimmed) {
      return {
        actions: [],
        hooks: [],
        parking: [],
        themes: [],
        keywords: [],
        microSprint: null,
        mindmapNodes: [],
        flowchartSteps: [],
        stats: { fragments: 0, clarityScore: 0, quickWins: 0 },
      };
    }

    const fragments = splitIntoFragments(trimmed);
    const actions = [];
    const rawHooks = [];
    const parking = [];
    const themeCounts = new Map();

    for (const frag of fragments) {
      const theme = detectTheme(frag);
      const verdict = classifyFragment(frag);

      if (verdict.kind === 'action' || verdict.kind === 'parking') {
        themeCounts.set(theme.id, {
          ...theme,
          count: (themeCounts.get(theme.id)?.count || 0) + 1,
        });
      }

      if (verdict.kind === 'action') {
        const title = stripActionFluff(frag);
        const durationMinutes = extractDurationMinutes(frag);
        const dtInfo = global.MindfluxCore?.parseDateTimeInput
          ? global.MindfluxCore.parseDateTimeInput(frag, new Date())
          : null;
        const effort = scoreActionEffort(title, frag, durationMinutes);
        actions.push({
          id: uid('act'),
          taskId: uid('task'),
          emoji: durationMinutes ? '⏱️' : smartEmoji(title, theme.id),
          title,
          raw: frag,
          theme: { ...theme, emoji: CATEGORY_EMOJI[theme.id] || '🔮' },
          badge: effort.badge,
          tone: effort.tone,
          sprintScore: effort.sprintScore,
          durationMinutes: durationMinutes || undefined,
          isTimedMission: Boolean(durationMinutes),
          scheduledDate: (dtInfo?.ok && dtInfo.dateKey) ? dtInfo.dateKey : undefined,
          dueAt: (dtInfo?.ok && dtInfo.dueAt) ? dtInfo.dueAt : null,
          hasExplicitTime: Boolean(dtInfo?.hasTime),
          recurrence: dtInfo?.recurrence || null,
          done: false,
          stamp: null,
          branches: [],
        });
      } else if (verdict.kind === 'hook') {
        rawHooks.push(frag);
      } else if (verdict.kind === 'parking') {
        const cleanQ = frag.charAt(0).toUpperCase() + frag.slice(1);
        parking.push({
          id: uid('park'),
          emoji: cleanQ.endsWith('?') ? '🤔' : smartEmoji(cleanQ, theme.id),
          title: cleanQ,
          theme: { ...theme, emoji: CATEGORY_EMOJI[theme.id] || '🔮' },
          tag: cleanQ.endsWith('?') ? 'OPEN QUESTION' : 'PARKING LOT',
          resolved: false,
        });
      }
    }

    actions.sort((a, b) => b.sprintScore - a.sprintScore);

    const themes = [...themeCounts.values()].sort((a, b) => b.count - a.count);
    const keywords = extractKeywords(trimmed, 6);
    const hooks = synthesizeCatchyHooks(rawHooks, actions, keywords, themes);

    const subjectProfile = detectSubjectProfile(trimmed, actions, keywords);
    const academicTopic = extractAcademicTopic(trimmed, actions, keywords);
    const sprintTarget = actions.find((a) => a.isTimedMission) || actions[0];

    const microSprint = sprintTarget
      ? {
          actionId: sprintTarget.id,
          title: sprintTarget.title,
          badge: sprintTarget.badge,
          durationMinutes: sprintTarget.durationMinutes || undefined,
          reason: sprintTarget.durationMinutes
            ? `⏱️ ${sprintTarget.durationMinutes}-minute timed mission (${academicTopic}).`
            : `${subjectProfile.emoji} ${academicTopic} — ${sprintTarget.sprintScore >= 80 ? 'Fastest win right now.' : 'Highest-leverage step first.'}`,
        }
      : null;

    const quickWins = actions.filter((a) => a.badge.includes('QUICK WIN')).length;
    const rawWordCount = trimmed.split(/\s+/).length;
    const clarityScore = Math.min(
      99,
      Math.max(42, Math.round(58 + actions.length * 6 + hooks.length * 5 - Math.min(18, rawWordCount / 14)))
    );

    const result = {
      actions,
      hooks,
      parking,
      themes,
      keywords,
      subjectProfile,
      academicTopic,
      microSprint,
      stats: {
        fragments: fragments.length,
        clarityScore,
        quickWins,
      },
    };

    result.flashcards = buildAcademicFlashcards(result, trimmed);
    result.studySession = estimateStudySession(trimmed, actions, result.flashcards, subjectProfile);
    result.primaryProjectTitle = derivePrimaryProjectName(trimmed, result);
    result.mindmapNodes = buildMindmap(result, trimmed);
    result.flowchartSteps = buildFlowchart(result);
    result.checkPrompts = detectTimePlaceThingPrompts(actions);

    return result;
  }

  global.MindfluxEngine = {
    DEFAULT_CATEGORY_COLORS,
    PASTEL_COMBO_PRESETS,
    synthesize,
    expandIdea,
    smartEmoji,
    mintSparkBooster,
    inferSuggestedDateKey,
    detectSubjectProfile,
    extractAcademicTopic,
    buildTaskMethodCard: buildTaskMethodFlashcard,
    buildAcademicFlashcards,
    estimateStudySession,
    derivePrimaryProjectName,
    buildMindmap,
    buildFlowchart,
    polishTitle: stripActionFluff,
    uid,
  };
})(window);
