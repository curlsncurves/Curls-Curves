import React from 'react';
import { Link } from 'react-router-dom';
import procedureIllustrations from './procedure-illustrations.json';
import './procedure-education.css';

export function ProcedureImageCredit({ asset }) {
  return <small className="procedure-image-credit">
    {asset.caption}
    {asset.source && <> · <a href={asset.source}>{asset.author}</a></>}
    {asset.license && <> · {asset.licenseUrl ? <a href={asset.licenseUrl}>{asset.license}</a> : asset.license}</>}
  </small>;
}

function ProcedureIllustrations({ title, images }) {
  return <div className="procedure-illustrations">
    <h3>Procedure illustrations</h3>
    <p>AI-generated educational illustrations. Any before-and-after views are simulated. Select an image to open it at full size.</p>
    <ul className="procedure-illustration-grid">
      {images.map(({ file, width, height }, index) => {
        const src = '/media/procedure-illustrations/' + file;
        const label = `${title} illustration ${index + 1}`;
        return <li key={file}>
          <a href={src} target="_blank" rel="noopener" aria-label={`Open ${label} in a new tab`}>
            <img src={src} width={width} height={height} alt={label} loading="lazy" decoding="async" />
          </a>
        </li>;
      })}
    </ul>
  </div>;
}

export function ProcedureSection({ section, entry, title, id, slug, guideKey, typeCards }) {
  const illustrations = procedureIllustrations[guideKey];
  const steps = [
    ['Consultation and planning', entry.process || entry.assessment],
    ['Confirm the treatment plan', 'If you decide to proceed, confirm the agreed approach, what to expect on the day and who to contact with questions before your appointment.'],
    ['Plan follow-up', 'Confirm the follow-up schedule and how to reach the clinic if questions arise during recovery.'],
  ];
  return <section className={section + ' procedure-guide-section'} id={id}>
    {section === 'what-is-section' && <div className="container">
      <h2 className="section-title">{'What Is ' + title + '?'}</h2>
      <p className="section-desc what-desc">{entry.overview}</p>
      {entry.benefits && <div className="benefits-box">
        <h3>Key Benefits</h3><ul className="key-benefits-list"><li>{entry.benefits}</li></ul>
      </div>}
    </div>}
    {section === 'candidate-section' && <div className="container candidate-grid">
      <div className="candidate-content">
        <h2 className="section-title">Are You a Suitable Candidate?</h2>
        <ul className="candidate-list"><li><span className="check-circle" aria-hidden="true">✓</span>{entry.candidate || entry.assessment}</li></ul>
      </div>
      {entry.risks ? <aside className="candidate-box"><h3>Risks to consider</h3><p>{entry.risks}</p></aside> :
        <aside className="candidate-box"><h3>Discuss your options</h3>
          <Link className="clinic-hero-appointment" to={slug ? '/contact?procedure=' + slug : '/contact'}>Request a consultation</Link>
        </aside>}
    </div>}
    {section === 'types-section' && <div className="container">
      <h2 className="section-title">Types of Procedures</h2>
      <p className="section-desc what-desc">{entry.types || entry.assessment}</p>
      {typeCards}
      {illustrations && <ProcedureIllustrations title={title} images={illustrations} />}
    </div>}
    {section === 'process-recovery-section' && <div className="container process-recovery-grid">
      <div className="process-column">
        <h2 className="section-title">Our Process</h2>
        <ol className="vertical-timeline procedure-process">
          {steps.map(([label, description], index) => <li className="v-timeline-item" key={label}>
            <span className="v-number" aria-hidden="true">{index + 1}</span>
            <div className="v-content"><h3>{label}</h3><p>{description}</p></div>
          </li>)}
        </ol>
      </div>
      <div className="recovery-column">
        <h2 className="section-title">Recovery Timeline</h2>
        <div className="recovery-cards">
          {Array.isArray(entry.recovery) ? entry.recovery.map(([label, description]) =>
            <article className="r-card" key={label}><h3>{label}</h3><p>{description}</p></article>
          ) : <article className="r-card"><p>{entry.recovery}</p></article>}
        </div>
      </div>
    </div>}
  </section>;
}

export function ProcedureFaq({ entry, title }) {
  const questions = [
    [`Who might be suitable for ${title.toLowerCase()}?`, entry.candidate || entry.assessment],
    ['What options can I discuss with the surgeon?', entry.types || entry.assessment],
    ['What is the first stage of recovery like?', Array.isArray(entry.recovery) ? entry.recovery[0]?.[1] : entry.recovery],
    ['What can change the cost?', 'The clinic can explain how the treatment plan and follow-up needs affect the cost during your consultation.'],
  ].filter(([, answer]) => answer);
  return <section className="faq-section" id="faqs">
    <div className="container">
      <h2 className="section-title">Frequently Asked Questions</h2>
      <div className="faq-container">{questions.map(([question, answer]) =>
        <div className="faq-item" key={question}>
          <button className="faq-question" type="button" aria-expanded="false">
            {question}<span className="faq-icon" aria-hidden="true">+</span>
          </button>
          <div className="faq-answer"><p>{answer}</p></div>
        </div>)}</div>
    </div>
  </section>;
}
