document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initSmoothScroll();
  initHeaderTheme();
  initProjectGallery();
});

function initMobileMenu() {
  const hamburger = document.querySelector('.header__hamburger');
  const mobileNavOverlay = document.querySelector('.mobile-nav-overlay');
  const mobileNavClose = document.querySelector('.mobile-nav-close-button');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  if (!hamburger || !mobileNavOverlay) return;

  const openMobileNav = () => {
    hamburger.classList.add('is-active');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileNavOverlay.classList.add('open');
    mobileNavOverlay.setAttribute('aria-hidden', 'false');
    document.querySelectorAll('body > :is(header, main, footer, .chatbot)').forEach(el => { el.inert = true; });
    mobileNavClose?.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
    if (window.lenis) window.lenis.stop();
  };

  const closeMobileNav = () => {
    document.querySelectorAll('body > :is(header, main, footer, .chatbot)').forEach(el => { el.inert = false; });
    hamburger.focus({ preventScroll: true });
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileNavOverlay.classList.remove('open');
    mobileNavOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (window.lenis) window.lenis.start();
  };

  hamburger.addEventListener('click', () => {
    if (mobileNavOverlay.classList.contains('open')) {
      closeMobileNav();
    } else {
      openMobileNav();
    }
  });

  if (mobileNavClose) {
    mobileNavClose.addEventListener('click', closeMobileNav);
  }

  // Close on backdrop click
  mobileNavOverlay.addEventListener('click', (e) => {
    if (e.target === mobileNavOverlay) {
      closeMobileNav();
    }
  });

  // Close on link click
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  // Close on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNavOverlay.classList.contains('open')) {
      closeMobileNav();
    }
  });

  // Handle resize - close mobile nav if viewport becomes wider
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 1024 && mobileNavOverlay.classList.contains('open')) {
        closeMobileNav();
      }
    }, 100);
  });
}


function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      e.preventDefault();
      const target = document.querySelector(href);

      if (target && window.lenis) {
        window.lenis.scrollTo(target, {
          offset: -80,
          duration: 1.2
        });
      } else if (target) {
        target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
      }
    });
  });
}

function initHeaderTheme() {
  const header = document.querySelector('.header');
  const hero = document.querySelector('.hero, .case-hero, .contact');
  if (!header || !hero) return;

  const updateHeader = () => {
    const scroll = window.scrollY;
    const heroBottom = hero.offsetHeight;

    header.classList.remove('header--transparent', 'header--light', 'header--dark');

    if (scroll < 12) {
      header.classList.add('header--transparent');
    } else if (scroll < heroBottom - 100) {
      header.classList.add('header--light');
    } else {
      header.classList.add('header--dark');
    }
  };

  window.addEventListener('scroll', updateHeader);
  updateHeader();
}

