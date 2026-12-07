import catalog from './catalog.json' with { type: 'json' };
import guide from './procedure-service-guide.json' with { type: 'json' };
import { procedurePath } from './procedure-routes.js';

const guideAliases = {
  'asian-blepharoplasty': 'asian-blepharoplasty-double-eyelid-surgery',
  'brow-lift-forehead-lift': 'brow-lift',
  'breast-augmentation-with-fat-transfer': 'breast-augmentation-by-fat-grafting',
  'breast-augmentation-surgery': 'breast-augmentation',
  'breast-lift-surgery': 'breast-lift',
  'breast-reduction-surgery': 'breast-reduction',
  'buttock-fat-transfer': 'buttock-fat-grafting',
  'cheek-liposuction-in': 'cheek-liposuction',
  'chin-implant-surgery': 'chin-augmentation',
  'deep-plane-facelift-facial-rejuvenation': 'deep-plane-facelift',
  'deviated-septum-treatment': 'deviated-septum',
  'dimple-creation-surgery': 'dimple-creation',
  'facelift': 'full-facelift',
  'full-face-lift': 'full-facelift',
  'gynecomastia-surgery': 'gynecomastia',
  'lip-lift-surgery': 'lip-lift',
  'liposuction-surgery': 'liposuction',
  'mini-face-lift': 'mini-facelift',
  'post-bariatric-surgery-body-contouring': 'post-bariatric-surgery',
  'revision-rhinoplasty-surgery': 'revision-rhinoplasty',
  'rhinoplasty-surgery': 'rhinoplasty',
  'septoplasty-surgery': 'septoplasty',
};

export function procedureGuideKey(path) {
  if (path.replace(/\/$/, '') === '/fat-grafting-surgery-in-bangalore') return 'facial-fat-grafting';
  const name = path.split('/').filter(Boolean).at(-1)?.replace(/\.(?:php|html)$/, '')
    .replace(/^service-/, '').replace(/(?:-in)?-bangalore$/, '');
  return guideAliases[name] || name;
}

export function procedureServiceFor(path) {
  const key = procedureGuideKey(path);
  return Object.hasOwn(guide, key) ? guide[key] : undefined;
}

const categories = {
  'FACE PROCEDURES': 'FACE SURGERY',
  'BREAST PROCEDURES': 'BREAST SURGERY',
  'INTIMATE PROCEDURES': 'INTIMATE SURGERY',
};

const paths = {
  'facial-fat-grafting': '/fat-grafting-surgery-in-bangalore',
};

const covered = new Set(catalog.procedures.map(item => procedureGuideKey(item.slug)));

export const procedureDirectory = [
  ...catalog.procedures.map(item => ({
    ...item,
    title: item.slug === 'fat-grafting-surgery' ? 'Body Fat Grafting' : item.title,
    path: procedurePath(item.slug),
  })),
  ...Object.entries(guide).filter(([slug]) => !covered.has(slug)).map(([slug, entry]) => ({
    slug,
    title: slug === 'facial-fat-grafting' ? 'Facial Fat Grafting' : entry.title,
    category: categories[entry.category] || entry.category,
    path: paths[slug] || procedurePath(slug),
  })),
].sort((a, b) => a.title.localeCompare(b.title));

export function procedureListingFor(path) {
  const key = procedureGuideKey(path);
  return procedureDirectory.find(item => procedureGuideKey(item.slug) === key);
}
