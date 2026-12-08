const root = document.documentElement;
const themeBtn = document.getElementById('themeBtn');
const langBtn = document.getElementById('langBtn');

const THEME_KEY = 'ms-theme';
const LANG_KEY = 'ms-lang';

function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function paintThemeLabel() {
    if (!themeBtn) return;
    const en = themeBtn.querySelector('.en.tgl-label');
    const ar = themeBtn.querySelector('.ar.tgl-label');
    const dark = currentTheme() === 'dark';
    if (en) en.textContent = dark ? 'Light' : 'Dark';
    if (ar) ar.textContent = dark ? 'فاتح' : 'داكن';
}

function setTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0a0a0a' : '#efe8db');
    if (persist) {
        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch (e) {}
    }
    paintThemeLabel();
}

function setLang(lang, persist) {
    root.setAttribute('data-lang', lang);
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (persist) {
        try {
            localStorage.setItem(LANG_KEY, lang);
        } catch (e) {}
    }
}

if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });
}

if (langBtn) {
    langBtn.addEventListener('click', () => {
        const next = root.getAttribute('data-lang') === 'ar' ? 'en' : 'ar';
        setLang(next, true);
    });
}

paintThemeLabel();

/* ---------- mobile menu ---------- */
const menuBtn = document.getElementById('menuBtn');
const menuPanel = document.getElementById('menuPanel');

function setMenu(open) {
    if (!menuBtn || !menuPanel) return;
    menuPanel.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

if (menuBtn && menuPanel) {
    menuBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        setMenu(!menuPanel.classList.contains('open'));
    });

    menuPanel.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('click', (event) => {
        if (!menuPanel.classList.contains('open')) return;
        if (menuPanel.contains(event.target) || menuBtn.contains(event.target)) return;
        setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setMenu(false);
    });

    const wide = window.matchMedia('(min-width: 941px)');
    wide.addEventListener('change', () => setMenu(false));
}

/* ---------- motion ---------- */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Splits a line into masked letters (Latin) or masked words (Arabic keeps its
   joins, so it builds word by word). The line stays readable to a screen reader
   through the sr copy. */
function splitType(el, mode, base, step) {
    if (!el) return;
    const text = (el.textContent || '').trim();
    if (!text) return;

    el.textContent = '';

    const sr = document.createElement('span');
    sr.className = 'sr';
    sr.textContent = text;
    el.appendChild(sr);

    const parts = mode === 'letters' ? Array.from(text) : text.split(' ');

    parts.forEach((part, index) => {
        const mask = document.createElement('span');
        mask.className = mode === 'letters' ? 'lm' : 'wm';
        mask.setAttribute('aria-hidden', 'true');

        const inner = document.createElement('span');
        inner.className = mode === 'letters' ? 'lt' : 'wd';
        inner.style.setProperty('--i', String(index));
        inner.style.setProperty('--b', base + 'ms');
        inner.style.setProperty('--s', step + 'ms');
        inner.textContent = part === ' ' ? '\u00A0' : part;

        mask.appendChild(inner);
        el.appendChild(mask);

        if (mode === 'words' && index < parts.length - 1) {
            el.appendChild(document.createTextNode(' '));
        }
    });
}

if (!reduceMotion) {
    document.querySelectorAll('.name .en').forEach((el) => splitType(el, 'letters', 120, 55));
    document.querySelectorAll('.name .ar').forEach((el) => splitType(el, 'words', 120, 90));
    document.querySelectorAll('.close-name .en').forEach((el) => splitType(el, 'letters', 0, 62));
    document.querySelectorAll('.close-name .ar').forEach((el) => splitType(el, 'words', 0, 90));
}

/* the hero runs on its own clock: portrait at 300ms, the name, then the lines */
const heroCopy = document.querySelector('.hero-copy');
const heroFigure = document.querySelector('.hero-figure');

if (!reduceMotion && heroCopy) {
    const HERO_DELAYS = [60, 0, 1060, 1140, 1500, 1700];

    Array.from(heroCopy.children).forEach((el, index) => {
        el.classList.add('armed');
        el.style.setProperty('--d', (HERO_DELAYS[index] === undefined ? 60 : HERO_DELAYS[index]) + 'ms');
    });

    if (heroFigure) {
        heroFigure.classList.add('armed');
        heroFigure.style.setProperty('--d', '300ms');
    }

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            Array.from(heroCopy.children).forEach((el) => el.classList.add('in'));
            if (heroFigure) heroFigure.classList.add('in');
        });
    });
}

/* blocks below the fold */
const revealTargets = [];

if (!reduceMotion && 'IntersectionObserver' in window) {
    const groups = [
        { selector: '.section .h2' },
        { selector: '.prose p' },
        { selector: '.chips' },
        { selector: '.card', stagger: 90 },
        { selector: '.cert', stagger: 90 },
        { selector: '.rows .row', stagger: 70 },
        { selector: '.contact-cta' },
        { selector: '.close-role', delay: 220 },
        { selector: '.close-place', delay: 320 },
    ];

    groups.forEach(({ selector, stagger = 0, delay = 0 }) => {
        document.querySelectorAll(selector).forEach((el) => {
            el.setAttribute('data-reveal', '');
            const index =
                stagger && el.parentElement
                    ? Array.prototype.indexOf.call(el.parentElement.children, el)
                    : 0;
            el.style.setProperty('--d', delay + index * stagger + 'ms');
            revealTargets.push(el);
        });
    });

    document.querySelectorAll('.job').forEach((el, index) => {
        el.setAttribute('data-side', index % 2 === 0 ? 'start' : 'end');
        el.style.setProperty('--d', index * 90 + 'ms');
        revealTargets.push(el);
    });

    const closeName = document.querySelector('.close-name');
    if (closeName) {
        closeName.classList.add('armed');
        revealTargets.push(closeName);
    }

    const armable = revealTargets.filter(
        (el) => el.getBoundingClientRect().top > window.innerHeight * 0.9
    );
    armable.forEach((el) => el.classList.add('armed'));

    let landed = 0;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                landed += 1;
                entry.target.classList.add('in');
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }
    );

    armable.forEach((el) => observer.observe(el));

    /* once a block has landed it returns to plain styling, so hover works */
    armable.forEach((el) => {
        el.addEventListener('transitionend', (event) => {
            if (event.target !== el || event.propertyName !== 'opacity') return;
            el.classList.remove('armed', 'in');
        });
    });

    /* if nothing is ever observed, show everything after a moment */
    window.setTimeout(() => {
        if (landed === 0) {
            armable.forEach((el) => el.classList.add('in'));
        }
    }, 2500);
}

/* ---------- stat count-up ---------- */
const statNums = document.querySelectorAll('.stats .num');

function countUp(el) {
    const match = (el.textContent || '').trim().match(/^(\d+)(.*)$/);
    if (!match) return;
    const target = parseInt(match[1], 10);
    const suffix = match[2] || '';
    const duration = 900;
    const started = performance.now();

    function tick(now) {
        const progress = Math.min(1, (now - started) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = (progress < 1 ? Math.round(target * eased) : target) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
    }

    el.textContent = '0' + suffix;
    requestAnimationFrame(tick);
}

if (!reduceMotion && statNums.length) {
    window.setTimeout(() => statNums.forEach(countUp), 1900);
}
