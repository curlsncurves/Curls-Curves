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


export const consultationFee = '₹800 including GST';

export const additionalPrices = {
  'prp-gfc': { title: 'PRP / GFC', amount: '₹10,000' },
  'buttock-lift': { title: 'Buttock lift', amount: '₹1,10,000 – ₹1,40,000' },
  'chest-plasty': { title: 'Chest plasty / Braplasty', amount: '₹1,10,000 – ₹1,40,000' },
  'cosmetic-female-genital-surgery': { title: 'Cosmetic female genital surgery', amount: '₹60,000 – ₹80,000', basis: 'listed category range; confirm the specific procedure' },
  dressings: { title: 'Dressings', amount: 'Price depends on consumables used', variable: true },
  'other-surgeries': { title: 'Scars, tattoos, moles, swellings and other unlisted surgeries', amount: 'Individual quote', variable: true },
};

export function listedProcedurePrice(guideKey) {
  const key = equivalentProcedures[guideKey] ?? guideKey;
  if (!Object.hasOwn(prices, key)) return null;
  const [min, max, basis] = prices[key];
  const amount = min === max ? currency.format(min) : currency.format(min) + ' – ' + currency.format(max);
  return { min, max, amount, basis, confirmTax: key === 'septoplasty' };
}
