import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import './site-motion.css';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

let pageScroller;

export function scrollPage(target = 0) {
  if (pageScroller) {
    pageScroller.resize();
    pageScroller.reset();
    if (target === 0) {
      pageScroller.scrollTo(0, { immediate: true });
    } else {
      pageScroller.scrollTo(target, {
        duration: 0.85,
        onComplete(scroller) {
          // Lazy-loaded content above a section can shift it during the scroll.
          if (target.isConnected) scroller.scrollTo(target, { immediate: true });
        }
      });
    }
  } else if (target === 0) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else {
    target.scrollIntoView();
  }
}

export function SmoothScrolling() {
  useEffect(() => {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({
        autoRaf: true,
        anchors: false,
        stopInertiaOnNavigate: true,
        allowNestedScroll: true,
        prevent: node => Boolean(node.closest?.('.clinic-chat, .mobile-nav, #bookingModal, dialog'))
      });
      pageScroller = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      return () => {
        pageScroller = undefined;
        lenis.destroy();
      };
    });
    return () => motion.revert();
  }, []);
  return null;
}

const cardSelector = '.procedure-card, .feature-item, .journey-step, .why-card, .process-step, .type-card, .blog-card, .latest-card, .more-card, .filter-card, .clinic-card, .related-card, .accreditation-card, .directory > a, .journey > div, .clinic-blog-card, .clinic-page-card, .clinic-local-links li, .stat-box, .stat-item, .doctor-credential, .education-details article, .timeline-item, .step-item';
const heroSelector = '.hero, .service-hero, .ba-hero, .blog-hero, .doctor-hero, .page-lead, .education-hero, .clinic-page-lead';
const sectionSelector = 'section, footer';
const iconSelector = [
  'svg:not(.hero-curve svg, .cta-wave-bg svg, .logo svg, .footer-logo-link svg)',
  'img:is(.icon, [class$="-icon"], [class*="-icon "], .accred-item img, .accreditation-card img)',
  ':is(.icon, [class$="-icon"], [class*="-icon "]):not(svg, img, :has(svg, img))'
].join(', ');

