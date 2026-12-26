'use strict';

(function initPortfolioChatbot() {
  if (window.__portfolioChatbotLoaded) return;
  window.__portfolioChatbotLoaded = true;

  const EMAIL = 'ehsaanbusinesshandle@gmail.com';
  const CHAT_URL = window.location.origin === 'https://ehsaan-qazi.github.io'
    ? 'https://ehsaan-portfolio-inky.vercel.app/api/chat'
    : '/api/chat';
  const MAX_INPUT = 1000;
  const MAX_HISTORY = 10;

  const STARTERS = [
    'Tell me about Tenaciti',
    'What technologies does he use?',
    'Explain the Enigma project',
    'What is his experience with AI?'
  ];

  function lineIcon(paths) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  }

  // Shared by the launcher, header and conversation.
  const ICON_ASSISTANT = `
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path fill-rule="evenodd" d="M16 2.5C8 2.5 2 8 2 15.5c0 3.3 1.2 6.2 3.4 8.6l-1 4.4a1 1 0 0 0 1.4 1.1l5.4-1.9c1.5.5 3.1.8 4.8.8 8 0 14-5.5 14-13s-6-13-14-13Zm0 4.5c-1.2 5.6-2.9 7.3-8.5 8.5C13.1 16.7 14.8 18.4 16 24c1.2-5.6 2.9-7.3 8.5-8.5C18.9 14.3 17.2 12.6 16 7Z"/>
    </svg>`;
  const ICON_USER = lineIcon('<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 6 0 0 1 15 0"/>');
  const ICON_SEND = lineIcon('<path d="m21 3-7 18-3.3-7.7L3 10l18-7Zm0 0L10.7 13.3"/>');
  const ICON_CLOSE = lineIcon('<path d="m5 5 14 14M5 19 19 5"/>');
  const ICON_MAIL = lineIcon('<rect x="2" y="4.5" width="20" height="15" rx="4"/><path d="m3 7 7.8 5.7a2 2 0 0 0 2.4 0L21 7"/>');
  const ICON_PROMPT = lineIcon('<path d="M5 19 18 6M6 6h12v12"/>');

  function avatar(role) {
    return `<span class="chatbot__avatar chatbot__avatar--${role}" aria-hidden="true">
      ${role === 'user' ? ICON_USER : ICON_ASSISTANT}
    </span>`;
  }

  const root = document.createElement('div');
  root.className = 'chatbot';
  root.innerHTML = `
    <div class="chatbot__backdrop" data-chat-backdrop></div>
    <div class="chatbot__panel" id="chatbotPanel" role="dialog" aria-modal="false"
      aria-label="Portfolio assistant" aria-hidden="true" inert>
      <header class="chatbot__header">
        ${avatar('assistant')}
        <div class="chatbot__identity">
          <h2 class="chatbot__title">Ehsaan’s AI Assistant</h2>
          <span class="chatbot__subtitle">Answers based on this portfolio</span>
        </div>
        <button type="button" class="chatbot__close" data-chat-close aria-label="Close chat">
          ${ICON_CLOSE}
        </button>
      </header>
      <div class="chatbot__messages" id="chatbotMessages" role="log" aria-label="Conversation" tabindex="0"></div>
      <form class="chatbot__composer" data-chat-form>
        <label class="chatbot__sr" for="chatbotInput">Ask a question about Ehsaan's work</label>
        <textarea class="chatbot__input" id="chatbotInput" rows="1" maxlength="${MAX_INPUT}"
          placeholder="Ask about Ehsaan’s work…"></textarea>
        <a class="chatbot__email" href="mailto:${EMAIL}">${ICON_MAIL} Email Ehsaan</a>
        <button type="submit" class="chatbot__send" data-chat-send aria-label="Send message" disabled>
          ${ICON_SEND}
        </button>
      </form>
    </div>
    <button type="button" class="chatbot__launcher" aria-label="Ask about my work" data-chat-launcher
      aria-expanded="false" aria-controls="chatbotPanel">
      <span class="chatbot__launcher-icon">${ICON_ASSISTANT}</span>
      <span class="chatbot__launcher-close">${ICON_CLOSE}</span>
      <span class="chatbot__launcher-text">Ask about my work</span>
    </button>
  `;

  document.body.appendChild(root);

  const panel = root.querySelector('#chatbotPanel');
  const launcher = root.querySelector('[data-chat-launcher]');
  const backdrop = root.querySelector('[data-chat-backdrop]');
  const closeBtn = root.querySelector('[data-chat-close]');
  const messagesEl = root.querySelector('#chatbotMessages');
  const form = root.querySelector('[data-chat-form]');
  const input = root.querySelector('#chatbotInput');
  const sendBtn = root.querySelector('[data-chat-send]');

  const history = [];
  const clock = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
  let isSending = false;
  let isOpen = false;

  function showMessage(wrap) {
    messagesEl.append(wrap);
    requestAnimationFrame(() => {
      // Keep the beginning of a long reply visible.
      messagesEl.scrollTop = wrap.offsetTop - messagesEl.offsetTop - 12;
    });
  }

  function createMessage(role) {
    const now = new Date();
    const wrap = document.createElement('div');
    wrap.className = `chatbot__msg chatbot__msg--${role}`;
    wrap.innerHTML = `
      ${avatar(role)}
      <div class="chatbot__meta">
        ${role === 'user' ? 'You' : 'Assistant'}
        <time datetime="${now.toISOString()}">${clock.format(now)}</time>
      </div>
      <div class="chatbot__bubble"></div>`;
    return wrap;
  }

  function appendMessage(role, text) {
    const wrap = createMessage(role);
    wrap.querySelector('.chatbot__bubble').textContent = text;
    showMessage(wrap);
  }

  function renderWelcome() {
    const wrap = createMessage('assistant');
    wrap.querySelector('.chatbot__bubble').textContent = 'Hi! What would you like to know about Ehsaan’s work?';

    const chips = document.createElement('div');
    chips.className = 'chatbot__chips';

    STARTERS.forEach((prompt) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chatbot__chip';
      chip.innerHTML = ICON_PROMPT;
      chip.prepend(prompt);
      chip.addEventListener('click', () => {
        if (isSending) return;
        input.value = prompt;
        autoGrow();
        updateSendState();
        form.requestSubmit();
      });
      chips.append(chip);
    });

    wrap.append(chips);
    messagesEl.append(wrap);
  }

  function appendError(text, options) {
    const wrap = createMessage('assistant');
    const bubble = wrap.querySelector('.chatbot__bubble');
    bubble.classList.add('chatbot__bubble--error');

    const paragraph = document.createElement('span');
    paragraph.textContent = text;
    bubble.append(paragraph);

    if (options && options.emailLink) {
      const link = document.createElement('a');
      link.href = `mailto:${EMAIL}`;
      link.textContent = EMAIL;
      link.style.color = 'inherit';
      link.style.textDecoration = 'underline';
      bubble.append(' ', link, '.');
    }

    if (options && options.retry) {
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'chatbot__retry';
      retry.textContent = 'Try again';
      retry.addEventListener('click', () => {
        if (isSending) return;
        wrap.remove();
        input.focus({ preventScroll: true });
        requestReply();
      });
      bubble.append(document.createElement('br'), retry);
    }

    showMessage(wrap);
  }

  function appendTyping() {
    const wrap = createMessage('assistant');
    const typing = wrap.querySelector('.chatbot__bubble');
    typing.classList.add('chatbot__typing');
    typing.setAttribute('role', 'status');
    typing.setAttribute('aria-label', 'Assistant is typing');
    typing.innerHTML = '<span></span><span></span><span></span>';
    showMessage(wrap);
    return wrap;
  }

  function updateSendState() {
    sendBtn.disabled = isSending || input.value.trim().length === 0;
  }

  function autoGrow() {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 96)}px`;
  }

  function getRequestHistory() {
    const trimmed = history.slice(-MAX_HISTORY).map(({ role, content }) => ({ role, content: content.slice(0, MAX_INPUT) }));
    while (trimmed.reduce((total, item) => total + item.content.length, 0) > 8000) trimmed.shift();
    while (trimmed.length && trimmed[0].role === 'assistant') trimmed.shift();
    return trimmed;
  }

  function friendlyError(error) {
    if (error && error.code === 'static') {
      return "The assistant is unavailable here. You can email";
    }

    if (error && error.code === 'network') {
      return 'I could not reach the assistant. Check your connection and try again, or email';
    }

    if (error && error.message) {
      return error.message;
    }

    return 'Something went wrong. Please try again, or email';
  }

  async function requestReply() {
    if (isSending) return;

    const requestHistory = getRequestHistory();
    if (!requestHistory.length || requestHistory[requestHistory.length - 1].role !== 'user') {
      return;
    }

    isSending = true;
    updateSendState();

    const typing = appendTyping();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35000);

    try {
      const response = await fetch(CHAT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: requestHistory }),
        signal: controller.signal
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await response.json().catch(() => null)
        : null;

      if (!response.ok || !data || data.ok !== true) {
        if (response.status === 404 || !data) {
          const error = new Error('static');
          error.code = 'static';
          throw error;
        }

        throw new Error(data.error || 'The assistant could not answer right now.');
      }

      history.push({ role: 'assistant', content: data.reply });
      appendMessage('assistant', data.reply);
    } catch (error) {
      const aborted = error && error.name === 'AbortError';
      const isStatic = error && error.code === 'static';
      const isNetwork = !aborted && !isStatic && error && error.name === 'TypeError';
      if (isNetwork) error.code = 'network';

      const message = aborted
        ? 'The assistant took too long to answer. Please try again, or email'
        : friendlyError(error);

      appendError(message, {
        emailLink: aborted || isStatic || isNetwork || !(error && error.message),
        retry: true
      });
    } finally {
      clearTimeout(timer);
      typing.remove();
      isSending = false;
      updateSendState();
    }
  }

  function submitMessage(event) {
    if (event) event.preventDefault();

    const text = input.value.trim();
    if (!text || isSending) return;

    if (text.length > MAX_INPUT) {
      appendError(`Please keep questions under ${MAX_INPUT} characters.`);
      return;
    }

    messagesEl.querySelector('.chatbot__retry')?.remove();
    history.push({ role: 'user', content: text });
    if (history.length > MAX_HISTORY) history.splice(0, history.length - MAX_HISTORY);
    appendMessage('user', text);

    input.value = '';
    autoGrow();
    updateSendState();
    requestReply();
  }

  // On mobile, the on-screen keyboard can cover part of the layout viewport.
  function fitViewport() {
    panel.setAttribute('aria-modal', String(backdrop.offsetWidth > 0));
    const viewport = window.visualViewport;
    if (!viewport) return;
    root.style.setProperty('--chat-height', `${viewport.height}px`);
    root.style.setProperty('--chat-bottom', `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`);
  }

  function setOpen(open) {
    if (open === isOpen) return;
    isOpen = open;

    launcher.setAttribute('aria-expanded', open ? 'true' : 'false');
    launcher.setAttribute('aria-label', open ? 'Close chat' : 'Ask about my work');
    if (!open) launcher.focus({ preventScroll: true });
    panel.inert = !open;
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    backdrop.classList.toggle('is-visible', open);
    document.body.classList.toggle('chatbot-open', open);

    if (open) {
      fitViewport();
      window.visualViewport?.addEventListener('resize', fitViewport);
      window.visualViewport?.addEventListener('scroll', fitViewport);
      if (!messagesEl.childElementCount) renderWelcome();
      if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
      else closeBtn.focus({ preventScroll: true });
    } else {
      window.visualViewport?.removeEventListener('resize', fitViewport);
      window.visualViewport?.removeEventListener('scroll', fitViewport);
    }
  }

  launcher.addEventListener('click', () => setOpen(!isOpen));
  closeBtn.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));
  form.addEventListener('submit', submitMessage);

  // Keep keyboard navigation inside the panel while the backdrop covers the page.
  panel.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || panel.getAttribute('aria-modal') !== 'true') return;
    const controls = panel.querySelectorAll('button:enabled, textarea, a[href]');
    const last = Array.from(controls).reverse().find(control => control.offsetWidth);
    if (event.shiftKey && event.target === closeBtn) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault();
      closeBtn.focus();
    }
  });

  input.addEventListener('input', () => {
    autoGrow();
    updateSendState();
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen) {
      setOpen(false);
    }
  });
})();
