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

document.querySelectorAll('.copy').forEach((btn) => {
    const en = btn.querySelector('.en');
    const ar = btn.querySelector('.ar');
    let timer = null;

    btn.addEventListener('click', async () => {
        const text = btn.getAttribute('data-copy') || '';
        try {
            await navigator.clipboard.writeText(text);
        } catch (e) {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try {
                document.execCommand('copy');
            } catch (err) {}
            ta.remove();
        }

        if (timer) clearTimeout(timer);
        if (en) en.textContent = 'Copied';
        if (ar) ar.textContent = 'تم النسخ';
        btn.classList.add('done');

        timer = setTimeout(() => {
            if (en) en.textContent = 'Copy';
            if (ar) ar.textContent = 'نسخ';
            btn.classList.remove('done');
            timer = null;
        }, 1600);
    });
});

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

if (!reduceMotion && 'IntersectionObserver' in window) {
    const groups = [
        { selector: '.section .h2' },
        { selector: '.prose p' },
        { selector: '.chips' },
        { selector: '.job', stagger: true },
        { selector: '.card', stagger: true },
        { selector: '.cert', stagger: true },
        { selector: '.rows .row', stagger: true },
        { selector: '.contact-cta' },
        { selector: '.foot-in' },
    ];

    const targets = [];

    groups.forEach(({ selector, stagger }) => {
        document.querySelectorAll(selector).forEach((el) => {
            el.setAttribute('data-reveal', '');
            if (stagger && el.parentElement) {
                const index = Array.prototype.indexOf.call(el.parentElement.children, el);
                el.style.setProperty('--d', String(Math.min(index, 5)));
            }
            targets.push(el);
        });
    });

    const armable = targets.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9);
    armable.forEach((el) => el.classList.add('armed'));

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('in');
                observer.unobserve(entry.target);
            });
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );

    armable.forEach((el) => observer.observe(el));

    armable.forEach((el) => {
        el.addEventListener(
            'animationend',
            () => {
                el.classList.remove('armed', 'in');
            },
            { once: true }
        );
    });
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
    window.setTimeout(() => statNums.forEach(countUp), 420);
}
