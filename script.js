/* ═══════════════════════════════════════════════════
   Roshan Vishwakarma — Portfolio Script
   Single file shared across all pages
═══════════════════════════════════════════════════ */

// ── 1. NAVBAR: mobile toggle + scroll shadow ──────
const navbar   = document.querySelector('.navbar');
const hamburger = document.querySelector('.hamburger');
const navLinks  = document.querySelector('.nav-links');

if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        hamburger.innerHTML = isOpen
            ? '<i class="fas fa-times"></i>'
            : '<i class="fas fa-bars"></i>';
        hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close menu when any nav link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            hamburger.innerHTML = '<i class="fas fa-bars"></i>';
            hamburger.setAttribute('aria-expanded', 'false');
        });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
            navLinks.classList.remove('open');
            hamburger.innerHTML = '<i class="fas fa-bars"></i>';
        }
    });
}

// Scroll shadow on navbar
if (navbar) {
    window.addEventListener('scroll', () => {
        navbar.style.boxShadow = window.scrollY > 10
            ? '0 2px 24px rgba(0,0,0,0.35)'
            : 'none';
    }, { passive: true });
}

// ── 2. ACTIVE NAV LINK ────────────────────────────
// The active class is correctly hardcoded in HTML files to prevent flash of unstyled content.
// Dynamic active state logic removed to prevent redundancy.

// ── 3. SCROLL-TRIGGERED FADE-IN (staggered) ──────
const fadeEls = document.querySelectorAll('.fade-in');

if (fadeEls.length > 0) {
    const io = new IntersectionObserver((entries) => {
        // Group entries that intersect in the same frame
        const visible = entries.filter(e => e.isIntersecting);
        visible.forEach((entry, i) => {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, i * 70);           // 70 ms stagger — subtle, not slow
            io.unobserve(entry.target);
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    fadeEls.forEach(el => io.observe(el));
}

// ── 4. PROJECT FILTER (projects.html) ─────────────
const filterTabs  = document.querySelectorAll('.filter-tab');
const projectCards = document.querySelectorAll('.project-card[data-category]');

if (filterTabs.length > 0) {
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Update active tab
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const filter = tab.dataset.filter;
            let visibleIndex = 0;

            projectCards.forEach((card) => {
                const cats = card.dataset.category || '';
                const show = filter === 'all' || cats.includes(filter);
                if (show) {
                    card.style.display = 'flex';
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(12px)';
                    // Staggered reveal
                    setTimeout(() => {
                        card.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, visibleIndex * 60);
                    visibleIndex++;
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

// ── 5. CONTACT FORM (contacts.html) ───────────────
// Supports Netlify Forms (data-netlify="true") and falls back to action endpoint (e.g. Formspree).
const contactForm = document.querySelector('.contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = contactForm.querySelector('button[type="submit"]');
        const originalHTML = btn.innerHTML;
        const isNetlifyForm = contactForm.hasAttribute('data-netlify');

        // Loading state
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';
        btn.disabled = true;
        btn.style.opacity = '0.8';

        try {
            const formData = new FormData(contactForm);
            let response;

            if (isNetlifyForm) {
                response = await fetch('/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams(formData).toString()
                });
            } else {
                response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });
            }

            if (response.ok) {
                // Success state
                btn.innerHTML = '<i class="fas fa-check-circle"></i> Message Sent!';
                btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
                btn.style.opacity = '1';
                contactForm.reset();

                // Show a brief success note
                const note = contactForm.querySelector('.form-note') || (() => {
                    const p = document.createElement('p');
                    p.className = 'form-note';
                    p.style.cssText = 'font-size:0.78rem;color:#4ade80;text-align:center;margin-top:0.6rem;';
                    contactForm.appendChild(p);
                    return p;
                })();
                note.textContent = "Thanks! I'll get back to you within 24 hours.";

                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                    btn.style.background = '';
                    btn.disabled = false;
                    note.textContent = '';
                }, 5000);

            } else {
                throw new Error('Network response not ok');
            }

        } catch {
            // Error state — fall back to mailto
            btn.innerHTML = '<i class="fas fa-exclamation-circle"></i> Try Email Instead';
            btn.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
            btn.style.opacity = '1';
            btn.disabled = false;
            btn.type = 'button';

            const mailtoHandler = () => {
                window.location.href = 'mailto:roshanvishwakarma1166@gmail.com';
            };
            btn.addEventListener('click', mailtoHandler, { once: true });

            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.style.background = '';
                btn.type = 'submit';
                btn.removeEventListener('click', mailtoHandler);
            }, 5000);
        }
    });
}

