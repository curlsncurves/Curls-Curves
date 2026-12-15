import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { hasActiveCurtain } from './transition-routes.js';

const HERO_SELECTOR = '.hero, .service-hero, .ba-hero, .blog-hero, .doctor-hero, .page-lead, .education-hero, .clinic-page-lead';
const CARD_SELECTOR = '.procedure-card, .feature-item, .journey-step, .why-card, .benefit-card, .process-step, .type-card, .blog-card, .latest-card, .more-card, .filter-card, .clinic-card, .related-card, .accreditation-card, .directory > a, .journey > div, .clinic-blog-card, .clinic-page-card, .clinic-local-links li, .stat-box, .stat-item, .doctor-credential, .education-details article, .timeline-item, .step-item';
const TITLE_SELECTOR = 'h2, .section-title, .surgeon-heading, .welcome-section h2, .procedures-header h2, .ba-block-title, .final-cta h2, .service-final-cta h2, .final-dynamic-cta h2';
const EYEBROW_SELECTOR = '.eyebrow, .kicker, .clinic-page-category, .education-category';
const ICON_SELECTOR = [
  'svg:not(.hero-curve svg, .cta-wave-bg svg, .logo svg, .footer-logo-link svg, .hero-scroll-cue svg, .map-pin-badge svg, .play-btn svg)',
  'img:is(.icon, [class$="-icon"], [class*="-icon "], .accred-item img, .accreditation-card img)',
  ':is(.icon, [class$="-icon"], [class*="-icon "]):not(svg, img, :has(svg, img))'
].join(', ');

function splitHeadlineLines(heading) {
  if (!heading || heading.dataset.linesSplit) return () => {};
  const original = heading.innerHTML;
  const fullText = heading.textContent.replace(/\s+/g, ' ').trim();
  if (!fullText) return () => {};
  heading.dataset.linesSplit = '1';
  if (!heading.getAttribute('aria-label')) heading.setAttribute('aria-label', fullText);

  const lines = [[]];
  for (const node of [...heading.childNodes]) {
    if (node.nodeType === 1 && node.tagName === 'BR') lines.push([]);
    else lines[lines.length - 1].push(node);
  }

  heading.replaceChildren(...lines.flatMap(group => {
    if (!group.length) return [];
    const mask = document.createElement('span');
    mask.className = 'hero-line-mask';
    mask.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.className = 'hero-line';
    inner.append(...group);
    mask.append(inner);
    return [mask];
  }));

  return () => {
    if (!heading.dataset.linesSplit) return;
    delete heading.dataset.linesSplit;
    heading.removeAttribute('aria-label');
    heading.innerHTML = original;
  };
}

function splitParagraphWords(paragraph) {
  if (!paragraph || paragraph.dataset.wordsSplit) return { words: [], revert: () => {} };
  const original = paragraph.innerHTML;
  paragraph.dataset.wordsSplit = '1';
  const words = [];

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
            const span = document.createElement('span');
            span.className = 'scrub-word';
            span.textContent = part;
            words.push(span);
            frag.append(span);
          }
        }
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        walk(child);
      }
    }
  };
  walk(paragraph);

  return {
    words,
    revert: () => {
      delete paragraph.dataset.wordsSplit;
      paragraph.innerHTML = original;
    },
  };
}

function setupExperienceCounter(root, triggerStart) {
  const experience = root.querySelector('.surgeon-section .experience-years');
  if (!experience) return () => {};
  const original = experience.innerHTML;
  const textNode = [...experience.childNodes].find(node => node.nodeType === 3 && /\b25\b/.test(node.textContent));
  if (!textNode) return () => {};

  const parts = textNode.textContent.split(/(\b25\b)/);
  const frag = document.createDocumentFragment();
  let counterEl = null;
  for (const part of parts) {
    if (part === '25' && !counterEl) {
      counterEl = document.createElement('span');
      counterEl.className = 'exp-count';
      counterEl.textContent = '25';
      frag.append(counterEl);
    } else if (part) {
      frag.append(document.createTextNode(part));
    }
  }
  textNode.replaceWith(frag);
  if (!counterEl) return () => {};

  const counter = { value: 0 };
  ScrollTrigger.create({
    trigger: experience,
    start: triggerStart,
    once: true,
    onEnter: () => {
      counter.value = 0;
      counterEl.textContent = '0';
      gsap.to(counter, {
        value: 25,
        duration: 1.1,
        ease: 'power2.out',
        onUpdate: () => {
          counterEl.textContent = String(Math.round(counter.value));
        },
        onComplete: () => {
          counterEl.textContent = '25';
        },
      });
    },
  });

  return () => {
    experience.innerHTML = original;
  };
}

