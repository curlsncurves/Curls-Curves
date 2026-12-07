import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { domToReact, htmlToDOM } from 'html-react-parser';
import routes from './reference-routes.json';
import './reference-motion.css';
import './reference-responsive.css';
import { useSiteMotion } from './site-motion.js';
import { prepareReferencePage } from './reference-loading.js';
import missingImages from './missing-reference-images.json';
import ClinicPage, { brandedPage } from './clinic-pages.jsx';
import ConsultationForm from './consultation-form.jsx';
import LocalCaseGallery from './local-case-gallery.jsx';
import { catalogProcedure, procedureForPublishedPath, procedurePath } from './procedure-routes.js';
import { findLocalPage, localPages } from './local-seo.js';
import { canonicalPath, normalizeSeoPath } from './seo-routes.js';
import { ProcedureSection, ProcedureFaq, ProcedureImageCredit } from './procedure-education.jsx';
import { educationFor, rhinoplastySource } from './procedure-education.js';
import { faqAnswer } from './procedure-faq.js';
import { procedureListingFor, procedureServiceFor } from './procedure-services.js';
import { buildProcedureLayout } from './procedure-layout.js';

const unavailableImages = new Set(missingImages);
function isProminentImage(node) {
  for (let parent = node; parent; parent = parent.parent) {
    const classes = parent.attribs?.class || '';
    if (parent.name === 'header' || /(?:^|\s)(?:[\w-]+-)?hero(?:-[\w-]+)?(?:\s|$)/.test(classes)) return true;
  }
  return false;
}
function nodeText(node) {
  return node.data || (node.children || []).map(nodeText).join('');
}

export function referencePage(path) {
  if (brandedPage(path)) return '/reference-site/clinic-page-shell.json';
  const item = catalogProcedure(path);
  if (item) return routes[procedurePath(item.slug)];
  return routes[path] || routes[normalizeSeoPath(path)] || routes[canonicalPath(path)];
}

const sectionLinks = {
  'view-all': '/procedures', profile: '/about-doctor.php', 'all-results': '/before-after.php',
  about: '/about-doctor.php', 'before-after': '/before-after.php', guides: '/guides',
  procedures: '/#procedures', results: '/#results', testimonials: '/#testimonials',
  stories: '/#testimonials', contact: '/#contact', sitemap: '/procedures',
};

function moveSlide(container, selector, direction, display = false, absolute = false) {
  const slides = [...(container?.querySelectorAll(selector) || [])];
  if (!slides.length) return;
  const current = Math.max(0, slides.findIndex(slide => slide.classList.contains('active')));
  const index = absolute ? direction : (current + direction + slides.length) % slides.length;
  slides.forEach((slide, position) => {
    slide.classList.toggle('active', position === index);
    if (display) slide.style.display = position === index ? 'block' : 'none';
  });
}

const galleryAnchors = {
  'rhinoplasty-results': 'rhino', 'facelift-results': 'face', 'breast-results': 'breast',
  'liposuction-results': 'lipo', 'tummy-results': 'tummy', 'eyelid-results': 'eyelid',
};

