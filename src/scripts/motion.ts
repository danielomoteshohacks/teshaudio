/**
 * Motion: scroll reveals, the portrait's drift and the background lights'
 * fallback. Vanilla, no libraries, and nothing that takes over scrolling.
 *
 * Everything here only adds to a page that already works: without
 * JavaScript, or under prefers-reduced-motion, all content is visible and
 * nothing moves (the head script in BaseLayout only sets data-motion="on"
 * when motion is allowed, and the hiding CSS depends on it).
 *
 * Runs on astro:page-load (first load and every ClientRouter navigation)
 * and tears down on astro:before-swap, as every page script must.
 *
 * Only opacity and transform ever change, and scroll work is batched into
 * one requestAnimationFrame per frame, so it stays smooth on a mid-range
 * phone.
 */

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let teardown: Array<() => void> = [];

/**
 * Reveals for everything else. Rather than tagging each page by hand,
 * every heading, paragraph, list item and figure in <main> that starts
 * below the fold is marked data-auto, so new pages and new content get the
 * same arrival without anyone remembering an attribute. Skipped:
 *   - anything already handled (.enter entrances, data-reveal groups)
 *   - running text in articles and the Story (.prose, .chapter): reading
 *     should never wait on an animation, so only their figures and
 *     headings arrive
 *   - anything already on screen at load, so nothing visible ever blinks
 * Only the outermost match is marked (a paragraph inside a list item rides
 * with its item), and items that arrive in the same frame are staggered.
 */
const AUTO = 'h2, h3, p, li, figure, blockquote, pre, table, dl, picture, .card';
const SKIP = '.enter, [data-reveal], [data-reveal-group], [data-no-reveal], nav, .header, .progress';

function setUpAutoReveals() {
  const main = document.querySelector('main');
  if (!main) return;
  const all = [...main.querySelectorAll<HTMLElement>(AUTO)];
  const set = new Set(all);
  const fold = innerHeight * 0.92;
  const targets = all.filter((el) => {
    if (el.closest(SKIP)) return false;
    // Running text in long reads stays put; its headings and figures move.
    if (el.matches('p, li, blockquote') && el.closest('.prose, .chapter__text')) return false;
    // Only the outermost match: its children ride with it.
    for (let parent = el.parentElement; parent && parent !== main; parent = parent.parentElement) {
      if (set.has(parent) && !parent.closest(SKIP)) return false;
    }
    return el.getBoundingClientRect().top > fold;
  });
  if (!targets.length) return;

  targets.forEach((el) => {
    el.dataset.auto = '';
    // Short, plain headings rise word by word. Only text-only headings are
    // split, so links and inline markup inside a heading are never touched.
    if (el.matches('h2, h3') && el.childElementCount === 0) {
      const text = el.textContent?.trim() ?? '';
      if (text && text.length <= 90) splitWords(el, text);
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      // Items arriving in the same frame fill in top to bottom, one after
      // another, with the stagger capped so the last one never lags.
      const arriving = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
      arriving.forEach((entry, i) => {
        const el = entry.target as HTMLElement;
        el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
        el.classList.add('is-in');
        observer.unobserve(el);
      });
    },
    // Trigger a little before the item is fully in, so it is already
    // moving as it crosses the edge rather than popping in late.
    { rootMargin: '0px 0px -8% 0px', threshold: 0 },
  );
  targets.forEach((el) => observer.observe(el));
  teardown.push(() => observer.disconnect());
}

/** Wraps each word of a heading in a mask, keeping the text readable as one label. */
function splitWords(el: HTMLElement, text: string) {
  el.dataset.split = '';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  text.split(/\s+/).forEach((word, i, words) => {
    const mask = document.createElement('span');
    mask.className = 'w';
    mask.setAttribute('aria-hidden', 'true');
    mask.style.setProperty('--wi', String(i));
    const inner = document.createElement('span');
    inner.textContent = word;
    mask.append(inner);
    el.append(mask);
    if (i < words.length - 1) el.append(' ');
  });
}

function setUpReveals() {
  const targets = document.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-group]');
  if (!targets.length) return;

  // Items in a group follow one another: a small stagger, capped so a long
  // group never makes the last item wait.
  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    group.querySelectorAll<HTMLElement>('[data-reveal-item]').forEach((item, i) => {
      item.style.setProperty('--i', String(Math.min(i, 5)));
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // About 8% in view, or a slice of the screen for an element too
        // tall to ever be 8% visible (a long list on a phone). Early enough
        // that a section is already arriving as it comes up, never leaving
        // an empty gap at the bottom of the screen.
        const enough = entry.intersectionRatio >= 0.08 || entry.intersectionRect.height >= innerHeight * 0.12;
        if (!entry.isIntersecting || !enough) continue;
        entry.target.classList.add('is-in');
        // Once only: never animate out or replay.
        observer.unobserve(entry.target);
      }
    },
    { threshold: [0, 0.04, 0.08, 0.15] },
  );
  targets.forEach((target) => observer.observe(target));
  teardown.push(() => observer.disconnect());
}

