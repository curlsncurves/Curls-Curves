const beforeAfter = {
  'are the before and after photos real patients': 'The gallery is presented as clinical before-and-after examples. Ask the clinic if you have questions about a particular comparison or how it was documented.',
  'how long after surgery will i see results': 'Early changes may be visible while you are still healing. Swelling can hide the final contour, and the time it takes to settle depends on the procedure and the individual.',
  'will my results look natural': 'Discuss what a natural-looking result means to you at your consultation. The surgeon can explain what may be achievable given your anatomy and how healing can affect the outcome.',
  'can i see more before and after photos for a specific procedure': 'Choose a procedure in the gallery to see its available comparisons. You can also ask the clinic whether it has other examples relevant to your goals.',
  'do results vary from person to person': 'Yes. Starting anatomy, the technique used and the way each person heals all affect the outcome. Results pictured here represent the individual cases shown.',
  'are the photos edited': 'Photographs can differ in lighting, angle, framing or timing. Ask the clinic about how a specific comparison was prepared if you have questions about image editing.',
  'can i return to work after the procedure': 'Return to work depends on the procedure, how you heal and the physical demands of your job. Ask your surgeon when it is reasonable to resume your usual duties.',
  'how can i book a consultation': 'Open the consultation page to request a callback, or call the clinic on +91 94802 81652.',
};