function selectTransformation(section, id) {
  section?.querySelectorAll('.trans-content').forEach(panel => { panel.style.display = panel.id === id ? 'block' : 'none'; });
  section?.querySelectorAll('.tab-btn').forEach(button => {
    const active = button.dataset.originalAction === `showTransTab('${id}', this)`;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

export default function ReferenceSite({ source, initialPage }) {
  const location = useLocation();
  const navigate = useNavigate();
  const branded = brandedPage(location.pathname);
  const catalogItem = catalogProcedure(location.pathname);
  const contentPath = catalogItem ? procedurePath(catalogItem.slug) : location.pathname;
  const localPage = findLocalPage(contentPath.replace(/\/$/, '') || '/');
  const pageTitle = localPage?.seoTitle || branded?.article?.seoTitle || (branded ? branded.title + ' | Curls & Curves' : null);
  const surface = useRef(null);
  const trigger = useRef(null);
  const [content, setContent] = useState(initialPage || null);
  const [failed, setFailed] = useState(false);

  const home = ['/', '/index.php', '/index'].includes(location.pathname);
  useSiteMotion(surface, Boolean(content), home);
  useEffect(() => {
    if (initialPage) return;
    let live = true;
    prepareReferencePage(source).then(page => {
      if (live) setContent(page);
    }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [source, initialPage]);

  useEffect(() => {
    if (!content) return;
    if (document.head.querySelector('meta[name="seo-route"]')?.content !== normalizeSeoPath(location.pathname)) {
      document.title = pageTitle || content.title;
    }
    document.body.className = content.bodyClass;
    return () => { document.body.className = ''; };
  }, [content, location.pathname, pageTitle]);

  useEffect(() => {
    if (!content) return;
    const id = location.hash.slice(1);
    if (id) {
      const tab = Object.hasOwn(galleryAnchors, id) ? galleryAnchors[id] : null;
      const featured = surface.current?.querySelector('#featured-transformations');
      if (tab && featured) selectTransformation(featured, tab);
      const target = document.getElementById(id) ?? (tab || id === 'procedure-galleries' || id === 'results' ? featured : null);
      target?.scrollIntoView();
    }
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [content, location.pathname, location.hash, location.key]);

  function close() {
    const root = surface.current;
    const modal = root.querySelector('#bookingModal');
    if (modal?.style.display === 'flex') {
      modal.style.display = 'none';
      trigger.current?.focus();
    }
    root.querySelector('.mobile-nav')?.classList.remove('open');
    root.querySelector('.mobile-nav-overlay')?.classList.remove('open');
    root.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
  }

  function warmRoute(event) {
    const target = event.target.closest('a[data-route]');
    const href = target?.dataset.route;
    if (!href) return;
    const requested = referencePage(new URL(href, window.location.href).pathname);
    if (requested && requested !== source) prepareReferencePage(requested).catch(() => {});
  }

  function click(event) {
    const root = surface.current;
    const target = event.target.closest('a, button, [data-original-action], .mobile-nav-overlay');
    if (!target) return;
    if (target.matches('.menu-toggle')) {
      const open = root.querySelector('.mobile-nav')?.classList.toggle('open');
      root.querySelector('.mobile-nav-overlay')?.classList.toggle('open', open);
      target.setAttribute('aria-expanded', String(open));
      if (open) root.querySelector('.close-menu')?.focus();
      return;
    }
    if (target.matches('.close-menu, .mobile-nav-overlay')) {
      close();
      root.querySelector('.menu-toggle')?.focus();
      return;
    }
    if (target.matches('.mobile-dropbtn, .mobile-sub-dropbtn')) {
      event.preventDefault();
      const open = target.parentElement.classList.toggle('active');
      target.setAttribute('aria-expanded', String(open));
      return;
    }
    if (target.matches('.faq-question')) {
      const open = target.parentElement.classList.toggle('active');
      target.setAttribute('aria-expanded', String(open));
      const icon = target.querySelector('.faq-icon');
      if (icon) icon.textContent = open ? '−' : '+';
      return;
    }
    const action = target.dataset.originalAction || '';
    const tab = action.match(/^showTransTab\('([a-z]+)', this\)$/);
    const arrows = action.match(/^move(Trans|Ba)Slide\('([a-z]+)', (-?1)\)$/);
    const review = action.match(/^changeReview\((-?1)\)$/);
    const service = action.match(/^(move|goTo)ServiceSlide\((-?\d+)\)$/);
    if (tab) {
      selectTransformation(target.closest('.transformations-section'), tab[1]);
    } else if (arrows) {
      const gallery = arrows[1] === 'Ba';
      moveSlide(root.querySelector('#' + arrows[2] + (gallery ? '-slider' : '')), gallery ? '.t-slide-wrapper' : '.t-slide', Number(arrows[3]), gallery);
    } else if (review) {
      moveSlide(root, '.review-slide', Number(review[1]));
    } else if (service) {
      moveSlide(target.closest('.service-transformations-section') || root, '.service-slide, .t-slide-wrapper, .t-slide', Number(service[2]), true, service[1] === 'goTo');
    } else if (action === "document.getElementById('bookingModal').style.display='flex'") {
      const modal = root.querySelector('#bookingModal');
      if (modal) {
        trigger.current = target;
        modal.style.display = 'flex';
        modal.querySelector('input[name=name]')?.focus();
      }
    } else if (action === "document.getElementById('bookingModal').style.display='none'") {
      close();
    }
    if (target.matches('.mobile-nav a')) close();
    if (target.getAttribute('href') === '#' && !target.matches('.mobile-dropbtn, .mobile-sub-dropbtn')) event.preventDefault();
    if (target.dataset.route && !event.defaultPrevented && event.button === 0 &&
        !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      navigate(target.dataset.route);
    }
  }

  if (failed) return <p>Could not load this page. <a href="/">Return home</a></p>;
  if (!content) return null;
  const supplied = procedureServiceFor(location.pathname) || procedureServiceFor(contentPath);
  const listing = procedureListingFor(location.pathname) || catalogItem || procedureForPublishedPath(contentPath);
  const fatGrafting = ['facial-fat-grafting', 'fat-grafting-surgery'].includes(listing?.slug);
  const title = (fatGrafting && listing.title) || supplied?.title || content.title.split(' | ')[0];
  const education = listing && (educationFor(listing.slug) || educationFor(contentPath));
  const entry = supplied ? { ...education, ...supplied } : education;
  const layout = entry && buildProcedureLayout(content, entry, unavailableImages, listing?.slug);
  const fillNoseFaq = contentPath === '/service-rhinoplasty.php';
  return <>
    <link rel="stylesheet" href={layout?.style || content.style} />
    {(layout?.fonts || content.fonts).map(font => <link rel="stylesheet" key={font} href={font} />)}
    <div className="reference-surface" style={{ display: 'contents' }} ref={surface} onClick={click} onFocus={warmRoute} onPointerDown={warmRoute}
      onKeyDown={event => {
        if (event.key === 'Escape') close();
        if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.close-modal')) {
          event.preventDefault();
          close();
        }
      }}>
      {domToReact(layout?.nodes || htmlToDOM(content.html, { lowerCaseAttributeNames: false }), { replace(node, index) {
        if (!node.attribs) return;
        if (layout && node.name === 'procedure-slot') {
          const section = node.attribs.name;
          if (section === 'faq') return <ProcedureFaq key={index} entry={entry} />;
          return <ProcedureSection key={index} section={section} entry={entry} title={title} slug={listing?.slug}
            typeCards={section === 'types-section' && layout.typeCards && domToReact([layout.typeCards], {
              replace(cardNode) {
                if (cardNode.name === 'img' && unavailableImages.has(cardNode.attribs.src)) return <></>;
              },
            })} />;
        }
        if (node.attribs['data-procedure-slot'] === 'image') {
          node.attribs.src = layout.image;
          node.attribs.alt = layout.alt || title;
        }
        if (node.attribs['data-procedure-slot'] === 'whatsapp') {
          node.attribs.href = 'https://wa.me/919480281652?text=' + encodeURIComponent('Hello, I would like to book a consultation for ' + title + '.');
        }
        if (node.attribs.class?.split(' ').includes('accreditations-section')) node.attribs.id ??= 'accreditations';
        if (node.name === 'img' && unavailableImages.has(node.attribs.src)) {
          const alt = node.attribs.alt;
          const replacement = fillNoseFaq && alt === 'Revision Rhinoplasty' ? '/reference-site/e49fc7fc530d13c5b48b.webp'
            : /^Post Bariatric Surgery Body Contouring in Bangalore$/i.test(alt || '') ? '/reference-site/d7dea69c3ce18e76c97c.webp' : null;
          if (replacement) {
            node.attribs.src = replacement;
            delete node.attribs.srcset;
            node.attribs.alt = 'Illustrative treatment photograph';
            return;
          }
          return <span key={index} className={((node.attribs.class || '') + ' reference-image-missing').trim()}
            role="img" aria-label={alt ? alt + ' unavailable' : 'Image unavailable'}>Image unavailable</span>;
        }
        if (node.name === 'img') {
          const prominent = isProminentImage(node);
          node.attribs.decoding ??= 'async';
          if (!prominent) node.attribs.loading ??= 'lazy';
        }
        if (node.attribs.class?.split(' ').includes('menu-toggle')) {
          node.attribs['aria-label'] ??= 'Open navigation';
          node.attribs['aria-expanded'] ??= 'false';
        }
        if (node.name === 'a') {
          let href = node.attribs.href;
          const fragment = href?.startsWith('#') ? href.slice(1) : '';
          if (fragment && sectionLinks[fragment] && !content.html.includes('id="' + fragment + '"')) {
            href = node.attribs.href = sectionLinks[fragment];
          }
          if (href === '/services.php') href = node.attribs.href = '/procedures';
          if (!href?.startsWith('/') || href.startsWith('//') || node.attribs.target === '_blank' || node.attribs.download != null) return;
          node.attribs['data-route'] = href;
        }
        if (node.attribs.class?.split(' ').includes('close-modal')) {
          node.attribs.role = 'button';
          node.attribs.tabindex = '0';
          node.attribs['aria-label'] = 'Close consultation form';
        }
        if (node.attribs.id === 'bookingModal') {
          node.attribs.role = 'dialog';
          node.attribs['aria-label'] = 'Book your consultation';
        }
        if (node.name === 'form' && node.attribs.action?.endsWith('/process_booking.php')) {
          return <ConsultationForm key={index} procedure={listing?.slug} />;
        }
      }, transform(element, node, index) {
        const classes = node.attribs?.class?.split(/\s+/) ?? [];
        if (classes.some(name => ['desktop-nav', 'mobile-nav', 'footer-nav'].includes(name))) {
          return React.cloneElement(element, undefined, element.props.children,
            <a key="clinic-gallery" href="/gallery" data-route="/gallery"
              aria-current={branded?.kind === 'gallery' ? 'page' : undefined}>Gallery</a>);
        }
        if (classes.includes('faq-answer') && (entry || canonicalPath(contentPath) === '/before-after.php')) {
          const previous = nodeText(node).trim();
          if (!previous || /^(?:yes\.?|answer will be updated shortly\.?)$/i.test(previous)) {
            const question = node.parent?.children.find(child => child.attribs?.class?.split(/\s+/).includes('faq-question'));
            const answer = question && faqAnswer(nodeText(question), entry);
            if (answer) {
              const booking = /book .*consultation/i.test(nodeText(question));
              return React.cloneElement(element, undefined, <p>{answer}
                {booking && <> <a href={listing ? '/contact?procedure=' + listing.slug : '/contact'}
                  data-route={listing ? '/contact?procedure=' + listing.slug : '/contact'}>Request a consultation</a></>}
              </p>);
            }
          }
        }
        const slot = node.attribs?.['data-procedure-slot'];
        if (slot === 'title') {
          return !fatGrafting && layout.heading ? domToReact([layout.heading])
            : React.cloneElement(element, undefined, title + ' in Bangalore');
        }
        if (slot === 'subtitle') return layout.subtitle ? domToReact([layout.subtitle]) : <React.Fragment key={index} />;
        if (slot === 'summary') return layout.summary ? domToReact([layout.summary])
          : React.cloneElement(element, undefined, entry.overview);
        if (slot === 'hero-benefits') return layout.benefits ? domToReact([layout.benefits])
          : React.cloneElement(element, undefined, entry.benefits && <li><span className="check-circle" aria-hidden="true">✓</span>{entry.benefits}</li>);
        if (slot === 'image' && layout.asset) {
          return <React.Fragment key={index}>{element}<ProcedureImageCredit asset={layout.asset} /></React.Fragment>;
        }
        if (slot === 'image' && ['portrait', 'diagram'].includes(layout.type)) {
          return <React.Fragment key={index}>{element}
            <small className="procedure-image-note">{layout.type === 'diagram' ? 'Anatomical illustration' : 'AI-generated illustrative portrait'}</small>
          </React.Fragment>;
        }
        if (node.name === 'a' && classes.includes('social-icon')) {
          const network = [['fb', 'Facebook'], ['x', 'X'], ['ig', 'Instagram'], ['yt', 'YouTube'], ['in', 'LinkedIn']]
            .find(([name]) => classes.includes(name));
          if (network) {
            const icon = network[0] === 'x' ? <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.8 5.7 22H2.5l7.3-8.4L2.2 2h6.5l4.4 6.7L18.9 2Zm-1.1 18h1.7L7.7 3.9H5.8L17.8 20Z" />
            </svg> : element.props.children;
            return React.cloneElement(element, { 'aria-label': network[1] }, icon);
          }
        }
        if (home && classes.includes('hero-text-bottom')) {
          const children = React.Children.toArray(element.props.children);
          const buttonsIndex = children.findIndex(child => child.props?.className === 'cta-dual-buttons');
          if (buttonsIndex !== -1) {
            children.splice(buttonsIndex, 0,
              <a key="hero-appointment" className="clinic-hero-appointment" href="/contact" data-route="/contact">
                Book an Appointment <span aria-hidden="true">↗</span>
              </a>
            );
            return React.cloneElement(element, undefined, children);
          }
        }
        if (node.attribs?.id === 'featured-transformations') {
          return <React.Fragment key={index}><LocalCaseGallery />{element}</React.Fragment>;
        }
        if (localPage?.path === '/' && node.name === 'footer' && node.attribs?.class?.split(' ').includes('site-footer')) {
          return <React.Fragment key={index}>
            <section className="container clinic-local-links" aria-labelledby="clinic-local-title">
              <h2 id="clinic-local-title">Plastic &amp; Cosmetic Surgery in Bangalore</h2>
              <ul>{localPages.filter(page => page.path !== '/').map(page =>
                <li key={page.path}><a href={page.path} data-route={page.path}>{page.topics.length === 1 ? page.topics[0] : 'Plastic & Cosmetic Surgeon in Bangalore'}</a></li>
              )}</ul>
            </section>
            {element}
          </React.Fragment>;
        }
        if (!layout && branded && node.name === 'footer' && node.attribs?.class?.split(' ').includes('site-footer')) {
          return <React.Fragment key={index}><ClinicPage page={branded} />{element}</React.Fragment>;
        }
        if (node.name !== 'section' || !node.attribs) return element;
        if (fillNoseFaq && node.attribs.id === 'faqs') {
          return React.cloneElement(element, undefined, element.props.children,
            <p key="faq-source" className="education-faq-source"><a href={rhinoplastySource[1]}>{rhinoplastySource[0]}</a></p>);
        }
        return element;
      } })}
    </div>
  </>;

}
