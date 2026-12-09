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

/**
 * Simple in-memory sliding window. Good enough for a portfolio, but it resets
 * on cold starts and is scoped to a single serverless instance.
 */
function rateLimit(key, limit, windowMs) {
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
  }

  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
  };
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