function setupPointerInteractions(root) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const cleanups = [];

  root.querySelectorAll('.btn-primary:not(.bottom-btn), .clinic-page-action, .clinic-hero-appointment, .button:not(.secondary), .case-reveal').forEach(button => {
    const moveX = gsap.quickTo(button, 'x', { duration: 0.35, ease: 'power3.out' });
    const moveY = gsap.quickTo(button, 'y', { duration: 0.35, ease: 'power3.out' });
    const onMove = event => {
      const rect = button.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      moveX(Math.max(-7, Math.min(7, dx * 6)));
      moveY(Math.max(-5, Math.min(5, dy * 4.5)));
    };
    const onLeave = () => {
      moveX(0);
      moveY(0);
    };
    button.addEventListener('pointermove', onMove);
    button.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      button.removeEventListener('pointermove', onMove);
      button.removeEventListener('pointerleave', onLeave);
      gsap.set(button, { clearProps: 'x,y' });
    });
  });

  root.querySelectorAll('.procedure-card, .benefit-card, .s-why-card').forEach(card => {
    card.classList.add('motion-tilt-card');
    gsap.set(card, { transformPerspective: 850, transformOrigin: 'center center' });
    const rotX = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power2.out' });
    const rotY = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power2.out' });
    const liftY = gsap.quickTo(card, 'y', { duration: 0.35, ease: 'power2.out' });
    const onMove = event => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      rotY(nx * 10);
      rotX(-ny * 9);
      liftY(-6);
    };
    const onLeave = () => {
      rotX(0);
      rotY(0);
      liftY(0);
    };
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      card.classList.remove('motion-tilt-card');
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
      gsap.set(card, { clearProps: 'rotationX,rotationY,y,transformPerspective,transformOrigin' });
    });
  });

  return () => cleanups.forEach(fn => fn());
}

