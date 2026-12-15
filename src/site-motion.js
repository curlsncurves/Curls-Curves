import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import './site-motion.css';
import { setupPageMotion } from './home-motion.js';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

let activeLenis = null;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function resetScrollTop() {
  if (typeof window === 'undefined') return;
  if (activeLenis) activeLenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function refreshSmoothScroll() {
  if (typeof window === 'undefined') return;
  activeLenis?.resize();
  ScrollTrigger.refresh();
}

export function scrollToTarget(target, immediate = false) {
  if (typeof window === 'undefined') return false;
  if (target === 0 || target === 'top') {
    if (immediate || prefersReducedMotion()) {
      resetScrollTop();
    } else if (activeLenis) {
      activeLenis.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return true;
  }
  const element = typeof target === 'string' ? document.querySelector(target) : target;
  if (!element) return false;
  if (immediate || prefersReducedMotion()) {
    element.scrollIntoView({ behavior: 'auto', block: 'start' });
    return true;
  }
  if (activeLenis) {
    activeLenis.scrollTo(element, { offset: -76, duration: 1.0 });
  } else {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  return true;
}

export function animateFaqToggle(item, open) {
  const answer = item?.querySelector('.faq-answer');
  if (!item || !answer || prefersReducedMotion()) {
    item?.classList.toggle('active', open);
    item?.querySelector('.faq-question')?.setAttribute('aria-expanded', String(open));
    const icon = item?.querySelector('.faq-icon');
    if (icon) icon.textContent = open ? '−' : '+';
    return;
  }

  gsap.killTweensOf(answer);
  const question = item.querySelector('.faq-question');
  const icon = item.querySelector('.faq-icon');
  question?.setAttribute('aria-expanded', String(open));
  if (icon) icon.textContent = open ? '−' : '+';

  if (open) {
    item.classList.add('active');
    gsap.set(answer, { maxHeight: 'none', height: 0, opacity: 0, overflow: 'hidden' });
    const targetHeight = answer.scrollHeight;
    gsap.to(answer, {
      height: targetHeight,
      opacity: 1,
      duration: 0.36,
      ease: 'power2.out',
      onComplete: () => gsap.set(answer, { height: 'auto', overflow: '' }),
    });
  } else {
    const startHeight = answer.offsetHeight || answer.scrollHeight;
    gsap.set(answer, { maxHeight: 'none', height: startHeight, overflow: 'hidden' });
    gsap.to(answer, {
      height: 0,
      opacity: 0,
      duration: 0.28,
      ease: 'power2.inOut',
      onComplete: () => {
        item.classList.remove('active');
        gsap.set(answer, { clearProps: 'height,opacity,overflow,maxHeight' });
      },
    });
  }
}

export function animateReviewTransition(container, nextIndex, direction = 1) {
  const slides = [...(container?.querySelectorAll('.review-slide') || [])];
  if (!slides.length) return;
  const current = Math.max(0, slides.findIndex(slide => slide.classList.contains('active')));
  const normalized = ((nextIndex % slides.length) + slides.length) % slides.length;
  const dots = [...(container?.querySelectorAll('.carousel-dots .dot') || [])];
  dots.forEach((dot, idx) => dot.classList.toggle('active', idx === normalized));
  if (normalized === current) return;

  const outgoing = slides[current];
  const incoming = slides[normalized];
  if (prefersReducedMotion()) {
    slides.forEach((slide, idx) => slide.classList.toggle('active', idx === normalized));
    return;
  }

  gsap.killTweensOf([outgoing, incoming]);
  const shift = direction >= 0 ? 40 : -40;
  outgoing.classList.remove('active');
  incoming.classList.add('active');

  gsap.fromTo(incoming,
    { x: shift, opacity: 0 },
    { x: 0, opacity: 1, duration: 0.44, ease: 'power3.out', clearProps: 'transform,opacity' });

  const author = incoming.querySelector('.author-info');
  if (author) {
    gsap.killTweensOf(author);
    gsap.fromTo(author,
      { opacity: 0, y: 7 },
      { opacity: 1, y: 0, duration: 0.42, delay: 0.1, ease: 'power2.out', clearProps: 'transform,opacity' });
  }
}

export function animateTabReveal(element) {
  if (!element || prefersReducedMotion()) return;
  gsap.killTweensOf(element);
  gsap.fromTo(element,
    { opacity: 0, scale: 0.96 },
    { opacity: 1, scale: 1, duration: 0.36, ease: 'power2.out', clearProps: 'transform,opacity' });
}

export function animateMobileMenu(nav, overlay, open) {
  if (!nav) return;
  if (prefersReducedMotion()) {
    nav.classList.toggle('open', open);
    overlay?.classList.toggle('open', open);
    return;
  }

  gsap.killTweensOf([nav, overlay].filter(Boolean));
  if (open) {
    nav.classList.add('open');
    overlay?.classList.add('open');
    gsap.fromTo(nav,
      { clipPath: 'inset(0 0 100% 0)', opacity: 0.92 },
      { clipPath: 'inset(0 0 0% 0)', opacity: 1, duration: 0.42, ease: 'power3.out', clearProps: 'clipPath,opacity' });
    if (overlay) {
      gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out', clearProps: 'opacity' });
    }
  } else {
    gsap.to(nav, {
      clipPath: 'inset(0 0 100% 0)',
      opacity: 0.9,
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => {
        nav.classList.remove('open');
        gsap.set(nav, { clearProps: 'clipPath,opacity' });
      },
    });
    if (overlay) {
      gsap.to(overlay, {
        opacity: 0,
        duration: 0.24,
        ease: 'power2.in',
        onComplete: () => {
          overlay.classList.remove('open');
          gsap.set(overlay, { clearProps: 'opacity' });
        },
      });
    }
  }
}

export function SmoothScrolling() {
  useEffect(() => {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({
        autoRaf: false,
        anchors: false,
        smoothWheel: true,
        syncTouch: false,
        stopInertiaOnNavigate: true,
        lerp: 0.095,
        prevent: node => Boolean(node.closest?.('.clinic-chat, .mobile-nav, #bookingModal, dialog')),
      });
      activeLenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      const tick = time => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(tick);
        if (activeLenis === lenis) activeLenis = null;
        lenis.destroy();
      };
    });
    return () => motion.revert();
  }, []);
  return null;
}

