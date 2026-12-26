'use strict';

/**
 * Small, dependency-free helpers shared by the Vercel functions.
 * Kept in /lib (not /api) so Vercel does not expose it as an endpoint.
 */

const rateBuckets = new Map();
const MAX_BUCKETS = 5000;

function httpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getClientIp(req) {
  const forwarded = req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']);
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;

  if (typeof first === 'string' && first.trim()) {
    return first.split(',')[0].trim();
  }

  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

// The in-process counter also provides a fallback during store outages.
function localLimit(key, limit, windowMs) {
  const now = Date.now();
  let bucket = rateBuckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + windowMs };
    rateBuckets.set(key, bucket);
  }

  bucket.count += 1;

  if (rateBuckets.size > MAX_BUCKETS) {
    for (const [bucketKey, value] of rateBuckets) {
      if (now >= value.resetAt) rateBuckets.delete(bucketKey);
    }
    if (rateBuckets.size > MAX_BUCKETS) rateBuckets.delete(rateBuckets.keys().next().value);
  }

  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
  };
}

async function rateLimit(key, limit, windowMs) {
  const local = localLimit(key, limit, windowMs);
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return local;

  // Increment and set expiry together so concurrent instances share one window.
  const script = `
    local count = redis.call('INCR', KEYS[1])
    if count == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
    return {count, redis.call('PTTL', KEYS[1])}
  `;
  try {
    const id = require('node:crypto').createHmac('sha256', token).update(key).digest('hex');
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(['EVAL', script, 1, 'portfolio:limits:' + id, windowMs]),
      signal: AbortSignal.timeout(2000)
    });
    if (!response.ok) throw new Error();
    const { result } = await response.json();
    if (!Array.isArray(result) || result.length !== 2 || !result.every(Number.isInteger)) {
      throw new Error();
    }
    const [count, ttl] = result;
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      retryAfter: Math.max(1, Math.ceil(ttl / 1000))
    };
  } catch {
    console.warn('Shared rate limiter unavailable. Using local limits.');
    return local;
  }
}

async function readJsonBody(req, maxBytes = 16384) {
  if (req.body !== undefined && req.body !== null && req.body !== '') {
    if (Buffer.isBuffer(req.body)) {
      if (req.body.length > maxBytes) throw httpError(413, 'Payload too large.');
      try {
        return JSON.parse(req.body.toString('utf8'));
      } catch {
        throw httpError(400, 'Invalid JSON body.');
      }
    }

    if (typeof req.body === 'object') return req.body;

    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body) > maxBytes) throw httpError(413, 'Payload too large.');
      try {
        return JSON.parse(req.body);
      } catch {
        throw httpError(400, 'Invalid JSON body.');
      }
    }
  }

  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw httpError(413, 'Payload too large.');
    chunks.push(chunk);
  }

  if (!chunks.length) return {};

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw httpError(400, 'Invalid JSON body.');
  }
}

function sendJson(res, statusCode, payload, headers) {
  const body = JSON.stringify(payload);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (headers && typeof headers === 'object') {
    for (const [name, value] of Object.entries(headers)) {
      res.setHeader(name, value);
    }
  }

  res.end(body);
}

function methodNotAllowed(res, allowedMethods) {
  res.setHeader('Allow', allowedMethods.join(', '));
  sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = {
  escapeHtml,
  getClientIp,
  httpError,
  methodNotAllowed,
  rateLimit,
  readJsonBody,
  sendJson
};