// ── 6. SCROLL-TO-TOP (appears after 400px scroll) ─
const scrollBtn = document.createElement('button');
scrollBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
scrollBtn.setAttribute('aria-label', 'Scroll to top');
scrollBtn.style.cssText = `
    position: fixed;
    bottom: 1.8rem;
    right: 1.8rem;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: var(--surface);
    border: 1px solid var(--border);
    color: var(--text-muted);
    font-size: 0.85rem;
    cursor: pointer;
    z-index: 999;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.25s;
    opacity: 0;
    pointer-events: none;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
`;

document.body.appendChild(scrollBtn);

scrollBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

scrollBtn.addEventListener('mouseenter', () => {
    scrollBtn.style.borderColor = 'var(--accent)';
    scrollBtn.style.color = 'var(--accent)';
    scrollBtn.style.background = 'rgba(78,158,187,0.1)';
});
scrollBtn.addEventListener('mouseleave', () => {
    scrollBtn.style.borderColor = 'var(--border)';
    scrollBtn.style.color = 'var(--text-muted)';
    scrollBtn.style.background = 'var(--surface)';
});

window.addEventListener('scroll', () => {
    const show = window.scrollY > 400;
    scrollBtn.style.opacity = show ? '1' : '0';
    scrollBtn.style.pointerEvents = show ? 'auto' : 'none';
    scrollBtn.style.transform = show ? 'translateY(0)' : 'translateY(8px)';
}, { passive: true });

// ── 7. ACCORDION (contacts.html) ──────────────────
const accordions = document.querySelectorAll('.accordion-header');

if (accordions.length > 0) {
    accordions.forEach(acc => {
        acc.addEventListener('click', () => {
            const content = acc.nextElementSibling;
            const icon = acc.querySelector('i');
            
            // Close all others
            accordions.forEach(otherAcc => {
                if (otherAcc !== acc) {
                    otherAcc.classList.remove('active');
                    if (otherAcc.querySelector('i')) {
                        otherAcc.querySelector('i').style.transform = 'rotate(0deg)';
                    }
                    otherAcc.nextElementSibling.style.maxHeight = null;
                }
            });
            
            acc.classList.toggle('active');
            if (acc.classList.contains('active')) {
                if (icon) icon.style.transform = 'rotate(180deg)';
                content.style.maxHeight = content.scrollHeight + "px";
            } else {
                if (icon) icon.style.transform = 'rotate(0deg)';
                content.style.maxHeight = null;
            }
        });
    });
}

// ── 8. LIGHT / DARK THEME TOGGLE ──────────────────
const themeToggleButtons = document.querySelectorAll('.theme-toggle');
const THEME_KEY = 'portfolio-theme';

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggleButtons.forEach((btn) => {
        btn.innerHTML = theme === 'light'
            ? '<i class="fas fa-moon"></i>'
            : '<i class="fas fa-sun"></i>';
        btn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
        btn.setAttribute('title', theme === 'light' ? 'Dark Mode' : 'Light Mode');
    });
}

const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
applyTheme(savedTheme);

themeToggleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'light' ? 'dark' : 'light';
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
    });
});

// ── 9. TOAST + ONE-CLICK COPY EMAIL ───────────────
let toastTimer = null;

function showToast(message) {
    let toast = document.querySelector('.toast-notification');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2400);
}

document.querySelectorAll('.js-copy-email').forEach((btn) => {
    btn.addEventListener('click', async () => {
        const email = btn.dataset.email || 'roshanvishwakarma1166@gmail.com';
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(email);
            } else {
                const ta = document.createElement('textarea');
                ta.value = email;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.focus();
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
            }
            showToast('Copied! ' + email);
        } catch {
            showToast('Email: ' + email);
        }
    });
});

// ── 10. FOOTER BACK TO TOP ────────────────────────
document.querySelectorAll('.back-to-top-footer').forEach((btn) => {
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});

