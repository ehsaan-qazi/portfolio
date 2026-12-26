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

  const ICON_SPARKLES = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z"></path>
      <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"></path>
    </svg>`;

  const ICON_SEND = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M22 2L11 13"></path>
      <path d="M22 2l-7 20-4-9-9-4 20-7z"></path>
    </svg>`;

  const ICON_CLOSE = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12"></path>
    </svg>`;

  const root = document.createElement('div');
  root.className = 'chatbot';
  root.innerHTML = `
    <div class="chatbot__backdrop" data-chat-backdrop></div>
    <div class="chatbot__panel" id="chatbotPanel" role="dialog" aria-modal="false"
      aria-label="Portfolio assistant" aria-hidden="true">
      <header class="chatbot__header">
        <div class="chatbot__identity">
          <span class="chatbot__avatar" aria-hidden="true">EQ</span>
          <div>
            <h2 class="chatbot__title">Portfolio Assistant</h2>
            <span class="chatbot__subtitle">Ehsaan Qazi · AI assistant</span>
          </div>
        </div>
        <button type="button" class="chatbot__close" data-chat-close aria-label="Close chat">
          ${ICON_CLOSE}
        </button>
      </header>
      <div class="chatbot__messages" id="chatbotMessages" aria-live="polite" aria-relevant="additions text"></div>
      <form class="chatbot__composer" data-chat-form>
        <label class="chatbot__sr" for="chatbotInput">Ask a question about Ehsaan's work</label>
        <textarea class="chatbot__input" id="chatbotInput" rows="1" maxlength="${MAX_INPUT}"
          placeholder="Ask about projects, stack, experience…"></textarea>
        <button type="submit" class="chatbot__send" data-chat-send aria-label="Send message" disabled>
          ${ICON_SEND}
        </button>
      </form>
      <p class="chatbot__disclaimer">Answers are based on this portfolio.</p>
    </div>
    <button type="button" class="chatbot__launcher" aria-label="Ask about my work" data-chat-launcher
      aria-expanded="false" aria-controls="chatbotPanel">
      <span class="chatbot__launcher-icon" aria-hidden="true">${ICON_SPARKLES}</span>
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
  let isSending = false;
  let isOpen = false;

  function scrollToBottom() {
    requestAnimationFrame(() => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });
  }

  function renderWelcome() {
    const wrap = document.createElement('div');
    wrap.className = 'chatbot__welcome';

    const text = document.createElement('p');
    text.className = 'chatbot__welcome-text';
    text.textContent = "What would you like to know about Ehsaan’s work?";
    wrap.append(text);

    const chips = document.createElement('div');
    chips.className = 'chatbot__chips';

    STARTERS.forEach((prompt) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chatbot__chip';
      chip.textContent = prompt;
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

  function appendMessage(role, text) {
    const bubble = document.createElement('div');
    bubble.className = `chatbot__msg chatbot__msg--${role}`;
    bubble.textContent = text;
    messagesEl.append(bubble);
    scrollToBottom();
    return bubble;
  }

  function appendError(text, options) {
    const bubble = document.createElement('div');
    bubble.className = 'chatbot__msg chatbot__msg--assistant chatbot__msg--error';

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
        bubble.remove();
        requestReply();
      });
      bubble.append(document.createElement('br'), retry);
    }

    messagesEl.append(bubble);
    scrollToBottom();
  }

  function appendTyping() {
    const typing = document.createElement('div');
    typing.className = 'chatbot__typing';
    typing.setAttribute('role', 'status');
    typing.setAttribute('aria-label', 'Assistant is typing');
    typing.innerHTML = '<span></span><span></span><span></span>';
    messagesEl.append(typing);
    scrollToBottom();
    return typing;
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

    history.push({ role: 'user', content: text });
    if (history.length > MAX_HISTORY) history.splice(0, history.length - MAX_HISTORY);
    appendMessage('user', text);

    input.value = '';
    autoGrow();
    updateSendState();
    requestReply();
  }

  function setOpen(open) {
    if (open === isOpen) return;
    isOpen = open;

    if (!open) launcher.focus();
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    backdrop.classList.toggle('is-visible', open);
    launcher.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('chatbot-open', open);

    if (open) {
      try {
        panel.inert = false;
      } catch {
        /* inert is not supported everywhere */
      }
      setTimeout(() => input.focus(), 60);
      const hasConversation = messagesEl.querySelector('.chatbot__msg, .chatbot__typing');
      if (hasConversation) scrollToBottom();
    } else {
      try {
        panel.inert = true;
      } catch {
        /* ignore */
      }
      launcher.focus();
    }
  }

  renderWelcome();
  try {
    panel.inert = true;
  } catch {
    /* ignore */
  }

  launcher.addEventListener('click', () => setOpen(!isOpen));
  closeBtn.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));
  form.addEventListener('submit', submitMessage);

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
