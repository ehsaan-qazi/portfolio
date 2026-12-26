'use strict';

const {
  escapeHtml,
  getClientIp,
  httpError,
  methodNotAllowed,
  rateLimit,
  readJsonBody,
  sendJson
} = require('../lib/api-utils');

const NEEDS = [
  'Full-Stack & AI Development',
  'Web Development',
  'App Development',
  'SEO (AEO + GEO)'
];

const BUDGETS = [
  'Under $100',
  '$100\u2013$1K',
  '$1K\u2013$5K',
  'More than $5K'
];

const RECIPIENT = process.env.CONTACT_TO_EMAIL || 'ehsaanbusinesshandle@gmail.com';
const SENDER = process.env.RESEND_FROM_EMAIL || process.env.MAIL_FROM || '';
const RESEND_KEY = process.env.RESEND_API_KEY || '';
const RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 };
const MIN_FILL_MS = 2000;
const MAX_FORM_AGE_MS = 2 * 60 * 60 * 1000;

function asTrimmedString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validate(payload) {
  const fields = {};

  const name = asTrimmedString(payload.name);
  if (name.length < 2 || name.length > 80) {
    fields.name = 'Please enter a name between 2 and 80 characters.';
  }

  const email = asTrimmedString(payload.email);
  const emailLooksValid = email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  if (!emailLooksValid) {
    fields.email = 'Please enter a valid email address.';
  }

  const description = asTrimmedString(payload.description);
  if (description.length < 10 || description.length > 4000) {
    fields.description = 'Please describe your project in 10 to 4000 characters.';
  }

  const rawNeeds = Array.isArray(payload.needs) ? payload.needs : [];
  const needs = [...new Set(rawNeeds.filter((item) => typeof item === 'string'))];
  if (needs.some((item) => !NEEDS.includes(item))) {
    fields.needs = 'Please choose from the listed service options.';
  }

  const budget = asTrimmedString(payload.budget);
  if (budget && !BUDGETS.includes(budget)) {
    fields.budget = 'Please choose from the listed budget options.';
  }

  return {
    ok: Object.keys(fields).length === 0,
    fields,
    value: { name, email, description, needs, budget }
  };
}

function buildEmail(value, meta) {
  const subjectName = value.name.replace(/[\r\n]+/g, ' ');
  const subject = `New portfolio inquiry \u2014 ${subjectName}`;
  const needsLabel = value.needs.length ? value.needs.join(', ') : 'Not specified';
  const budgetLabel = value.budget || 'Not specified';

  const text = [
    'New portfolio contact form submission',
    '',
    `Name: ${value.name}`,
    `Email: ${value.email}`,
    `Needs: ${needsLabel}`,
    `Budget: ${budgetLabel}`,
    '',
    'Project description:',
    value.description,
    '',
    `Submitted: ${meta.submittedAt}`,
    `IP: ${meta.ip}`
  ].join('\n');

  const html = `
    <div style="font-family:Arial,sans-serif;color:#111827;line-height:1.6;max-width:640px">
      <h2 style="margin:0 0 16px;font-size:20px">New portfolio inquiry</h2>
      <table role="presentation" style="border-collapse:collapse;width:100%;font-size:14px">
        <tr><td style="padding:6px 12px 6px 0;color:#6b7280">Name</td><td style="padding:6px 0"><strong>${escapeHtml(value.name)}</strong></td></tr>
        <tr><td style="padding:6px 12px 6px 0;color:#6b7280">Email</td><td style="padding:6px 0">${escapeHtml(value.email)}</td></tr>
        <tr><td style="padding:6px 12px 6px 0;color:#6b7280">Needs</td><td style="padding:6px 0">${escapeHtml(needsLabel)}</td></tr>
        <tr><td style="padding:6px 12px 6px 0;color:#6b7280">Budget</td><td style="padding:6px 0">${escapeHtml(budgetLabel)}</td></tr>
        <tr><td style="padding:6px 12px 6px 0;color:#6b7280">Submitted</td><td style="padding:6px 0">${escapeHtml(meta.submittedAt)}</td></tr>
      </table>
      <h3 style="margin:24px 0 8px;font-size:15px">Project description</h3>
      <p style="margin:0;white-space:pre-wrap;font-size:14px">${escapeHtml(value.description)}</p>
      <p style="margin:24px 0 0;font-size:12px;color:#9ca3af">Sent from the portfolio contact form. IP: ${escapeHtml(meta.ip)}</p>
    </div>
  `;

  return { subject, text, html };
}

async function sendWithResend(value, meta) {
  if (!RESEND_KEY || !SENDER) {
    throw httpError(500, 'The email service is not configured yet.');
  }

  const { subject, text, html } = buildEmail(value, meta);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  let response;

  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: SENDER,
        to: [RECIPIENT],
        reply_to: value.email,
        subject,
        text,
        html
      }),
      signal: controller.signal
    });
  } catch (error) {
    const timedOut = error && error.name === 'AbortError';
    console.error('[contact] Resend request failed:', timedOut ? 'timeout' : error.message);
    throw httpError(502, 'The email service did not respond. Please try again.');
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error('[contact] Resend rejected the request:', response.status, detail.slice(0, 500));
    throw httpError(502, 'The email could not be sent. Please try again.');
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    methodNotAllowed(res, ['POST']);
    return;
  }

  let payload;

  try {
    payload = await readJsonBody(req);
  } catch (error) {
    sendJson(res, error.statusCode || 400, {
      ok: false,
      error: error.statusCode === 413 ? 'The message is too long.' : 'Invalid request body.'
    });
    return;
  }

  const honeypot = asTrimmedString(payload.company);
  if (honeypot) {
    sendJson(res, 400, { ok: false, error: 'Submission rejected.' });
    return;
  }

  const startedAt = Number(payload.formStartedAt);
  const elapsed = Date.now() - startedAt;

  if (!Number.isFinite(startedAt) || elapsed < MIN_FILL_MS) {
    sendJson(res, 400, { ok: false, error: 'Submission rejected. Please try again.' });
    return;
  }

  if (elapsed > MAX_FORM_AGE_MS) {
    sendJson(res, 400, { ok: false, error: 'This form session expired. Please reload the page.' });
    return;
  }

  const validation = validate(payload);
  if (!validation.ok) {
    sendJson(res, 400, {
      ok: false,
      error: 'Please check the highlighted fields and try again.',
      fields: validation.fields
    });
    return;
  }

  const ip = getClientIp(req);
  const limit = await rateLimit(`contact:${ip}`, RATE_LIMIT.limit, RATE_LIMIT.windowMs);

  if (!limit.allowed) {
    sendJson(
      res,
      429,
      { ok: false, error: 'Too many messages from this connection. Please try again later.' },
      { 'Retry-After': String(limit.retryAfter) }
    );
    return;
  }

  try {
    await sendWithResend(validation.value, {
      submittedAt: new Date().toISOString(),
      ip
    });

    sendJson(res, 200, { ok: true });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status >= 500) console.error('[contact]', error.message);
    sendJson(res, status, {
      ok: false,
      error: status >= 500
        ? 'The message could not be sent right now. Please email ehsaanbusinesshandle@gmail.com instead.'
        : error.message
    });
  }
};
