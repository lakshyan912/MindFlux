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

  async function firebaseRoomPut(roomCode, payload) {
    const cfg = getCloudConfig();
    if (!cfg.firebaseDbUrl || !roomCode) return false;
    const safeRoom = encodeURIComponent(roomCode.replace(/[^A-Za-z0-9_-]/g, ''));
    try {
      const resp = await fetch(`${cfg.firebaseDbUrl}/mindflux_rooms/${safeRoom}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return resp.ok;
    } catch (_) {
      return false;
    }
  }

  async function firebaseRoomGet(roomCode) {
    const cfg = getCloudConfig();
    if (!cfg.firebaseDbUrl || !roomCode) return null;
    const safeRoom = encodeURIComponent(roomCode.replace(/[^A-Za-z0-9_-]/g, ''));
    try {
      const resp = await fetch(`${cfg.firebaseDbUrl}/mindflux_rooms/${safeRoom}.json`);
      if (!resp.ok) return null;
      return await resp.json();
    } catch (_) {
      return null;
    }
  }

  async function callGeminiMultimodal({ prompt, imageDataUrl }) {
    const cfg = getCloudConfig();
    if (!cfg.aiProxyUrl && !cfg.sessionGeminiKey) {
      return { ok: false, reason: 'no_endpoint' };
    }

    const base64Match = String(imageDataUrl || '').match(/^data:([^;]+);base64,(.+)$/);
    if (!base64Match) return { ok: false, reason: 'invalid_image' };
    const [, mimeType, b64] = base64Match;

    try {
      if (cfg.aiProxyUrl) {
        const resp = await fetch(cfg.aiProxyUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, mimeType, imageBase64: b64 }),
        });
        if (!resp.ok) return { ok: false, reason: `proxy_${resp.status}` };
        const json = await resp.json();
        return { ok: true, text: String(json.text || json.summary || '').trim(), mode: 'proxy' };
      }

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cfg.sessionGeminiKey)}`;
      const resp = await fetch(url, {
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
      if (!resp.ok) return { ok: false, reason: `gemini_${resp.status}` };
      const data = await resp.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { ok: Boolean(text.trim()), text: text.trim(), mode: 'gemini' };
    } catch (_) {
      return { ok: false, reason: 'network_error' };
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
        return { ok: false, status: resp.status, reason: `firestore_get_${resp.status}` };
      }
      const doc = await resp.json();
      const fields = doc?.fields || {};
      const updatedAtRaw = fields.updatedAt?.integerValue ?? fields.updatedAt?.doubleValue ?? 0;
      const updatedAt = Number(updatedAtRaw) || 0;
      const email = normalizeAccountEmail(fields.email?.stringValue || '');
      const payloadStr = fields.payloadJson?.stringValue || '';
      const payload = payloadStr ? JSON.parse(payloadStr) : null;
      return { ok: true, exists: Boolean(payload), updatedAt, email, payload };
    } catch (err) {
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
          schemaVersion: { integerValue: '1' },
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
        return { ok: false, status: resp.status, reason: `firestore_patch_${resp.status}` };
      }
      return { ok: true, updatedAt: ts, bytes: payloadJson.length };
    } catch (err) {
      return { ok: false, reason: 'network_error', detail: String(err?.message || err) };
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
      return {
        dt: new Date(y, m - 1, d, 12, 0, 0),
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
