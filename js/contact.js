'use strict';

(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const statusEl = document.getElementById('contactStatus');
  const submitBtn = form.querySelector('.contact-cta');
  const submitText = form.querySelector('.contact-cta-text');
  const startedAtInput = document.getElementById('formStartedAt');
  const honeypot = document.getElementById('company');

  let submitting = false;
  let defaultButtonText = submitText ? submitText.textContent : 'Submit';

  function setStartedAt() {
    if (startedAtInput) startedAtInput.value = String(Date.now());
  }

  function clearFieldErrors() {
    form.querySelectorAll('.is-invalid').forEach((field) => {
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
    });
  }

  function showStatus(type, message, options) {
    if (!statusEl) return;

    statusEl.replaceChildren();

    const box = document.createElement('div');
    box.className = `contact-status__box contact-status__box--${type}`;

    const text = document.createElement('p');
    text.className = 'contact-status__text';
    text.textContent = message;

    if (options && options.emailFallback) {
      const link = document.createElement('a');
      link.href = 'mailto:ehsaanbusinesshandle@gmail.com';
      link.textContent = 'ehsaanbusinesshandle@gmail.com';
      text.append(' ', link);
    }

    box.append(text);
    statusEl.append(box);
  }

  function setLoading(isLoading) {
    submitting = isLoading;

    if (submitBtn) {
      submitBtn.disabled = isLoading;
      submitBtn.classList.toggle('is-loading', isLoading);
      submitBtn.setAttribute('aria-busy', isLoading ? 'true' : 'false');
    }

    if (submitText) {
      submitText.textContent = isLoading ? 'Sending…' : defaultButtonText;
    }
  }

  function markInvalidFields(fields) {
    if (!fields || typeof fields !== 'object') return;

    Object.keys(fields).forEach((name) => {
      const field = form.querySelector(`[name="${name}"]`);
      if (!field) return;
      field.classList.add('is-invalid');
      field.setAttribute('aria-invalid', 'true');
    });
  }

  async function submitForm(event) {
    event.preventDefault();
    if (submitting) return;

    clearFieldErrors();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const description = form.description.value.trim();
    if (description.length < 10) {
      form.description.classList.add('is-invalid');
      form.description.setAttribute('aria-invalid', 'true');
      form.description.focus();
      showStatus('error', 'Please add a little more detail about your project (at least 10 characters).');
      return;
    }

    if (navigator.onLine === false) {
      showStatus('error', 'You appear to be offline. Please reconnect and try again, or email', { emailFallback: true });
      return;
    }

    const needs = Array.from(form.querySelectorAll('input[name="needs"]:checked')).map((input) => input.value);
    const budgetField = form.querySelector('input[name="budget"]:checked');

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      description,
      needs,
      budget: budgetField ? budgetField.value : '',
      company: honeypot ? honeypot.value : '',
      formStartedAt: Number(startedAtInput ? startedAtInput.value : 0)
    };

    setLoading(true);
    showStatus('loading', 'Sending your message…');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await response.json().catch(() => null)
        : null;

      if (!response.ok || !data || data.ok !== true) {
        if (response.status === 404 || !data) {
          showStatus('error', 'The contact form is not available on this preview. Please email me directly at', { emailFallback: true });
          return;
        }

        markInvalidFields(data.fields);
        showStatus('error', data.error || 'Your message could not be sent. Please try again.');
        return;
      }

      form.reset();
      setStartedAt();
      clearFieldErrors();
      showStatus('success', 'Thanks — your message is on its way. I will get back to you within 1–2 business days.');
    } catch (error) {
      const timedOut = error && error.name === 'AbortError';
      showStatus(
        'error',
        timedOut
          ? 'The request timed out. Please try again, or email'
          : 'Something went wrong while sending. Please try again, or email',
        { emailFallback: true }
      );
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  setStartedAt();
  form.addEventListener('submit', submitForm);

  form.addEventListener('input', (event) => {
    const field = event.target;
    if (field && field.classList) {
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
    }
  });
})();