function setupHeroChoreography(root, home, animateHero, waitForPreloader, isMobile) {
  const cleanups = [];
  const hero = root.querySelector(HERO_SELECTOR);
  if (!hero) return () => {};

  const speed = isMobile ? 0.8 : 1;
  const playHero = () => {
    const header = root.querySelector('.site-header, header');
    const heading = hero.querySelector('h1');
    const portrait = hero.querySelector('.hero-image img, .service-hero-image img, .ba-hero-image img, .blog-hero-image img');
    const glow = hero.querySelector('.hero-glow');
    const dots = hero.querySelector('.hero-dots');
    const cue = hero.querySelector('.hero-scroll-cue');
    const eyebrow = hero.querySelector('.eyebrow, .kicker, .education-category');
    const bottomItems = hero.querySelectorAll('.hero-text-bottom > *, .hero-copy > :not(h1, .eyebrow, .kicker), .service-hero-text > :not(h1), .ba-hero-text > :not(h1), .blog-hero-text > :not(h1)');

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (header) {
      tl.from(header, { y: isMobile ? -18 : -28, autoAlpha: 0, duration: 0.5 * speed, clearProps: 'transform,opacity,visibility' }, 0);
    }

    if (eyebrow) {
      tl.from(eyebrow, {
        clipPath: 'inset(0 100% 0 0)',
        x: -8,
        opacity: 0,
        duration: 0.54 * speed,
        clearProps: 'clipPath,transform,opacity',
      }, 0.05);
    }

    if (heading) {
      if (home && heading.querySelector('br')) {
        const unwrapLines = splitHeadlineLines(heading);
        cleanups.push(unwrapLines);
        const lines = heading.querySelectorAll('.hero-line');
        if (lines.length) {
          tl.from(lines, {
            yPercent: 110,
            opacity: 0,
            duration: 0.68 * speed,
            stagger: 0.09 * speed,
            ease: 'power4.out',
            clearProps: 'transform,opacity',
            onComplete: unwrapLines,
          }, 0.1);
        }
      } else {
        tl.from(heading, { y: 20, opacity: 0, duration: 0.62 * speed, clearProps: 'transform,opacity' }, 0.1);
      }
    }

    if (glow) {
      tl.fromTo(glow,
        { scale: 0.5, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.95 * speed, ease: 'power2.out', clearProps: 'transform,opacity' },
        0.14);
    }

    if (dots) {
      tl.fromTo(dots,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 0.85 * speed, ease: 'power2.out', clearProps: 'transform,opacity' },
        0.18);
    }

    if (portrait) {
      const portraitLayers = hero.classList.contains('hero')
        ? hero.querySelectorAll('.hero-image > img, .hero-image > .hero-portrait-motion')
        : [portrait];
      tl.from(portraitLayers, {
        y: isMobile ? 18 : 28,
        scale: isMobile ? 0.95 : 0.93,
        opacity: 0,
        duration: 0.78 * speed,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        onComplete: () => {
          hero.querySelectorAll('.hero-image > .hero-portrait-motion').forEach(canvas => {
            canvas.style.transform = getComputedStyle(portrait).transform;
          });
        },
      }, 0.16);
    }

    if (bottomItems.length) {
      tl.from(bottomItems, {
        y: isMobile ? 14 : 20,
        opacity: 0,
        duration: 0.56 * speed,
        stagger: 0.065 * speed,
        clearProps: 'transform,opacity',
      }, 0.24);
    }

    if (cue && !isMobile) {
      tl.from(cue, { y: 12, opacity: 0, duration: 0.5, clearProps: 'transform,opacity' }, 0.52);
    }
  };

  if (animateHero) {
    if (waitForPreloader && document.querySelector('.site-preloader')) {
      const onReveal = () => playHero();
      document.addEventListener('clinic:preloader-reveal', onReveal, { once: true });
      cleanups.push(() => document.removeEventListener('clinic:preloader-reveal', onReveal));
    } else if (hasActiveCurtain()) {
      const onCurtain = () => playHero();
      document.addEventListener('clinic:curtain-reveal', onCurtain, { once: true });
      cleanups.push(() => document.removeEventListener('clinic:curtain-reveal', onCurtain));
    } else {
      playHero();
    }
  }

  if (home) {
    const heroImage = hero.querySelector('.hero-image');
    const heroTop = hero.querySelector('.hero-text-top');
    const heroBottom = hero.querySelector('.hero-text-bottom');
    const heroGlow = hero.querySelector('.hero-glow');
    const heroDots = hero.querySelector('.hero-dots');
    const scrollCue = hero.querySelector('.hero-scroll-cue');

    const parallax = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: isMobile ? 0.35 : 0.6,
      },
    });
    // On mobile the portrait stacks under hero-text-top, so keep portrait slower than heroTop to avoid overlap.
    if (isMobile) {
      if (heroTop) parallax.to(heroTop, { y: -22, opacity: 0.2, ease: 'none' }, 0);
      if (heroImage) parallax.to(heroImage, { y: -12, ease: 'none' }, 0);
      if (heroGlow) parallax.to(heroGlow, { y: -6, scale: 1.08, opacity: 0.25, ease: 'none' }, 0);
      if (heroDots) parallax.to(heroDots, { y: -24, opacity: 0.1, ease: 'none' }, 0);
      if (heroBottom) parallax.to(heroBottom, { y: -6, opacity: 0.18, ease: 'none' }, 0);
    } else {
      if (heroTop) parallax.to(heroTop, { y: -48, opacity: 0.15, ease: 'none' }, 0);
      if (heroBottom) parallax.to(heroBottom, { y: -28, opacity: 0.1, ease: 'none' }, 0);
      if (heroImage) parallax.to(heroImage, { y: -70, ease: 'none' }, 0);
      if (heroGlow) parallax.to(heroGlow, { y: -36, scale: 1.18, opacity: 0.25, ease: 'none' }, 0);
      if (heroDots) parallax.to(heroDots, { y: -105, opacity: 0.08, ease: 'none' }, 0);
      if (scrollCue) parallax.to(scrollCue, { y: 16, opacity: 0, ease: 'none', duration: 0.25 }, 0);
    }
  }

  return () => cleanups.forEach(fn => fn());
}

