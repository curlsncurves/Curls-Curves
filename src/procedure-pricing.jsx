import React from 'react';

import { consultationFee, listedProcedurePrice } from './procedure-price-data.js';

export function ProcedurePricing({ guideKey }) {
  const price = listedProcedurePrice(guideKey);
  if (!price) return null;
  const { min, max, amount, basis, confirmTax } = price;

  return <section className="container procedure-price-section" aria-labelledby="procedure-price-label">
    <div className="procedure-price-card">
      <div className="procedure-price-amount">
        <h2 id="procedure-price-label">{min === max ? 'Listed procedure price' : 'Listed procedure price range'}</h2>
        <p className="procedure-price-value">{amount}{basis && <small> {basis}</small>}</p>
        <p>{confirmTax ? 'Confirm applicable GST with the clinic.' : 'Before applicable GST. Confirm your estimate with the clinic.'}</p>
      </div>
      <details>
        <summary>Package inclusions, exclusions and payment terms</summary>
        <h3>Inclusions</h3>
        <p>Packages cover admission-to-discharge consumables and medicines, one day of ward charges, operating theatre, anaesthesia, nursing, surgeon and assistant charges, plus implants or one pressure garment if used.</p>
        <h3>Exclusions</h3>
        <p>Pre-operative investigations, post-operative medicines, blood if used, extra pressure garments, follow-up consumables, and secondary or revision surgery are billed separately. Each additional admission day costs ₹2,500.</p>
        <h3>Payment and billing</h3>
        <p>Consultation costs {consultationFee}. The clinic notice lists 5% GST on services. Confirm applicable tax, the final estimate and payment terms with the clinic.</p>
      </details>
    </div>
  </section>;
}