/**
 * The portrait drifts a few pixels inside its frame as the page scrolls,
 * and, where the browser lacks CSS scroll-driven animations, the background
 * lights get their scroll position from here (--p, 0 to 1) instead.
 */
function setUpScrollEffects() {
  const portraits = [...document.querySelectorAll<HTMLElement>('[data-parallax]')];
  const scrollTimelines = CSS.supports('animation-timeline: view()');
  const lights = scrollTimelines ? [] : [...document.querySelectorAll<HTMLElement>('[data-lights]')];
  if (!portraits.length && !lights.length) return;

  let frame = 0;
  const update = () => {
    frame = 0;
    const vh = innerHeight;
    for (const el of portraits) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) continue;
      // -1 when the frame's centre is a screen below centre, 1 a screen above.
      const progress = Math.max(-1, Math.min(1, (vh / 2 - (rect.top + rect.height / 2)) / vh));
      el.style.setProperty('--parallax', `${(progress * 8).toFixed(2)}px`);
    }
    for (const el of lights) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) continue;
      // 0 as the section enters at the bottom, 1 as it leaves at the top:
      // the same range as the CSS view() timeline.
      const p = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      el.style.setProperty('--p', p.toFixed(3));
    }
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  update();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  teardown.push(() => {
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onScroll);
    cancelAnimationFrame(frame);
  });
}

/**
 * The header steps out of the way while you read down the page and comes
 * straight back the moment you scroll up, the way a phone app's bar does.
 * A small dead zone stops it flickering on tiny scroll jitters, and it
 * always shows near the top of the page.
 */
function setUpHeader() {
  const header = document.querySelector<HTMLElement>('.header');
  if (!header) return;
  let last = scrollY;
  let frame = 0;
  const update = () => {
    frame = 0;
    const y = scrollY;
    const delta = y - last;
    if (Math.abs(delta) < 6) return;
    header.toggleAttribute('data-hidden', delta > 0 && y > 240);
    last = y;
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  addEventListener('scroll', onScroll, { passive: true });
  // Keyboard users tabbing into the header always get it back.
  const onFocus = () => header.removeAttribute('data-hidden');
  header.addEventListener('focusin', onFocus);
  teardown.push(() => {
    removeEventListener('scroll', onScroll);
    header.removeEventListener('focusin', onFocus);
    cancelAnimationFrame(frame);
    header.removeAttribute('data-hidden');
  });
}

function setUp() {
  if (reducedMotion.matches) return;
  setUpHeader();
  setUpAutoReveals();
  setUpReveals();
  setUpScrollEffects();
}

function tearDown() {
  teardown.forEach((fn) => fn());
  teardown = [];
}

document.addEventListener('astro:page-load', setUp);
document.addEventListener('astro:before-swap', tearDown);