const specific = [
  [/primary rhinoplasty different|revision rhinoplasty different/, 'Primary rhinoplasty is the first operation. Revision rhinoplasty addresses an issue after prior surgery and may require planning around scar tissue or changes to the nose’s support.'],
  [/different from female rhinoplasty|different from male rhinoplasty/, 'The techniques overlap. Planning is based on the individual’s facial proportions, anatomy, breathing and preferences. There is no single shape prescribed by sex.'],
  [/functional .* differ.*cosmetic/, 'Functional surgery aims to improve airflow by treating a structural obstruction. Cosmetic surgery focuses on appearance. A plan may address both when appropriate.'],
  [/septoplasty different from rhinoplasty|deviated septum different from rhinoplasty/, 'A deviated septum is a bend in the partition inside the nose. Septoplasty straightens that partition. Rhinoplasty reshapes the external nasal framework and sometimes addresses structure involved in breathing.'],
  [/breathing problems|improve breathing|correct breathing|cause breathing|conditions can be treated with .*nasal|conditions can be treated with .*rhino|conditions can be treated with .*sept/, 'A bent septum or narrowing of the nasal framework can restrict airflow. An examination helps identify the cause, since swelling, allergies and other problems can also contribute. Surgery can help when the obstruction is structural and can be treated.'],
  [/combined with septoplasty/, 'Rhinoplasty and septoplasty can be planned together when both the external framework and the internal septum need treatment. Ask whether a combined operation would address your concerns.'],
  [/choose the right rhinoplasty surgeon/, 'Ask about specialist qualifications, experience treating concerns like yours, where surgery would take place, and who handles follow-up or complications.'],
  [/deep plane facelift different/, 'A deep plane facelift mobilises skin and deeper supportive tissue together. Other facelift approaches may reposition these layers separately. The best approach depends on which tissues have shifted and your goals.'],
  [/mini face\s?lift different|full face\s?lift different|neck & face lift different/, 'A mini facelift usually targets a more limited area of the lower face. A full or combined face and neck lift can address a wider area, depending on the extent of laxity.'],
  [/neck.*lift different from a (neck lift|facelift)|neck contouring different from a neck lift/, 'A facelift primarily addresses facial tissue and jowls, while a neck lift focuses on loose neck skin and sometimes muscle bands. Neck or jawline contouring may target under-chin fat or combine techniques according to what needs correction.'],
  [/brow lift different from a forehead lift/, 'Brow lift and forehead lift are commonly used for the same family of procedures. The exact incision and areas adjusted depend on the technique and where the brow has descended.'],
  [/difference between transconjunctival and transcutaneous/, 'A transconjunctival incision is inside the lower eyelid and can be used to address under-eye fat. A transcutaneous incision is made through the skin, usually just below the lashes, and can also allow the surgeon to address excess skin.'],
  [/what is transconjunctival/, 'This lower-eyelid approach places the incision inside the lid. It can be used to reposition or remove fat when the surgeon does not need an external incision to remove excess skin.'],
  [/what is transcutaneous/, 'This lower-eyelid approach uses a skin incision, commonly just below the lashes. It can give access to excess skin and under-eye fat or support structures.'],
  [/upper and lower blepharoplasty|upper blepharoplasty different from lower/, 'Upper eyelid surgery addresses excess tissue in the upper lid. Lower eyelid surgery focuses on under-eye bags, loose skin or lid support. Each needs a separate assessment.'],
  [/what is asian blepharoplasty/, 'Asian blepharoplasty creates or defines an upper eyelid crease. The crease is planned around the person’s eyelid anatomy, preferences and existing features.'],
  [/difference between silicone and saline|types of breast implants are available|what implant options/, 'Silicone implants contain silicone gel. Saline implants contain sterile saltwater inside a silicone shell. Compare the appearance, feel, monitoring requirements and risks of the options offered.'],
  [/implant size|what sizes are available/, 'Size choices depend on chest width, existing breast tissue, skin support and the appearance you want. Ask which sizes fit your measurements and how larger sizes can affect trade-offs.'],
  [/where are breast implants placed/, 'Breast implants may be placed above or partly below the chest muscle. The choice depends on tissue coverage, anatomy and the planned operation.'],
  [/how long do breast implants last/, 'Breast implants have no guaranteed replacement date. They can rupture or cause other complications, and some people need another operation. Ask what monitoring your implant requires.'],
  [/can breast augmentation correct breast asymmetry/, 'Augmentation can reduce some differences in breast size or shape. The surgeon may recommend different sizes or approaches for each side, and some asymmetry can remain.'],
  [/breast lift.*different from breast augmentation/, 'A breast lift reshapes tissue and raises the breast and nipple position. Augmentation adds volume. A combined lift with implants addresses both goals in one plan when appropriate.'],
  [/different from breast lift or augmentation/, 'Breast reduction removes tissue to reduce size and weight. A lift reshapes and raises the breast, while augmentation adds volume. The choice depends on the change you want and your symptoms.'],
  [/axillary breast tissue removal different from gynecomastia/, 'Axillary breast tissue removal treats confirmed accessory tissue in the armpit. Gynecomastia surgery treats enlarged breast tissue in the chest. Examination helps establish which tissue is causing the fullness.'],
  [/can a breast lift be combined with implants/, 'A lift can be combined with implants to address both position and volume. Ask whether doing the procedures together or in stages would suit your anatomy and healing risks.'],
  [/can a breast lift be combined with breast reduction/, 'Breast reduction commonly includes reshaping and lifting the breast as excess tissue is removed. The scar pattern and amount removed depend on your goals and anatomy.'],
  [/what type of incision is used/, 'A breast lift can use an incision around the areola, a vertical incision below it, or an additional incision along the breast fold. The amount of lifting needed helps determine the pattern.'],
  [/where is the fat taken from/, 'Donor fat may come from areas such as the abdomen, hips or thighs. The surgeon chooses a site based on available fat and the contour of both the donor and treatment areas.'],
  [/how does fat transfer breast augmentation work/, 'Fat is collected from a donor area and transferred to the breast to add volume. Some of the transferred fat is reabsorbed, so the final change is assessed after healing.'],
  [/liposuction a weight.loss/, 'Liposuction changes the contour of specific areas by removing fat below the skin. Weight management requires a separate approach.'],
  [/what is breast implant surgery/, 'Breast implant surgery places implants to add volume or restore breast shape. An assessment helps determine which implant, placement and incision would be appropriate.'],
  [/what type of implants are used/, 'Ask which implant materials and designs are offered, why one is appropriate for your anatomy, and what follow-up it requires. Implant choice varies by procedure.'],
  [/what is nose reshaping|same as a nose job/, 'Nose reshaping and nose job are common names for rhinoplasty. It changes the shape or size of the nose by adjusting bone, cartilage or both.'],
  [/can .*combin(?:e|ed).*with other procedures/, 'A combined plan may be appropriate when another procedure addresses a separate concern. Discuss whether the operations should be combined or staged, and how that would affect risk and recovery.'],
  [/will the results look natural/, 'Discuss the degree of change you want and what proportion fits your existing features. Anatomy, the technique and healing all influence the result.'],
];