function setupHomeSections(root, isMobile) {
  const cleanups = [];
  const start = isMobile ? 'top 95%' : 'top 90%';
  const speed = isMobile ? 0.78 : 1;
  const slideX = isMobile ? 16 : 32;
  const stagger = isMobile ? 0.055 : 0.09;

  // Guard: never hide elements that are already scrolled above the viewport on load/anchor jump.
  const pastViewport = target => {
    const el = typeof target === 'string' ? root.querySelector(target) : target;
    return Boolean(el && el.getBoundingClientRect().bottom < 0);
  };

  // Desktop & tablet: subtle section lift on entry; skipped on compact mobile touch flicking
  if (!isMobile) {
    root.querySelectorAll('section:not(.hero, .final-cta)').forEach(section => {
      const inner = section.querySelector(':scope > .container') || section;
      gsap.from(inner, {
        y: 22,
        ease: 'none',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: section,
          start: 'top 96%',
          end: 'top 64%',
          scrub: 0.5,
        },
      });
    });
  }

  // All section titles: mask reveal on scroll
  root.querySelectorAll(TITLE_SELECTOR).forEach(title => {
    if (title.closest('.hero') || pastViewport(title)) return;
    gsap.from(title, {
      y: isMobile ? 16 : 24,
      clipPath: 'inset(0 0 100% 0)',
      opacity: 0,
      duration: 0.68 * speed,
      ease: 'power3.out',
      clearProps: 'transform,clipPath,opacity',
      scrollTrigger: { trigger: title, start, once: true },
    });
  });

  // Features: staggered fade-up with icon spin-in
  const featureItems = root.querySelectorAll('.features .feature-item');
  if (featureItems.length && !pastViewport('.features')) {
    gsap.from(featureItems, {
      y: isMobile ? 18 : 26,
      opacity: 0,
      duration: 0.62 * speed,
      stagger,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.features', start, once: true },
    });
    gsap.from('.features .feature-item svg', {
      rotation: isMobile ? -120 : -180,
      scale: 0.5,
      opacity: 0,
      duration: 0.68 * speed,
      stagger,
      ease: 'back.out(1.7)',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.features', start, once: true },
    });
  }

  // Welcome paragraph: scroll-scrubbed word highlight
  const welcomeParagraph = root.querySelector('.welcome-section p');
  if (welcomeParagraph) {
    const { words, revert } = splitParagraphWords(welcomeParagraph);
    cleanups.push(revert);
    if (words.length) {
      gsap.fromTo(words,
        { opacity: 0.24 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: welcomeParagraph,
            start: isMobile ? 'top 88%' : 'top 84%',
            end: isMobile ? 'top 46%' : 'top 40%',
            scrub: isMobile ? 0.35 : 0.55,
          },
        });
    }
  }

  // Procedure cards: staggered 3D rise (rotateX) + image zoom-out reveal
  const procCards = root.querySelectorAll('.procedures-section .procedure-card');
  if (procCards.length && !pastViewport('.procedures-grid')) {
    gsap.from(procCards, {
      y: isMobile ? 24 : 38,
      rotationX: isMobile ? 9 : 16,
      opacity: 0,
      transformPerspective: 900,
      transformOrigin: 'center bottom',
      duration: 0.68 * speed,
      stagger,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.procedures-grid', start, once: true },
    });
    gsap.from('.procedures-section .procedure-card img', {
      scale: isMobile ? 1.09 : 1.14,
      duration: 0.84 * speed,
      stagger,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.procedures-grid', start, once: true },
    });
  }

  // Why choose us: staggered fade-up with back-ease pop-in icons
  const benefitCards = root.querySelectorAll('.why-choose .benefit-card');
  if (benefitCards.length && !pastViewport('.benefits-grid')) {
    gsap.from(benefitCards, {
      y: isMobile ? 18 : 28,
      opacity: 0,
      duration: 0.62 * speed,
      stagger,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.benefits-grid', start, once: true },
    });
    gsap.from('.why-choose .benefit-card .icon-circle', {
      scale: 0.35,
      rotation: -18,
      opacity: 0,
      duration: 0.62 * speed,
      stagger,
      ease: 'back.out(2.1)',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.benefits-grid', start, once: true },
    });
  }

  // Surgeon photo: horizontal wipe reveal, zoom-out reveal and parallax image
  const surgeonImageBox = root.querySelector('.surgeon-section .surgeon-image');
  const surgeonImg = surgeonImageBox?.querySelector('img');
  if (surgeonImageBox && surgeonImg) {
    gsap.from(surgeonImageBox, {
      clipPath: 'inset(0 100% 0 0)',
      duration: 0.85 * speed,
      ease: 'power3.inOut',
      clearProps: 'clipPath',
      scrollTrigger: { trigger: surgeonImageBox, start, once: true },
    });
    gsap.from(surgeonImg, {
      scale: isMobile ? 1.09 : 1.15,
      duration: 0.92 * speed,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: surgeonImageBox, start, once: true },
    });
    gsap.fromTo(surgeonImg,
      { yPercent: isMobile ? -3 : -5 },
      {
        yPercent: isMobile ? 3 : 5,
        ease: 'none',
        scrollTrigger: { trigger: surgeonImageBox, start: 'top bottom', end: 'bottom top', scrub: isMobile ? 0.35 : 0.6 },
      });
  }

  // Surgeon details: staggered slide-in from right + 25 years counter
  const surgeonDetails = root.querySelectorAll('.surgeon-info h4, .surgeon-info .surgeon-title, .surgeon-info .detail-label, .surgeon-info .surgeon-details li, .surgeon-info .experience-years, .surgeon-info .text-link-primary');
  if (surgeonDetails.length && !pastViewport('.surgeon-info')) {
    gsap.from(surgeonDetails, {
      x: slideX,
      opacity: 0,
      duration: 0.6 * speed,
      stagger: 0.06 * speed,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.surgeon-info', start, once: true },
    });
  }
  cleanups.push(setupExperienceCounter(root, start));

  // Journey: scroll-drawn timeline line, spin-in numbers, slide-in step text
  const timelineLine = root.querySelector('.journey-section .timeline-line');
  if (timelineLine) {
    gsap.fromTo(timelineLine,
      { scaleY: 0, transformOrigin: 'top center' },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.journey-section .timeline',
          start: isMobile ? 'top 84%' : 'top 78%',
          end: isMobile ? 'bottom 76%' : 'bottom 68%',
          scrub: isMobile ? 0.35 : 0.5,
        },
      });
  }
  root.querySelectorAll('.journey-section .timeline-item').forEach(item => {
    const number = item.querySelector('.timeline-number');
    const content = item.querySelector('.timeline-content');
    if (number) {
      gsap.from(number, {
        rotation: -180,
        scale: 0.45,
        opacity: 0,
        duration: 0.56 * speed,
        ease: 'back.out(1.7)',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: item, start, once: true },
      });
    }
    if (content) {
      gsap.from(content, {
        x: isMobile ? 14 : 26,
        opacity: 0,
        duration: 0.56 * speed,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: item, start, once: true },
      });
    }
  });

  // Accreditation logos: roll-in with staggered fade-up
  const accredItems = root.querySelectorAll('.accreditations-section .accred-item');
  if (accredItems.length) {
    gsap.from(accredItems, {
      y: isMobile ? 16 : 24,
      opacity: 0,
      duration: 0.58 * speed,
      stagger: 0.08 * speed,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.accreditations-grid', start, once: true },
    });
    gsap.from('.accreditations-section .accred-item img', {
      rotation: -34,
      scale: 0.55,
      duration: 0.66 * speed,
      stagger: 0.08 * speed,
      ease: 'back.out(1.7)',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.accreditations-grid', start, once: true },
    });
  }

  // Before & after: clip-path inset expand-from-centre reveal
  const resultsStage = root.querySelector('.transformations-section .local-case-stage, .transformations-section .trans-slider-container');
  if (resultsStage) {
    gsap.from(resultsStage, {
      clipPath: isMobile ? 'inset(4% 5% 4% 5% round 14px)' : 'inset(7% 10% 7% 10% round 16px)',
      opacity: 0,
      duration: 0.72 * speed,
      ease: 'power3.out',
      clearProps: 'clipPath,opacity',
      scrollTrigger: { trigger: '.transformations-section', start: isMobile ? 'top 90%' : 'top 82%', once: true },
    });
  }

  // Testimonials: scale-up fade-in; staggered rise on video cards
  const reviewCard = root.querySelector('.testimonials-section .review-card.active');
  if (reviewCard) {
    gsap.from(reviewCard, {
      scale: 0.95,
      y: isMobile ? 14 : 22,
      opacity: 0,
      duration: 0.64 * speed,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: reviewCard, start, once: true },
    });
  }
  const videoCards = root.querySelectorAll('.testimonials-section .video-card');
  if (videoCards.length) {
    gsap.from(videoCards, {
      y: isMobile ? 18 : 30,
      opacity: 0,
      duration: 0.6 * speed,
      stagger: 0.08 * speed,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.testimonials-section .stories-grid', start, once: true },
    });
  }

  // FAQ: staggered slide-in from the left
  const faqItems = root.querySelectorAll('.faq-section .faq-item');
  if (faqItems.length && !pastViewport('.faq-section .faq-container')) {
    gsap.from(faqItems, {
      x: isMobile ? -14 : -28,
      opacity: 0,
      duration: 0.52 * speed,
      stagger: 0.05 * speed,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.faq-section .faq-container', start, once: true },
    });
  }

  // Clinic photo: vertical wipe reveal plus parallax
  const clinicCard = root.querySelector('.clinic-section .clinic-card');
  const clinicImg = clinicCard?.querySelector('.clinic-img');
  if (clinicImg) {
    gsap.from(clinicImg, {
      clipPath: 'inset(100% 0 0 0)',
      duration: 0.8 * speed,
      ease: 'power3.inOut',
      clearProps: 'clipPath',
      scrollTrigger: { trigger: clinicCard, start, once: true },
    });
    gsap.fromTo(clinicImg,
      { scale: isMobile ? 1.05 : 1.07, yPercent: isMobile ? -2 : -3 },
      {
        scale: isMobile ? 1.05 : 1.07,
        yPercent: isMobile ? 2 : 4,
        ease: 'none',
        scrollTrigger: { trigger: clinicImg, start: 'top bottom', end: 'bottom top', scrub: isMobile ? 0.35 : 0.6 },
      });
  }

  // Map: scale-in with info box sliding in
  const mapCard = root.querySelector('.clinic-section .map-card');
  const mapBox = mapCard?.querySelector('.map-overlay-box');
  if (mapCard) {
    gsap.from(mapCard, {
      scale: isMobile ? 0.95 : 0.92,
      opacity: 0,
      duration: 0.68 * speed,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: mapCard, start, once: true },
    });
  }
  if (mapBox) {
    gsap.from(mapBox, {
      x: isMobile ? 16 : 30,
      opacity: 0,
      duration: 0.62 * speed,
      delay: 0.12 * speed,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: mapCard || mapBox, start, once: true },
    });
  }

  // Final call-to-action: clip-path expand + floating gradient orbs parallax drift
  const finalCta = root.querySelector('.final-cta');
  if (finalCta) {
    gsap.fromTo(finalCta,
      { clipPath: isMobile ? 'inset(2% 2.5% 2% 2.5% round 18px)' : 'inset(3% 4% 3% 4% round 26px)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 0px)',
        ease: 'none',
        scrollTrigger: {
          trigger: finalCta,
          start: isMobile ? 'top 95%' : 'top 92%',
          end: isMobile ? 'top 72%' : 'top 54%',
          scrub: isMobile ? 0.35 : 0.5,
        },
      });
    finalCta.querySelectorAll('.cta-orb').forEach((orb, index) => {
      gsap.fromTo(orb,
        { y: (index % 2 ? 1 : -1) * (isMobile ? 14 : 26), x: (index % 2 ? -1 : 1) * (isMobile ? 8 : 18) },
        {
          y: (index % 2 ? -1 : 1) * (isMobile ? 16 : 30),
          x: (index % 2 ? 1 : -1) * (isMobile ? 8 : 16),
          ease: 'none',
          scrollTrigger: { trigger: finalCta, start: 'top bottom', end: 'bottom top', scrub: isMobile ? 0.4 : 0.7 },
        });
    });
  }

  // Footer: staggered fade-up with pop-in social icons
  const footerBlocks = root.querySelectorAll('.site-footer .footer-brand, .site-footer .footer-contact, .site-footer .footer-nav, .site-footer .footer-disclaimer, .site-footer .footer-bottom');
  if (footerBlocks.length) {
    gsap.from(footerBlocks, {
      y: isMobile ? 14 : 22,
      opacity: 0,
      duration: 0.55 * speed,
      stagger: 0.06 * speed,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.site-footer', start: 'top 95%', once: true },
    });
  }
  const socialIcons = root.querySelectorAll('.site-footer .social-icon');
  if (socialIcons.length) {
    gsap.from(socialIcons, {
      scale: 0.4,
      opacity: 0,
      duration: 0.5 * speed,
      stagger: 0.05 * speed,
      ease: 'back.out(2.2)',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.site-footer .social-icons', start: 'top 96%', once: true },
    });
  }

  return () => cleanups.forEach(fn => fn());
}

