/**
 * MindFlux Persistent Media Store (IndexedDB), Broadcast Sync, and Optional Cloud/AI Bridge.
 * - Keeps all media (photos, certificates, presentations, videos) cleanly in IndexedDB.
 * - Supports optional Firebase Realtime DB REST sync + Gemini Multimodal API via
 *   user-configured endpoint or session-only token (zero API keys shipped in source code).
 */
(function (global) {
  'use strict';

  const DB_NAME = 'MindfluxEcosystemMedia_v1';
  const DB_VERSION = 1;
  const STORE_NAME = 'media_blobs';
  const CLOUD_CFG_KEY = 'mindflux_cloud_config_v1';
  const GEMINI_SESSION_KEY = 'mindflux_gemini_session_token';

  let dbPromise = null;
  const memoryFallback = new Map();

  function openMediaDB() {
    if (dbPromise) return dbPromise;
    if (!global.indexedDB) return Promise.resolve(null);
    dbPromise = new Promise((resolve) => {
      try {
        const req = global.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function saveMedia({ id, name, mimeType, dataUrl, size }) {
    const rec = {
      id: id || `media_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: String(name || 'attachment'),
      mimeType: String(mimeType || 'application/octet-stream'),
      dataUrl: String(dataUrl || ''),
      size: Number(size || 0),
      createdAt: new Date().toISOString(),
    };
    memoryFallback.set(rec.id, rec);
    const db = await openMediaDB();
    if (!db) return rec;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(rec);
        tx.oncomplete = () => resolve(rec);
        tx.onerror = () => resolve(rec);
      } catch (_) {
        resolve(rec);
      }
    });
  }

  async function getMedia(id) {
    if (!id) return null;
    if (memoryFallback.has(id)) return memoryFallback.get(id);
    const db = await openMediaDB();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(id);
        req.onsuccess = () => {
          if (req.result) memoryFallback.set(id, req.result);
          resolve(req.result || null);
        };
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function deleteMedia(id) {
    if (!id) return;
    memoryFallback.delete(id);
    const db = await openMediaDB();
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
    } catch (_) {}
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('File read failed'));
      reader.readAsDataURL(file);
    });
  }

  function compressImageDataUrl(dataUrl, maxDim = 1280, quality = 0.82) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round((img.width || 1) * scale));
        const h = Math.max(1, Math.round((img.height || 1) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve({ dataUrl: canvas.toDataURL('image/jpeg', quality), width: img.width, height: img.height });
            return;
          } catch (_) {}
        }
        resolve({ dataUrl, width: img.width, height: img.height });
      };
      img.onerror = () => resolve({ dataUrl, width: 0, height: 0 });
      img.src = dataUrl;
    });
  }

  function getCloudConfig() {
    const pub = global.MINDFLUX_PUBLIC_AUTH_CONFIG || {};
    try {
      const parsed = JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || '{}');
      return {
        supabaseUrl: String(parsed.supabaseUrl || pub.supabaseUrl || '').trim().replace(/\/+$/, ''),
        supabaseAnonKey: String(parsed.supabaseAnonKey || pub.supabaseAnonKey || '').trim(),
        firebaseDbUrl: String(parsed.firebaseDbUrl || pub.firebaseDbUrl || '').trim().replace(/\/+$/, ''),
        firebaseApiKey: String(parsed.firebaseApiKey || pub.firebaseApiKey || '').trim(),
        firebaseAuthDomain: String(parsed.firebaseAuthDomain || pub.firebaseAuthDomain || '').trim(),
        googleClientId: String(parsed.googleClientId || pub.googleClientId || '').trim(),
        aiProxyUrl: String(parsed.aiProxyUrl || '').trim(),
        memberName: String(parsed.memberName || 'Explorer').trim().slice(0, 28) || 'Explorer',
        sessionGeminiKey: String(sessionStorage.getItem(GEMINI_SESSION_KEY) || '').trim(),
      };
    } catch (_) {
      return {
        supabaseUrl: String(pub.supabaseUrl || '').trim().replace(/\/+$/, ''),
        supabaseAnonKey: String(pub.supabaseAnonKey || '').trim(),
        firebaseDbUrl: String(pub.firebaseDbUrl || '').trim(),
        firebaseApiKey: String(pub.firebaseApiKey || '').trim(),
        firebaseAuthDomain: String(pub.firebaseAuthDomain || '').trim(),
        googleClientId: String(pub.googleClientId || '').trim(),
        aiProxyUrl: '',
        memberName: 'Explorer',
        sessionGeminiKey: '',
      };
    }
  }

  function saveCloudConfig({
    supabaseUrl,
    supabaseAnonKey,
    firebaseDbUrl,
    firebaseApiKey,
    firebaseAuthDomain,
    googleClientId,
    aiProxyUrl,
    memberName,
    sessionGeminiKey,
  }) {
    const prev = getCloudConfig();
    const clean = {
      supabaseUrl: supabaseUrl !== undefined ? String(supabaseUrl || '').trim().replace(/\/+$/, '') : prev.supabaseUrl,
      supabaseAnonKey: supabaseAnonKey !== undefined ? String(supabaseAnonKey || '').trim() : prev.supabaseAnonKey,
      firebaseDbUrl: firebaseDbUrl !== undefined ? String(firebaseDbUrl || '').trim().replace(/\/+$/, '') : prev.firebaseDbUrl,
      firebaseApiKey: firebaseApiKey !== undefined ? String(firebaseApiKey || '').trim() : prev.firebaseApiKey,
      firebaseAuthDomain: firebaseAuthDomain !== undefined ? String(firebaseAuthDomain || '').trim() : prev.firebaseAuthDomain,
      googleClientId: googleClientId !== undefined ? String(googleClientId || '').trim() : prev.googleClientId,
      aiProxyUrl: aiProxyUrl !== undefined ? String(aiProxyUrl || '').trim() : prev.aiProxyUrl,
      memberName: memberName !== undefined ? (String(memberName || 'Explorer').trim().slice(0, 28) || 'Explorer') : prev.memberName,
    };
    localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(clean));
    if (sessionGeminiKey !== undefined) {
      const trimmed = String(sessionGeminiKey || '').trim();
      if (trimmed) sessionStorage.setItem(GEMINI_SESSION_KEY, trimmed);
      else sessionStorage.removeItem(GEMINI_SESSION_KEY);
    }
    return getCloudConfig();
  }

  async function firebaseRoomPut(roomCode, payload, authToken) {
    const cfg = getCloudConfig();
    if (!cfg.firebaseDbUrl || !roomCode) return false;
    const safeRoom = encodeURIComponent(roomCode.replace(/[^A-Za-z0-9_-]/g, ''));
    const authQs = authToken ? `?auth=${encodeURIComponent(authToken)}` : '';
    try {
      const resp = await fetch(`${cfg.firebaseDbUrl}/mindflux_rooms/${safeRoom}.json${authQs}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!resp.ok) {
        global.MindfluxTelemetry?.recordSync?.(false, `Room PUT failed (${resp.status})`);
      } else {
        global.MindfluxTelemetry?.recordSync?.(true, 'Room synced');
      }
      return resp.ok;
    } catch (_) {
      global.MindfluxTelemetry?.recordSync?.(false, 'Room PUT network error');
      return false;
    }
  }

  async function firebaseRoomGet(roomCode, authToken) {
    const cfg = getCloudConfig();
    if (!cfg.firebaseDbUrl || !roomCode) return null;
    const safeRoom = encodeURIComponent(roomCode.replace(/[^A-Za-z0-9_-]/g, ''));
    const authQs = authToken ? `?auth=${encodeURIComponent(authToken)}` : '';
    try {
      const resp = await fetch(`${cfg.firebaseDbUrl}/mindflux_rooms/${safeRoom}.json${authQs}`);
      if (!resp.ok) {
        global.MindfluxTelemetry?.recordSync?.(false, `Room GET failed (${resp.status})`);
        return null;
      }
      return await resp.json();
    } catch (_) {
      global.MindfluxTelemetry?.recordSync?.(false, 'Room GET network error');
      return null;
    }
  }

  async function callGeminiMultimodal({ prompt, imageDataUrl }) {
    const cfg = getCloudConfig();
    const endpoint = cfg.aiProxyUrl || '/api/ai/analyze';

    const base64Match = String(imageDataUrl || '').match(/^data:([^;]+);base64,(.+)$/);
    if (!base64Match && !cfg.aiProxyUrl && !cfg.sessionGeminiKey) {
      global.MindfluxTelemetry?.recordAi?.(false, 'AI offline fallback (no endpoint)');
      return { ok: false, reason: 'no_endpoint', mode: 'offline' };
    }
    const [, mimeType, b64] = base64Match || ['', '', ''];

    try {
      // Prefer server-side proxy endpoint so private API keys never live in frontend code
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, mimeType, imageBase64: b64 }),
      });
      if (resp.ok) {
        const json = await resp.json();
        const text = String(json.text || json.summary || '').trim();
        if (text) {
          global.MindfluxTelemetry?.recordAi?.(true, 'Proxy AI response received');
          return { ok: true, text, mode: 'ai' };
        }
      }

      // Optional user-provided session-only key fallback (never shipped in source code)
      if (cfg.sessionGeminiKey && base64Match) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cfg.sessionGeminiKey)}`;
        const gResp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: b64 } },
              ],
            }],
          }),
        });
        if (!gResp.ok) {
          global.MindfluxTelemetry?.recordAi?.(false, `Gemini error (${gResp.status})`);
          return { ok: false, reason: `gemini_${gResp.status}`, mode: 'offline' };
        }
        const data = await gResp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const ok = Boolean(text.trim());
        global.MindfluxTelemetry?.recordAi?.(ok, ok ? 'Session Gemini response' : 'Empty Gemini response');
        return { ok, text: text.trim(), mode: ok ? 'ai' : 'offline' };
      }

      global.MindfluxTelemetry?.recordAi?.(false, `AI proxy unavailable (${resp.status})`);
      return { ok: false, reason: `proxy_${resp.status}`, mode: 'offline' };
    } catch (_) {
      global.MindfluxTelemetry?.recordAi?.(false, 'AI network error — offline fallback');
      return { ok: false, reason: 'network_error', mode: 'offline' };
    }
  }

  const AUTH_SESSION_KEY = 'mindflux_auth_session_v1';
  const LEGACY_MIGRATED_KEY = 'mindflux_legacy_migrated_v1';
  let activeAccountEmail = '';

  function normalizeAccountEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function readSessionEmailFromStorage() {
    try {
      const raw = localStorage.getItem(AUTH_SESSION_KEY);
      if (!raw) return '';
      const parsed = JSON.parse(raw);
      return normalizeAccountEmail(parsed?.email);
    } catch (_) {
      return '';
    }
  }

  function setActiveAccount(email) {
    activeAccountEmail = normalizeAccountEmail(email);
    return activeAccountEmail;
  }

  function getActiveAccountEmail() {
    if (activeAccountEmail) return activeAccountEmail;
    return readSessionEmailFromStorage();
  }

  function scopedStorageKey(baseKey, emailOverride) {
    const email = normalizeAccountEmail(
      emailOverride !== undefined ? emailOverride : getActiveAccountEmail()
    );
    if (!email) return baseKey;
    const slug = email.replace(/[^a-z0-9@._-]/g, '_');
    return `${baseKey}::acct::${slug}`;
  }

  function readScopedJson(baseKey, fallback = null, emailOverride) {
    const key = scopedStorageKey(baseKey, emailOverride);
    try {
      const scopedRaw = localStorage.getItem(key);
      if (scopedRaw !== null) {
        return { data: JSON.parse(scopedRaw), fromLegacy: false, key };
      }
      // Migrate unscoped legacy localStorage once into the first signed-in account on this browser
      if (key !== baseKey && !localStorage.getItem(LEGACY_MIGRATED_KEY)) {
        const legacyRaw = localStorage.getItem(baseKey);
        if (legacyRaw !== null) {
          const parsedLegacy = JSON.parse(legacyRaw);
          localStorage.setItem(key, legacyRaw);
          return { data: parsedLegacy, fromLegacy: true, key };
        }
      }
    } catch (_) {}
    return { data: fallback, fromLegacy: false, key };
  }

  function markLegacyMigrated() {
    try {
      localStorage.setItem(LEGACY_MIGRATED_KEY, new Date().toISOString());
    } catch (_) {}
  }

  function extractFirebaseProjectId(authDomain, explicitProjectId) {
    if (explicitProjectId && String(explicitProjectId).trim()) {
      return String(explicitProjectId).trim();
    }
    const domain = String(authDomain || '').trim();
    if (!domain) return '';
    return domain.replace(/\.(firebaseapp\.com|web\.app)$/i, '');
  }

  function trimCloudPayload(payload) {
    const clone = JSON.parse(JSON.stringify(payload || {}));
    if (clone.appState && Array.isArray(clone.appState.activityLog) && clone.appState.activityLog.length > 80) {
      clone.appState.activityLog = clone.appState.activityLog.slice(0, 80);
    }
    let json = JSON.stringify(clone);
    if (json.length <= 820000) return json;

    if (Array.isArray(clone.snaps)) {
      clone.snaps = clone.snaps.map((snap, idx) => {
        if (!snap || typeof snap !== 'object') return snap;
        if (idx < 3 && snap.dataUrl && snap.dataUrl.length < 180000) return snap;
        const { dataUrl, ...rest } = snap;
        return { ...rest, dataUrl: '', cloudMediaOmitted: Boolean(dataUrl) };
      });
    }
    json = JSON.stringify(clone);
    if (json.length <= 880000) return json;

    if (Array.isArray(clone.snaps)) {
      clone.snaps = clone.snaps.map((snap) => {
        if (!snap || typeof snap !== 'object') return snap;
        const { dataUrl, ...rest } = snap;
        return { ...rest, dataUrl: '', cloudMediaOmitted: Boolean(dataUrl) };
      });
      json = JSON.stringify(clone);
    }
    return json;
  }

  function buildUserDocUrl({ projectId, apiKey, uid }) {
    return (
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
      `/databases/(default)/documents/mindflux_users/${encodeURIComponent(uid)}?key=${encodeURIComponent(apiKey)}`
    );
  }

  async function firestoreGetUserDoc({ projectId, apiKey, uid, idToken }) {
    if (!projectId || !apiKey || !uid || !idToken) {
      return { ok: false, reason: 'missing_credentials' };
    }
    try {
      const resp = await fetch(buildUserDocUrl({ projectId, apiKey, uid }), {
        method: 'GET',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (resp.status === 404) {
        return { ok: true, exists: false, updatedAt: 0, payload: null };
      }
      if (!resp.ok) {
        global.MindfluxTelemetry?.recordSync?.(false, `Firestore read (${resp.status})`);
        return { ok: false, status: resp.status, reason: `firestore_get_${resp.status}` };
      }
      const doc = await resp.json();
      const fields = doc?.fields || {};
      const updatedAtRaw = fields.updatedAt?.integerValue ?? fields.updatedAt?.doubleValue ?? 0;
      const updatedAt = Number(updatedAtRaw) || 0;
      const email = normalizeAccountEmail(fields.email?.stringValue || '');
      const payloadStr = fields.payloadJson?.stringValue || '';
      const payload = payloadStr ? JSON.parse(payloadStr) : null;
      global.MindfluxTelemetry?.recordSync?.(true, 'Firestore pull OK');
      return { ok: true, exists: Boolean(payload), updatedAt, email, payload };
    } catch (err) {
      global.MindfluxTelemetry?.recordSync?.(false, 'Firestore pull network error');
      return { ok: false, reason: 'network_error', detail: String(err?.message || err) };
    }
  }

  async function firestoreSaveUserDoc({ projectId, apiKey, uid, idToken, email, updatedAt, payload }) {
    if (!projectId || !apiKey || !uid || !idToken) {
      return { ok: false, reason: 'missing_credentials' };
    }
    try {
      const payloadJson = trimCloudPayload(payload);
      const ts = Math.max(1, Math.round(Number(updatedAt) || Date.now()));
      const body = {
        fields: {
          email: { stringValue: normalizeAccountEmail(email) },
          updatedAt: { integerValue: String(ts) },
          schemaVersion: { integerValue: '2' },
          payloadJson: { stringValue: payloadJson },
        },
      };
      const resp = await fetch(buildUserDocUrl({ projectId, apiKey, uid }), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(body),
      });
      if (!resp.ok) {
        global.MindfluxTelemetry?.recordSync?.(false, `Firestore write (${resp.status})`);
        return { ok: false, status: resp.status, reason: `firestore_patch_${resp.status}` };
      }
      global.MindfluxTelemetry?.recordSync?.(true, 'Firestore save OK');
      return { ok: true, updatedAt: ts, bytes: payloadJson.length };
    } catch (err) {
      global.MindfluxTelemetry?.recordSync?.(false, 'Firestore write network error');
      return { ok: false, reason: 'network_error', detail: String(err?.message || err) };
    }
  }

  let localHealthAiPromise = null;

  async function isLocalAiProxyEnabled() {
    if (!localHealthAiPromise) {
      localHealthAiPromise = fetch('/api/health', { method: 'GET' })
        .then((r) => (r.ok ? r.json() : { aiConfigured: false }))
        .then((d) => Boolean(d && d.aiConfigured))
        .catch(() => false);
    }
    return localHealthAiPromise;
  }

  async function analyzePromptWithAi(rawText, options = {}) {
    const cfg = getCloudConfig();
    const t0 = typeof global.performance?.now === 'function' ? global.performance.now() : Date.now();
    const localStructured = global.MindfluxCore?.analyzePromptStructured
      ? global.MindfluxCore.analyzePromptStructured(rawText, options.nowRef)
      : null;

    let endpoint = cfg.aiProxyUrl || (typeof global.location?.origin === 'string' && /^https?:/i.test(global.location.protocol || '') && !/github\.io$/i.test(global.location.hostname || '') ? '/api/ai/analyze' : '');
    if (endpoint === '/api/ai/analyze' && !cfg.aiProxyUrl) {
      const enabled = await isLocalAiProxyEnabled();
      if (!enabled) endpoint = '';
    }
    if (!endpoint || (typeof global.navigator !== 'undefined' && global.navigator.onLine === false)) {
      const dt = (typeof global.performance?.now === 'function' ? global.performance.now() : Date.now()) - t0;
      global.MindfluxTelemetry?.recordAi?.(false, endpoint ? 'Offline network — local semantic engine' : 'Offline semantic engine active');
      global.MindfluxTelemetry?.recordPerf?.('ai_offline_parse', dt);
      return { ok: true, mode: 'offline', structured: localStructured, reason: endpoint ? 'offline_network' : 'offline_local_engine' };
    }

    try {
      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const to = ctrl ? setTimeout(() => ctrl.abort(), 3200) : null;
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: String(rawText || '').slice(0, 8000), structured: true }),
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (to) clearTimeout(to);
      const dt = (typeof global.performance?.now === 'function' ? global.performance.now() : Date.now()) - t0;
      if (resp.ok) {
        const json = await resp.json();
        const structured = json?.structured && global.MindfluxCore?.validateAiPayload
          ? global.MindfluxCore.validateAiPayload({ ...json.structured, mode: 'ai' })
          : null;
        if (structured) {
          global.MindfluxTelemetry?.recordAi?.(true, `AI structured response (${Math.round(dt)}ms)`);
          global.MindfluxTelemetry?.recordPerf?.('ai_cloud_parse', dt);
          return { ok: true, mode: 'ai', structured };
        }
      }
      global.MindfluxTelemetry?.recordAi?.(false, `AI fallback (${resp.status})`);
      return { ok: true, mode: 'offline', structured: localStructured, reason: `fallback_${resp.status}` };
    } catch (_) {
      global.MindfluxTelemetry?.recordAi?.(false, 'AI unreachable — offline semantic fallback');
      return { ok: true, mode: 'offline', structured: localStructured, reason: 'network_fallback' };
    }
  }

  const DATE_FORMAT_OPTIONS = [
    { id: 'iso', label: '🌐 International (YYYY-MM-DD)', sample: '2026-12-27' },
    { id: 'us', label: '🇺🇸 United States (MM/DD/YYYY)', sample: '12/27/2026' },
    { id: 'uk', label: '🇬🇧 UK / India / AU (DD/MM/YYYY)', sample: '27/12/2026' },
    { id: 'eu', label: '🇩🇪 Europe (DD.MM.YYYY)', sample: '27.12.2026' },
    { id: 'jp', label: '🇯🇵 Japan / Korea (YYYY/MM/DD)', sample: '2026/12/27' },
    { id: 'named', label: '🇨🇦 Named Month (MMM D, YYYY)', sample: 'Dec 27, 2026' },
  ];

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let activeDateFormat = 'iso';

  function setDateFormatStyle(fmtId) {
    const valid = DATE_FORMAT_OPTIONS.some((x) => x.id === fmtId);
    activeDateFormat = valid ? fmtId : 'iso';
    return activeDateFormat;
  }

  function getDateFormatStyle() {
    return activeDateFormat;
  }

  function parseFlexibleDate(input) {
    if (!input) return null;
    if (input instanceof Date) {
      if (Number.isNaN(input.getTime())) return null;
      return {
        dt: input,
        y: input.getFullYear(),
        m: input.getMonth() + 1,
        d: input.getDate(),
      };
    }
    const str = String(input).trim();
    const dateOnly = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnly) {
      const y = Number(dateOnly[1]);
      const m = Number(dateOnly[2]);
      const d = Number(dateOnly[3]);
      const dt = new Date(y, m - 1, d, 12, 0, 0);
      if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
        return null; // Reject invalid calendar dates (e.g., 2026-02-30)
      }
      return {
        dt,
        y,
        m,
        d,
      };
    }
    const dt = new Date(str);
    if (Number.isNaN(dt.getTime())) return null;
    return {
      dt,
      y: dt.getFullYear(),
      m: dt.getMonth() + 1,
      d: dt.getDate(),
    };
  }

  function formatDateDisplay(input, fmtOverride) {
    const parts = parseFlexibleDate(input);
    if (!parts) return String(input || '');
    const fmt = fmtOverride || activeDateFormat || 'iso';
    const yyyy = String(parts.y);
    const mm = String(parts.m).padStart(2, '0');
    const dd = String(parts.d).padStart(2, '0');
    if (fmt === 'us') return `${mm}/${dd}/${yyyy}`;
    if (fmt === 'uk') return `${dd}/${mm}/${yyyy}`;
    if (fmt === 'eu') return `${dd}.${mm}.${yyyy}`;
    if (fmt === 'jp') return `${yyyy}/${mm}/${dd}`;
    if (fmt === 'named') return `${MONTHS_SHORT[parts.m - 1] || mm} ${parts.d}, ${yyyy}`;
    return `${yyyy}-${mm}-${dd}`;
  }

  function formatDateTimeDisplay(input, fmtOverride) {
    const parts = parseFlexibleDate(input);
    if (!parts) return 'Scheduled';
    const fmt = fmtOverride || activeDateFormat || 'iso';
    const datePart = formatDateDisplay(parts.dt, fmt);
    const use12h = fmt === 'us' || fmt === 'named';
    let timePart = '';
    if (use12h) {
      let h = parts.dt.getHours();
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      const mins = String(parts.dt.getMinutes()).padStart(2, '0');
      timePart = `${h}:${mins} ${ampm}`;
    } else {
      const hh = String(parts.dt.getHours()).padStart(2, '0');
      const mins = String(parts.dt.getMinutes()).padStart(2, '0');
      timePart = `${hh}:${mins}`;
    }
    return `${datePart}, ${timePart}`;
  }

  global.MindfluxCloud = {
    DATE_FORMAT_OPTIONS,
    setDateFormatStyle,
    getDateFormatStyle,
    formatDateDisplay,
    formatDateTimeDisplay,
    saveMedia,
    getMedia,
    deleteMedia,
    fileToDataUrl,
    compressImageDataUrl,
    getCloudConfig,
    saveCloudConfig,
    firebaseRoomPut,
    firebaseRoomGet,
    callGeminiMultimodal,
    analyzePromptWithAi,
    setActiveAccount,
    getActiveAccountEmail,
    normalizeAccountEmail,
    scopedStorageKey,
    readScopedJson,
    markLegacyMigrated,
    extractFirebaseProjectId,
    firestoreGetUserDoc,
    firestoreSaveUserDoc,
  };
})(window);
