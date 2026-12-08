import React, { useEffect, useRef, useState } from 'react';
import portrait from './photos/portrait.png';
import { dict, type Locale } from './content';

/**
 * Hero media.
 * His own material only — never a generated likeness.
 *   { kind: 'photo', src: importedPhoto }   still portrait, 4:5, no motion on him
 *   { kind: 'video', src: importedVideo }   short muted loop, 5–10 s, if he ever sends one
 *   { kind: 'none' }                        marked photo slot
 */
type HeroMedia =
    | { kind: 'none' }
    | { kind: 'photo'; src: string; alt: string }
    | { kind: 'video'; src: string; poster?: string; alt: string };

const heroPhoto = portrait;

/** Palette: a = ink & champagne, b = forest & brass, c = ivory & bronze. */
const PALETTE: 'a' | 'b' | 'c' = 'c';

const isBrowser = typeof window !== 'undefined';

/* ---------- motion ---------- */

function useReveal(rootRef: React.RefObject<HTMLDivElement>, locale: string) {
    useEffect(() => {
        if (!isBrowser) return;
        const root = rootRef.current;
        if (!root) return;
        const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
        if (!('IntersectionObserver' in window)) {
            items.forEach((el) => el.classList.add('is-in'));
            return;
        }
        let seen = 0;
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    seen += 1;
                    entry.target.classList.add('is-in');
                    io.unobserve(entry.target);
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
        );
        items.forEach((el) => io.observe(el));
        const failsafe = window.setTimeout(() => {
            if (seen === 0) items.forEach((el) => el.classList.add('is-in'));
        }, 2500);
        return () => {
            io.disconnect();
            window.clearTimeout(failsafe);
        };
        // Re-runs on a language switch: the copy changes, so blocks React rebuilds
        // would otherwise sit at opacity 0, never observed.
    }, [rootRef, locale]);
}


/**
 * The experience axis fills with light as its cards come into view.
 * One rAF-throttled scroll handler writing a single custom property, so it
 * stays smooth on a phone. Reduced motion shows the axis already filled.
 */
function useAxisProgress(ref: React.RefObject<HTMLOListElement>) {
    useEffect(() => {
        if (!isBrowser) return;
        const el = ref.current;
        if (!el) return;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (reduce.matches) {
            el.style.setProperty('--pf-axis', '1');
            return;
        }
        let raf = 0;
        const update = () => {
            raf = 0;
            const rect = el.getBoundingClientRect();
            const vh = window.innerHeight || 1;
            const travelled = vh * 0.82 - rect.top;
            const span = rect.height + vh * 0.34;
            const p = Math.max(0, Math.min(1, travelled / span));
            el.style.setProperty('--pf-axis', p.toFixed(4));
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (raf) cancelAnimationFrame(raf);
        };
    }, [ref]);
}

/* ---------- type that builds itself ---------- */

type TypeProps = {
    text: string;
    delay?: number;
    step?: number;
};

/** Word by word, each word rising out of its own mask. */
function Words({ text, delay = 0, step = 55 }: TypeProps) {
    const words = text.split(' ');
    return (
        <>
            {words.map((word, i) => (
                <React.Fragment key={`${word}-${i}`}>
                    <span className="pf-wm">
                        <span
                            className="pf-w"
                            style={{ ['--i' as string]: i, ['--b' as string]: `${delay}ms`, ['--s' as string]: `${step}ms` }}
                        >
                            {word}
                        </span>
                    </span>
                    {i < words.length - 1 ? ' ' : null}
                </React.Fragment>
            ))}
        </>
    );
}

/** Letter by letter, for the name and the small labels. */
function Letters({ text, delay = 0, step = 60 }: TypeProps) {
    const chars = Array.from(text);
    return (
        <span className="pf-letters">
            <span className="pf-sr">{text}</span>
            {chars.map((char, i) => (
                <span className="pf-lm" key={`${char}-${i}`} aria-hidden="true">
                    <span
                        className="pf-l"
                        style={{ ['--i' as string]: i, ['--b' as string]: `${delay}ms`, ['--s' as string]: `${step}ms` }}
                    >
                        {char === ' ' ? '\u00A0' : char}
                    </span>
                </span>
            ))}
        </span>
    );
}

/**
 * Each year in the timeline ticks up to its value once it comes into view.
 * A short transform-free counter, cancelled on unmount, and skipped entirely
 * for reduced motion, where the year is already the final number.
 */
