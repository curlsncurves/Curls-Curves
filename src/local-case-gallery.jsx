import React, { useEffect, useState } from 'react';
import './local-case-gallery.css';

const publicGallery = '/case-gallery/';
const privateGallery = '/local-case-gallery/';
const featuredProcedures = new Map([
  ['Rhinoplasty', 'rhino'], ['Combined Face and Neck Rejuvenation', 'face'],
  ['Breast Augmentation', 'breast'], ['Dimple Creation', 'dimple'],
  ['3D, HD and Ultrasonic Liposuction', 'lipo'], ['Blepharoplasty', 'eyelid'],
  ['Gynecomastia', 'gyno'], ['Breast Reduction', 'reduction'], ['Breast Lift', 'lift'],
  ['Axillary Breast Tissue Removal', 'axillary'], ['Post-Bariatric Surgery', 'bariatric'],
]);

// Keep the procedure tabs available while the gallery loads.
const additionalProcedureNames = [
  'Arm Lift', 'Asian Blepharoplasty', 'Augmentation Mastopexy',
  'Breast Augmentation by Fat Grafting', 'Breast Lift with Auto-Augmentation',
  'Brow Lift', 'Buttock Fat Grafting', 'Buttock Lift', 'Chestplasty',
  'Chin Augmentation', 'Deep Plane Facelift', 'Double Chin Liposuction',
  'Hip Dip Correction', 'Inverted Nipples', 'Labia Majora Augmentation', 'Labiaplasty',
  'Lip Lift', 'Lower Body Lift', 'Lower Eyelid Surgery', 'Neck Lift',
  'Saddlebag Liposuction', 'Thigh Lift', 'Thigh Liposuction',
  'Upper Body Lift', 'Upper Eyelid Surgery',
];

export function useLocalCaseGroups(enabled) {
  const [cases, setCases] = useState([]);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function loadGallery(base) {
      const response = await fetch(base + 'manifest.json', { signal });
      if (!response.ok) return null;
      const data = await response.json();
      return Array.isArray(data) ? data.map(item => ({ ...item, imageBase: base })) : null;
    }
    async function loadCases() {
      const local = window.location.hostname === '127.0.0.1'
        ? await loadGallery(privateGallery).catch(() => null) : null;
      const data = local ?? (signal.aborted ? null : await loadGallery(publicGallery));
      if (data && !signal.aborted) setCases(data);
    }
    loadCases().catch(() => {});
    return () => controller.abort();
  }, [enabled]);

  const groups = new Map();
  for (const item of cases) {
    for (const name of item.procedures) {
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(item);
    }
  }
  const additional = [...new Set([...additionalProcedureNames, ...groups.keys()])].sort()
    .filter(name => !featuredProcedures.has(name))
    .map((name, index) => ({ name, id: 'local-procedure-' + index, cases: groups.get(name) }));
  const featured = new Map([...featuredProcedures]
    .filter(([name]) => groups.has(name))
    .map(([name, id]) => [id, { name, cases: groups.get(name) }]));
  return { featured, additional };
}

export function LocalCaseStage({ name, cases: matches }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const selected = matches[index];
  const move = direction => setIndex(current => (current + direction + matches.length) % matches.length);

  return <div className="local-case-stage">
    <h3>{name}</h3>
    <div className="local-case-frame">
      {visible ? <div className="local-case-photos" key={selected.id}>
        {selected.photos.map(photo => <figure key={photo.file}>
          <img src={selected.imageBase + photo.file} alt={photo.label} width={photo.width} height={photo.height} />
          <figcaption>{photo.label}</figcaption>
        </figure>)}
      </div> : <div className="local-case-gate">
        <p>Some comparisons contain clinical nudity.</p>
        <button type="button" className="clinic-page-action" onClick={() => setVisible(true)}>Show clinical photos</button>
      </div>}
    </div>
    <div className="local-case-controls">
      <button type="button" aria-label="Previous comparison" onClick={() => move(-1)} disabled={matches.length < 2}>‹</button>
      <p role="status">Comparison {index + 1} of {matches.length}</p>
      <button type="button" aria-label="Next comparison" onClick={() => move(1)} disabled={matches.length < 2}>›</button>
    </div>
    <p className="local-case-disclaimer">
      {selected.procedures.length > 1 && `This comparison is listed under ${selected.procedures.join(', ')}.`}
    </p>
  </div>;
}

export function AdditionalLocalCases({ name, cases }) {
  const [expanded, setExpanded] = useState(false);
  return <details className="local-case-more" onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary>More comparisons for local clinic review</summary>
    {expanded && <LocalCaseStage name={name} cases={cases} />}
  </details>;
}
