# Portfolio Update & Upgrade — Implementation Plan

## 1. Finalized Decisions & Constraints

| Area | Decision |
| :--- | :--- |
| **Visual Design** | **No UI overhaul.** Preserve the existing design system in [variables.css](file:///d:/Document/Portfolio/css/variables.css) (`#0D0E10` dark canvas, `#EFEFEF` light islands, `#6E43FB` accent, `Manrope` typography, spacing/radius tokens, existing card/timeline classes, and GSAP animations). Any added sections or components (Achievements, case studies, expanded project modal, chatbot drawer) must strictly match the current aesthetic. |
| **Scope** | Content & structure updates + working Resend contact form (`POST /api/contact`) + Groq-powered AI portfolio chatbot (`POST /api/chat`). |
| **Hosting & Domain Migration** | Keep HTML/CSS/JS + GSAP; host both static frontend and `/api/*` Serverless Functions on **Vercel** (single origin). Include a full **GitHub Pages → Vercel SEO redirect & Search Console migration strategy**, structured so a future **custom domain** can be adopted with minimal config change. |
| **Hero Section** | **Keep the Hero headline (`Reify Your Ideas` / `Engineering Scalable Solutions`) unchanged.** Update only the profile skill pills (`Python`, `React`, `FastAPI`, `PostgreSQL`, `AI Integration`) and hero summary copy to reflect recent work. **No Download Resume button** and **no Hire Me section/CTA**. |
| **Homepage Order** | Hero → About Me → Featured Projects → Technical Skills → Experience & Achievements → Education & Certifications → Services (moved lower, consistent card style) → Contact/Footer + Persistent Floating Assistant. |
| **Featured Projects** | Replace Tic-Tac-Toe with **Tenaciti**, **Enigma**, **UstaadAI**, **UniGo** (`Python, Flask, PostgreSQL, REST APIs, Maps API`, `1,000+ monthly visitors`), and **AquaTrack**. |
| **Project Deep-Dives** | Dedicated case-study pages (`projects/tenaciti.html`, `projects/enigma.html`) styled identically to the main site + interactive gallery/details modal on `index.html` for all 5 projects. |
| **Email Address** | Use **only** `ehsaanbusinesshandle@gmail.com` everywhere (public footer/contact info, `portfolio-data.json`, chatbot context, and `/api/contact` recipient). Skip `ehsaanqazi27@gmail.com`. |
| **Education & Experience** | BS Software Engineering **without CGPA**; Bano Qabil Ambassador updated to `Sep 2025 – Nov 2025`; Digital Youth Summit 2025 kept as secondary. |
| **Hackathon Achievement** | **Build with Google Hackathon — 4th Place (Team ENIGMA)**, GDG on Campus COMSATS University Islamabad (`2026-11-17`, Certificate ID `2f39a16e-cd84-4258-99b9-3b233671f1df`), attaching [google_Hackathon_certificate.pdf](file:///d:/Document/Portfolio/google_Hackathon_certificate.pdf). |
| **Contact Form** | Remove file attachment for v1; fix budget value/label mismatch; keep service options focused on project work (no "Hire Me" section); honeypot + timing check + rate limiting; Resend using verified Tenaciti domain + scoped sending-only key. |
| **Portfolio Chatbot** | Floating assistant button & drawer (replacing the current `.footer__chat-button` redirect) powered by **Groq API** (`POST /api/chat`) and grounded in `data/portfolio-data.json`. |

---

## 2. Target File & Directory Architecture

```text
Portfolio/
├── api/
│   ├── chat.js                  # Vercel Serverless Function: POST /api/chat (Groq + portfolio-data.json)
│   └── contact.js               # Vercel Serverless Function: POST /api/contact (Resend + validation + spam/rate checks)
├── assets/
│   ├── certificates/            # Move google_Hackathon_certificate.pdf here + DigiSkills certificates
│   └── images/                  # Existing assets + Tenaciti, Enigma, UstaadAI, UniGo screenshots
├── css/
│   ├── components.css           # Consistent styles for new skills grid, achievement badge/link, chatbot drawer, modal details
│   ├── contact.css              # Form validation/status feedback aligned with existing contact UI
│   ├── layout.css               # Minor layout adjustments for reordered sections
│   ├── case-study.css           # Case-study layout reusing variables.css, header, footer, and light/dark island tokens
│   └── ... (reset.css, variables.css, animations.css)
├── data/
│   └── portfolio-data.json      # Single structured knowledge base for chatbot + interactive project modals
├── js/
│   ├── chatbot.js               # Floating assistant UI, starter prompts, /api/chat integration
│   ├── contact.js               # Real fetch('/api/contact') submission, validation, loading/error/success UI
│   ├── main.js                  # Updated project gallery/details modal + remove contact.html redirect on chat button
│   └── ... (animations.js, interactions.js, scroll.js)
├── projects/
│   ├── tenaciti.html            # Flagship case study (same header/footer/design tokens)
│   └── enigma.html              # Hackathon case study (same header/footer/design tokens)
├── index.html                   # Updated content & section order, keeping existing visual design & Hero headline
├── contact.html                 # Fixed form fields, spam honeypot, real submission script
├── vercel.json                  # Clean URLs, security headers, 301 redirect hooks for future custom domain
├── .env.example                 # Required environment variables template (no secrets committed)
├── googlecefd2d5a7b00292b.html  # Preserved Google Search Console verification file
├── sitemap.xml                  # Updated URLs, case studies, removed Tic-Tac-Toe
└── robots.txt                   # Updated sitemap directive
```

---

## 3. Search Engine Redirects & Custom-Domain Readiness

Because `https://ehsaan-qazi.github.io/portfolio/` is already indexed and ranked on Google (verified via [googlecefd2d5a7b00292b.html](file:///d:/Document/Portfolio/googlecefd2d5a7b00292b.html)), moving to Vercel must preserve search equity and allow a seamless swap to a custom domain later:

1. **Relative Internal Links Everywhere**:
   - Keep all internal navigation, CSS/JS/asset references, and cross-page links (`contact.html`, `projects/tenaciti.html`, `projects/enigma.html`) relative or root-relative so the site works identically on `*.vercel.app` and later on a custom domain without rewriting links.
2. **Centralized Canonical & SEO Base URL**:
   - Store a single canonical origin placeholder/config (initially your `https://<project>.vercel.app` URL) and apply it consistently across `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`, [sitemap.xml](file:///d:/Document/Portfolio/sitemap.xml), and [robots.txt](file:///d:/Document/Portfolio/robots.txt). When you purchase a custom domain, only that origin string + Vercel domain settings need updating.
3. **GitHub Pages → Vercel Redirect Stub (Preserving Search Ranking)**:
   - GitHub Pages does not support server-side HTTP 301 status codes. Once Vercel is live, replace the `gh-pages` (or GitHub Pages deployment branch) `index.html` and `contact.html` with lightweight redirect stubs containing:
     - `<link rel="canonical" href="<NEW_ORIGIN>/...">`
     - `<meta http-equiv="refresh" content="0; url=<NEW_ORIGIN>/...">`
     - Immediate `window.location.replace(...)` preserving query string and `#section` hash.
   - Keep [googlecefd2d5a7b00292b.html](file:///d:/Document/Portfolio/googlecefd2d5a7b00292b.html) on **both** GitHub Pages and Vercel, then use **Google Search Console → Settings → Change of Address** (or re-submit the new Vercel sitemap) so rankings transfer cleanly.
4. **Vercel Domain & Future Custom Domain Redirects (`vercel.json`)**:
   - Configure `vercel.json` cleanly for `cleanUrls` / trailing slashes and prepare a host-based `301` redirect rule (`*.vercel.app` → `https://yourdomain.com/:path*`) that can be uncommented/activated as soon as you attach your custom domain in Vercel, avoiding duplicate-content indexing.
   - Keep `RESEND_FROM_EMAIL` in environment variables so switching from the Tenaciti Resend domain to your custom domain later requires zero code edits.

---

## 4. Phased Implementation Plan

### Phase 1 — Central Knowledge Base & Asset Organization
1. Move [google_Hackathon_certificate.pdf](file:///d:/Document/Portfolio/google_Hackathon_certificate.pdf) to `assets/certificates/build-with-google-hackathon.pdf`.
2. Add user-supplied screenshots for **Tenaciti**, **Enigma**, **UstaadAI**, and **UniGo**, plus DigiSkills certificate images.
3. Create `data/portfolio-data.json` containing:
   - Profile (`Mohammad Ehsaan ur Rehman Qazi`, `ehsaanbusinesshandle@gmail.com`, links, bio).
   - All 5 featured projects (problem, specific contribution, architecture, stack, engineering highlights, screenshots, live/repo links).
   - Categorized skills (`Languages`, `Frontend`, `Backend`, `Databases`, `AI & Integrations`, `Cloud & Storage`, `Tools`).
   - Experience & Achievements (`Build with Google Hackathon — 4th Place`, `Bano Qabil Ambassador Sep 2025 – Nov 2025`, `Digital Youth Summit 2025`).
   - Education (COMSATS University Islamabad BS SE, Fazaia Inter College ICS, Unique Education System Matric — no CGPA) & Certifications (DigiSkills + Coursera).

### Phase 2 — Content & Section Updates (Consistent With Current UI Design)
1. **Hero (`index.html`)**:
   - **Keep `.hero__tag` (`Reify Your Ideas`) and `.hero__heading` (`Engineering Scalable Solutions`) unchanged.**
   - Update `.profile_skill_container` pills to `Python`, `React`, `FastAPI`, `PostgreSQL`, `AI Integration`.
   - Refine `.hero__description` to reflect recent full-stack, AI-powered web, mobile, and desktop engineering work.
   - Keep existing Hero CTA styling; **do not add a Download Resume button** or any **Hire Me** section/CTA.
2. **About Me (`#about`)**:
   - Update copy to reference your current engineering range (Tenaciti, Enigma, UstaadAI, UniGo, AquaTrack) using the existing `.about` layout and `.about__brand` highlights.
3. **Featured Projects (`#projects`)**:
   - Remove Tic-Tac-Toe; render 5 `.project-card` entries in the existing light-island grid: **01. Tenaciti**, **02. Enigma**, **03. UstaadAI**, **04. UniGo**, **05. AquaTrack**.
   - Keep card visual design consistent with existing `.project-card` tokens while displaying problem/contribution highlights, tech tags, GitHub/Live links, `Details` modal trigger (all 5), and `Case Study` link (Tenaciti & Enigma).
4. **Technical Skills (`#skills`)**:
   - Update `.skill-card` blocks using the existing card styling for the 7 categories (`Languages`, `Frontend`, `Backend`, `Databases`, `AI & Integrations`, `Cloud & Storage`, `Tools`).
5. **Experience & Achievements (`#experience`)**:
   - Reuse the existing `.timeline` / `.timeline-item` styling and add **Build with Google Hackathon — 4th Place (Team ENIGMA)** with a clickable credential link to `assets/certificates/build-with-google-hackathon.pdf` (Certificate ID `2f39a16e-cd84-4258-99b9-3b233671f1df`, issued `2026-11-17`).
   - Update **Ambassador for Bano Qabil Program** dates to `Sep 2025 – Nov 2025`.
   - Keep **Digital Youth Summit 2025** as a secondary entry.
6. **Education & Certifications (`#education`, `#certificates`)**:
   - Keep Education without CGPA.
   - Add DigiSkills `.certificate-card` entries (`Artificial Intelligence Using Python` — Jul 2026; `SEO` — Nov 2025) matching the existing certificate grid.
7. **Services (`#services`)**:
   - Move below Education & Certifications using the existing `.service-card` design; update copy to `Full-Stack & AI Applications`, `Web & Desktop Engineering`, and `SEO (AEO + GEO)`.
8. **Header, Footer & GSAP Sync**:
   - Update header/mobile nav anchor order to match the reordered sections (`#about`, `#projects`, `#skills`, `#experience`, `#education`, `#certificates`, `#services`).
   - Keep `ehsaanbusinesshandle@gmail.com` in footer, update copyright year to `2026`, and verify GSAP selectors in [js/animations.js](file:///d:/Document/Portfolio/js/animations.js).

### Phase 3 — Case Study Pages & Interactive Project Modal
1. Create `projects/tenaciti.html` and `projects/enigma.html` reusing [variables.css](file:///d:/Document/Portfolio/css/variables.css), header, footer, typography, and light/dark section alternating style:
   - Problem statement, system architecture, specific engineering contributions, stack breakdown, notable achievements, screenshot gallery, and Live/GitHub links.
2. Enhance `#gallery` modal in [index.html](file:///d:/Document/Portfolio/index.html) and [js/main.js](file:///d:/Document/Portfolio/js/main.js) so clicking **Details / Gallery** on any of the 5 projects opens screenshots alongside concise problem/contribution/achievement context from `data/portfolio-data.json`.

### Phase 4 — Working Contact Form (`contact.html`, `js/contact.js`, `api/contact.js`)
1. Update [contact.html](file:///d:/Document/Portfolio/contact.html) keeping the existing visual design:
   - Remove the unimplemented file attachment block (`#attachment`).
   - Update `Choose your need` options for project inquiries (`Full-Stack & AI Development`, `Web Development`, `App Development`, `SEO (AEO + GEO)`) — no "Hire Me" section.
   - Fix budget radio values and labels so they match (`Under $100`, `$100–$1K`, `$1K–$5K`, `More than $5K`).
   - Add a hidden honeypot field and render timestamp for bot filtering.
   - Update copyright (`2026`) and add inline status feedback (loading, success, error) matching `contact.css` tokens.
2. Implement `api/contact.js`:
   - Validate `POST` payload, reject honeypot-filled or sub-2s submissions, and enforce per-IP rate limiting.
   - Validate & sanitize fields, then send via Resend REST API (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`) to `ehsaanbusinesshandle@gmail.com` with `reply_to` set to the visitor's email.
   - Return structured JSON; frontend preserves form inputs on failure.

### Phase 5 — AI Portfolio Assistant (`js/chatbot.js`, `api/chat.js`)
1. Replace `initChatButton()` in [js/main.js](file:///d:/Document/Portfolio/js/main.js) with `js/chatbot.js`.
2. Style the floating **"Ask about my work"** trigger and slide-up chat drawer using existing CSS variables (`#0D0E10`, `#171717`, `#6E43FB`, `Manrope`) across `index.html`, `contact.html`, and case-study pages:
   - Starter prompt chips (*"Tell me about Tenaciti"*, *"What technologies does he use?"*, *"Explain the Enigma project"*, *"What is his experience with AI?"*).
   - Capped conversation history and loading/error handling.
3. Implement `api/chat.js`:
   - Load `data/portfolio-data.json` server-side as the grounded knowledge base.
   - Enforce per-IP rate limiting, max prompt length, and history cap.
   - Call **Groq Chat Completions API** (`GROQ_API_KEY` env var) with a strict system prompt restricting answers to Ehsaan's verified portfolio data.

### Phase 6 — SEO, Metadata, Redirect Setup & Verification
1. Fix metadata in [index.html](file:///d:/Document/Portfolio/index.html) and [contact.html](file:///d:/Document/Portfolio/contact.html):
   - Fix `og:image` (`assets/images/ehsaan_opengraph_pic.png`) and `twitter:image` (real asset instead of missing `images/preview.png`).
   - Rewrite `<meta name="description">`, `<meta name="keywords">` (remove `MERN Stack`), and `twitter:description` (fix `Optimizartion`, `E-commerence`).
2. Update [sitemap.xml](file:///d:/Document/Portfolio/sitemap.xml) and [robots.txt](file:///d:/Document/Portfolio/robots.txt) (add case-study URLs, update `lastmod`, remove Tic-Tac-Toe, use new origin).
3. Add `vercel.json` (with custom-domain 301 redirect template ready) and `.env.example`, plus prepare the GitHub Pages redirect stub files for post-deploy SEO handoff.
4. Verify locally via `vercel dev` / local tests: responsive layout, GSAP animations, `POST /api/contact`, `POST /api/chat`, and redirect/canonical checks.

---

## 5. What You Need to Provide Before Implementation

1. **Project Links, Screenshots & Highlights**
   - **Tenaciti**: GitHub repo URL, live website URL, 2–4 screenshots, and key engineering highlights.
   - **Enigma**: GitHub repo URL, live demo/video URL, 2–3 screenshots, and exact voice-assessment/pipeline details.
   - **UstaadAI**: GitHub repo/demo URL, 2–3 mobile screenshots, and a brief summary of the 5-agent pipeline.
   - **UniGo**: Updated GitHub repo URL, live URL, and 1–2 screenshots for the Python/Flask/PostgreSQL version.
   - **AquaTrack**: Confirm whether the existing GitHub link and screenshots in [assets/images](file:///d:/Document/Portfolio/assets/images) are still current.
2. **Certificates & Dates**
   - **DigiSkills** certificate images/PDFs and verification links (if any) for *Artificial Intelligence Using Python (July 2026)* and *SEO (November 2025)*.
   - Confirm `Sep 2025 – Nov 2025` for **Bano Qabil Ambassador** (or share the exact months).
3. **Deployment, SEO Handoff & Environment Secrets** *(never committed to Git)*
   - Target Vercel project URL (e.g., `https://ehsaan-qazi.vercel.app`) once created, so canonicals, `sitemap.xml`, and the GitHub Pages redirect stub point to the exact live destination.
   - Confirmation on how you deploy GitHub Pages (e.g., `main` vs `gh-pages` branch) so we set up the redirect stub without breaking your Vercel deployment branch.
   - `GROQ_API_KEY`, `RESEND_API_KEY` (sending-only), and `RESEND_FROM_EMAIL` (from your verified Tenaciti Resend domain); recipient fixed to `ehsaanbusinesshandle@gmail.com`.
