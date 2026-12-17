import { procedureDirectory, procedureGuideKey } from './procedure-services.js';
import { consultationFee, listedProcedurePrice, additionalPrices } from './procedure-price-data.js';
import routes from './reference-routes.json' with { type: 'json' };
import { educationFor } from './procedure-education.js';

const phone = { label: 'Call +91 94802 81652', href: 'tel:+919480281652' };
function whatsappLink(message) {
  return { label: 'Chat on WhatsApp', href: 'https://wa.me/919480281652?text=' + encodeURIComponent(message) };
}

export const clinicWhatsApp = whatsappLink('Hello Curls & Curves, I have a question for the clinic.');
const whatsappCallback = whatsappLink('Hello Curls & Curves, I would like to request a callback.');
const whatsappBooking = whatsappLink('Hello Curls & Curves, I would like to ask about booking a consultation.');
const booking = { label: 'Request a consultation', href: '/contact' };
const directory = { label: 'Browse procedures', href: '/procedures' };
const maps = { label: 'Open directions', href: 'https://www.google.com/maps/search/?api=1&query=Curls+and+Curves+Vijayanagar+Bengaluru' };

export const chatPrompts = ['Book a consultation', 'Explore procedures', 'Procedure prices', 'Clinic address', 'Talk to the clinic', 'WhatsApp'];

const names = new Map(procedureDirectory.map(item => [item.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), item]));
const aliases = {
  'nose job': 'rhinoplasty', 'nose reshaping': 'rhinoplasty', 'hair transplant': 'hair-transplantation',
  'hair restoration': 'hair-transplantation', 'fue': 'fue-hair-transplant', 'boob job': 'breast-augmentation',
  'eyelid surgery': 'blepharoplasty', 'bbl': 'buttock-fat-grafting', 'thigh lift': 'thighplasty',
  'nose surgery': 'rhinoplasty', 'double eyelid': 'blepharoplasty',
  gynaecomastia: 'gynecomastia', brachioplasty: 'arm-lift', 'face lift': 'full-facelift',
  'chin implant': 'chin-augmentation', 'augmentation mastopexy': 'breast-lift-with-implants',
};
for (const [name, slug] of Object.entries(aliases)) {
  const item = procedureDirectory.find(entry => entry.slug === slug);
  if (item && !names.has(name)) names.set(name, item);
}
const extraPriceNames = {
  prp: 'prp-gfc', gfc: 'prp-gfc', 'prp gfc': 'prp-gfc',
  'buttock lift': 'buttock-lift', 'chest plasty': 'chest-plasty', chestplasty: 'chest-plasty', braplasty: 'chest-plasty',
  'cosmetic female genital surgery': 'cosmetic-female-genital-surgery', dressings: 'dressings',
  'other unlisted surgeries': 'other-surgeries',
};
const phrases = [...names].sort(([left], [right]) => right.length - left.length);

const preferredRoutes = {
  rhinoplasty: '/rhinoplasty-surgery-in-bangalore',
  'revision-rhinoplasty': '/revision-rhinoplasty-surgery-in-bangalore',
  'fue-hair-transplant': '/procedure/fue-hair-transplant-in-bangalore',
  'deep-plane-facelift-facial-rejuvenation': '/deep-plane-facelift-in-bangalore',
};
function procedurePage(slug) {
  return [preferredRoutes[slug], '/procedure/' + slug + '-in-bangalore', '/' + slug + '-in-bangalore']
    .find(path => path && routes[path]) || '/procedure/' + slug;
}