function setupSubpageReveals(root) {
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
      onEnter: () => element.classList.add('motion-revealed'),
    }));
  }

  const copyListSelector = '.service-benefits-list li, .candidate-list li, .key-benefits-list li, .clinic-features li, .surgeon-details li, .question-list li, .timeline-content, .v-content';

  root.querySelectorAll('section, footer').forEach(section => {
    if (section.matches(HERO_SELECTOR)) return;
    [...section.querySelectorAll(CARD_SELECTOR)].forEach((card, index) => observe(card, 'card', (index % 6) * 55));
    section.querySelectorAll(EYEBROW_SELECTOR).forEach(element => {
      if (!element.closest(CARD_SELECTOR)) observe(element, 'eyebrow');
    });
    section.querySelectorAll(TITLE_SELECTOR).forEach(element => {
      if (!element.closest(CARD_SELECTOR)) observe(element, 'headline');
    });
    section.querySelectorAll('.section-desc, .section-subtitle, .section-intro, .footer-col, .footer-bottom, .section-title + p, .welcome-section p, .split-line > div').forEach(element => {
      if (!element.closest(CARD_SELECTOR)) observe(element, 'text');
    });
    [...section.querySelectorAll(copyListSelector)].forEach((element, index) => {
      observe(element, 'copy', (index % 6) * 42);
    });
    section.querySelectorAll('img').forEach((element, index) => {
      if (!element.closest(CARD_SELECTOR + ', .trans-slides, .review-slide, .story-card, .modal-overlay') &&
          !element.matches('.t-slide') && element.clientWidth > 90) {
        observe(element, index % 2 ? 'image-right' : 'image-left');
      }
    });
  });

  root.querySelectorAll('.clinic-article > :is(h1, .clinic-page-category, .clinic-article-status, figure, section)').forEach((element, index) => {
    observe(element, element.matches('figure') ? 'article-image' : 'text', index * 40);
  });

  root.querySelectorAll(ICON_SELECTOR).forEach((icon, index) => {
    if (icon.getClientRects().length && !icon.closest('.modal-overlay, .mobile-nav')) {
      observe(icon, 'icon', (index % 4) * 35);
    }
  });

  return () => triggers.forEach(trigger => trigger.kill());
}

export function setupPageMotion(root, { home, animateHero, waitForPreloader }) {
  const mm = gsap.matchMedia();
  const cleanups = [];

  mm.add({
    isMobile: '(max-width: 767px)',
    isDesktop: '(min-width: 768px)',
  }, context => {
    const { isMobile } = context.conditions;
    const localCleanups = [
      setupHeroChoreography(root, home, animateHero, waitForPreloader, isMobile),
      setupPointerInteractions(root),
      home ? setupHomeSections(root, isMobile) : setupSubpageReveals(root),
    ];
    return () => localCleanups.forEach(fn => fn());
  });

  return () => {
    cleanups.forEach(fn => fn());
    mm.revert();
  };
}