// =========================================
// Project Gallery & Details Modal
// =========================================
function initProjectGallery() {
  const gallery = document.getElementById('gallery');
  const track = document.getElementById('gallery-track');
  const dotsContainer = document.getElementById('gallery-dots');
  const detailsContainer = document.getElementById('gallery-details');
  const currentSpan = document.getElementById('gallery-current');
  const totalSpan = document.getElementById('gallery-total');
  const closeBtn = gallery?.querySelector('.gallery__close');
  const prevBtn = gallery?.querySelector('.gallery__nav--prev');
  const nextBtn = gallery?.querySelector('.gallery__nav--next');


  if (!gallery || !track) return;

  // Fallback dataset used if portfolio-data.json cannot be fetched (e.g. file:// preview)
  const fallbackProjects = {
      tenaciti: {
        title: 'Tenaciti — AI-Assisted Study Companion',
        problem: 'University students juggle scattered syllabi, PDFs, markdown notes, and deadlines without a unified system to track mastery.',
        contribution: 'Built the React 19 + Vite workspace with 2D knowledge graph, FastAPI + async SQLAlchemy backend, Groq async syllabus extraction, Supabase Auth, and Cloudflare R2 storage.',
        achievement: 'Production multi-tenant SaaS with bi-directional [[wikilink]] graphs and confidence-rated study tracking.',
        links: {
          caseStudy: 'projects/tenaciti.html',
          website: 'https://tenaciti.app',
          app: 'https://my.tenaciti.app',
          github: 'https://github.com/ehsaan-qazi/tenaciti'
        },
        images: [
          { src: 'assets/images/tenaciti_homepage.png', alt: 'Tenaciti homepage' },
          { src: 'assets/images/tenaciti_dashboard.png', alt: 'Tenaciti dashboard overview' },
          { src: 'assets/images/tenaciti_dashboard_2.png', alt: 'Tenaciti topic coverage and activity heatmap' },
          { src: 'assets/images/tenaciti_notes.png', alt: 'Tenaciti notes and wikilinks' },
          { src: 'assets/images/tenaciti_assessment.png', alt: 'Tenaciti self-assessment analytics' },
          { src: 'assets/images/tenaciti_gpa_calc.png', alt: 'Tenaciti GPA calculator' }
        ]
      },
      enigma: {
        title: 'Enigma — AI-Powered Viva Assessment Platform',
        problem: 'Written assignments alone do not verify whether students actually understand and can defend the concepts they submitted.',
        contribution: 'Co-engineered the modular Next.js + TypeScript app, Supabase persistence, and Python FastAPI AI service for adaptive voice viva sessions and gap reports.',
        achievement: '4th Place among 40+ teams from 7+ universities at Build with Google Hackathon (GDGoC CUI).',
        links: {
          caseStudy: 'projects/enigma.html',
          website: 'https://enigma-sigma-two.vercel.app/',
          github: 'https://github.com/ehsaan-qazi/enigma'
        },
        images: [
          { src: 'assets/images/enigma.png', alt: 'Enigma AI viva assessment platform' },
          { src: 'assets/images/enigma-mobile.png', alt: 'Enigma on mobile with paper upload and concept extraction' }
        ]
      },
      ustaadai: {
        title: 'UstaadAI — Multi-Agent AI Service Orchestration',
        problem: 'Finding reliable local workers in Islamabad relies on slow word-of-mouth with opaque PKR pricing and zero bilingual triage.',
        contribution: 'Built the React Native (Expo) bilingual chat UI and Dockerized FastAPI backend on Cloud Run running a 5-agent Google ADK SequentialAgent with Gemini 2.5 Flash and Maps APIs.',
        achievement: 'End-to-end 5-agent orchestration across 77+ seeded real-world Islamabad service providers.',
        links: {
          website: 'https://ustaad-ai-ten.vercel.app/',
          github: 'https://github.com/ehsaan-qazi/UstaadAi'
        },
        images: [
          { src: 'assets/images/ustaadai.png', alt: 'UstaadAI bilingual service chat interface' },
          { src: 'assets/images/ustaadai-mobile.png', alt: 'UstaadAI mobile welcome and suggested service requests' }
        ]
      },
      unigo: {
        title: 'UniGo — Islamabad Transport Finder',
        problem: 'Commuters and university students lacked a quick way to find multi-leg transit routes and realistic travel times across Islamabad.',
        contribution: 'Engineered the graph routing model using Dijkstra\'s algorithm, transfer-penalty modeling, geographical distance calculations, and REST/Maps integration.',
        achievement: 'Reached 1,000+ monthly visitors helping campus commuters navigate the city.',
        links: {
          website: 'https://ehsaan-qazi.github.io/UniGo-A-Transport-Finder/',
          github: 'https://github.com/ehsaan-qazi/UniGo-A-Transport-Finder'
        },
        images: [
          { src: 'assets/images/pic.png', alt: 'UniGo Islamabad transport finder interface' }
        ]
      },
      aquatrack: {
        title: 'AquaTrack — Desktop Inventory Management',
        problem: 'Wholesale fish markets tracked stock, farmer accounts, and customer credit balances manually on paper ledgers.',
        contribution: 'Built the offline-first Electron + Node.js desktop application with SQLite schema, CRUD workflows, and automated financial reporting.',
        achievement: 'Self-contained desktop operations suite replacing manual market bookkeeping.',
        links: {
          github: 'https://github.com/ehsaan-qazi/inventory-management-system-',
          download: 'https://github.com/ehsaan-qazi/inventory-management-system-/releases/download/v3/Fish.Market.Inventory.Setup.3.0.0.exe'
        },
        images: [
          { src: 'assets/images/Dashboard.png', alt: 'AquaTrack Dashboard' },
          { src: 'assets/images/customers.png', alt: 'AquaTrack Customers' },
          { src: 'assets/images/Farmer.png', alt: 'AquaTrack Farmer' },
          { src: 'assets/images/fishes.png', alt: 'AquaTrack Fishes' },
          { src: 'assets/images/report.png', alt: 'AquaTrack Report' }
        ]
      }
    };

    let projectMap = { ...fallbackProjects };

    fetch('data/portfolio-data.json')
    .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!data || !Array.isArray(data.projects)) return;
        const loaded = {};
        data.projects.forEach(project => {
          loaded[project.id] = project;
        });
        projectMap = { ...projectMap, ...loaded };
      })
      .catch(() => {
        // Keep fallbackProjects when offline or opened via file://
      });

    let currentIndex = 0;
    let images =[];
    let isDragging = false;
    let startX = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;

    const renderDetails = (project) => {
      if (!detailsContainer) return;
      if (!project) {
        detailsContainer.hidden = true;
        detailsContainer.innerHTML = '';
        return;
      }

      const links = project.links || {};
      const actionItems = [];
      if (links.caseStudy) actionItems.push(`<a href="${links.caseStudy}" class="gallery__details-link">Case Study</a>`);
      if (links.website) actionItems.push(`<a href="${links.website}" class="gallery__details-link" target="_blank" rel="noopener noreferrer">Live Site</a>`);
      if (links.app) actionItems.push(`<a href="${links.app}" class="gallery__details-link gallery__details-link--secondary" target="_blank" rel="noopener noreferrer">Open App</a>`);
      if (links.download) actionItems.push(`<a href="${links.download}" class="gallery__details-link">Download for Windows (.exe)</a>`);
      if (links.github) actionItems.push(`<a href="${links.github}" class="gallery__details-link gallery__details-link--secondary" target="_blank" rel="noopener noreferrer">GitHub</a>`);

      detailsContainer.innerHTML = `
      <h3 class="gallery__details-title" id="gallery-title">${project.title}</h3>
      <div class="gallery__details-grid">
        <div><span class="gallery__details-label">Problem</span>${project.problem || ''}</div>
        <div><span class="gallery__details-label">Contribution</span>${project.contribution || ''}</div>
        <div><span class="gallery__details-label">Outcome</span>${project.achievement || ''}</div>
      </div>
      ${actionItems.length ? `<div class="gallery__details-actions">${actionItems.join('')}</div>` : ''}
    `;
      detailsContainer.hidden = false;
    };

    // Open gallery
    const openGallery = (galleryName) => {
      const project = projectMap[galleryName];
      images = project?.images || [];
      if (images.length === 0) return;

      currentIndex = 0;
      renderGallery();
      renderDetails(project);
      gallery.showModal();
      gallery.scrollTop = 0;
      gallery.querySelector('.gallery__counter').hidden = images.length === 1;
      prevBtn.hidden = nextBtn.hidden = images.length === 1;
      document.body.style.overflow = 'hidden';
      if (window.lenis) window.lenis.stop();

      // Animate in with GSAP
      if (typeof gsap !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(gallery.querySelector('.gallery__container'),
          { scale: 0.9, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.4)' }
        );
      }

      closeBtn.focus({ preventScroll: true });
    };

    const closeGallery = () => gallery.close();
    gallery.addEventListener('close', () => {
      document.body.style.overflow = '';
      window.lenis?.start();
    });

    // Render gallery content
    const renderGallery = () => {
      // Clear existing
      track.innerHTML = '';
      dotsContainer.innerHTML = '';

      // Create slides
      images.forEach((img, index) => {
        const slide = document.createElement('div');
        slide.className = 'gallery__slide';
        slide.innerHTML = `<img src="${img.src}" alt="${img.alt}" draggable="false">`;
        track.appendChild(slide);

        // Create dot
        const dot = document.createElement('button');
        dot.className = 'gallery__dot' + (index === 0 ? ' is-active' : '');
        dot.setAttribute('aria-label', `Go to image ${index + 1}`);
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
      });

      totalSpan.textContent = images.length;
      updateGallery();
    };

    // Navigate to slide
    const goToSlide = (index) => {
      currentIndex = Math.max(0, Math.min(index, images.length - 1));
      updateGallery();
    };

    // Update gallery state
    const updateGallery = () => {
      const slideWidth = track.clientWidth;
      currentTranslate = -currentIndex * slideWidth;
      prevTranslate = currentTranslate;
      track.style.transform = `translateX(${-currentIndex * 100}%)`;

      Array.from(track.children).forEach((slide, index) => { slide.inert = index !== currentIndex; });
      // Update counter
      currentSpan.textContent = currentIndex + 1;

      // Update dots
      dotsContainer.querySelectorAll('.gallery__dot').forEach((dot, i) => {
        dot.classList.toggle('is-active', i === currentIndex);
        dot.setAttribute('aria-pressed', String(i === currentIndex));
      });

      // Update nav buttons
      if (prevBtn) prevBtn.disabled = currentIndex === 0;
      if (nextBtn) nextBtn.disabled = currentIndex === images.length - 1;
    };

    // Navigation
    const prevSlide = () => goToSlide(currentIndex - 1);
    const nextSlide = () => goToSlide(currentIndex + 1);

    // Touch/Swipe handling
    const touchStart = (e) => {
      isDragging = true;
      startX = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
      track.style.transition = 'none';
    };

    const touchMove = (e) => {
      if (!isDragging) return;
      const currentX = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
      const diff = currentX - startX;
      currentTranslate = prevTranslate + diff;
      track.style.transform = `translateX(${currentTranslate}px)`;
    };

    const touchEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      track.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.1, 0.25, 1)';

      const slideWidth = track.parentElement.offsetWidth;
      const diff = currentTranslate - prevTranslate;
      const threshold = slideWidth * 0.2;

      if (diff < -threshold && currentIndex < images.length - 1) {
        nextSlide();
      } else if (diff > threshold && currentIndex > 0) {
        prevSlide();
      } else {
        updateGallery();
      }
    };

    // Event listeners
    document.querySelectorAll('[data-gallery]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openGallery(btn.dataset.gallery);
      });
    });

    closeBtn?.addEventListener('click', closeGallery);
    gallery.addEventListener('click', event => {
      if (event.target !== gallery) return;
      const rect = gallery.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) closeGallery();
    });
  prevBtn?.addEventListener('click', prevSlide);
  nextBtn?.addEventListener('click', nextSlide);

  // Touch events
  track.addEventListener('touchstart', touchStart, { passive: true });
    track.addEventListener('touchmove', touchMove, { passive: true });
    track.addEventListener('touchend', touchEnd);
    track.addEventListener('touchcancel', touchEnd);

    // Mouse events for desktop drag
    track.addEventListener('mousedown', touchStart);
    track.addEventListener('mousemove', touchMove);
    track.addEventListener('mouseup', touchEnd);
    track.addEventListener('mouseleave', () => { if (isDragging) touchEnd(); });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!gallery.open) return;

      switch (e.key) {
        case 'ArrowLeft':
          prevSlide();
          break;
        case 'ArrowRight':
          nextSlide();
          break;
      }
    });

    // Handle resize
    window.addEventListener('resize', () => {
      if (gallery.open) {
        updateGallery();
      }
    });
  }

  window.addEventListener('load', () => {
    document.body.classList.add('loaded');
  });