function useYearCount(ref: React.RefObject<HTMLElement>, locale: string) {
    useEffect(() => {
        if (!isBrowser) return;
        const root = ref.current;
        if (!root) return;
        const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-year]'));
        if (!nodes.length) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) return;

        const frames: number[] = [];
        const run = (node: HTMLElement, target: number) => {
            const from = target - 4;
            const started = performance.now();
            const duration = 900;
            const tick = (now: number) => {
                const p = Math.min(1, (now - started) / duration);
                const eased = 1 - Math.pow(1 - p, 3);
                node.textContent = String(Math.round(from + (target - from) * eased));
                if (p < 1) frames.push(requestAnimationFrame(tick));
            };
            node.textContent = String(from);
            frames.push(requestAnimationFrame(tick));
        };

        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const node = entry.target as HTMLElement;
                    const target = Number(node.dataset.year);
                    if (Number.isFinite(target) && target > 0) run(node, target);
                    io.unobserve(node);
                });
            },
            { threshold: 0.55 },
        );
        nodes.forEach((node) => io.observe(node));
        return () => {
            io.disconnect();
            frames.forEach((id) => cancelAnimationFrame(id));
        };
    }, [ref, locale]);
}

/* ---------- career span helpers ---------- */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Months since Jan 2020 for every month-year inside a period string. */
function monthMarks(period: string) {
    const out: number[] = [];
    const re = /([a-z]{3})[a-z]*\s+(\d{4})/gi;
    let m: RegExpExecArray | null = re.exec(period);
    while (m !== null) {
        const mi = MONTHS.indexOf(m[1].toLowerCase());
        if (mi >= 0) out.push((Number(m[2]) - 2020) * 12 + mi);
        m = re.exec(period);
    }
    return out;
}

/** Jan 2020 to Jan 2027, the width of the career span axis. */
const SPAN_MONTHS = 84;

type PageContent = (typeof dict)['en'];

/** The content object for a locale, typed. */
function pickContent(locale: Locale): PageContent {
    return dict[locale];
}

function spanBarsFor(content: PageContent) {
    return content.experience.jobs.map((job) => {
        const marks = monthMarks(job.period);
        const start = marks[0] ?? 0;
        const end = /present/i.test(job.period) ? SPAN_MONTHS : marks[1] ?? start;
        return {
            name: job.org.split(/[,،]/)[0],
            role: job.role,
            period: job.period,
            left: (start / SPAN_MONTHS) * 100,
            width: Math.max(2.2, ((end - start) / SPAN_MONTHS) * 100),
            current: /present/i.test(job.period),
        };
    });
}

const spanYears = [2020, 2021, 2022, 2023, 2024, 2025, 2026];

/** Roles that start in the same year share one oversized year. */
function experienceGroups(content: PageContent) {
    const out: { year: string; jobs: PageContent['experience']['jobs'] }[] = [];
    content.experience.jobs.forEach((job) => {
        const year = (job.period.match(/\d{4}/) || [''])[0];
        const last = out[out.length - 1];
        if (last && last.year === year) last.jobs.push(job);
        else out.push({ year, jobs: [job] });
    });
    return out;
}

/* ---------- page ---------- */