export function useSiteMotion(rootRef, ready, showScene = false, animateHero = true, waitForPreloader = false) {
  useEffect(() => {
    const root = rootRef?.current || document.getElementById('root');
    if (!ready || !root || prefersReducedMotion()) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let disposeScene;
    let disposePortrait;
    let active = true;
    const hero = showScene && root.querySelector('.hero .hero-image');
    const compact = window.matchMedia('(max-width: 767px), (pointer: coarse) and (max-width: 950px)').matches;
    const mobileWebKit = compact && CSS.supports('-webkit-touch-callout', 'none');
    const constrainedDevice = compact && (
      (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)
    );

    function startHeroMotion() {
      import('./hero-scene.js').then(({ mountHeroScene, mountPortraitMotion }) => {
        if (!active || reduced.matches) return;
        if (!compact) disposeScene = mountHeroScene(hero, ScrollTrigger);
        disposePortrait = mountPortraitMotion(hero, compact);
      }).catch(() => { /* Keep the original hero if the scene cannot load. */ });
    }

    let sceneTimer = 0;
    const connection = navigator.connection;
    if (hero && !mobileWebKit && !constrainedDevice &&
        !(compact && (connection?.saveData || connection?.effectiveType?.endsWith('2g')))) {
      if (compact && document.readyState !== 'complete') window.addEventListener('load', startHeroMotion, { once: true });
      else sceneTimer = window.setTimeout(startHeroMotion, 320);
    }

    // Scroll progress & smart headroom header
    let frame = 0;
    let lastScrollY = window.scrollY;
    const header = root.querySelector('.site-header, header');
    const updateScrollMetrics = () => {
      frame = 0;
      const scrollY = window.scrollY;
      const delta = scrollY - lastScrollY;
      const menuOpen = Boolean(header?.querySelector('.mobile-nav.open, .nav-dropdown-hierarchical:hover'));
      const modalOpen = root.querySelector('#bookingModal')?.style.display === 'flex';
      header?.classList.toggle('motion-header-scrolled', scrollY > 28);
      if (menuOpen || modalOpen || scrollY <= 90) {
        header?.classList.remove('motion-header-hidden');
      } else if (scrollY > 115 && delta > 4) {
        header?.classList.add('motion-header-hidden');
      } else if (delta < -3) {
        header?.classList.remove('motion-header-hidden');
      }
      lastScrollY = scrollY;

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)).toFixed(4) : 0;
      document.documentElement.style.setProperty('--scroll-percent', progress);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateScrollMetrics);
    };

    updateScrollMetrics();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const disposeMotion = setupPageMotion(root, { home: showScene, animateHero, waitForPreloader });
    const refreshFrame = window.requestAnimationFrame(() => {
      if (active) refreshSmoothScroll();
    });
    const refresh = () => { if (active) refreshSmoothScroll(); };
    document.fonts?.ready.then(refresh).catch(() => {});
    window.addEventListener('load', refresh);

    return () => {
      active = false;
      if (sceneTimer) window.clearTimeout(sceneTimer);
      window.cancelAnimationFrame(refreshFrame);
      window.removeEventListener('load', refresh);
      window.removeEventListener('load', startHeroMotion);
      disposeMotion?.();
      disposeScene?.();
      disposePortrait?.();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      header?.classList.remove('motion-header-hidden', 'motion-header-scrolled');
    };
  }, [rootRef, ready, showScene, animateHero, waitForPreloader]);
}