// ── 11. PROJECT CASE-STUDY MODAL ──────────────────
const CASE_STUDIES = {
    'prashi-care': {
        title: 'Prashi Care – Healthcare Service Platform',
        tag: 'Full-Stack Web',
        problem: 'Families seeking home-based ICU and healthcare services needed a fast, trustworthy, mobile-first platform with simple inquiry onboarding across low-bandwidth connections.',
        solution: 'Architected a mobile-first home healthcare platform using HTML5, Tailwind CSS, and secure JavaScript workflows, deployed on Netlify CDN for global edge caching.',
        stack: ['HTML5', 'Tailwind CSS', 'JavaScript', 'Netlify CDN'],
        impact: 'Achieved a 95+ Google Lighthouse score and sub-1.5s load times via Netlify CDN, with a 100% cross-device responsive UI and secure JavaScript workflows.',
        live: 'https://prashicare.com',
        github: 'https://github.com/TheBinaryVision/PC-Website-Showcase'
    },
    'leave-management': {
        title: 'Faculty Leave Management System',
        tag: 'Full-Stack Web',
        problem: 'Manual paper-based faculty leave applications created approval bottlenecks, tracking gaps, and extra administrative overhead for HODs and staff.',
        solution: 'Role-based full-stack web platform using Node.js, TypeScript, HTML5, CSS3, JavaScript, and RBAC routing faculty leave requests to HODs with automated email alerts.',
        stack: ['Node.js', 'TypeScript', 'HTML5', 'CSS3', 'JavaScript', 'RBAC'],
        impact: 'Reduced approval turnaround by 40% and eliminated paper workflows for 100+ faculty members.',
        live: '',
        github: 'https://github.com/TheBinaryVision/Leave-Management-System'
    },
    'nrl-firmware': {
        title: 'NRL Controller Firmware & IoT Diagnostics',
        tag: 'Robotics & C++',
        problem: 'Live National Robotics League tournament controllers encountered intermittent state and timing defects across hardware-firmware integrations.',
        solution: 'Debugged and stabilized National Robotics League controller firmware in C++ alongside JavaScript backend APIs, Python/Arduino IoT integrations, and SolidWorks/OnShape prototyping support.',
        stack: ['C++', 'Arduino', 'Python', 'JavaScript', 'IoT Sensors', 'REST APIs', 'SolidWorks', 'OnShape'],
        impact: 'Eliminated state/timing defects across live tournament builds (0 operational defects) and achieved near-100% reliability.',
        live: '',
        github: 'https://github.com/NationalRoboticsLeague-NRL/NRL-NationalRoboticsLeague'
    },
    'pulse-api': {
        title: 'Pulse-API – Weather & News Dashboard',
        tag: 'Frontend / API Integration',
        problem: 'Checking real-time city weather alongside the latest Indian news headlines required switching between multiple heavy web apps.',
        solution: 'Lightweight, mobile-first dashboard delivering instant city-level weather updates (WeatherStack API) and the top 5 latest Indian news headlines (NewsAPI) using non-blocking fetch() calls.',
        stack: ['HTML5', 'CSS3', 'Vanilla JavaScript', 'Fetch API', 'WeatherStack API', 'NewsAPI'],
        impact: 'Delivers instant city weather lookup and India’s top 5 latest news headlines with immediate non-blocking UI updates.',
        live: 'https://pulse-responsive.netlify.app/',
        github: 'https://github.com/TheBinaryVision/Pulse-API'
    },
    'time-tracking-ext': {
        title: 'Time Tracking & Productivity Chrome Extension',
        tag: 'Full-Stack Web / Browser Extension',
        problem: 'Tracking browsing time and capturing website metadata during web research required tedious manual logging.',
        solution: 'Full-stack Chrome extension with background.js/content.js tracking, interactive popup UI, backend server, and analytics dashboard.',
        stack: ['JavaScript', 'HTML5', 'CSS3', 'Chrome Extensions API', 'DOM Manipulation'],
        impact: 'Automated tab activity and metadata analysis, reducing manual research time by ~30%.',
        live: '',
        github: 'https://github.com/TheBinaryVision/TIME_TRACKING_CHROME_EX'
    },
    'captcha-generator': {
        title: 'Image & Audio CAPTCHA Generator',
        tag: 'Python / Desktop App',
        problem: 'Visual-only CAPTCHAs create accessibility barriers for users who rely on audio verification.',
        solution: 'Accessible Python desktop GUI (Tkinter) generating unique 6-character alphanumeric image CAPTCHAs (captcha) and 4-digit text-to-speech audio CAPTCHAs (pyttsx3) with instant regeneration and validation.',
        stack: ['Python', 'Tkinter', 'captcha', 'pyttsx3'],
        impact: 'Delivers accessible dual-mode (visual + audio) CAPTCHA generation and validation in a lightweight GUI.',
        live: '',
        github: 'https://github.com/TheBinaryVision/Image-Audio-Captcha-Generator'
    },
    'wonderchat': {
        title: 'WonderChat App',
        tag: 'Full-Stack Web',
        problem: 'Building maintainable web chat apps requires clean separation between UI rendering and backend message handling.',
        solution: 'Full-stack JavaScript chat application engineered with a modular Client/Server architecture and Node.js backend.',
        stack: ['JavaScript', 'Node.js', 'HTML5', 'CSS3'],
        impact: 'Clean, extensible full-stack architecture supporting modular Client/Server chat workflows.',
        live: '',
        github: 'https://github.com/TheBinaryVision/WONDERCHAT_APP'
    },
    'adware-prevention': {
        title: 'Adware Prevention Chrome Extension',
        tag: 'Security / Browser Extension',
        problem: 'Malicious ad networks and third-party trackers degrade browsing performance and compromise user privacy.',
        solution: 'Security-focused Chrome extension that blocks malicious ad networks via declarativeNetRequest, logs blocked domains in local storage with a transparent popup UI, and uses code obfuscation to prevent tampering.',
        stack: ['JavaScript', 'HTML5', 'CSS3', 'Chrome DeclarativeNetRequest API', 'JavaScript Obfuscator'],
        impact: 'Provides real-time tracking/adware network blocking, transparent blocked-domain logging, and tamper-resistant extension code.',
        live: '',
        github: 'https://github.com/TheBinaryVision/Adware-Attack-Prevantion'
    },
    'railway-management': {
        title: 'Railway Management System',
        tag: 'Full-Stack Web',
        problem: 'Manual record-keeping for railway operations introduced administrative delays and data consistency errors.',
        solution: 'Database-backed web information system designed to streamline railway operations with a structured MySQL relational schema and PHP backend deployed on Apache (XAMPP).',
        stack: ['PHP', 'MySQL', 'HTML5', 'CSS3', 'Apache (XAMPP)'],
        impact: 'Streamlines railway operations and centralizes relational data management via a responsive web interface.',
        live: '',
        github: 'https://github.com/TheBinaryVision/Railway-Management-System'
    },
    'collab-editor': {
        title: 'Real-Time Collaborative Document Editor',
        tag: 'Full-Stack Web',
        problem: 'Distributed teams editing shared documents simultaneously faced conflicting overwrites and noticeable synchronization lag.',
        solution: 'Engineered a production-ready multi-user real-time editor powered by WebSockets, React.js, Node.js, and REST APIs with live state synchronization.',
        stack: ['React.js', 'Node.js', 'WebSockets', 'REST APIs'],
        impact: 'Delivered zero data loss and sub-100ms real-time synchronization latency across concurrent editing sessions.',
        live: '',
        github: 'https://github.com/TheBinaryVision/REAL-TIME-COLLABORATIVE-DOCUMENT-EDITOR'
    }
};

