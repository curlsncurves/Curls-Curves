import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import {
  animateCurtainIn,
  animateCurtainOut,
  hasPendingPreloader,
  isCurtainRoute,
  isHomePath,
  markPreloaderPlayed,
  setCurtainPanel,
} from './transition-routes.js';

export { animateCurtainIn, animateCurtainOut, hasPendingPreloader, isCurtainRoute, isHomePath };

export function PageCurtain() {
  return <div className="page-transition-curtain" ref={setCurtainPanel} aria-hidden="true">
    <span>Curls &amp; Curves</span>
  </div>;
}

export function SitePreloader({ preserveScroll }) {
  const overlayRef = useRef(null);
  const barRef = useRef(null);
  const pctRef = useRef(null);
  const [visible, setVisible] = useState(() => hasPendingPreloader(preserveScroll, window.location.pathname));

  useEffect(() => {
    if (!visible) return;
    markPreloaderPlayed();
    const overlay = overlayRef.current;
    const bar = barRef.current;
    const pct = pctRef.current;
    if (!overlay || !bar) {
      document.dispatchEvent(new CustomEvent('clinic:preloader-reveal'));
      setVisible(false);
      return;
    }

    let released = false;
    const releaseHero = () => {
      if (released) return;
      released = true;
      document.dispatchEvent(new CustomEvent('clinic:preloader-reveal'));
    };

    const compact = window.matchMedia('(max-width: 767px)').matches;
    const progress = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        releaseHero();
        setVisible(false);
      },
    });

    tl.to(progress, {
      value: 100,
      duration: compact ? 0.28 : 0.4,
      ease: 'power2.inOut',
      onUpdate: () => {
        const rounded = Math.round(progress.value);
        gsap.set(bar, { scaleX: progress.value / 100 });
        if (pct) pct.textContent = rounded + '%';
      },
    })
      .add(releaseHero, '+=0.03')
      .to(overlay, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: compact ? 0.4 : 0.52,
        ease: 'power4.inOut',
      });

    return () => {
      tl.kill();
      releaseHero();
    };
  }, [visible]);

  if (!visible) return null;
  return <div className="site-preloader" ref={overlayRef} aria-hidden="true">
    <div className="site-preloader-inner">
      <div className="site-preloader-brand">Curls <span>&amp;</span> Curves</div>
      <div className="site-preloader-track">
        <div className="site-preloader-bar" ref={barRef} />
      </div>
      <div className="site-preloader-pct" ref={pctRef}>0%</div>
    </div>
  </div>;
}
