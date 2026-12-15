import { gsap } from 'gsap';

const HOME_PATHS = new Set(['/', '/index.php', '/index']);
let preloaderPlayed = false;
let curtainActive = false;
let curtainPanel = null;

export function setCurtainPanel(node) {
  curtainPanel = node;
}

export function isHomePath(pathname) {
  return HOME_PATHS.has((pathname || '/').replace(/\/$/, '') || '/');
}

export function isCurtainRoute(pathname) {
  const clean = (pathname || '/').replace(/\/$/, '') || '/';
  return /^\/(?:blogs?(?:\.php)?(?:\/.*)?|gallery(?:\/.*)?|before-after(?:\.php)?(?:\/.*)?)$/.test(clean);
}

export function hasPendingPreloader(preserveScroll, pathname) {
  if (typeof window === 'undefined' || preloaderPlayed || preserveScroll) return false;
  if (!isHomePath(pathname)) return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function markPreloaderPlayed() {
  preloaderPlayed = true;
}

export function hasActiveCurtain() {
  return curtainActive;
}

export function animateCurtainIn(panel = curtainPanel) {
  if (!panel || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  curtainActive = true;
  gsap.killTweensOf(panel);
  return new Promise(resolve => {
    gsap.set(panel, { display: 'grid', pointerEvents: 'all', clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 });
    gsap.to(panel, {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.22,
      ease: 'power3.inOut',
      onComplete: resolve,
    });
  });
}

export function animateCurtainOut(panel = curtainPanel) {
  if (!panel || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    curtainActive = false;
    if (panel) panel.style.display = 'none';
    if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent('clinic:curtain-reveal'));
    return Promise.resolve();
  }
  curtainActive = false;
  gsap.killTweensOf(panel);
  gsap.set(panel, { pointerEvents: 'none' });
  document.dispatchEvent(new CustomEvent('clinic:curtain-reveal'));
  return new Promise(resolve => {
    gsap.to(panel, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.28,
      ease: 'power3.inOut',
      onComplete: () => {
        gsap.set(panel, { display: 'none', clearProps: 'clipPath,opacity,pointerEvents' });
        resolve();
      },
    });
  });
}