function ensureCaseStudyModal() {
    let overlay = document.querySelector('.case-study-overlay');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.className = 'case-study-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `
        <div class="case-study-modal">
            <button type="button" class="modal-close-btn" aria-label="Close case study"><i class="fas fa-times"></i></button>
            <span class="modal-badge"></span>
            <h2 class="modal-title"></h2>
            <div class="modal-section">
                <h4><i class="fas fa-exclamation-circle"></i> Problem</h4>
                <p class="modal-problem"></p>
            </div>
            <div class="modal-section">
                <h4><i class="fas fa-lightbulb"></i> Solution</h4>
                <p class="modal-solution"></p>
            </div>
            <div class="modal-section">
                <h4><i class="fas fa-layer-group"></i> Tech Stack</h4>
                <div class="tag-container modal-stack"></div>
            </div>
            <div class="modal-section modal-impact-highlight">
                <h4><i class="fas fa-chart-line"></i> Measurable Impact</h4>
                <p class="modal-impact"></p>
            </div>
            <div class="modal-actions">
                <a target="_blank" rel="noopener noreferrer" class="btn btn-primary modal-live"><i class="fas fa-external-link-alt"></i> Live Demo</a>
                <a target="_blank" rel="noopener noreferrer" class="btn btn-secondary modal-github"><i class="fab fa-github"></i> GitHub</a>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    const closeModal = () => {
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    overlay.querySelector('.modal-close-btn').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
    });

    return overlay;
}

document.querySelectorAll('[data-case-study]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const key = trigger.dataset.caseStudy;
        const data = CASE_STUDIES[key];
        if (!data) return;

        const overlay = ensureCaseStudyModal();
        overlay.querySelector('.modal-badge').textContent = data.tag;
        overlay.querySelector('.modal-title').textContent = data.title;
        overlay.querySelector('.modal-problem').textContent = data.problem;
        overlay.querySelector('.modal-solution').textContent = data.solution;
        overlay.querySelector('.modal-impact').textContent = data.impact;

        const stackEl = overlay.querySelector('.modal-stack');
        stackEl.innerHTML = data.stack.map((item) => `<span class="tag">${item}</span>`).join('');

        const liveLink = overlay.querySelector('.modal-live');
        if (data.live && data.live !== '#') {
            liveLink.href = data.live;
            liveLink.style.display = 'inline-flex';
        } else {
            liveLink.removeAttribute('href');
            liveLink.style.display = 'none';
        }

        const githubLink = overlay.querySelector('.modal-github');
        if (data.github && data.github !== '#') {
            githubLink.href = data.github;
            githubLink.style.display = 'inline-flex';
        } else {
            githubLink.removeAttribute('href');
            githubLink.style.display = 'none';
        }

        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    });
});