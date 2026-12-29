const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB cap for AI proxy requests
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 30;
const rateBuckets = new Map();
const Core = require('./public/js/mindflux_core.js');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
};

function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' https://accounts.google.com https://www.gstatic.com https://cdn.jsdelivr.net; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com data:; " +
    "img-src 'self' data: blob: https:; " +
    "media-src 'self' data: blob:; " +
    "connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://*.firebaseio.com https://*.supabase.co https://www.googleapis.com https://generativelanguage.googleapis.com;"
  );
}

function isRateLimited(ip) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip) || { count: 0, resetAt: now + RATE_WINDOW_MS };
  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + RATE_WINDOW_MS;
  }
  bucket.count += 1;
  rateBuckets.set(ip, bucket);
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (now > v.resetAt) rateBuckets.delete(k);
    }
  }
  return bucket.count > RATE_MAX_REQUESTS;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        reject(new Error('payload_too_large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (_) {
        reject(new Error('invalid_json'));
      }
    });
    req.on('error', () => reject(new Error('stream_error')));
  });
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function handleAiAnalyze(req, res) {
  const clientIp = req.socket?.remoteAddress || 'unknown';
  if (isRateLimited(clientIp)) {
    sendJson(res, 429, { ok: false, error: 'rate_limited', mode: 'offline' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const code = err.message === 'payload_too_large' ? 413 : 400;
    sendJson(res, code, { ok: false, error: err.message, mode: 'offline' });
    return;
  }

  const prompt = String(body.prompt || '').trim().slice(0, 8000);
  if (!prompt) {
    sendJson(res, 400, { ok: false, error: 'empty_prompt', mode: 'offline' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    // Gracefully signal client to use offline semantic engine — never expose secrets
    sendJson(res, 503, { ok: false, error: 'ai_not_configured', mode: 'offline' });
    return;
  }

  const parts = [{ text: prompt }];
  if (body.imageBase64 && body.mimeType && /^image\/(png|jpeg|jpg|webp)$/i.test(String(body.mimeType))) {
    parts.push({
      inline_data: {
        mime_type: String(body.mimeType),
        data: String(body.imageBase64),
      },
    });
  }

  try {
    const wantStructured = body.structured !== false && !b64Match(body);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const payload = wantStructured
      ? {
          contents: [{ parts: [{ text: `Extract structured JSON (keys: summary, intents[], tasks[{title,category,importance,dueAt,recurrence,durationMinutes}], reminders[{title,dueAt,recurrence}], notes[]) from: ${prompt}` }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }
      : { contents: [{ parts }] };

    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!upstream.ok) {
      sendJson(res, 502, { ok: false, error: `upstream_${upstream.status}`, mode: 'offline' });
      return;
    }
    const data = await upstream.json();
    const text = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
    const parsedJson = wantStructured ? Core.safeJsonParse(text, null) : null;
    const structured = parsedJson ? Core.validateAiPayload({ ...parsedJson, mode: 'ai' }) : null;
    sendJson(res, 200, { ok: Boolean(text), text, structured, mode: 'ai' });
  } catch (_) {
    sendJson(res, 502, { ok: false, error: 'upstream_network_error', mode: 'offline' });
  }
}

function b64Match(body) {
  return Boolean(body && body.imageBase64 && body.mimeType);
}

const server = http.createServer((req, res) => {
  applySecurityHeaders(res);

  const rawUrl = req.url || '/';
  let urlPath = rawUrl.split('?')[0];
  try {
    urlPath = decodeURIComponent(urlPath);
  } catch (_) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  if (urlPath === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      service: 'mindflux',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (urlPath === '/api/ai/analyze' && req.method === 'POST') {
    handleAiAnalyze(req, res);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const normalized = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  const relPath = normalized === '/' ? 'index.html' : normalized.replace(/^[/\\]+/, '');
  let filePath = path.resolve(PUBLIC_DIR, relPath);

  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Do not serve index.html for missing JS/CSS/JSON/asset requests
      const reqExt = path.extname(urlPath).toLowerCase();
      if (reqExt && reqExt !== '.html') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      filePath = path.join(PUBLIC_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isMedia = ext === '.mp3' || ext === '.ogg' || ext === '.png' || ext === '.jpg' || ext === '.webp' || ext === '.svg';
    const isSw = path.basename(filePath) === 'sw.js';
    const cacheControl = isSw || ext === '.html'
      ? 'no-cache, no-store, must-revalidate'
      : (isMedia ? 'public, max-age=86400' : 'public, max-age=300');

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal Server Error');
        return;
      }

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': cacheControl,
      });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  });
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`MindFlux running at http://${HOST}:${PORT}`);
  });
}

module.exports = { server, applySecurityHeaders };