export function useSiteMotion(rootRef, ready, showScene = false) {
  useEffect(() => {
    const root = rootRef?.current || document.getElementById('root');
    if (!ready || !root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;

    let active = true;
    const hero = showScene && root.querySelector('.hero .hero-image');
    const portraitMedia = gsap.matchMedia();
    if (hero) portraitMedia.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      let mounted = true;
      let disposeScene;
      let disposePortrait;
      import('./hero-scene.js').then(({ mountHeroScene, mountPortraitMotion }) => {
        if (!active || !mounted || reduced.matches) return;
        disposeScene = mountHeroScene(hero, ScrollTrigger);
        disposePortrait = mountPortraitMotion(hero);
      }).catch(() => { /* Keep the original hero if the scene cannot load. */ });
      return () => {
        mounted = false;
        disposeScene?.();
        disposePortrait?.();
      };
    });

    // Scroll progress & sticky header
    let frame = 0;
    const header = root.querySelector('.site-header, header');
    const updateScrollMetrics = () => {
      frame = 0;
      const scrollY = window.scrollY;
      header?.classList.toggle('motion-header-scrolled', scrollY > 28);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight).toFixed(4) : 0;
      document.documentElement.style.setProperty('--scroll-percent', progress);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateScrollMetrics);
    };

    updateScrollMetrics();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    // Hero kinetic headline word-split & staggered entrances
    function splitHeadlineWords(heading) {
      if (!heading || heading.dataset.textSplit) return;
      const fullText = heading.textContent.replace(/\s+/g, ' ').trim();
      if (!fullText) return;
      heading.dataset.textSplit = '1';
      if (!heading.getAttribute('aria-label')) heading.setAttribute('aria-label', fullText);
      let wordIndex = 0;
      const walk = node => {
        for (const child of [...node.childNodes]) {
          if (child.nodeType === 3) {
            const parts = child.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            for (const part of parts) {
              if (!part) continue;
              if (/^\s+$/.test(part)) {
                frag.append(document.createTextNode(part));
              } else {
                const mask = document.createElement('span');
                mask.className = 'motion-word-mask';
                mask.setAttribute('aria-hidden', 'true');
                const word = document.createElement('span');
                word.className = 'motion-word';
                word.style.setProperty('--word-delay', Math.min(wordIndex++, 14) * 42 + 'ms');
                word.textContent = part;
                mask.append(word);
                frag.append(mask);
              }
            }
            child.replaceWith(frag);
          } else if (child.nodeType === 1) {
            walk(child);
          }
        }
      };
      walk(heading);
    }

    root.querySelectorAll(heroSelector).forEach(hero => {
      hero.querySelectorAll('h1').forEach(splitHeadlineWords);
      hero.querySelectorAll('.eyebrow, .kicker, .education-category').forEach(eyebrow => {
        eyebrow.classList.add('motion-hero-eyebrow');
      });
      const elements = [...hero.querySelectorAll('h1 + p, h2, h3, .kicker, .hero-subtitle, .hero-desc, .service-subtitle, .service-desc, .hero-buttons, .hero-cta, .hero-actions, .actions, .cta-dual-buttons, .education-action, img, .hero-note, .hero-arch')];
      elements.forEach((element, index) => {
        if (element.closest('.hero-doctor-badge, .logo')) return;
        element.style.setProperty('--motion-delay', (index + 1) * 60 + 'ms');
        element.classList.add(element.tagName === 'IMG' || element.classList.contains('hero-arch') ? 'motion-hero-image' : 'motion-hero-text');
      });
    });

    const triggers = [];
    const queried = new Set();
    function observe(element, type, delay = 0) {
      if (queried.has(element)) return;
      queried.add(element);
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.dataset.motion = type;
      if (delay) element.style.setProperty('--motion-delay', delay + 'ms');
      triggers.push(ScrollTrigger.create({
        trigger: element,
        start: 'top bottom-=25',
        once: true,
        onEnter: () => element.classList.add('motion-revealed')
      }));
    }

    const headlineSelector = 'h2, .section-title, .surgeon-heading, .welcome-section h2, .procedures-header h2, .ba-block-title, .final-cta h2, .service-final-cta h2, .final-dynamic-cta h2';
    const eyebrowSelector = '.eyebrow, .kicker, .clinic-page-category, .education-category';
    const copyListSelector = '.service-benefits-list li, .candidate-list li, .key-benefits-list li, .clinic-features li, .surgeon-details li, .question-list li, .timeline-content, .v-content';

    root.querySelectorAll(sectionSelector).forEach(section => {
      if (section.matches(heroSelector)) return;
      const cards = [...section.querySelectorAll(cardSelector)];
      cards.forEach((card, index) => observe(card, 'card', (index % 6) * 55));
      section.querySelectorAll(eyebrowSelector).forEach(element => {
        if (!element.closest(cardSelector)) observe(element, 'eyebrow');
      });
      section.querySelectorAll(headlineSelector).forEach(element => {
        if (!element.closest(cardSelector)) observe(element, 'headline');
      });
      section.querySelectorAll('.section-desc, .section-subtitle, .section-intro, .footer-col, .footer-bottom, .section-title + p, .welcome-section p, .split-line > div').forEach(element => {
        if (!element.closest(cardSelector)) observe(element, 'text');
      });
      [...section.querySelectorAll(copyListSelector)].forEach((element, index) => {
        observe(element, 'copy', (index % 6) * 42);
      });
      section.querySelectorAll('img').forEach((element, index) => {
        if (!element.closest(cardSelector + ', .trans-slides, .review-slide, .story-card, .modal-overlay') &&
            !element.matches('.t-slide') && element.clientWidth > 90) {
          observe(element, index % 2 ? 'image-right' : 'image-left');
        }
      });
    });

    root.querySelectorAll('.clinic-article > :is(h1, .clinic-page-category, .clinic-article-status, figure, section)').forEach((element, index) => {
      observe(element, element.matches('figure') ? 'article-image' : 'text', index * 40);
    });

    root.querySelectorAll(iconSelector).forEach((icon, index) => {
      if (icon.getClientRects().length && !icon.closest('.modal-overlay, .mobile-nav')) {
        observe(icon, 'icon', (index % 4) * 35);
      }
    });

    return () => {
      active = false;
      portraitMedia.revert();
      triggers.forEach(trigger => trigger.kill());
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [rootRef, ready, showScene]);
}
