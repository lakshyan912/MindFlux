/**
 * MindFlux Core Architecture Engine (Browser + Node CommonJS compatible)
 * Provides:
 *  - Persistent unique IDs & deduplication
 *  - Unified cross-view data integrity helpers
 *  - Timezone-aware date/time parsing, AM/PM conversion, recurrence, conflict detection & Auto-Plan
 *  - Structured semantic AI/offline prompt analyzer with JSON schema validation & typo tolerance
 *  - Persistent XP ledger preventing farming
 *  - Undo/Redo history stack & recoverable Trash store
 *  - Conflict-free versioned & CRDT room merge helpers
 *  - Input/URL/HTML sanitization & safe JSON parsing
 *  - Privacy-conscious telemetry / diagnostics ring buffer
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MindfluxCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // 1. SANITIZATION & SAFE PARSING
  // ---------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeText(str, maxLen = 4000) {
    const cleaned = String(str == null ? '' : str)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .trim();
    return cleaned.length > maxLen ? cleaned.slice(0, maxLen) : cleaned;
  }

  function sanitizeUrl(url) {
    const raw = String(url == null ? '' : url).trim();
    if (!raw) return '';
    if (/^(https?:\/\/|\/|\.\/|\.\.\/|#)/i.test(raw)) return raw;
    if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(raw)) return raw;
    return '';
  }

  function safeJsonParse(raw, fallback = null) {
    if (typeof raw !== 'string') return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed === undefined ? fallback : parsed;
    } catch (_) {
      return fallback;
    }
  }

  // ---------------------------------------------------------------------------
  // 2. UNIQUE PERSISTENT IDS & DEDUPLICATION
  // ---------------------------------------------------------------------------
  let idCounter = 0;

  function generateId(prefix = 'mf') {
    const safePrefix = String(prefix || 'mf').replace(/[^a-zA-Z0-9_-]/g, '') || 'mf';
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${safePrefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
    }
    idCounter += 1;
    const rand = Math.random().toString(36).slice(2, 8);
    return `${safePrefix}_${Date.now().toString(36)}_${idCounter.toString(36)}_${rand}`;
  }

  function ensureId(record, prefix = 'mf') {
    if (!record || typeof record !== 'object') return record;
    if (!record.id || typeof record.id !== 'string' || !record.id.trim()) {
      record.id = generateId(prefix);
    }
    if (!record.updatedAt) {
      record.updatedAt = Date.now();
    }
    return record;
  }

  function dedupeById(list, prefix = 'item') {
    if (!Array.isArray(list)) return [];
    const seen = new Map();
    for (const raw of list) {
      if (!raw || typeof raw !== 'object') continue;
      const item = ensureId({ ...raw }, prefix);
      const prev = seen.get(item.id);
      if (!prev) {
        seen.set(item.id, item);
      } else {
        const prevTs = Number(prev.updatedAt) || 0;
        const nextTs = Number(item.updatedAt) || 0;
        if (nextTs >= prevTs) {
          seen.set(item.id, { ...prev, ...item });
        }
      }
    }
    return Array.from(seen.values());
  }

  function ensureCollectionIds(stateObj) {
    if (!stateObj || typeof stateObj !== 'object') return stateObj;
    const collections = [
      ['stickies', 'desk'],
      ['reminders', 'rem'],
      ['projects', 'proj'],
      ['achievements', 'ach'],
    ];
    for (const [key, prefix] of collections) {
      if (Array.isArray(stateObj[key])) {
        stateObj[key] = dedupeById(stateObj[key], prefix);
      }
    }
    if (stateObj.result && Array.isArray(stateObj.result.actions)) {
      stateObj.result.actions = dedupeById(stateObj.result.actions, 'act');
    }
    if (stateObj.result && Array.isArray(stateObj.result.hooks)) {
      stateObj.result.hooks = dedupeById(stateObj.result.hooks, 'hook');
    }
    if (stateObj.result && Array.isArray(stateObj.result.parking)) {
      stateObj.result.parking = dedupeById(stateObj.result.parking, 'park');
    }
    return stateObj;
  }

  /**
   * Canonical cleaner removing dates, times, recurrences, durations & edge punctuation
   * from task, reminder, and project titles without breaking normal content words.
   */
  function cleanTaskTitle(text, opts = {}) {
    let out = sanitizeText(String(text || ''), 300)
      .replace(/[•▪◦‣]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!out) return '';

    // Common student typos before regex cleaning
    const typos = [
      [/\btommorow\b|\btommorrow\b|\btomrw\b/gi, 'tomorrow'],
      [/\bremidner\b|\bremainder\b|\bremnder\b/gi, 'reminder'],
      [/\bbiolgy\b/gi, 'biology'],
      [/\bchemstry\b/gi, 'chemistry'],
      [/\bmathmatics\b/gi, 'mathematics'],
      [/\bmicro-?organims?\b|\bmicrorganisms?\b/gi, 'microorganisms'],
    ];
    for (const [rx, rep] of typos) out = out.replace(rx, rep);

    // Strip reminder / scheduling lead-ins
    const leadIns = [
      /^(?:ok|okay|hey|please|plz|so|also|then|next)[,\s]+/i,
      /^(?:make|create|add|set|put|schedule|plan|book)\s+(?:a\s+|an\s+)?reminder\s*(?:for|about|to|of|:)?\s*/i,
      /^(?:remind\s+me)\s*(?:to|about|for|that|:)?\s*/i,
      /^(?:add\s+(?:a\s+)?(?:sticky(?:\s+note)?|note|task|mission)|schedule(?:\s+(?:a|an))?|plan(?:\s+(?:a|an))?)\s*[:\-]?\s*/i,
      /^(?:i\s+)?(?:really\s+)?(?:need\s+to|have\s+to|gotta|got\s+to|must|should|want\s+to|wanna|am\s+going\s+to|going\s+to)\s+/i,
      /^(?:don'?t\s+forget\s+to|remember\s+to|make\s+sure\s+to|try\s+to)\s+/i,
    ];
    let stripped = true;
    while (stripped) {
      stripped = false;
      for (const rx of leadIns) {
        const next = out.replace(rx, '').trim();
        if (next !== out && next.length >= 2) {
          out = next;
          stripped = true;
        }
      }
    }

    // Remove explicit durations ("for 30 minutes", "30 min of", "1.5 hours", "45m block")
    out = out
      .replace(/\b(?:for\s+)?\d+(?:\.\d+)?\s*(?:hours?|hrs?|minutes?|mins?)\s*(?:of|on|about|session|sprint|block)?\b/gi, ' ')
      .replace(/\b(?:for\s+)?\d{1,3}(?:h|hr|m)\b(?=\s+(?:studying|reviewing|practicing|study|session|block|sprint|of|on|about)\b|$)/gi, ' ')
      .replace(/\b(?:a\s+)?(?:quick\s+|short\s+|long\s+|deep\s+)?study\s+session\s*(?:for|on|about|of)?\b/gi, (m, offset, str) => {
        // Turn "Microorganisms study session" into "Study microorganisms"
        return opts.asProject ? ' ' : ' ';
      });

    // Remove explicit ISO, slash, named dates, weekdays, recurrences & clock times
    const monthNames = MONTHS.map((m) => `${m}|${m.slice(0, 3)}`).join('|');
    const dayNames = WEEKDAYS.map((w) => `${w}|${w.slice(0, 3)}`).join('|');
    const temporalPatterns = [
      /\b\d{4}-\d{2}-\d{2}\b/gi,
      /\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/gi,
      new RegExp(`\\b(?:on\\s+|by\\s+|for\\s+|until\\s+|before\\s+)?(?:${monthNames})\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?\\b`, 'gi'),
      new RegExp(`\\b(?:every\\s+(?:other\\s+)?|each\\s+)?(?:${dayNames})s?(?:\\s+(?:morning|afternoon|evening|night))?\\b`, 'gi'),
      /\b(?:every\s+(?:day|weekday|weekdays|week|month|morning|evening|night)|weekdays|daily|weekly|monthly)\b/gi,
      /\b(?:day\s+after\s+tomorrow|tommorow|tomorrow|today|tonight|this\s+(?:morning|afternoon|evening|weekend)|next\s+(?:week|month|weekend))\b/gi,
      /\b(?:by|at|around|until|before|@)\s+\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?)?\b/gi,
      /\b\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?)\b/gi,
      /\b(?:at\s+|around\s+|by\s+|until\s+)?(?:noon|midnight)\b/gi,
      /\bin\s+\d{1,3}\s*(?:days?|hours?|hrs?|minutes?|mins?)\b/gi,
    ];
    for (const rx of temporalPatterns) {
      out = out.replace(rx, ' ');
    }

    // Trim dangling edge prepositions, connectors, and extra punctuation
    out = out
      .replace(/[.,;:!?–—]+$/g, '')
      .replace(/^[.,;:!?–—\-]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    let edgeChanged = true;
    while (edgeChanged) {
      edgeChanged = false;
      const next = out
        .replace(/^(?:on|at|by|for|around|until|from|of|and|to)\s+/i, '')
        .replace(/\s+(?:on|at|by|for|around|until|before|after|of|and|with|in|the)$/i, '')
        .replace(/^[.,;:!?–—\-"']+|[.,;:!?–—\-"']+$/g, '')
        .trim();
      if (next !== out) {
        out = next;
        edgeChanged = true;
      }
    }

    // Convert gerund study lead-ins ("Studying microorganisms" -> "Study microorganisms") when used as task
    if (opts.asAction) {
      out = out
        .replace(/^studying\b/i, 'Study')
        .replace(/^reviewing\b/i, 'Review')
        .replace(/^practicing\b/i, 'Practice')
        .replace(/^reading\b/i, 'Read')
        .replace(/^writing\b/i, 'Write')
        .replace(/^solving\b/i, 'Solve')
        .replace(/^completing\b/i, 'Complete')
        .replace(/^finishing\b/i, 'Finish')
        .replace(/^preparing\b/i, 'Prepare');
    }

    if (!out) return '';
    return out.charAt(0).toUpperCase() + out.slice(1);
  }

  /**
   * Reconciles completion status, shared canonical taskId & scheduled dates
   * between linked actions, stickies, and reminders so Mega Board, Calendar,
   * My Schedule, and Reminders share a single source of truth.
   */
  function reconcileLinkedRecords(stateObj) {
    if (!stateObj || typeof stateObj !== 'object') return 0;
    const actions = stateObj.result && Array.isArray(stateObj.result.actions) ? stateObj.result.actions : [];
    const stickies = Array.isArray(stateObj.stickies) ? stateObj.stickies : [];
    const reminders = Array.isArray(stateObj.reminders) ? stateObj.reminders : [];
    const actionMap = new Map(actions.map((a) => [a.id, a]));
    const stickyMap = new Map(stickies.map((s) => [s.id, s]));
    const remMap = new Map(reminders.map((r) => [r.id, r]));
    let synced = 0;

    // 1. Backfill canonical taskId across explicit linkedStickyId / linkedReminderId pairs
    for (const act of actions) {
      if (!act.taskId && (act.linkedStickyId || act.linkedReminderId)) {
        act.taskId = `task_${act.id}`;
      }
      if (act.linkedStickyId) {
        const st = stickyMap.get(act.linkedStickyId);
        if (st) {
          if (!st.linkedActionId) st.linkedActionId = act.id;
          if (act.taskId && !st.taskId) st.taskId = act.taskId;
        }
      }
      if (act.linkedReminderId) {
        const rem = remMap.get(act.linkedReminderId);
        if (rem) {
          if (!rem.linkedActionId) rem.linkedActionId = act.id;
          if (act.taskId && !rem.taskId) rem.taskId = act.taskId;
        }
      }
    }

    for (const st of stickies) {
      if (!st.linkedActionId) continue;
      const act = actionMap.get(st.linkedActionId);
      if (act) {
        if (!act.linkedStickyId) act.linkedStickyId = st.id;
        if (!act.taskId) act.taskId = st.taskId || `task_${act.id}`;
        if (!st.taskId) st.taskId = act.taskId;
      }
    }

    for (const rem of reminders) {
      if (!rem.linkedActionId) continue;
      const act = actionMap.get(rem.linkedActionId);
      if (act) {
        if (!act.linkedReminderId) act.linkedReminderId = rem.id;
        if (!act.taskId) act.taskId = rem.taskId || `task_${act.id}`;
        if (!rem.taskId) rem.taskId = act.taskId;
      }
    }

    // 2. Sync status & date across every taskId group (Action + Sticky + Reminder)
    const groups = new Map();
    const pushToGroup = (tid, kind, rec) => {
      if (!tid) return;
      if (!groups.has(tid)) groups.set(tid, []);
      groups.get(tid).push({ kind, rec });
    };
    actions.forEach((a) => pushToGroup(a.taskId, 'action', a));
    stickies.forEach((s) => pushToGroup(s.taskId, 'sticky', s));
    reminders.forEach((r) => pushToGroup(r.taskId, 'reminder', r));

    for (const entries of groups.values()) {
      if (entries.length < 2) continue;
      let latestRec = entries[0].rec;
      let latestTs = Number(latestRec.updatedAt) || Number(latestRec.completedAt) || 0;
      for (let i = 1; i < entries.length; i += 1) {
        const ts = Number(entries[i].rec.updatedAt) || Number(entries[i].rec.completedAt) || 0;
        if (ts > latestTs) {
          latestTs = ts;
          latestRec = entries[i].rec;
        }
      }
      const targetDone = Boolean(latestRec.done);
      const syncNow = Math.max(latestTs, Date.now());
      let sharedDate = '';
      for (const { kind, rec } of entries) {
        const d = kind === 'reminder' ? (rec.dueAt ? toLocalDateKey(rec.dueAt) : '') : (rec.scheduledDate || '');
        if (d) { sharedDate = d; break; }
      }
      for (const { kind, rec } of entries) {
        if (Boolean(rec.done) !== targetDone) {
          rec.done = targetDone;
          rec.completedAt = targetDone ? (latestRec.completedAt || syncNow) : null;
          rec.updatedAt = syncNow;
          synced += 1;
        }
        if (kind !== 'reminder' && sharedDate && !rec.scheduledDate) {
          rec.scheduledDate = sharedDate;
          synced += 1;
        }
      }
    }

    return synced;
  }

  // ---------------------------------------------------------------------------
  // 3. TIMEZONE-AWARE DATE, TIME, RECURRENCE & CONFLICT DETECTION
  // ---------------------------------------------------------------------------
  const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const MONTHS = [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
  ];

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function isValidCalendarDate(year, month1Based, day) {
    const y = Number(year);
    const m = Number(month1Based);
    const d = Number(day);
    if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
    if (y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return false;
    const dt = new Date(y, m - 1, d, 12, 0, 0);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }

  function toLocalDateKey(dateInput) {
    if (typeof dateInput === 'string') {
      const m = dateInput.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m && isValidCalendarDate(m[1], m[2], m[3])) {
        return `${m[1]}-${m[2]}-${m[3]}`;
      }
    }
    const dt = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (Number.isNaN(dt.getTime())) return '';
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
  }

  function addDaysToDateKey(dateKey, days) {
    const m = String(dateKey || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m || !isValidCalendarDate(m[1], m[2], m[3])) return '';
    const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
    dt.setDate(dt.getDate() + Number(days || 0));
    return toLocalDateKey(dt);
  }

  function convertTo24Hour(hour, minute, meridiem) {
    let h = Number(hour);
    const min = Number(minute || 0);
    if (!Number.isInteger(h) || !Number.isInteger(min) || min < 0 || min > 59) return null;
    if (meridiem) {
      const mer = String(meridiem).toLowerCase().replace(/\./g, '');
      if (h < 1 || h > 12) return null;
      if (mer === 'am') {
        h = h === 12 ? 0 : h;
      } else if (mer === 'pm') {
        h = h === 12 ? 12 : h + 12;
      } else {
        return null;
      }
    } else if (h < 0 || h > 23) {
      return null;
    }
    return { hour: h, minute: min };
  }

  function parseDateTimeInput(text, nowRef) {
    const now = nowRef instanceof Date && !Number.isNaN(nowRef.getTime()) ? new Date(nowRef.getTime()) : new Date();
    const raw = String(text || '').trim();
    const lower = raw.toLowerCase();

    // Parse recurrence (including specific weekday names like "every Monday")
    let recurrence = null;
    const everyWeekdayRx = new RegExp(`\\bevery\\s+(?:${WEEKDAYS.map((w) => `${w}|${w.slice(0, 3)}`).join('|')})\\b`, 'i');
    if (/\bevery\s+weekday\b|\bweekdays\b/i.test(lower)) recurrence = 'weekdays';
    else if (/\bevery\s+day\b|\bdaily\b/i.test(lower)) recurrence = 'daily';
    else if (/\bevery\s+week\b|\bweekly\b/i.test(lower) || everyWeekdayRx.test(lower)) recurrence = 'weekly';
    else if (/\bevery\s+month\b|\bmonthly\b/i.test(lower)) recurrence = 'monthly';

    // Parse duration (e.g., "for 45 min", "for 1.5 hours", "30 minutes studying")
    let durationMinutes = 30;
    let hasExplicitDuration = false;
    const durMinMatch = lower.match(/\b(?:for\s+)?(\d{1,3})\s*(?:m|min|mins|minute|minutes)\b/);
    const durHrMatch = lower.match(/\b(?:for\s+)?(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)\b/);
    if (durHrMatch) {
      durationMinutes = Math.max(5, Math.min(720, Math.round(Number(durHrMatch[1]) * 60)));
      hasExplicitDuration = true;
    } else if (durMinMatch) {
      durationMinutes = Math.max(5, Math.min(720, Number(durMinMatch[1])));
      hasExplicitDuration = true;
    }

    // Parse explicit ISO date YYYY-MM-DD or numeric MM/DD(/YYYY)
    let targetDateKey = null;
    let dateValid = true;
    const isoMatch = lower.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
    if (isoMatch) {
      if (isValidCalendarDate(isoMatch[1], isoMatch[2], isoMatch[3])) {
        targetDateKey = `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
      } else {
        dateValid = false;
      }
    }
    if (!targetDateKey && dateValid) {
      const slashMatch = lower.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
      if (slashMatch) {
        const mo = Number(slashMatch[1]);
        const dy = Number(slashMatch[2]);
        let yr = slashMatch[3] ? Number(slashMatch[3]) : now.getFullYear();
        if (yr < 100) yr += 2000;
        if (!slashMatch[3] && isValidCalendarDate(yr, mo, dy)) {
          const cand = new Date(yr, mo - 1, dy, 23, 59, 59);
          if (cand.getTime() < now.getTime() - 86400000) yr += 1;
        }
        if (isValidCalendarDate(yr, mo, dy)) {
          targetDateKey = `${yr}-${pad2(mo)}-${pad2(dy)}`;
        } else {
          dateValid = false;
        }
      }
    }

    // Parse named month (e.g., "Jan 5", "December 31", "Jan 5, 2027")
    if (!targetDateKey && dateValid) {
      const monthRx = new RegExp(`\\b(${MONTHS.map((m) => `${m}|${m.slice(0, 3)}`).join('|')})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?\\b`, 'i');
      const mm = lower.match(monthRx);
      if (mm) {
        const mToken = mm[1].toLowerCase().slice(0, 3);
        const mIdx = MONTHS.findIndex((m) => m.slice(0, 3) === mToken);
        const day = Number(mm[2]);
        let year = mm[3] ? Number(mm[3]) : now.getFullYear();
        if (!mm[3] && mIdx >= 0) {
          const candidate = new Date(year, mIdx, day, 23, 59, 59);
          if (candidate.getTime() < now.getTime() - 86400000) {
            year += 1; // Year transition (e.g. "Jan 5" mentioned in December -> next year)
          }
        }
        if (mIdx >= 0 && isValidCalendarDate(year, mIdx + 1, day)) {
          targetDateKey = `${year}-${pad2(mIdx + 1)}-${pad2(day)}`;
        } else {
          dateValid = false;
        }
      }
    }

    // Parse relative dates
    if (!targetDateKey && dateValid) {
      if (/\bday\s+after\s+tomorrow\b/i.test(lower)) {
        targetDateKey = addDaysToDateKey(toLocalDateKey(now), 2);
      } else if (/\btomorrow\b|\btmrw\b|\btommorow\b/i.test(lower)) {
        targetDateKey = addDaysToDateKey(toLocalDateKey(now), 1);
      } else if (/\btoday\b|\btonight\b|\bthis\s+(?:morning|afternoon|evening)\b/i.test(lower)) {
        targetDateKey = toLocalDateKey(now);
      } else {
        const inDays = lower.match(/\bin\s+(\d{1,3})\s+days?\b/);
        if (inDays) {
          targetDateKey = addDaysToDateKey(toLocalDateKey(now), Number(inDays[1]));
        } else {
          for (let i = 0; i < WEEKDAYS.length; i += 1) {
            const wd = WEEKDAYS[i];
            const wdRx = new RegExp(`\\b(?:next\\s+)?(${wd}|${wd.slice(0, 3)})\\b`, 'i');
            if (wdRx.test(lower) && !/\b(?:next\s+month|monday\s+through)\b/i.test(lower)) {
              const cur = now.getDay();
              let delta = (i - cur + 7) % 7;
              if (delta === 0 || new RegExp(`\\bnext\\s+(?:${wd}|${wd.slice(0, 3)})\\b`, 'i').test(lower)) {
                delta = delta === 0 ? 7 : delta;
              }
              targetDateKey = addDaysToDateKey(toLocalDateKey(now), delta);
              break;
            }
          }
        }
      }
    }

    // Parse time (e.g., "4pm", "12:30 am", "17:15", "noon", "midnight")
    let timeInfo = null;
    if (/\bnoon\b/i.test(lower)) {
      timeInfo = { hour: 12, minute: 0 };
    } else if (/\bmidnight\b/i.test(lower)) {
      timeInfo = { hour: 0, minute: 0 };
    } else {
      const ampmMatch = lower.match(/\b(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)\b/i);
      if (ampmMatch) {
        timeInfo = convertTo24Hour(ampmMatch[1], ampmMatch[2] || 0, ampmMatch[3]);
      } else {
        const t24Match = lower.match(/\b(?:at\s+|@)?(\d{1,2}):(\d{2})\b/);
        if (t24Match) {
          timeInfo = convertTo24Hour(t24Match[1], t24Match[2], null);
        } else if (/\btonight\b|\bthis\s+evening\b/i.test(lower)) {
          timeInfo = { hour: 19, minute: 0 };
        } else if (/\bthis\s+afternoon\b/i.test(lower)) {
          timeInfo = { hour: 15, minute: 0 };
        } else if (/\bthis\s+morning\b/i.test(lower)) {
          timeInfo = { hour: 9, minute: 0 };
        }
      }
    }

    if (!dateValid) {
      return {
        ok: false,
        reason: 'invalid_date',
        dateKey: null,
        dueAt: null,
        hasTime: false,
        recurrence,
        durationMinutes,
        hasExplicitDuration,
      };
    }

    let dueAt = null;
    const hasExplicitDate = Boolean(targetDateKey);
    const hasTime = Boolean(timeInfo);
    if (hasExplicitDate || hasTime) {
      const dk = targetDateKey || toLocalDateKey(now);
      const [y, m, d] = dk.split('-').map(Number);
      const h = timeInfo ? timeInfo.hour : 12;
      const min = timeInfo ? timeInfo.minute : 0;
      const dt = new Date(y, m - 1, d, h, min, 0, 0);
      if (!hasExplicitDate && hasTime && dt.getTime() < now.getTime() - 60000) {
        dt.setDate(dt.getDate() + 1);
      }
      targetDateKey = toLocalDateKey(dt);
      dueAt = dt.toISOString();
    }

    return {
      ok: true,
      dateKey: targetDateKey,
      dueAt,
      hasTime,
      recurrence,
      durationMinutes,
      hasExplicitDuration,
      timezone: (typeof Intl !== 'undefined' && Intl.DateTimeFormat)
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : 'UTC',
    };
  }

  function computeNextRecurrence(isoDate, recurrence) {
    if (!isoDate || !recurrence) return null;
    const dt = new Date(isoDate);
    if (Number.isNaN(dt.getTime())) return null;
    if (recurrence === 'daily') {
      dt.setDate(dt.getDate() + 1);
    } else if (recurrence === 'weekdays') {
      do {
        dt.setDate(dt.getDate() + 1);
      } while (dt.getDay() === 0 || dt.getDay() === 6);
    } else if (recurrence === 'weekly') {
      dt.setDate(dt.getDate() + 7);
    } else if (recurrence === 'monthly') {
      const origDay = dt.getDate();
      dt.setMonth(dt.getMonth() + 1);
      if (dt.getDate() !== origDay) dt.setDate(0); // Handle Jan 31 -> Feb 28/29
    } else {
      return null;
    }
    return dt.toISOString();
  }

  function isOverdue(dueAtIso, nowRef) {
    if (!dueAtIso) return false;
    const dt = new Date(dueAtIso);
    if (Number.isNaN(dt.getTime())) return false;
    const nowMs = nowRef instanceof Date ? nowRef.getTime() : Date.now();
    return dt.getTime() < nowMs;
  }

  function detectConflicts(events) {
    if (!Array.isArray(events)) return [];
    const timed = events
      .filter((e) => e && !e.done && e.dueAt)
      .map((e) => {
        const start = new Date(e.dueAt).getTime();
        const dur = Math.max(5, Number(e.durationMinutes) || 30) * 60000;
        return { ...e, start, end: start + dur };
      })
      .filter((e) => Number.isFinite(e.start))
      .sort((a, b) => a.start - b.start);

    const conflicts = [];
    for (let i = 0; i < timed.length; i += 1) {
      for (let j = i + 1; j < timed.length; j += 1) {
        if (timed[j].start < timed[i].end) {
          conflicts.push({
            a: timed[i],
            b: timed[j],
            overlapMinutes: Math.round((Math.min(timed[i].end, timed[j].end) - timed[j].start) / 60000),
          });
        } else {
          break;
        }
      }
    }
    return conflicts;
  }

  function suggestTimeSlots(dateKey, durationMinutes, existingEvents, dayStartHour = 8, dayEndHour = 21) {
    const durMs = Math.max(15, Number(durationMinutes) || 30) * 60000;
    const m = String(dateKey || toLocalDateKey(new Date())).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return [];
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const busy = (existingEvents || [])
      .filter((e) => e && !e.done && e.dueAt && toLocalDateKey(e.dueAt) === dateKey)
      .map((e) => {
        const s = new Date(e.dueAt).getTime();
        return [s, s + Math.max(5, Number(e.durationMinutes) || 30) * 60000];
      })
      .sort((a, b) => a[0] - b[0]);

    const slots = [];
    const stepMs = 30 * 60000;
    const startMs = new Date(y, mo - 1, d, dayStartHour, 0, 0).getTime();
    const endMs = new Date(y, mo - 1, d, dayEndHour, 0, 0).getTime();

    for (let t = startMs; t + durMs <= endMs; t += stepMs) {
      const collides = busy.some(([bs, be]) => t < be && t + durMs > bs);
      if (!collides) {
        slots.push(new Date(t).toISOString());
        if (slots.length >= 4) break;
      }
    }
    return slots;
  }

  /**
   * Auto-Plan respecting existing deadlines, task dependencies (`dependsOn`),
   * and daily capacity (`maxPerDay`).
   */
  function autoPlanWithConstraints(tasks, todayDateKey, options = {}) {
    const maxPerDay = Math.max(1, Number(options.maxPerDay) || 3);
    const list = Array.isArray(tasks) ? tasks.map((t) => ({ ...t })) : [];
    const byId = new Map(list.map((t) => [t.id, t]));
    const countsByDay = new Map();

    // Seed counts with already scheduled open items
    for (const t of list) {
      if (!t.done && t.scheduledDate) {
        countsByDay.set(t.scheduledDate, (countsByDay.get(t.scheduledDate) || 0) + 1);
      }
    }

    const scheduledOrder = new Map();
    const visiting = new Set();
    let changed = 0;

    function resolveEarliestDay(task) {
      if (scheduledOrder.has(task.id)) return scheduledOrder.get(task.id);
      if (visiting.has(task.id)) return todayDateKey; // Break circular deps safely
      visiting.add(task.id);

      let earliest = todayDateKey;
      if (Array.isArray(task.dependsOn)) {
        for (const depId of task.dependsOn) {
          const dep = byId.get(depId);
          if (dep && !dep.done) {
            const depDay = dep.scheduledDate || resolveEarliestDay(dep);
            const afterDep = addDaysToDateKey(depDay, 1) || depDay;
            if (afterDep > earliest) earliest = afterDep;
          }
        }
      }
      visiting.delete(task.id);
      return earliest;
    }

    // Sort unscheduled open tasks: earliest deadline first, then high importance
    const impRank = { high: 3, medium: 2, low: 1 };
    const unscheduled = list
      .filter((t) => !t.done && !t.scheduledDate)
      .sort((a, b) => {
        const da = a.deadline || '9999-12-31';
        const db = b.deadline || '9999-12-31';
        if (da !== db) return da.localeCompare(db);
        return (impRank[b.importance] || 1) - (impRank[a.importance] || 1);
      });

    for (const task of unscheduled) {
      let day = resolveEarliestDay(task);
      const deadline = task.deadline && /^\d{4}-\d{2}-\d{2}$/.test(task.deadline) ? task.deadline : null;
      let picked = null;
      for (let offset = 0; offset < 30; offset += 1) {
        const candidate = addDaysToDateKey(day, offset);
        if (!candidate) break;
        if (deadline && candidate > deadline) {
          picked = deadline; // Respect deadline even if over capacity
          break;
        }
        if ((countsByDay.get(candidate) || 0) < maxPerDay) {
          picked = candidate;
          break;
        }
      }
      task.scheduledDate = picked || day;
      scheduledOrder.set(task.id, task.scheduledDate);
      countsByDay.set(task.scheduledDate, (countsByDay.get(task.scheduledDate) || 0) + 1);
      changed += 1;
    }

    return { tasks: list, changed };
  }

  // ---------------------------------------------------------------------------
  // 4. STRUCTURED SEMANTIC AI ENGINE (OFFLINE + SCHEMA VALIDATION)
  // ---------------------------------------------------------------------------
  function levenshtein(a, b) {
    const s = String(a || '').toLowerCase();
    const t = String(b || '').toLowerCase();
    if (s === t) return 0;
    if (!s.length) return t.length;
    if (!t.length) return s.length;
    const prev = Array.from({ length: t.length + 1 }, (_, i) => i);
    const curr = new Array(t.length + 1);
    for (let i = 1; i <= s.length; i += 1) {
      curr[0] = i;
      for (let j = 1; j <= t.length; j += 1) {
        const cost = s[i - 1] === t[j - 1] ? 0 : 1;
        curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      for (let j = 0; j <= t.length; j += 1) prev[j] = curr[j];
    }
    return prev[t.length];
  }

  function fuzzyContains(tokens, target, maxDist = 2) {
    const tgt = target.toLowerCase();
    return tokens.some((tok) => {
      if (tok === tgt) return true;
      if (Math.abs(tok.length - tgt.length) > maxDist) return false;
      return tok.length >= 4 && levenshtein(tok, tgt) <= maxDist;
    });
  }

  const INTENT_LEXICON = {
    reminder: ['remind', 'reminder', 'alarm', 'alert', 'deadline', 'due', 'notify'],
    schedule: ['schedule', 'plan', 'calendar', 'meeting', 'appointment', 'practice'],
    sticky: ['sticky', 'pin', 'jot', 'note', 'remember'],
    question: ['what', 'why', 'how', 'explain', 'define', 'help', 'summary', 'summarize'],
    sound: ['music', 'audio', 'sound', 'noise', 'lofi', 'rain', 'fire', 'ocean', 'forest'],
    math: ['calculate', 'solve', 'percent', 'sqrt', 'plus', 'minus'],
  };

  function validateAiPayload(payload) {
    const safe = {
      mode: payload && payload.mode === 'ai' ? 'ai' : 'offline',
      summary: sanitizeText(payload?.summary || '', 400),
      intents: [],
      tasks: [],
      reminders: [],
      notes: [],
      warnings: [],
    };
    if (!payload || typeof payload !== 'object') {
      safe.warnings.push('invalid_payload');
      return safe;
    }
    if (Array.isArray(payload.intents)) {
      safe.intents = payload.intents
        .map((i) => sanitizeText(i, 40).toLowerCase())
        .filter(Boolean)
        .slice(0, 8);
    }
    if (Array.isArray(payload.tasks)) {
      safe.tasks = payload.tasks
        .filter((t) => t && typeof t === 'object' && sanitizeText(t.title, 200))
        .map((t) => ({
          id: sanitizeText(t.id || generateId('act'), 60),
          title: sanitizeText(t.title, 200),
          category: ['BUILD', 'CONTENT', 'PEOPLE', 'MONEY', 'LIFE', 'IDEA'].includes(t.category) ? t.category : 'BUILD',
          importance: ['high', 'medium', 'low'].includes(t.importance) ? t.importance : 'medium',
          dueAt: t.dueAt && !Number.isNaN(new Date(t.dueAt).getTime()) ? new Date(t.dueAt).toISOString() : null,
          recurrence: ['daily', 'weekdays', 'weekly', 'monthly'].includes(t.recurrence) ? t.recurrence : null,
          durationMinutes: Math.max(5, Math.min(480, Number(t.durationMinutes) || 30)),
        }))
        .slice(0, 50);
    }
    if (Array.isArray(payload.reminders)) {
      safe.reminders = payload.reminders
        .filter((r) => r && typeof r === 'object' && sanitizeText(r.title, 200))
        .map((r) => ({
          id: sanitizeText(r.id || generateId('rem'), 60),
          title: sanitizeText(r.title, 200),
          dueAt: r.dueAt && !Number.isNaN(new Date(r.dueAt).getTime()) ? new Date(r.dueAt).toISOString() : null,
          recurrence: ['daily', 'weekdays', 'weekly', 'monthly'].includes(r.recurrence) ? r.recurrence : null,
        }))
        .slice(0, 30);
    }
    if (Array.isArray(payload.notes)) {
      safe.notes = payload.notes
        .map((n) => sanitizeText(typeof n === 'string' ? n : n?.text, 500))
        .filter(Boolean)
        .slice(0, 50);
    }
    return safe;
  }

  function inferCategory(text) {
    const l = text.toLowerCase();
    if (/\b(homework|math|science|study|quiz|test|exam|essay|school|class|read|book|report)\b/.test(l)) return 'BUILD';
    if (/\b(draw|paint|art|comic|lego|game|minecraft|roblox|music|piano|craft|video|design)\b/.test(l)) return 'CONTENT';
    if (/\b(friend|soccer|basketball|swim|practice|team|mom|dad|party|birthday|call|text|email)\b/.test(l)) return 'PEOPLE';
    if (/\b(dog|cat|puppy|pet|feed|clean|room|chore|trash|dishes|buy|allowance|save)\b/.test(l)) return 'MONEY';
    if (/\b(snack|water|lunch|walk|sleep|rest|breathe|meditate|bike|break)\b/.test(l)) return 'LIFE';
    return 'IDEA';
  }

  function splitCompoundPrompt(rawText) {
    const capped = sanitizeText(rawText, 20000);
    if (!capped) return [];
    const normalized = capped
      .replace(/\r\n/g, '\n')
      .replace(/[•▪◦]/g, '\n')
      .replace(/^\s*[-*+]\s+/gm, '\n')
      .replace(/^\s*\d+[.)]\s+/gm, '\n');

    const segments = [];
    const seen = new Set();
    for (const line of normalized.split(/\n+/)) {
      const parts = line.split(/(?<=[.!?])\s+|;\s+|(?:\s*,\s*|\s+\band\s+)(?=(?:also\s+|then\s+)?(?:remind|schedule|add|pin|make|buy|finish|study|studying|clean|feed|email|call|text|write|build|practice|practicing|pack|do|read|reading|prep|prepare|pay|play|switch|review|reviewing|solve|solving|\d{1,3}\s*(?:mins?|minutes?|hrs?|hours?)\b))/i);
      for (const p of parts) {
        const clean = p.replace(/^\s*(?:also|then|and|plus)\s+/i, '').trim();
        const key = clean.toLowerCase();
        if (clean.length >= 3 && !seen.has(key)) {
          seen.add(key);
          segments.push(clean);
        }
      }
    }
    return segments.slice(0, 40);
  }

  function analyzePromptStructured(rawText, nowRef) {
    const text = sanitizeText(rawText, 20000);
    if (!text) {
      return validateAiPayload({ mode: 'offline', summary: 'Empty prompt.', intents: [], tasks: [], reminders: [], notes: [] });
    }
    const clauses = splitCompoundPrompt(text);
    const intents = new Set();
    const tasks = [];
    const reminders = [];
    const notes = [];

    for (const clause of clauses) {
      const tokens = clause.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
      const dtInfo = parseDateTimeInput(clause, nowRef);
      const isReminder = INTENT_LEXICON.reminder.some((w) => fuzzyContains(tokens, w, w.length >= 6 ? 2 : 1))
        || (dtInfo.hasTime && !/\b(?:play|switch)\b/i.test(clause));
      const isNote = INTENT_LEXICON.sticky.some((w) => fuzzyContains(tokens, w, 1)) && !isReminder;
      const isQuestion = /\?$/.test(clause) || INTENT_LEXICON.question.some((w) => tokens[0] === w);
      const isSound = INTENT_LEXICON.sound.some((w) => fuzzyContains(tokens, w, 1));

      if (isSound) intents.add('sound');
      if (isQuestion) intents.add('question');

      const title = cleanTaskTitle(clause, { asAction: true }) || sanitizeText(clause, 120);
      const category = inferCategory(clause);
      const importance = /\b(urgent|asap|exam|test|quiz|due|deadline|important|tonight|today|must)\b/i.test(clause)
        ? 'high'
        : (dtInfo.dateKey ? 'medium' : 'low');

      if (isReminder) {
        intents.add('reminder');
        reminders.push({
          id: generateId('rem'),
          title,
          dueAt: dtInfo.dueAt,
          recurrence: dtInfo.recurrence,
          durationMinutes: dtInfo.durationMinutes,
          hasExplicitDuration: dtInfo.hasExplicitDuration,
        });
      }
      if (isNote) {
        intents.add('sticky');
        notes.push(title);
      }
      if (!isQuestion && !isSound) {
        intents.add('task');
        tasks.push({
          id: generateId('act'),
          title,
          category,
          importance,
          dueAt: dtInfo.dueAt,
          dateKey: dtInfo.dateKey,
          recurrence: dtInfo.recurrence,
          durationMinutes: dtInfo.durationMinutes,
          hasExplicitDuration: dtInfo.hasExplicitDuration,
        });
      }
    }

    return validateAiPayload({
      mode: 'offline',
      summary: `Extracted ${tasks.length} task(s), ${reminders.length} reminder(s), and ${notes.length} note(s) offline.`,
      intents: Array.from(intents),
      tasks,
      reminders,
      notes,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. GAMIFICATION INTEGRITY & PERSISTENT XP LEDGER
  // ---------------------------------------------------------------------------
  function createXpLedger(initialEntries) {
    const entries = Array.isArray(initialEntries) ? initialEntries.slice(-500) : [];
    const seenKeys = new Set(entries.map((e) => e && e.eventKey).filter(Boolean));

    return {
      awardOnce(eventKey, amount, reason) {
        const key = sanitizeText(eventKey, 160);
        const pts = Math.max(0, Math.round(Number(amount) || 0));
        if (!key || pts <= 0 || seenKeys.has(key)) {
          return { awarded: false, duplicate: seenKeys.has(key), amount: 0, entry: null };
        }
        seenKeys.add(key);
        const entry = {
          id: generateId('xp'),
          eventKey: key,
          amount: pts,
          reason: sanitizeText(reason || key, 140),
          at: Date.now(),
        };
        entries.push(entry);
        if (entries.length > 500) entries.splice(0, entries.length - 500);
        return { awarded: true, duplicate: false, amount: pts, entry };
      },
      hasKey(eventKey) {
        return seenKeys.has(sanitizeText(eventKey, 160));
      },
      total() {
        return entries.reduce((sum, e) => sum + (Number(e?.amount) || 0), 0);
      },
      getEntries() {
        return entries.slice();
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 6. DATA RECOVERY: UNDO/REDO & RECOVERABLE TRASH
  // ---------------------------------------------------------------------------
  function createHistoryStack(maxDepth = 40) {
    const past = [];
    const future = [];
    const limit = Math.max(5, Number(maxDepth) || 40);

    return {
      push(snapshotJson) {
        if (typeof snapshotJson !== 'string' || !snapshotJson) return;
        if (past.length && past[past.length - 1] === snapshotJson) return;
        past.push(snapshotJson);
        if (past.length > limit) past.shift();
        future.length = 0;
      },
      undo(currentJson) {
        if (!past.length) return null;
        if (typeof currentJson === 'string') future.push(currentJson);
        return past.pop();
      },
      redo(currentJson) {
        if (!future.length) return null;
        if (typeof currentJson === 'string') past.push(currentJson);
        return future.pop();
      },
      canUndo: () => past.length > 0,
      canRedo: () => future.length > 0,
      clear() {
        past.length = 0;
        future.length = 0;
      },
    };
  }

  function createTrashStore(initialItems, maxItems = 100) {
    const items = Array.isArray(initialItems) ? initialItems.slice(0, maxItems) : [];

    return {
      add(kind, payload) {
        if (!payload || typeof payload !== 'object') return null;
        const entry = {
          trashId: generateId('tr'),
          kind: sanitizeText(kind || 'item', 32),
          title: sanitizeText(payload.title || payload.text || payload.name || 'Untitled', 140),
          deletedAt: Date.now(),
          payload: JSON.parse(JSON.stringify(payload)),
        };
        items.unshift(entry);
        if (items.length > maxItems) items.length = maxItems;
        return entry;
      },
      restore(trashId) {
        const idx = items.findIndex((x) => x.trashId === trashId);
        if (idx < 0) return null;
        return items.splice(idx, 1)[0];
      },
      purge(trashId) {
        const idx = items.findIndex((x) => x.trashId === trashId);
        if (idx < 0) return false;
        items.splice(idx, 1);
        return true;
      },
      empty() {
        items.length = 0;
      },
      list() {
        return items.slice();
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 7. CONFLICT RESOLUTION & CRDT ROOM MERGE
  // ---------------------------------------------------------------------------
  function mergeArrayById(localArr, remoteArr) {
    const map = new Map();
    for (const src of [localArr, remoteArr]) {
      if (!Array.isArray(src)) continue;
      for (const item of src) {
        if (!item || typeof item !== 'object' || !item.id) continue;
        const prev = map.get(item.id);
        if (!prev) {
          map.set(item.id, item);
        } else {
          const pTs = Number(prev.updatedAt) || 0;
          const nTs = Number(item.updatedAt) || 0;
          if (nTs > pTs) {
            map.set(item.id, item);
          } else if (nTs === pTs && item._deleted && !prev._deleted) {
            map.set(item.id, item);
          }
        }
      }
    }
    return Array.from(map.values());
  }

  /**
   * Conflict-free merge for Flux Together collaborative rooms.
   * Combines stickies, voters, comments, and members without overwriting concurrent edits.
   */
  function mergeRoomCRDT(localRoom, remoteRoom) {
    if (!localRoom) return remoteRoom || null;
    if (!remoteRoom) return localRoom;

    const merged = {
      ...localRoom,
      ...remoteRoom,
      code: localRoom.code || remoteRoom.code,
      updatedAt: Math.max(Number(localRoom.updatedAt) || 0, Number(remoteRoom.updatedAt) || 0, Date.now()),
    };

    // Merge members (union by lowercased name)
    const memberMap = new Map();
    for (const m of [...(localRoom.members || []), ...(remoteRoom.members || [])]) {
      if (!m || !m.name) continue;
      const k = String(m.name).toLowerCase();
      if (!memberMap.has(k)) memberMap.set(k, m);
    }
    merged.members = Array.from(memberMap.values());

    // Merge stickies item-by-item with voter & comment union + tombstone support
    const stickyMap = new Map();
    const allStickies = [...(localRoom.stickies || []), ...(remoteRoom.stickies || [])];
    for (const s of allStickies) {
      if (!s || !s.id) continue;
      const prev = stickyMap.get(s.id);
      if (!prev) {
        stickyMap.set(s.id, { ...s });
        continue;
      }
      const pTs = Number(prev.updatedAt) || Number(prev.createdAt) || 0;
      const nTs = Number(s.updatedAt) || Number(s.createdAt) || 0;
      const base = nTs >= pTs ? { ...prev, ...s } : { ...s, ...prev };

      // Tombstone wins if newer or equal
      if ((prev._deleted && pTs >= nTs) || (s._deleted && nTs >= pTs)) {
        base._deleted = true;
      }

      // Union voters
      const voters = Array.from(new Set([...(prev.voters || []), ...(s.voters || [])]));
      base.voters = voters;
      base.votes = voters.length;

      // Union comments by (author + at + text)
      const commentMap = new Map();
      for (const c of [...(prev.comments || []), ...(s.comments || [])]) {
        if (!c || !c.text) continue;
        const ck = `${c.author || ''}|${c.at || 0}|${c.text}`;
        if (!commentMap.has(ck)) commentMap.set(ck, c);
      }
      base.comments = Array.from(commentMap.values()).sort((a, b) => (a.at || 0) - (b.at || 0));
      base.updatedAt = Math.max(pTs, nTs);
      stickyMap.set(s.id, base);
    }

    merged.stickies = Array.from(stickyMap.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    merged.combinedPlan = (Number(remoteRoom.combinedPlan?.createdAt) || 0) >= (Number(localRoom.combinedPlan?.createdAt) || 0)
      ? remoteRoom.combinedPlan || localRoom.combinedPlan || null
      : localRoom.combinedPlan || remoteRoom.combinedPlan || null;

    return merged;
  }

  function mergeVersionedPayload(localSnap, remoteSnap) {
    if (!localSnap) return remoteSnap || null;
    if (!remoteSnap) return localSnap;
    const lTs = Number(localSnap.updatedAt) || 0;
    const rTs = Number(remoteSnap.updatedAt) || 0;
    const winner = rTs > lTs ? remoteSnap : localSnap;
    const loser = rTs > lTs ? localSnap : remoteSnap;

    const mergedAppState = {
      ...(loser.appState || {}),
      ...(winner.appState || {}),
    };
    if (localSnap.appState && remoteSnap.appState) {
      mergedAppState.stickies = mergeArrayById(localSnap.appState.stickies, remoteSnap.appState.stickies);
      mergedAppState.reminders = mergeArrayById(localSnap.appState.reminders, remoteSnap.appState.reminders);
      mergedAppState.projects = mergeArrayById(localSnap.appState.projects, remoteSnap.appState.projects);
      mergedAppState.trash = mergeArrayById(localSnap.appState.trash, remoteSnap.appState.trash);
      mergedAppState.xpLedger = mergeArrayById(localSnap.appState.xpLedger, remoteSnap.appState.xpLedger);
      if (winner.appState.result || loser.appState.result) {
        const wRes = winner.appState.result || {};
        const lRes = loser.appState.result || {};
        mergedAppState.result = {
          ...lRes,
          ...wRes,
          actions: mergeArrayById(lRes.actions, wRes.actions),
          hooks: mergeArrayById(lRes.hooks, wRes.hooks),
          parking: mergeArrayById(lRes.parking, wRes.parking),
        };
      }
      if (Array.isArray(mergedAppState.xpLedger) && mergedAppState.xpLedger.length) {
        const ledgerTotal = mergedAppState.xpLedger.reduce((s, e) => s + (Number(e?.amount) || 0), 0);
        mergedAppState.xp = Math.max(Number(winner.appState?.xp) || 0, ledgerTotal);
      }
    }

    return {
      schemaVersion: Math.max(Number(localSnap.schemaVersion) || 1, Number(remoteSnap.schemaVersion) || 1, 2),
      updatedAt: Math.max(lTs, rTs),
      appState: mergedAppState,
      capsules: mergeArrayById(localSnap.capsules, remoteSnap.capsules),
      vault: mergeArrayById(localSnap.vault, remoteSnap.vault),
      snaps: mergeArrayById(localSnap.snaps, remoteSnap.snaps),
    };
  }

  // ---------------------------------------------------------------------------
  // 8. PRIVACY-CONSCIOUS TELEMETRY & DIAGNOSTICS
  // ---------------------------------------------------------------------------
  function createTelemetry(maxEvents = 80) {
    const events = [];
    const counters = {
      aiSuccess: 0,
      aiFailure: 0,
      syncSuccess: 0,
      syncFailure: 0,
      notifSent: 0,
      notifFailure: 0,
      jsErrors: 0,
    };

    function log(category, level, message, meta) {
      const safeMeta = {};
      if (meta && typeof meta === 'object') {
        for (const [k, v] of Object.entries(meta)) {
          if (/key|token|secret|password|email|authorization/i.test(k)) continue;
          safeMeta[k] = typeof v === 'number' || typeof v === 'boolean' ? v : sanitizeText(v, 120);
        }
      }
      events.unshift({
        id: generateId('log'),
        category: sanitizeText(category || 'app', 24),
        level: ['info', 'warn', 'error'].includes(level) ? level : 'info',
        message: sanitizeText(message || '', 240),
        meta: safeMeta,
        at: Date.now(),
      });
      if (events.length > maxEvents) events.length = maxEvents;
    }

    return {
      log,
      recordAi(ok, detail) {
        if (ok) counters.aiSuccess += 1;
        else counters.aiFailure += 1;
        log('ai', ok ? 'info' : 'warn', detail || (ok ? 'AI call succeeded' : 'AI fallback used'));
      },
      recordSync(ok, detail) {
        if (ok) counters.syncSuccess += 1;
        else counters.syncFailure += 1;
        log('sync', ok ? 'info' : 'error', detail || (ok ? 'Sync succeeded' : 'Sync failed'));
      },
      recordNotification(ok, detail) {
        if (ok) counters.notifSent += 1;
        else counters.notifFailure += 1;
        log('notification', ok ? 'info' : 'warn', detail || (ok ? 'Notification sent' : 'Notification failed'));
      },
      recordError(err, source) {
        counters.jsErrors += 1;
        log(source || 'runtime', 'error', err?.message || String(err || 'Unknown error'));
      },
      recordPerf(metric, durationMs) {
        const ms = Math.round(Number(durationMs) || 0);
        log('perf', ms > 250 ? 'warn' : 'info', `${metric}: ${ms}ms`, { ms });
      },
      getSummary() {
        return { counters: { ...counters }, recent: events.slice(0, 25) };
      },
      clear() {
        events.length = 0;
        for (const k of Object.keys(counters)) counters[k] = 0;
      },
    };
  }

  return {
    escapeHtml,
    sanitizeText,
    sanitizeUrl,
    safeJsonParse,
    generateId,
    cleanTaskTitle,
    ensureId,
    dedupeById,
    ensureCollectionIds,
    reconcileLinkedRecords,
    isValidCalendarDate,
    toLocalDateKey,
    addDaysToDateKey,
    convertTo24Hour,
    parseDateTimeInput,
    computeNextRecurrence,
    isOverdue,
    detectConflicts,
    suggestTimeSlots,
    autoPlanWithConstraints,
    levenshtein,
    validateAiPayload,
    analyzePromptStructured,
    createXpLedger,
    createHistoryStack,
    createTrashStore,
    mergeRoomCRDT,
    mergeVersionedPayload,
    createTelemetry,
  };
});