export function App() {
    const pageRef = useRef<HTMLDivElement>(null);
    const expRef = useRef<HTMLOListElement>(null);
    const [motion, setMotion] = useState(isBrowser);
    const [loc, setLoc] = useState<Locale>(() => {
        if (!isBrowser) return 'en';
        // ?lang=ar opens the page in Arabic, so an Arabic link can be shared directly.
        try {
            const search = window.location && typeof window.location.search === 'string' ? window.location.search : '';
            return /(?:[?&])lang=ar\b/.test(search) ? 'ar' : 'en';
        } catch {
            return 'en';
        }
    });

    const content = pickContent(loc);
    const rtl = content.dir === 'rtl';
    const expGroups = experienceGroups(content);
    const spanBars = spanBarsFor(content);
    const heroMedia: HeroMedia = { kind: 'photo', src: heroPhoto, alt: content.hero.photoAlt };

    // Contact rows are picked by what the link is, not by its label, so the Arabic page works too.
    const contactRows = content.contact.rows;
    const mailRow = contactRows.find((row) => row.kind === 'email');
    const telRow = contactRows.find((row) => row.kind === 'phone');
    const placeRow = contactRows.find((row) => row.kind === 'location');
    // A link row with an empty href is a ready slot that stays hidden until its address arrives.
    const socialRows = contactRows.filter((row) => row.kind === 'link' && row.href);

    /** Arabic must not be split letter by letter: it would break the joins. */
    const typeIn = (text: string, step: number, delay = 0) =>
        rtl ? <Words text={text} step={step} /> : <Letters text={text} step={step} delay={delay} />;

    useReveal(pageRef, loc);
    useYearCount(expRef, loc);

    useEffect(() => {
        if (!isBrowser) return;
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (query.matches) setMotion(false);
    }, []);

    return (
        <div
            className={`pf-page${motion ? ' pf-motion' : ''}`}
            ref={pageRef}
            data-palette={PALETTE}
            lang={content.lang}
            dir={content.dir}
        >
            <button
                className="pf-lang"
                type="button"
                onClick={() => setLoc(loc === 'en' ? 'ar' : 'en')}
                aria-label={rtl ? 'Switch to English' : 'التبديل إلى العربية'}
                lang={rtl ? 'en' : 'ar'}
            >
                {rtl ? 'English' : 'العربية'}
            </button>

            <header className="pf-hero">
                <div className="pf-hero-glow" aria-hidden="true" />

                <div className="pf-hero-grid">
                    <figure className="pf-portrait" data-reveal style={{ ['--d' as string]: '300ms' }}>
                            {heroMedia.kind === 'video' && (
                                <video
                                    className="pf-media"
                                    src={heroMedia.src}
                                    poster={heroMedia.poster}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    preload="metadata"
                                    aria-label={heroMedia.alt}
                                />
                            )}
                            {heroMedia.kind === 'photo' && (
                                <img className="pf-media" src={heroMedia.src} alt={heroMedia.alt} />
                            )}
                            {heroMedia.kind === 'none' && (
                                <div className="pf-slot">
                                    <span className="pf-monogram">MS</span>
                                </div>
                            )}
                    </figure>

                    <div className="pf-hero-copy">
                        <p className="pf-eyebrow" data-reveal>
                            {typeIn(content.hero.place, 55)}
                        </p>

                        <h1 className="pf-name" data-reveal>
                            {typeIn(content.hero.name, 72, 120)}
                        </h1>

                        <p className="pf-role" data-reveal style={{ ['--d' as string]: '1060ms' }}>
                            {typeIn(content.hero.title, 38, 60)}
                        </p>

                        <p className="pf-lede" data-reveal style={{ ['--d' as string]: '1140ms' }}>
                            <Words text={content.hero.lede} step={42} />
                        </p>

                        <div className="pf-actions" data-reveal style={{ ['--d' as string]: '1500ms' }}>
                            {content.hero.actions.map((action, i) => (
                                <a className={`pf-btn${i ? ' pf-btn--ghost' : ''}`} href={action.href} key={`action-${i}`}>
                                    {action.label}
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="pf-scroll" aria-hidden="true">
                    <span className="pf-scroll-line" />
                    <span className="pf-scroll-word">{content.hero.scroll}</span>
                </div>
            </header>

            <section className="pf-span" aria-hidden="true">
                <div className="pf-span-inner">
                    <div className="pf-span-scale" data-reveal>
                        <span className="pf-span-scale-track">
                            {spanYears.map((year, i) => (
                                <span
                                    className="pf-span-year"
                                    key={`axis-${i}`}
                                    style={{ ['--x' as string]: ((year - 2020) * 12 * 100) / SPAN_MONTHS }}
                                >
                                    {year}
                                </span>
                            ))}
                        </span>
                    </div>
                    <ul className="pf-span-rows">
                        {spanBars.map((bar, i) => (
                            <li className="pf-span-row" key={`bar-${i}`}>
                                <span className="pf-span-id">
                                    <span className="pf-span-name">{bar.name}</span>
                                    <span className="pf-span-role">{bar.role}</span>
                                </span>
                                <span className="pf-span-track">
                                    <span
                                        className={`pf-span-bar${bar.current ? ' is-current' : ''}`}
                                        data-reveal
                                        style={{
                                            ['--x' as string]: bar.left,
                                            ['--w' as string]: bar.width,
                                            ['--d' as string]: `${140 + i * 110}ms`,
                                        }}
                                    />
                                </span>
                                <span className="pf-span-period">{bar.period}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <main>
                <section className="pf-profile" id="about">
                    <div className="pf-profile-inner">
                        <div className="pf-profile-rail">
                            <h2 className="pf-h2">{content.about.heading}</h2>
                            <ul
                                className="pf-facts"
                                data-reveal
                                data-reveal-side="start"
                                style={{ ['--d' as string]: '240ms' }}
                            >
                                {content.about.facts.map((fact, i) => (
                                    <li key={`fact-${i}`}>
                                        <span className="pf-fact-k">{fact.label}</span>
                                        <span className="pf-fact-v">{fact.value}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <p className="pf-statement" data-reveal>
                            <Words text={content.about.body} step={30} />
                        </p>
                    </div>
                </section>

                <section className="pf-band" id="experience">
                    <div className="pf-band-inner">
                        <h2 className="pf-h2 pf-band-h2">{content.experience.heading}</h2>
                        <ol className="pf-exp" ref={expRef}>
                            {expGroups.map((group, i) => {
                                const flip = i % 2 === 1;
                                return (
                                    <li className={`pf-exp-row${flip ? ' is-flip' : ''}`} key={group.year}>
                                        <div className="pf-exp-year" data-reveal data-reveal-side={flip ? 'end' : 'start'}>
                                            <span className="pf-exp-num" data-year={group.year}>
                                                {group.year}
                                            </span>
                                        </div>
                                        <div className="pf-exp-cards">
                                            {group.jobs.map((job, j) => (
                                                <article
                                                    className="pf-exp-card"
                                                    data-reveal
                                                    data-reveal-side={flip ? 'start' : 'end'}
                                                    style={{ ['--d' as string]: `${90 + j * 120}ms` }}
                                                    key={`job-${group.year}-${j}`}
                                                >
                                                    <p className="pf-exp-period">{job.period}</p>
                                                    <h3 className="pf-exp-role">
                                                        <Words text={job.role} step={45} />
                                                    </h3>
                                                    <p className="pf-exp-org">
                                                        {job.org}
                                                        {job.place ? `${content.lang === 'ar' ? '،' : ','} ${job.place}` : ''}
                                                    </p>
                                                    {job.details && job.details.length ? (
                                                        <div className="pf-exp-detail">
                                                            {job.details.map((line, i) => (
                                                                <p key={i}>{line}</p>
                                                            ))}
                                                        </div>
                                                    ) : null}
                                                </article>
                                            ))}
                                        </div>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </section>

                <section className="pf-edu2" id="education">
                    <div className="pf-edu2-inner">
                        <h2 className="pf-h2 pf-edu2-h">{content.education.heading}</h2>
                        {content.education.items
                            .filter((item) => item.kind === 'Degree')
                            .map((item, i) => (
                                <article className="pf-edu2-lead" data-reveal key={`edu-lead-${i}`}>
                                    <p className="pf-edu2-kind">{item.kind}</p>
                                    <h3 className="pf-edu2-degree">{item.title}</h3>
                                    <p className="pf-edu2-meta">
                                        <span>{item.org}</span>
                                        <span>{item.period}</span>
                                    </p>
                                </article>
                            ))}
                        <ul className="pf-edu2-list">
                            {content.education.items
                                .filter((item) => item.kind !== 'Degree')
                                .map((item, i) => (
                                    <li
                                        className="pf-edu2-item"
                                        data-reveal
                                        key={`edu-item-${i}`}
                                        style={{ ['--d' as string]: `${100 + i * 110}ms` }}
                                    >
                                        <p className="pf-edu2-kind">{item.kind}</p>
                                        <h3 className="pf-edu2-title">{item.title}</h3>
                                        <p className="pf-edu2-meta">
                                            <span>{item.org}</span>
                                            <span>{item.period}</span>
                                        </p>
                                    </li>
                                ))}
                        </ul>
                    </div>
                </section>

                <section className="pf-scatter" id="skills">
                    <h2 className="pf-h2 pf-scatter-h">{content.skills.heading}</h2>
                    <div className="pf-scatter-grid">
                        {content.skills.groups.map((group, i) => (
                            <div className={`pf-scatter-group pf-scatter-group--${i}`} key={`group-${i}`}>
                                <h3 className="pf-scatter-label">{group.label}</h3>
                                <ul className="pf-scatter-list">
                                    {group.items.map((item, j) => (
                                        <li
                                            data-reveal
                                            key={`skill-${i}-${j}`}
                                            style={{ ['--d' as string]: `${i * 70 + j * 80}ms` }}
                                        >
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="pf-contact2" id="contact">
                    <div className="pf-contact2-inner">
                        <h2 className="pf-contact2-h">{content.contact.heading}</h2>
                        {mailRow && (
                            <a className="pf-contact2-mail" href={mailRow.href} data-reveal>
                                {mailRow.value}
                            </a>
                        )}
                        <p className="pf-contact2-meta" data-reveal style={{ ['--d' as string]: '120ms' }}>
                            {telRow && <a href={telRow.href}>{telRow.value}</a>}
                            {placeRow && <span>{placeRow.value}</span>}
                        </p>
                        <ul className="pf-contact2-links" data-reveal style={{ ['--d' as string]: '220ms' }}>
                            {socialRows.map((row) => (
                                <li key={`link-${row.label}`}>
                                    <span className="pf-contact2-lk">{row.label}</span>
                                    <a href={row.href}>{row.value}</a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            </main>

            <footer className="pf-footer">
                <p className="pf-close-name" data-reveal>
                    {typeIn(content.close.name, 62)}
                </p>
                <p className="pf-close-role" data-reveal style={{ ['--d' as string]: '220ms' }}>
                    {content.close.role}
                </p>
                <p className="pf-close-place" data-reveal style={{ ['--d' as string]: '320ms' }}>
                    {content.close.place}
                </p>
            </footer>
        </div>
    );
}
