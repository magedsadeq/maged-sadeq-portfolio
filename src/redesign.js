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