function recovery(entry) {
  if (!Array.isArray(entry.recovery)) return entry.recovery;
  return entry.recovery.map(([stage, detail]) => `${stage}. ${detail}`).join(' ');
}

export function faqAnswer(question, entry) {
  const q = question.toLowerCase().replace(/\s+/g, ' ').replace(/[?+\s]+$/, '').trim();
  if (!entry) return beforeAfter[q];
  const direct = specific.find(([pattern]) => pattern.test(q));
  if (direct) return direct[1];
  if (/^what (is|are) (a |an )?(?!the )(?!.*(risks|treatment options|surgical techniques|different methods))/.test(q) && !/what are the/.test(q) && !/what areas/.test(q)) return entry.overview;
  if (/^who |why might i need/.test(q)) return entry.candidate || entry.assessment;
  if (/cost|price/.test(q)) return 'A quote depends on the treatment plan, facility and anaesthesia. Ask the clinic for an itemised estimate covering the procedure, follow-up and any additional charges before deciding.';
  if (/book .*consultation/.test(q)) return 'Use the Book a consultation button on this page or call Curls & Curves on +91 94802 81652. Tell the team which procedure you want to discuss.';
  if (/ana?esthesia/.test(q)) return 'The anaesthesia plan depends on the extent of treatment, your medical history and the facility. Ask your team whether local anaesthesia, sedation or general anaesthesia is appropriate and how to prepare.';
  if (/scars?|incisions?/.test(q) && !/types? of incision/.test(q)) return 'Any surgical incision can leave a scar. Ask where the planned incisions would sit, which scars may be visible and how your skin and healing history could affect them.';
  if (/return to (work|normal activities)/.test(q)) return 'Timing depends on your healing and the demands of your job or activity. Ask about restrictions on lifting, exercise and driving. ' +
    (Array.isArray(entry.recovery) ? entry.recovery[1][1] : recovery(entry));
  if (/recovery/.test(q)) return recovery(entry);
  if (/final results|see the final/.test(q)) return Array.isArray(entry.recovery) ? entry.recovery.at(-1)[1] : recovery(entry);
  if (/permanent|results last/.test(q)) return 'How long the change lasts depends on the treatment and the way you heal. Ageing, weight changes or other changes in the treated area can affect appearance over time. Ask what follow-up or maintenance applies to your plan.';
  if (/does .*take/.test(q)) return 'The time depends on the approach, the area being treated and whether other procedures are being done. Ask for an estimate that covers both procedure time and how long you will be at the facility.';
  if (/painful/.test(q)) return 'Anaesthesia helps control discomfort during the procedure. Soreness and swelling vary afterward. Ask what pain relief is planned and whom to contact if your pain increases.';
  if (/risks|side effects|procedure safe/.test(q)) return entry.risks || 'Risks depend on the procedure, your health and the site treated. Ask about bleeding, infection, scarring, healing problems and whether further treatment might be needed. Review the risks of the proposed technique before deciding.';
  if (/performed/.test(q)) return entry.overview + ' ' + (entry.process || entry.assessment);
  if (/areas|which procedures are included|types of|treatment options|techniques|different methods/.test(q)) return entry.types || entry.overview;
}
