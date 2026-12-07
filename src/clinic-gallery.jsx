import React, { useRef, useState } from 'react';
import photos from './clinic-gallery.json';

const rows = Array.from({ length: 3 }, (_, row) =>
  photos.map((photo, position) => ({ ...photo, position })).filter(photo => photo.position % 3 === row));

export default function ClinicGallery() {
  const [index, setIndex] = useState(null);
  const dialog = useRef(null);
  const active = index === null ? null : photos[index];
  function show(photoIndex) {
    setIndex(photoIndex);
    dialog.current.showModal();
  }
  function move(direction) {
    setIndex(current => current === null ? current : (current + direction + photos.length) % photos.length);
  }

  return <main id="main" className="clinic-new-page clinic-photo-gallery">
    <section className="clinic-page-lead clinic-gallery-intro">
      <div className="container">
        <h1>Clinic Gallery</h1>
        <p>Take a look inside Curls &amp; Curves in Vijayanagar, Bengaluru. Explore our reception, treatment rooms, and moments from clinic events. Select any photo to see it up close.</p>
      </div>
    </section>
    <div className="clinic-gallery-content">
      <div className="clinic-gallery-viewport" data-viewing={index !== null}>
        {rows.map(row => <div className="clinic-gallery-row" key={row[0].src}>
          <div className="clinic-gallery-track">
            <div className="clinic-gallery-set">
              {row.map(photo => <button type="button" key={photo.src} aria-label={photo.caption}
                className="clinic-gallery-card" onClick={() => show(photo.position)}>
                <img src={photo.src} width={photo.width} height={photo.height} alt="" decoding="async" />
              </button>)}
            </div>
            <div className="clinic-gallery-set clinic-gallery-repeat" aria-hidden="true">
              {row.map(photo => <div key={photo.src} className="clinic-gallery-card" onClick={() => show(photo.position)}>
                <img src={photo.src} width={photo.width} height={photo.height} alt="" decoding="async" />
              </div>)}
            </div>
          </div>
        </div>)}
      </div>
    </div>
    <dialog ref={dialog} className="clinic-gallery-dialog" aria-label="Clinic photo viewer"
      onClose={() => setIndex(null)} onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <button type="button" className="clinic-gallery-close" aria-label="Close" autoFocus
        onClick={() => dialog.current.close()}>×</button>
      {active && <>
        <img className="clinic-gallery-preview" src={active.src} width={active.width} height={active.height} alt={active.caption} />
        <p className="clinic-gallery-announcement" aria-live="polite">{active.caption}</p>
        <div className="clinic-gallery-controls">
          <button type="button" aria-label="Previous photo" onClick={() => move(-1)}>‹</button>
          <button type="button" aria-label="Next photo" onClick={() => move(1)}>›</button>
        </div>
      </>}
    </dialog>
  </main>;
}