export function answerClinicChat(message, previousProcedure) {
  let topic;
  const result = respond();
  return { ...result, ...(topic ? { procedure: topic.slug } : {}) };

  function respond() {
    const query = message.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const padded = ' ' + query + ' ';
    const matched = phrases.find(([name]) => padded.includes(' ' + name + ' '))?.[1];
    const followUp = /^(?:(?:and|what about|how about)\s+)?(?:how much|costs?|prices?|recovery|downtime|risks?|side effects|book|appointment)\b/.test(query);
    const priceList = /\b(?:price list|rate card|all (?:procedure )?prices|procedure prices)\b/.test(query);
    const found = matched || (followUp && !priceList ? procedureDirectory.find(item => item.slug === previousProcedure) : undefined);
    topic = found;
    const procedureLink = found && { label: found.title, href: procedurePage(found.slug) };
    const consultation = found ? { ...booking, href: '/contact?procedure=' + found.slug } : booking;

    if (/\b(?:cannot breathe|can t breathe|difficulty breathing|chest pain|heavy bleeding|uncontrolled bleeding|medical emergency)\b/.test(query)) {
      return { text: 'If you are experiencing these symptoms now, seek urgent medical help. For a possible emergency, contact your local emergency services. The website chat is unmonitored.' };
    }
    if (/\b(?:whats\s*app|wa me)\b/.test(query)) {
      const handoff = /\bcall\s*back\b/.test(query) ? whatsappCallback
        : /\b(?:book|booking|appointment|consultation)\b/.test(query) ? whatsappBooking
        : clinicWhatsApp;
      return { text: 'Open WhatsApp to reach the clinic. You can review or edit the message before sending it.', links: [handoff, phone] };
    }
    if (/\b(?:awards?|affiliations?|accreditations?|iaaps|apsi|isaps)\b/.test(query)) {
      return {
        text: 'The clinic website lists these professional affiliations:',
        items: [
          'IAAPS — Indian Association of Aesthetic Plastic Surgeons',
          'APSI — Association of Plastic Surgeons of India',
          'ISAPS — International Society of Aesthetic Plastic Surgery',
        ],
      };
    }
    if (/\b(?:address|location|directions|parking|map)\b/.test(query) || /\bwhere (?:are you|is the clinic|is curls|are you located)\b/.test(query)) {
      return { text: 'Curls & Curves is at #15, 8th Cross Road, MC Layout, Vijayanagar, Bengaluru 560040.', links: [maps, phone] };
    }
    if (/\b(?:how much|prices?|pricing|costs?|charges?|fees?|packages?|insurance|rate card)\b/.test(query)) {
      const extraKey = Object.keys(extraPriceNames).find(name => padded.includes(' ' + name + ' '));
      const extra = extraKey && additionalPrices[extraPriceNames[extraKey]];
      const priced = item => listedProcedurePrice(procedureGuideKey(item.slug));
      const formatPrice = ({ amount, basis, variable, confirmTax }) => amount +
        (basis ? ' ' + basis : '') + (variable ? '' : confirmTax ? ' (confirm GST)' : ' before applicable GST');
      const pricingLinks = [consultation, clinicWhatsApp];
      if (extra) return { text: extra.title + '. ' + formatPrice(extra) + '. Ask the clinic to confirm your estimate.', links: pricingLinks };
      if (!matched && /\bconsultations?\b/.test(query)) return { text: 'A consultation costs ' + consultationFee + '.', links: [booking, clinicWhatsApp] };
      if (found) {
        const price = priced(found);
        return { text: price ? found.title + '. Listed price ' + formatPrice(price) + '. Ask the clinic to confirm your estimate.'
          : 'There is no listed price for ' + found.title + '. Ask the clinic for an individual estimate.', links: pricingLinks };
      }
      return {
        text: 'A consultation costs ' + consultationFee + '. Here are the clinic’s listed procedure prices. For other procedures, ask the clinic for an individual quote.',
        items: procedureDirectory.flatMap(item => {
          const price = priced(item);
          return price ? [item.title + ' — ' + formatPrice(price)] : [];
        }).concat(Object.values(additionalPrices).map(extra => extra.title + ' — ' + formatPrice(extra))),
        links: [directory, ...pricingLinks],
      };
    }
    if (/\b(?:open|closed|hours|timing|timings|weekends|sunday|availability|available|today|tomorrow)\b/.test(query)) {
      return { text: 'Please confirm opening hours or appointment availability with the clinic directly.', links: [phone, clinicWhatsApp] };
    }
    if (/\bcall\s*back\b/.test(query)) {
      return { text: 'Call the clinic or message us on WhatsApp to request a callback.', links: [phone, whatsappCallback] };
    }
    if (/\b(?:book|booking|appointment|consultation|schedule)\b/.test(query) && !/\b(?:cancel|reschedule)\b/.test(query)) {
      return { text: 'Use the consultation form to request a callback. The clinic can confirm an appointment time.', links: [consultation, whatsappBooking] };
    }
    if (/\b(?:contact|phone|call|number|human|staff|talk|email|cancel|reschedule)\b/.test(query)) {
      return { text: 'You can contact the clinic by phone or WhatsApp.', links: [phone, clinicWhatsApp] };
    }
    if (/\b(?:doctor|surgeon|girish)\b/.test(query)) {
      return { text: 'Dr. Girish A C leads the Curls & Curves clinic. You can read his profile or request a consultation.', links: [{ label: 'View doctor profile', href: '/about-doctor.php' }, consultation] };
    }
    if (/\bbefore (?:and )?after\b|\b(?:gallery|photos|results)\b/.test(query) && !/\b(?:my|symptom|pain)\b/.test(query)) {
      return { text: 'The Before & After page has a results gallery. Individual results vary.', links: [{ label: 'View Before & After', href: '/before-after.php' }] };
    }
    if (found) {
      const entry = educationFor(found.slug);
      const key = /\b(?:risk|risks|complications|side effects)\b/.test(query) ? 'risks' :
        /\b(?:recovery|heal|healing|downtime)\b/.test(query) ? 'recovery' : 'overview';
      const personal = /\b(?:should i|can i|am i|safe for me|my symptoms|diagnos\w*|medication)\b/.test(query);
      return { text: personal ? 'A clinician can assess what is appropriate for you. Use the procedure page for general information.' :
        entry?.[key] || 'Open the ' + found.title + ' page for general information and questions to discuss with the clinic.', links: [procedureLink, consultation] };
    }
    if (/\b(?:procedure|procedures|treatments|services|explore)\b/.test(query)) {
      return { text: 'Browse the procedure directory, or type a name such as Rhinoplasty, FUE Hair Transplant, or Liposuction.', links: [directory] };
    }
    return { text: 'I can help you find a procedure, the clinic address, or consultation options. For personal medical questions or anything I haven’t covered, contact the clinic directly.', links: [directory, phone] };
  }
}
