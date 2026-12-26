const screenshotLinks = document.querySelectorAll('.case-gallery__choices a');
const screenshot = document.querySelector('.case-gallery__view');
screenshotLinks.forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    screenshotLinks.forEach(item => item.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'true');
    screenshot.href = link.href;
    const image = screenshot.querySelector('img');
    image.alt = 'Tenaciti ' + link.textContent;
    image.src = link.href;
  });
});

/**
 * Vanilla JS port of Tenaciti's 6-scene interactive HeroDemo product simulation.
 * Scenes: Roadmap -> Topics -> Notes & Knowledge Graph -> Study Planner -> Goals -> Global Search
 */
document.addEventListener('DOMContentLoaded', () => {
  const host = document.getElementById('tenaciti-hero-demo');
  if (!host) return;

  const ICONS = {
    sparkles: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.9 5.7a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3z"/></svg>`,
    check: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    file: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
    link: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    star: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    starOutline: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    search: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    target: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    clock: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    plus: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    book: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
    calendar: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
  };

  const SCENES = [
    { id: 0, title: 'Syllabus to roadmap', run: runSceneRoadmap },
    { id: 1, title: 'Topic confidence', run: runSceneTopics },
    { id: 2, title: 'Connected notes', run: runSceneNotes },
    { id: 3, title: 'Study planner', run: runSceneStudy },
    { id: 4, title: 'Study goals', run: runSceneGoals },
    { id: 5, title: 'Search', run: runSceneSearch }
  ];

  host.innerHTML = `
    <div class="td-demo-container" role="region" aria-label="Tenaciti Interactive Product Simulation">
      <div class="td-demo-card">
        <div class="td-controls">
          <span class="td-demo-caption" id="td-caption"></span>
          <button class="td-nav-arrow" id="td-pause" type="button"></button>
          <button class="td-nav-arrow td-nav-arrow-left" id="td-prev" aria-label="Previous simulation slide">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <button class="td-nav-arrow td-nav-arrow-right" id="td-next" aria-label="Next simulation slide">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
        </div>
        <div class="td-demo-body">
          <div class="td-scene-wrapper td-scene-active" id="td-stage"></div>
        </div>
        <div class="td-scene-tabs" id="td-dots"></div>
      </div>

    </div>
  `;

  const stage = document.getElementById('td-stage');
  const dotsEl = document.getElementById('td-dots');
  const captionEl = document.getElementById('td-caption');
  const prevBtn = document.getElementById('td-prev');
  const nextBtn = document.getElementById('td-next');

  const pause = document.getElementById('td-pause');
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function updatePause() {
    host.classList.toggle('is-paused', paused);
    pause.textContent = paused ? 'Play' : 'Pause';
    pause.setAttribute('aria-label', pause.textContent + ' product demo');
  }
  let activeIndex = 0;
  const timers = new Set();

  function schedule(timer) {
    timer.started = performance.now();
    timer.id = setTimeout(() => {
      timers.delete(timer);
      timer.fn();
    }, timer.remaining);
  }

  function after(remaining, fn) {
    const timer = { remaining, fn };
    timers.add(timer);
    if (!paused) schedule(timer);
  }

  pause.addEventListener('click', () => {
    paused = !paused;
    for (const timer of timers) {
      if (paused) {
        clearTimeout(timer.id);
        timer.remaining = Math.max(0, timer.remaining - (performance.now() - timer.started));
      } else {
        schedule(timer);
      }
    }
    updatePause();
  });
  updatePause();

  const renderDots = () => {
    const focused = dotsEl.contains(document.activeElement);
    dotsEl.innerHTML = '';
    SCENES.forEach((scene, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'td-scene-dot' + (i === activeIndex ? ' td-scene-dot-active' : '');
      btn.title = scene.title;
      btn.setAttribute('aria-pressed', String(i === activeIndex));
      btn.setAttribute('aria-label', `Scene ${i + 1}: ${scene.title}`);
      btn.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(btn);
    });
    if (focused) dotsEl.children[activeIndex].focus({ preventScroll: true });
    captionEl.textContent = SCENES[activeIndex].title;
  };

  const goTo = (index) => {
    timers.forEach(timer => clearTimeout(timer.id));
    timers.clear();
    activeIndex = (index + SCENES.length) % SCENES.length;
    renderDots();
    stage.scrollTop = 0;
    SCENES[activeIndex].run();
  };

  prevBtn.addEventListener('click', () => goTo(activeIndex - 1));
  nextBtn.addEventListener('click', () => goTo(activeIndex + 1));

  // ── Scene 1: Document Upload -> Extraction ─────────────────────────────
  function runSceneRoadmap() {
    const render = (phase) => {
      const dropping = phase === 'dropping';
      const dropped = ['dropped', 'clicking', 'extracting'].includes(phase);
      const clicking = phase === 'clicking';
      const extracting = phase === 'extracting';

      stage.innerHTML = `
        <div class="td-course-tabs">
          <span class="td-course-tab">Overview</span>
          <span class="td-course-tab">Topics (65)</span>
          <span class="td-course-tab td-course-tab-active">Documents (4)</span>
          <span class="td-course-tab">Roadmap (11)</span>
          <span class="td-course-tab">Notes (0)</span>
        </div>
        <div class="td-dropzone ${dropping ? 'td-dropzone-dragover' : ''}">
          ${dropping ? `<div class="td-floating-badge"><span style="color:#DC2626;font-weight:800;">PDF</span><span>Lecture 19.pdf</span></div>` : ''}
          <div class="td-upload-circle ${dropping ? 'td-upload-circle-active' : ''}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 12 15 15"/></svg>
          </div>
          <div class="td-upload-title">Click or drag files to upload</div>
          <div class="td-upload-sub">PDF, PPTX up to 25MB</div>
        </div>
        ${dropped ? `
          <div class="td-uploaded-header">
            <span class="td-uploaded-heading">Uploaded Documents</span>
            <span class="td-file-count">4 FILES</span>
          </div>
          <div class="td-doc-card">
            <div class="td-doc-info">
              <div class="td-pdf-icon">PDF</div>
              <div class="td-doc-text">
                <div class="td-doc-name">Lecture 19.pdf</div>
                <div class="td-doc-meta">444.6 KB • Syllabus</div>
              </div>
            </div>
            <div class="td-doc-actions">
              <span class="td-badge-processed"><span style="width:6px;height:6px;border-radius:50%;background:#16A34A;display:inline-block;"></span>Processed</span>
              <span class="td-doc-btn">Roadmap</span>
              <span class="td-doc-btn ${clicking ? 'td-doc-btn-active' : ''} ${extracting ? 'td-doc-btn-extracting' : ''}">
                ${extracting ? `<span class="td-spin-ring" style="margin-left:0;"></span>Extracting…` : `${ICONS.sparkles} Topics`}
              </span>
            </div>
          </div>
        ` : ''}
        ${extracting ? `
          <div class="td-extract-card">
            <div class="td-extract-head">
              <span style="display:inline-flex;align-items:center;gap:6px;">${ICONS.sparkles} Extracting topics &amp; key concepts…</span>
              <span style="color:#16A34A;font-size:11px;">AI Processing</span>
            </div>
            <div class="td-extract-bar"><div class="td-extract-fill"></div></div>
          </div>
        ` : ''}
      `;
    };

    render('empty');
    after(300, () => render('dropping'));
    after(1800, () => render('dropped'));
    after(3000, () => render('clicking'));
    after(3400, () => render('extracting'));
    after(5700, () => goTo(1));
  }

  // ── Scene 2: Topics & Confidence Rating Modal ──────────────────────────
  function runSceneTopics() {
    const labels = ['', 'Need to revisit', 'Getting there', 'Moderate understanding', 'Strong confidence', 'Mastered!'];
    const render = (phase, stars) => {
      const highlighted = ['highlight', 'confirmClick'].includes(phase);
      const confirmClicked = phase === 'confirmClick';
      const showModal = ['modal', 'saveClick'].includes(phase);
      const saveClicked = phase === 'saveClick';
      const confirmed = phase === 'confirmed';

      stage.innerHTML = `
        <div class="td-course-tabs">
          <span class="td-course-tab">Overview</span>
          <span class="td-course-tab td-course-tab-active">Topics (65)</span>
          <span class="td-course-tab">Documents (4)</span>
          <span class="td-course-tab">Roadmap (11)</span>
          <span class="td-course-tab">Notes (0)</span>
        </div>
        <div class="td-topics-list">
          <div class="td-topic-row ${highlighted ? 'td-topic-highlight' : ''}">
            <div class="td-topic-title ${confirmed ? 'td-topic-confirmed' : ''}">1. FD Example</div>
            ${!confirmed ? `
              <span class="td-suggested-pill">${ICONS.sparkles} Suggested</span>
              <span class="td-confirm-btn ${confirmClicked ? 'td-confirm-btn-clicked' : ''}">${ICONS.check} Confirm</span>
            ` : `
              <span style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;background:rgba(34,197,94,0.12);color:#16A34A;border-radius:9999px;font-size:11px;font-weight:700;">${ICONS.star} 4/5 Confirmed</span>
            `}
          </div>
          <div class="td-topic-row">
            <div class="td-topic-title">2. B2C Business Models</div>
            <span class="td-suggested-pill">${ICONS.sparkles} Suggested</span>
            <span class="td-confirm-btn">${ICONS.check} Confirm</span>
          </div>
          <div class="td-topic-row">
            <div class="td-topic-title">3. Three Level Architecture</div>
            <span class="td-suggested-pill">${ICONS.sparkles} Suggested</span>
            <span class="td-confirm-btn">${ICONS.check} Confirm</span>
          </div>
        </div>
        ${showModal ? `
          <div class="td-modal-overlay">
            <div class="td-rate-card">
              <div class="td-rate-title"><span style="color:#F59E0B;">${ICONS.star}</span> Rate Topic Mastery</div>
              <p class="td-rate-desc">How confident do you feel after reviewing <strong>"FD Example"</strong>?</p>
              <div class="td-stars-row">
                ${[1, 2, 3, 4, 5].map(s => `
                  <span class="${s <= stars ? 'td-star-filled' : 'td-star-empty'} ${s === stars ? 'td-star-active' : ''}" style="color: ${s <= stars ? '#F59E0B' : '#D1D5DB'};">
                    ${s <= stars ? ICONS.star : ICONS.starOutline}
                  </span>
                `).join('')}
              </div>
              <div class="td-conf-label">${stars > 0 ? labels[stars] : 'Select rating'}</div>
              <div class="td-modal-actions">
                <span class="td-btn-skip">Skip Rating</span>
                <span class="td-btn-save ${saveClicked ? 'td-btn-save-active' : ''}">${ICONS.check} Save &amp; Complete</span>
              </div>
            </div>
          </div>
        ` : ''}
      `;
    };

    render('topicsIn', 0);
    after(1000, () => render('highlight', 0));
    after(1800, () => render('confirmClick', 0));
    after(2400, () => render('modal', 0));
    for (let s = 1; s <= 4; s++) {
      after(2700 + s * 220, () => render('modal', s));
    }
    after(4200, () => render('saveClick', 4));
    after(4800, () => render('confirmed', 4));
    after(6000, () => goTo(2));
  }

  // ── Scene 3: AI Smart Note -> Notes Grid -> Knowledge Graph ────────────
  function runSceneNotes() {
    const tools = [
      { bg: 'rgba(124,58,237,0.09)', color: '#7C3AED', icon: ICONS.file, text: 'Notes: Creating "Teacher\'s Exam Hint"' },
      { bg: 'rgba(79,70,229,0.09)', color: '#4F46E5', icon: ICONS.link, text: 'Topics: Linking to <span class="td-wikilink">[[Normalization]]</span>' },
      { bg: 'rgba(217,119,6,0.1)', color: '#D97706', icon: ICONS.star, text: 'Priority: Tagging Final Exam Importance' }
    ];

    const renderChat = (showAI, visibleTools, doneTools, exiting) => {
      stage.innerHTML = `
        <div class="td-scene3-root">
          <div class="td-chat-shell ${exiting ? 'td-chat-exit' : ''}">
            <div class="td-scene-header">
              <div class="td-scene-icon"><span class="td-ai-dot"></span></div>
              <div class="td-scene-title">Tenaciti AI</div>
              <div class="td-scene-sub">Smart Note Creation</div>
            </div>
            <div class="td-chat-area">
              <div class="td-user-bubble td-user-bubble-visible">My teacher said Topic 4 is very important for the final exam.</div>
              <div class="td-ai-bubble ${showAI ? 'td-ai-bubble-visible' : ''}">
                <div class="td-ai-label"><span class="td-ai-dot"></span> TENACITI AI</div>
                I'll create a note and connect it to Normalization in Database Systems.
              </div>
              ${visibleTools > 0 ? `
                <div class="td-tool-calls">
                  ${tools.map((row, idx) => {
                    const n = idx + 1;
                    const vis = visibleTools >= n;
                    const done = doneTools >= n;
                    return `
                      <div class="td-tool-call ${vis ? 'td-tool-call-visible' : ''}">
                        <span class="td-tool-label">
                          <span class="td-tool-tile" style="background:${row.bg};color:${row.color};">${row.icon}</span>
                          <span>${row.text}</span>
                        </span>
                        ${done ? `<span class="td-tool-status td-tool-done">${ICONS.check} Done</span>`
                          : vis ? `<span class="td-spin-ring" style="margin-left:0;"></span>`
                          : `<span class="td-tool-status td-tool-pending">Pending</span>`}
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    };

    const renderNotesOverview = () => {
      stage.innerHTML = `
        <div class="td-scene3-root">
          <div class="td-notes-root">
            <div class="td-notes-header">
              <div class="td-notes-title"><span style="color:#7C3AED;">${ICONS.file}</span> Notes</div>
              <div class="td-notes-actions">
                <div class="td-view-switcher">
                  <span class="td-view-btn td-view-btn-active">List</span>
                  <span class="td-view-btn">Graph</span>
                </div>
                <span class="td-new-btn">${ICONS.plus} New Note</span>
              </div>
            </div>
            <div class="td-notes-search">${ICONS.search} <span>Normalization</span></div>
            <div class="td-notes-grid">
              <div class="td-note-card td-note-card-new">
                <div class="td-note-title">Teacher's Exam Hint</div>
                <div><span class="td-note-badge td-note-badge-purple">CS 301</span></div>
                <div class="td-note-body">Teacher emphasized 3NF &amp; BCNF decompositions for the final exam. Linked to <span class="td-wikilink">[[Normalization]]</span>.</div>
                <div class="td-note-footer"><span>Updated just now</span><span style="color:#7C3AED;font-weight:600;">1 link</span></div>
              </div>
              <div class="td-note-card">
                <div class="td-note-title">ACID Properties</div>
                <div><span class="td-note-badge">CS 301</span></div>
                <div class="td-note-body">Atomicity, Consistency, Isolation, Durability. Core transaction guarantees in database engines.</div>
                <div class="td-note-footer"><span>Updated 2d ago</span><span>3 links</span></div>
              </div>
              <div class="td-note-card">
                <div class="td-note-title">ER Diagrams &amp; Schema</div>
                <div><span class="td-note-badge">CS 301</span></div>
                <div class="td-note-body">Entities, relationships, and mapping cardinalities (1:1, 1:N, N:M) to normalized tables.</div>
                <div class="td-note-footer"><span>Updated 5d ago</span><span>2 links</span></div>
              </div>
              <div class="td-note-card">
                <div class="td-note-title">Functional Dependencies</div>
                <div><span class="td-note-badge">CS 301</span></div>
                <div class="td-note-body">Armstrong's Axioms, closure of attribute sets, and computing minimal canonical covers.</div>
                <div class="td-note-footer"><span>Updated 1w ago</span><span>4 links</span></div>
              </div>
            </div>
          </div>
        </div>
      `;
    };

    const renderGraph = () => {
      stage.innerHTML = `
        <div class="td-graph-wrapper">
          <div class="td-graph-top">
            <span class="td-graph-pill"><span style="width:6px;height:6px;border-radius:50%;background:#111827;display:inline-block;"></span>Database Systems • 8 Nodes</span>
            <div class="td-view-switcher">
              <span class="td-view-btn">List</span>
              <span class="td-view-btn td-view-btn-active">Graph</span>
            </div>
          </div>
          <div class="td-graph-svg">
            <svg width="100%" height="100%" viewBox="0 0 460 230" style="overflow:visible;">
              <line class="td-graph-edge" pathLength="1" style="animation-delay:0.3s" x1="142" y1="116" x2="206" y2="28" stroke="#E2E8F0" stroke-width="1.5"/>
              <line class="td-graph-edge" pathLength="1" style="animation-delay:0.36s" x1="142" y1="116" x2="36" y2="122" stroke="#E2E8F0" stroke-width="1.5"/>
              <line class="td-graph-edge" pathLength="1" style="animation-delay:0.45s" x1="142" y1="116" x2="270" y2="66" stroke="#E2E8F0" stroke-width="1.5"/>
              <line class="td-graph-edge" pathLength="1" style="animation-delay:0.58s" x1="270" y1="66" x2="398" y2="90" stroke="#E2E8F0" stroke-width="1.5"/>
              <line class="td-graph-edge" pathLength="1" style="animation-delay:0.7s" x1="270" y1="66" x2="64" y2="52" stroke="#E2E8F0" stroke-width="1.5"/>
              <line class="td-graph-edge" pathLength="1" style="animation-delay:0.78s" x1="142" y1="116" x2="58" y2="178" stroke="#E2E8F0" stroke-width="1.5"/>
              <line class="td-graph-edge" pathLength="1" style="animation-delay:0.95s" x1="270" y1="66" x2="326" y2="158" stroke="#E2E8F0" stroke-width="1.5"/>
              <line class="td-energy-line" x1="270" y1="66" x2="326" y2="158" stroke="#D97706" stroke-width="2" stroke-dasharray="4,10" stroke-linecap="round"/>
              <circle class="td-graph-node" style="animation-delay:0.3s" cx="206" cy="28" r="4.5" fill="#CBD5E1"/>
              <circle class="td-graph-node" style="animation-delay:0.36s" cx="36" cy="122" r="4" fill="#CBD5E1"/>
              <circle class="td-graph-node" style="animation-delay:0.58s" cx="398" cy="90" r="4" fill="#CBD5E1"/>
              <g class="td-graph-node" style="animation-delay:0.15s">
                <circle cx="142" cy="116" r="13.5" fill="#111827"/>
                <text x="142" y="144" text-anchor="middle" font-size="10" font-weight="700" fill="#111827" class="td-graph-label">Database Systems</text>
              </g>
              <g class="td-graph-node" style="animation-delay:0.45s">
                <circle cx="270" cy="66" r="15.5" fill="none" stroke="#4F46E5" stroke-width="5" opacity="0.14"/>
                <circle cx="270" cy="66" r="10.5" fill="#4F46E5"/>
                <text x="270" y="92" text-anchor="middle" font-size="9.5" font-weight="600" fill="#4F46E5" class="td-graph-label">Normalization</text>
              </g>
              <g class="td-graph-node" style="animation-delay:0.7s">
                <circle cx="64" cy="52" r="8" fill="#94A3B8"/>
                <text x="64" y="74" text-anchor="middle" font-size="9" font-weight="500" fill="#64748B" class="td-graph-label">Functional Dependencies</text>
              </g>
              <g class="td-graph-node" style="animation-delay:0.78s">
                <circle cx="58" cy="178" r="7.5" fill="#94A3B8"/>
                <text x="58" y="198" text-anchor="middle" font-size="9" font-weight="500" fill="#64748B" class="td-graph-label">ACID Properties</text>
              </g>
              <g class="td-graph-node" style="animation-delay:0.95s">
                <circle class="td-pulse-ring" cx="326" cy="158" r="11" fill="none" stroke="#D97706" stroke-width="1.5"/>
                <circle cx="326" cy="158" r="9" fill="#D97706"/>
                <text x="326" y="182" text-anchor="middle" font-size="9.5" font-weight="600" fill="#B45309" class="td-graph-label">Teacher's Exam Hint</text>
                <rect x="344" y="151" width="30" height="14" rx="7" fill="#111827"/>
                <text x="359" y="160.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="#FFFFFF">NEW</text>
              </g>
            </svg>
          </div>
        </div>
      `;
    };

    renderChat(false, 0, 0, false);
    after(550, () => renderChat(true, 0, 0, false));
    after(1000, () => renderChat(true, 1, 0, false));
    after(1450, () => renderChat(true, 1, 1, false));
    after(1550, () => renderChat(true, 2, 1, false));
    after(1800, () => renderChat(true, 2, 2, false));
    after(1900, () => renderChat(true, 3, 2, false));
    after(2150, () => renderChat(true, 3, 3, false));
    after(2750, () => renderChat(true, 3, 3, true));
    after(3150, () => renderNotesOverview());
    after(6500, () => renderGraph());
    after(9600, () => goTo(3));
  }

  // ── Scene 4: Study Planner ("What should I study next?") ───────────────
  function runSceneStudy() {
    const scanSteps = [
      { label: 'Courses', detail: '5 active', bg: 'rgba(59,130,246,0.1)', color: '#2563EB' },
      { label: 'Topics', detail: '23 of 50 completed', bg: 'rgba(34,197,94,0.12)', color: '#16A34A' },
      { label: 'Progress', detail: 'Up to date', bg: 'rgba(124,58,237,0.1)', color: '#7C3AED' },
      { label: 'Assessments', detail: '3 upcoming', bg: 'rgba(217,119,6,0.12)', color: '#D97706' },
      { label: 'Goals', detail: '3 active', bg: 'rgba(236,72,153,0.1)', color: '#DB2777' },
      { label: 'Study material', detail: '4 documents', bg: 'rgba(100,116,139,0.14)', color: '#475569' }
    ];

    const renderScan = (scanning, vis, done) => {
      stage.innerHTML = `
        <div class="td-scene-header">
          <div class="td-scene-icon"><span class="td-ai-dot"></span></div>
          <div class="td-scene-title">Tenaciti AI</div>
          <div class="td-scene-sub">Study Planner</div>
        </div>
        <div class="td-chat-area">
          <div class="td-user-bubble td-user-bubble-visible">What should I study next?</div>
          ${scanning ? `
            <div class="td-ai-panel">
              <div class="td-ai-panel-title"><span class="td-ai-dot"></span> Reviewing your semester</div>
              <div class="td-scan-list">
                ${scanSteps.map((s, i) => `
                  <div class="td-scan-row ${i < vis ? 'td-scan-row-visible' : ''}">
                    <span class="td-scan-tile" style="background:${s.bg};color:${s.color};">${ICONS.book}</span>
                    <span class="td-scan-text">
                      <span class="td-scan-label">${s.label}</span>
                      <span class="td-scan-detail">${s.detail}</span>
                    </span>
                    ${i < done ? `<span class="td-scan-done">${ICONS.check}</span>` : `<span class="td-spin-ring"></span>`}
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    };

    const renderReveal = () => {
      stage.innerHTML = `
        <div class="td-surface">
          <div class="td-surface-head">
            <span class="td-surface-title">Next Up</span>
            <span class="td-plan-chip">${ICONS.sparkles} Tenaciti AI</span>
          </div>
          <div class="td-plan-hero">
            <div class="td-plan-top">
              <span class="td-plan-tile">${ICONS.target}</span>
              <div>
                <div class="td-plan-name">Normalization</div>
                <div class="td-plan-course">Database Systems · CS-301</div>
              </div>
              <span class="td-priority-chip">Priority</span>
            </div>
            <div class="td-progress-track"><div class="td-progress-fill" style="width:42%;"></div></div>
            <div class="td-progress-meta"><span>42% complete</span><span>5 / 12 topics</span></div>
            <div class="td-evidence-row">
              <span class="td-evidence-chip" style="background:rgba(220,38,38,0.08);color:#DC2626;">${ICONS.clock} Quiz in 3 days</span>
              <span class="td-evidence-chip" style="background:#F3F4F6;color:#4B5563;">7 topics left</span>
            </div>
            <div class="td-plan-reason">${ICONS.sparkles} <span>DBMS Quiz 2 covers this — and it is your lowest-confidence unfinished unit.</span></div>
            <div class="td-plan-cta">${ICONS.plus} Add to today's plan</div>
          </div>
          <div class="td-radar-div">Also on your radar</div>
          <div class="td-radar-row">
            <span class="td-radar-tile" style="background:rgba(124,58,237,0.09);color:#7C3AED;">${ICONS.file}</span>
            <div><span class="td-radar-title">OOP Assignment 3</span><span class="td-radar-sub">CS-201 · in 5 days</span></div>
            <span class="td-radar-pct">68%</span>
          </div>
          <div class="td-radar-row">
            <span class="td-radar-tile" style="background:rgba(220,38,38,0.09);color:#DC2626;">${ICONS.file}</span>
            <div><span class="td-radar-title">Networks Midterm</span><span class="td-radar-sub">CS-303 · in 9 days</span></div>
            <span class="td-radar-pct">31%</span>
          </div>
        </div>
      `;
    };

    renderScan(false, 0, 0);
    after(1000, () => renderScan(true, 0, 0));
    scanSteps.forEach((_, i) => {
      after(1200 + i * 260, () => renderScan(true, i + 1, i));
      after(1460 + i * 260, () => renderScan(true, i + 1, i + 1));
    });
    after(3300, renderReveal);
    after(8300, () => goTo(4));
  }

  // ── Scene 5: Natural-Language Goal Creation ────────────────────────────
  function runSceneGoals() {
    const parseSteps = [
      { label: 'Intent recognized', val: 'Semester goal', icon: ICONS.target },
      { label: 'Deadline parsed', val: 'Friday, Aug 28', icon: ICONS.calendar },
      { label: 'Course matched', val: 'Database Systems · CS-301', icon: ICONS.book }
    ];

    const renderParse = (parsing, vis, done) => {
      stage.innerHTML = `
        <div class="td-scene-header">
          <div class="td-scene-icon"><span class="td-ai-dot"></span></div>
          <div class="td-scene-title">Tenaciti AI</div>
          <div class="td-scene-sub">Goal Setting</div>
        </div>
        <div class="td-chat-area">
          <div class="td-user-bubble td-user-bubble-visible">I want to finish Database Systems before Friday.</div>
          ${parsing ? `
            <div class="td-ai-panel">
              <div class="td-ai-panel-title"><span class="td-ai-dot"></span> Turning that into a structured goal</div>
              <div class="td-scan-list">
                ${parseSteps.map((s, i) => `
                  <div class="td-scan-row ${i < vis ? 'td-scan-row-visible' : ''}">
                    <span class="td-scan-tile" style="background:rgba(124,58,237,0.09);color:#7C3AED;">${s.icon}</span>
                    <span class="td-scan-text">
                      <span class="td-scan-label">${s.label}</span>
                      <span class="td-scan-detail">${s.val}</span>
                    </span>
                    ${i < done ? `<span class="td-scan-done">${ICONS.check}</span>` : `<span class="td-spin-ring"></span>`}
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    };

    const renderGoals = () => {
      stage.innerHTML = `
        <div class="td-surface">
          <div class="td-surface-head">
            <span class="td-surface-title">Goals</span>
            <span class="td-new-btn">${ICONS.plus} New Goal</span>
          </div>
          <div class="td-goal-card">
            <div class="td-goal-top">
              <span class="td-goal-title">Review Normalization</span>
              <span class="td-pill-green">Active</span>
            </div>
            <div class="td-progress-meta" style="margin-bottom:4px;"><span>Progress</span><span>1 / 2 tasks</span></div>
            <div class="td-progress-track"><div class="td-progress-fill" style="width:50%;"></div></div>
          </div>
          <div class="td-goal-card td-goal-card-new">
            <div class="td-goal-top">
              <span class="td-goal-title">Finish Database Systems</span>
              <span class="td-goal-ai-tag">${ICONS.sparkles} Created by Tenaciti AI</span>
            </div>
            <div class="td-goal-badges">
              <span class="td-pill-green">Active</span>
              <span class="td-pill-blue">Course Goal</span>
            </div>
            <div class="td-goal-fields">
              <div class="td-field-row"><span class="td-field-label">Target date</span><span class="td-field-val">Fri, Aug 28 · 6 days</span></div>
              <div class="td-field-row"><span class="td-field-label">Linked items</span><span class="td-field-val">7 remaining topics · 1 quiz</span></div>
              <div class="td-field-row"><span class="td-field-label">Roadmap sync</span><span class="td-field-val">Auto-scheduled into Weeks 4–6</span></div>
            </div>
            <div class="td-progress-meta" style="margin-bottom:4px;"><span>Progress</span><span>0 / 8 tasks</span></div>
            <div class="td-progress-track"><div class="td-progress-fill" style="width:4%;"></div></div>
            <div class="td-goal-meta"><span>Roadmap synced</span><span>Fri, Aug 28</span><span>CS-301</span></div>
          </div>
        </div>
      `;
    };

    renderParse(false, 0, 0);
    after(1000, () => renderParse(true, 0, 0));
    parseSteps.forEach((_, i) => {
      after(1450 + i * 300, () => renderParse(true, i + 1, i));
      after(1730 + i * 300, () => renderParse(true, i + 1, i + 1));
    });
    after(2900, renderGoals);
    after(8600, () => goTo(5));
  }

  // ── Scene 6: Global Workspace Search ───────────────────────────────────
  function runSceneSearch() {
    const areas = [
      { name: 'Notes', count: 3 },
      { name: 'Documents', count: 2 },
      { name: 'Topics', count: 1 },
      { name: 'Courses', count: 1 }
    ];

    const renderSweep = (sweeping, vis, done) => {
      stage.innerHTML = `
        <div class="td-scene-header">
          <div class="td-scene-icon"><span class="td-ai-dot"></span></div>
          <div class="td-scene-title">Tenaciti AI</div>
          <div class="td-scene-sub">Workspace Search</div>
        </div>
        <div class="td-chat-area">
          <div class="td-user-bubble td-user-bubble-visible">Find everything I have about normalization.</div>
          ${sweeping ? `
            <div class="td-ai-panel">
              <div class="td-ai-panel-title"><span class="td-ai-dot"></span> Searching your workspace</div>
              <div class="td-scan-list">
                ${areas.map((a, i) => `
                  <div class="td-scan-row ${i < vis ? 'td-scan-row-visible' : ''}">
                    <span class="td-scan-tile" style="background:#F3F4F6;color:#374151;">${ICONS.search}</span>
                    <span class="td-scan-text"><span class="td-scan-label">${a.name}</span></span>
                    ${i < done ? `<span class="td-scan-count">${a.count} matches</span>` : `<span class="td-spin-ring"></span>`}
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    };

    const renderResults = () => {
      stage.innerHTML = `
        <div class="td-surface">
          <div class="td-search-bar">
            <span style="color:#6B7280;">${ICONS.search}</span>
            <span class="td-search-query">normalization<span class="td-caret"></span></span>
            <span class="td-results-count">7 results</span>
          </div>
          <div class="td-chips-row">
            <span class="td-chip td-chip-active">All</span>
            <span class="td-chip">Notes</span>
            <span class="td-chip">Documents</span>
            <span class="td-chip">Topics</span>
            <span class="td-chip">Courses</span>
          </div>
          <div class="td-group-head">Notes <span class="td-search-count">3</span></div>
          <div class="td-hit-row">
            <span class="td-hit-tile" style="background:rgba(124,58,237,0.09);color:#7C3AED;">${ICONS.file}</span>
            <span class="td-hit-main"><span class="td-hit-title"><span class="td-hl-mark">Normal</span>ization lecture notes</span><span class="td-hit-sub">Key forms: 1NF, 2NF, 3NF, BCNF…</span></span>
            <span class="td-hit-meta">2h ago</span>
          </div>
          <div class="td-hit-row">
            <span class="td-hit-tile" style="background:rgba(124,58,237,0.09);color:#7C3AED;">${ICONS.file}</span>
            <span class="td-hit-main"><span class="td-hit-title">Teacher's exam hint</span><span class="td-hit-sub">Topic 4 is very important for the final exam</span></span>
            <span class="td-hit-meta">1d ago</span>
          </div>
          <div class="td-group-head">Documents <span class="td-search-count">2</span></div>
          <div class="td-hit-row">
            <span class="td-hit-pdf">PDF</span>
            <span class="td-hit-main"><span class="td-hit-title">DBMS Lecture 04.pdf</span></span>
            <span class="td-hit-meta">1.2 MB</span>
          </div>
          <div class="td-group-head">Topics <span class="td-search-count">1</span></div>
          <div class="td-hit-row">
            <span class="td-hit-tile" style="background:rgba(79,70,229,0.09);color:#4F46E5;">${ICONS.check}</span>
            <span class="td-hit-main"><span class="td-hit-title"><span class="td-hl-mark">Normal</span>ization</span></span>
            <span class="td-hit-meta">CS-301 · In progress</span>
          </div>
          <div class="td-group-head">Courses <span class="td-search-count">1</span></div>
          <div class="td-hit-row">
            <span class="td-hit-tile" style="background:rgba(71,85,105,0.12);color:#334155;">${ICONS.book}</span>
            <span class="td-hit-main"><span class="td-hit-title">Database Systems</span></span>
            <span class="td-hit-meta">CS-301 · 42%</span>
          </div>
        </div>
      `;
    };

    renderSweep(false, 0, 0);
    after(1000, () => renderSweep(true, 0, 0));
    areas.forEach((_, i) => {
      after(1150 + i * 240, () => renderSweep(true, i + 1, i));
      after(1390 + i * 240, () => renderSweep(true, i + 1, i + 1));
    });
    after(2600, renderResults);
    after(8800, () => goTo(0));
  }

  goTo(0);
});
