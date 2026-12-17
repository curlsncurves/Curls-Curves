import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import copy from './clinic-policy-copy.json';

export const policyPages = {
  '/privacy-policy': { title: 'Privacy Policy', copy: 'privacy' },
  '/terms-of-service': { title: 'Terms of Service', copy: 'terms' },
  '/medical-disclaimer': { title: 'Medical Disclaimer', copy: 'medical' },
  '/cookie-preferences': { title: 'Cookie Preferences', copy: 'cookies' },
};

export function FooterLinks({ legal = false }) {
  const links = legal
    ? [['/privacy-policy', 'Privacy Policy'], ['/terms-of-service', 'Terms of Service'], ['/medical-disclaimer', 'Medical Disclaimer'],
      ['/terms-of-service#payments-cancellations-and-refunds', 'Cancellation & Refund Policy'], ['/cookie-preferences', 'Cookie Preferences']]
    : [['/', 'Home'], ['/about-doctor.php', 'About Us'], ['/procedures', 'Cosmetic Procedures'],
      ['/before-after.php', 'Before & After'], ['/contact', 'Contact Us'], ['/blog.php', 'Blogs'], ['/gallery', 'Gallery']];
  return <div className="clinic-footer-links">
    <strong>{legal ? 'Legal & Patient Information' : 'Quick Links'}</strong>
    <div>{links.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</div>
  </div>;
}

export function MedicalNotice() {
  return <p><strong>Medical Disclaimer </strong>{copy.medical}</p>;
}

function CookiePreferences() {
  const [choice, setChoice] = useState(null);
  useEffect(() => {
    try { setChoice(localStorage.getItem('clinic-analytics')); } catch { /* Storage is unavailable. */ }
  }, []);
  function save(value) {
    try {
      localStorage.setItem('clinic-analytics', value);
      location.reload();
    } catch {
      setChoice('unavailable');
    }
  }
  return <>
    <p>Analytics helps the clinic understand how visitors use this website. You can allow or decline analytics cookies.</p>
    <p role="status">{choice === 'allow' ? 'Analytics allowed.' : choice === 'unavailable' ? 'Your browser could not save this preference.' : 'Analytics off.'}</p>
    <div className="clinic-cookie-actions">
      <button type="button" className="clinic-page-action" onClick={() => save('allow')}>Allow analytics</button>
      <button type="button" className="clinic-page-action" onClick={() => save('decline')}>Decline analytics</button>
    </div>
    <p><Link to="/privacy-policy">Read our Privacy Policy</Link></p>
  </>;
}

export function ClinicPolicyPage({ page }) {
  const body = copy[page.copy];
  return <main id="main" className="clinic-new-page">
    <section className="clinic-page-lead"><div className="container"><h1>{page.title}</h1></div></section>
    <article className="container clinic-article clinic-policy">
      {page.copy === 'cookies' ? <CookiePreferences /> : Array.isArray(body)
        ? body.map(({ text, heading, items }, index) => {
          if (heading) return <h2 key={index} id={heading.startsWith('10. Payments') ? 'payments-cancellations-and-refunds' : undefined}>{heading}</h2>;
          if (items) return <ul key={index}>{items.map((item, position) => <li key={position}>{item}</li>)}</ul>;
          return <p key={index}>{text}</p>;
        })
        : <p>{body}</p>}
    </article>
  </main>;
}
