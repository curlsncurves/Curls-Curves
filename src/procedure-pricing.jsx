import React from 'react';

const prices = {
  gynecomastia: [65000, 90000],
  rhinoplasty: [80000, 150000],
  septoplasty: [80000, 110000],
  'breast-augmentation': [150000, 190000],
  'breast-reduction': [150000, 200000],
  'breast-lift': [150000, 200000],
  'breast-lift-with-implants': [180000, 225000],
  'axillary-breast-tissue-removal': [60000, 90000],
  liposuction: [70000, 150000, 'per area for VASER or PAL'],
  'tummy-tuck': [150000, 225000],
  'full-facelift': [250000, 350000],
  otoplasty: [55000, 75000],
  'fat-grafting-surgery': [55000, 90000],
  'hair-transplantation': [40, 40, 'per graft'],
  'dimple-creation': [25000, 25000, 'per side'],
  blepharoplasty: [60000, 85000],
  thighplasty: [140000, 160000],
  'arm-lift': [110000, 140000],
  'neck-lift': [150000, 190000],
  'lower-body-lift': [225000, 250000],
  'lip-reduction': [25000, 45000],
  'chin-augmentation': [70000, 90000],
};

const equivalentProcedures = {
  'reduction-mammoplasty': 'breast-reduction',
  'breast-lift-without-implants': 'breast-lift',
  abdominoplasty: 'tummy-tuck',
  'body-fat-transfer': 'fat-grafting-surgery',
  'male-hair-transplant': 'hair-transplantation',
  'female-hair-transplant': 'hair-transplantation',
  'eyebrow-hair-transplant': 'hair-transplantation',
  'beard-transplantation': 'hair-transplantation',
  'moustache-transplantation': 'hair-transplantation',
};

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
});

export function ProcedurePricing({ guideKey }) {
  const price = prices[equivalentProcedures[guideKey] ?? guideKey];
  if (!price) return null;
  const [min, max, basis] = price;
  const amount = min === max ? currency.format(min) : currency.format(min) + ' – ' + currency.format(max);

  return <section className="container procedure-price-section" aria-labelledby="procedure-price-label">
    <div className="procedure-price-card">
      <div className="procedure-price-amount">
        <h2 id="procedure-price-label">{min === max ? 'Listed procedure price' : 'Listed procedure price range'}</h2>
        <p className="procedure-price-value">{amount}{basis && <small> {basis}</small>}</p>
        <p>{guideKey === 'septoplasty' ? 'Confirm applicable GST with the clinic.' : 'Before applicable GST. Confirm your estimate with the clinic.'}</p>
      </div>
      <details>
        <summary>Package inclusions, exclusions and payment terms</summary>
        <h3>Inclusions</h3>
        <p>Packages cover admission-to-discharge consumables and medicines, one day of ward charges, operating theatre, anaesthesia, nursing, surgeon and assistant charges, plus implants or one pressure garment if used.</p>
        <h3>Exclusions</h3>
        <p>Pre-operative investigations, post-operative medicines, blood if used, extra pressure garments, follow-up consumables, and secondary or revision surgery are billed separately. Each additional admission day costs ₹2,500.</p>
        <h3>Payment and billing</h3>
        <p>Consultation costs ₹800 including GST. The clinic notice lists 5% GST on services. Confirm applicable tax, the final estimate and payment terms with the clinic.</p>
      </details>
    </div>
  </section>;
}
