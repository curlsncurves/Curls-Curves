import { Element, htmlToDOM } from 'html-react-parser';
import template from './procedure-layout-template.json';
import procedureImages from './procedure-images.json';

const parseNodes = html => htmlToDOM(html, { lowerCaseAttributeNames: false });
const hasClass = (node, name) => node.attribs?.class?.split(/\s+/).includes(name);
const findNode = (nodes, match) => {
  for (const node of nodes) {
    if (match(node)) return node;
    const nested = node.children && findNode(node.children, match);
    if (nested) return nested;
  }
};

function isolateSection(node) {
  if (!node?.children) return node;
  // Some imported procedure pages nest later sections inside the review block.
  node.children = node.children.filter(child =>
    !['section', 'footer', 'header'].includes(child.name) &&
    !hasClass(child, 'fixed-bottom-bar') && !hasClass(child, 'related-procedures'));
  node.children.forEach(isolateSection);
  return node;
}

export function buildProcedureLayout(content, entry, unavailableImages, slug) {
  const original = parseNodes(content.html);
  const originalSection = name => findNode(original, node => hasClass(node, name));
  const shared = name => parseNodes(template.sections[name]);
  const slot = name => new Element('procedure-slot', { name });
  const hero = originalSection('service-hero');
  const inHero = name => findNode(hero?.children || [], node => hasClass(node, name));
  const heroImage = findNode(inHero('rsh-image-desktop')?.children || hero?.children || [],
    node => node.name === 'img' && node.attribs.src && !unavailableImages.has(node.attribs.src));
  const sourcedImage = procedureImages[slug];
  const asset = sourcedImage?.hero || sourcedImage;
  const [image, alt, type] = asset ? [asset.src, asset.alt, 'sourced']
    : heroImage ? [heroImage.attribs.src, heroImage.attribs.alt, 'photo']
    : entry.image || ['/media/consultation-room-new.webp', 'Consultation room at Curls & Curves Cosmetic Surgery Centre', 'clinic'];
  const faq = originalSection('faq-section');

  return {
    style: template.style,
    fonts: template.fonts,
    image, alt, type, asset,
    heading: findNode(hero?.children || [], node => node.name === 'h1'),
    subtitle: inHero('service-subtitle'),
    summary: inHero('service-desc'),
    benefits: inHero('service-benefits-list'),
    typeCards: findNode(originalSection('types-section')?.children || [], node => hasClass(node, 'types-grid')),
    nodes: [
      ...shared('.site-header'),
      ...shared('.service-hero'),
      ...shared('.trust-bar'),
      slot('what-is-section'),
      slot('candidate-section'),
      slot('types-section'),
      ...shared('.cost-banner-section'),
      slot('process-recovery-section'),
      isolateSection(originalSection('service-transformations-section')),
      isolateSection(originalSection('testimonials-section')),
      ...shared('.service-why-choose'),
      isolateSection(faq) || slot('faq'),
      ...shared('.still-questions-section'),
      ...shared('.final-dynamic-cta'),
      ...shared('#bookingModal'),
      ...shared('.clinic-section'),
      ...shared('.site-footer'),
      ...shared('.fixed-bottom-bar'),
    ].filter(Boolean),
  };
}
