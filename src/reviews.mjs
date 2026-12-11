// SAMPLE local reviews for the prototype. Written for the demo, NOT real Urban Company reviews or people.
// In a real build these would be Urban Company's own reviews, grouped by area. No names, no flat numbers.
// Photos are illustrations (drawn by code), never real photos.

export const CITY = 'Hyderabad';
export const AREAS = ['Kondapur', 'Madhapur'];
export const AREA_MIN = 10; // an area is used only with at least this many reviews, so no one is identifiable

const R = (id, cat, area, city, rating, month, text, photo = null) => ({ id, cat, area, city, rating, month, text, photo });

export const REVIEWS = [
  // ---------- AC (rich in Kondapur) ----------
  R('ac1', 'ac', 'Kondapur', CITY, 5, 'Nov 2026', 'Came on time, cleaned the filter first and showed me the dirt before talking about gas. Cooling was fine after.', 'filter'),
  R('ac2', 'ac', 'Kondapur', CITY, 5, 'Nov 2026', 'Explained the quote before starting any repair. No surprise at the end.'),
  R('ac3', 'ac', 'Kondapur', CITY, 4, 'Oct 2026', 'Good work on the indoor unit. Arrived 20 minutes late but called ahead.', 'fins'),
  R('ac4', 'ac', 'Kondapur', CITY, 5, 'Oct 2026', 'Covered the wall and floor before the jet wash. Left the place clean.'),
  R('ac5', 'ac', 'Kondapur', CITY, 3, 'Oct 2026', 'Work was okay but he asked me to book him directly next time instead of through the app. Felt uncomfortable.'),
  R('ac6', 'ac', 'Kondapur', CITY, 5, 'Sep 2026', 'Checked the outdoor unit and the filter, said no gas needed. Honest.'),
  R('ac7', 'ac', 'Kondapur', CITY, 2, 'Sep 2026', 'Cooling dropped again after a week. Had to raise a complaint, they sent someone again.'),
  R('ac8', 'ac', 'Kondapur', CITY, 5, 'Aug 2026', 'Polite, wore a mask and shoe covers, finished in an hour.'),
  R('ac9', 'ac', 'Kondapur', CITY, 4, 'Aug 2026', 'Good service. Gas refill was suggested and the reading was shown to me first.'),
  R('ac10', 'ac', 'Kondapur', CITY, 5, 'Jul 2026', 'Water was dripping from the indoor unit. He cleared the drain pipe, no part needed.'),
  R('ac11', 'ac', 'Kondapur', CITY, 4, 'Jul 2026', 'Fine work, but the slot was moved once by the app.'),
  R('ac12', 'ac', 'Madhapur', CITY, 5, 'Nov 2026', 'Quick and clean foam-jet service.'),
  R('ac13', 'ac', 'Madhapur', CITY, 3, 'Oct 2026', 'Okay service, rushed a bit.'),

  // ---------- Fridge (few in Kondapur, more across the city) ----------
  R('fr1', 'fridge', 'Kondapur', CITY, 5, 'Nov 2026', 'Asked when I last defrosted it before touching anything. Fixed without a part.', 'ice'),
  R('fr2', 'fridge', 'Kondapur', CITY, 4, 'Sep 2026', 'Replaced the door seal and gave me the old one back.', 'seal'),
  R('fr3', 'fridge', 'Kondapur', CITY, 2, 'Aug 2026', 'Took two visits to find the problem.'),
  R('fr4', 'fridge', 'Madhapur', CITY, 5, 'Nov 2026', 'Explained the quote clearly before replacing the relay.'),
  R('fr5', 'fridge', 'Gachibowli', CITY, 5, 'Nov 2026', 'On time and patient. Showed me how to set the knob for summer.'),
  R('fr6', 'fridge', 'Kukatpally', CITY, 4, 'Oct 2026', 'Good work, a little expensive for the part.'),
  R('fr7', 'fridge', 'Gachibowli', CITY, 3, 'Oct 2026', 'Fixed it, but did not explain much.'),
  R('fr8', 'fridge', 'Miyapur', CITY, 5, 'Oct 2026', 'Ice build-up was the issue, he defrosted and cleaned the vent.', 'ice'),
  R('fr9', 'fridge', 'Kukatpally', CITY, 5, 'Sep 2026', 'Clear about the warranty on the part.'),
  R('fr10', 'fridge', 'Madhapur', CITY, 1, 'Sep 2026', 'Professional did not turn up, rescheduled by the app.'),
  R('fr11', 'fridge', 'Miyapur', CITY, 4, 'Aug 2026', 'Good, cleaned up after the work.'),

  // ---------- Washing machine (few nearby) ----------
  R('wm1', 'washing_machine', 'Kondapur', CITY, 5, 'Nov 2026', 'Cleaned the drain filter first, found a coin. No part needed.', 'drainfilter'),
  R('wm2', 'washing_machine', 'Kondapur', CITY, 3, 'Oct 2026', 'Fixed the drain but left water on the bathroom floor.'),
  R('wm3', 'washing_machine', 'Madhapur', CITY, 5, 'Nov 2026', 'Shared the quote and waited for my approval before the repair.'),
  R('wm4', 'washing_machine', 'Gachibowli', CITY, 4, 'Oct 2026', 'Drum clean made the smell go away.', 'drum'),
  R('wm5', 'washing_machine', 'Kukatpally', CITY, 5, 'Oct 2026', 'On time, explained the error code.'),
  R('wm6', 'washing_machine', 'Miyapur', CITY, 2, 'Sep 2026', 'Noise came back after a few days.'),
  R('wm7', 'washing_machine', 'Gachibowli', CITY, 5, 'Sep 2026', 'Checked the hose and the filter before suggesting any part.'),
  R('wm8', 'washing_machine', 'Kukatpally', CITY, 4, 'Aug 2026', 'Good work, came a bit late.'),
  R('wm9', 'washing_machine', 'Madhapur', CITY, 5, 'Aug 2026', 'Polite and quick.'),
  R('wm10', 'washing_machine', 'Miyapur', CITY, 4, 'Jul 2026', 'Installed it properly and tested a full cycle.'),

  // ---------- Sofa cleaning (few nearby) ----------
  R('sf1', 'sofa_cleaning', 'Kondapur', CITY, 5, 'Nov 2026', 'Asked which stains to focus on. Coffee stain mostly gone.', 'stain'),
  R('sf2', 'sofa_cleaning', 'Kondapur', CITY, 3, 'Oct 2026', 'Took longer to dry than they said, could not use it that evening.'),
  R('sf3', 'sofa_cleaning', 'Madhapur', CITY, 5, 'Nov 2026', 'Sofa smells fresh, cushions look new.', 'cushion'),
  R('sf4', 'sofa_cleaning', 'Gachibowli', CITY, 4, 'Oct 2026', 'Good job, an old ink mark stayed.'),
  R('sf5', 'sofa_cleaning', 'Kukatpally', CITY, 5, 'Oct 2026', 'Covered the floor, very neat.'),
  R('sf6', 'sofa_cleaning', 'Miyapur', CITY, 4, 'Sep 2026', 'Vacuumed under the cushions too.'),
  R('sf7', 'sofa_cleaning', 'Gachibowli', CITY, 2, 'Sep 2026', 'Machine was loud and the stain came back after drying.'),
  R('sf8', 'sofa_cleaning', 'Kukatpally', CITY, 5, 'Aug 2026', 'On time, polite, told me to keep the fan on for drying.'),
  R('sf9', 'sofa_cleaning', 'Madhapur', CITY, 5, 'Aug 2026', 'Leather sofa got polished as well.'),
  R('sf10', 'sofa_cleaning', 'Miyapur', CITY, 4, 'Jul 2026', 'Fine work.'),

  // ---------- Nails (rich in Kondapur) ----------
  R('nl1', 'nails', 'Kondapur', CITY, 5, 'Nov 2026', 'First time getting extensions. She explained the shapes and the lengths before starting. Lasted nearly 3 weeks.', 'nails'),
  R('nl2', 'nails', 'Kondapur', CITY, 5, 'Nov 2026', 'Very neat work, on time, cleaned the table after.', 'nails'),
  R('nl3', 'nails', 'Kondapur', CITY, 3, 'Nov 2026', 'Did not know removal of my old set was separate. Ask before you book.'),
  R('nl4', 'nails', 'Kondapur', CITY, 4, 'Oct 2026', 'Took longer than expected, about 3 hours with removal. Result was good.'),
  R('nl5', 'nails', 'Kondapur', CITY, 5, 'Oct 2026', 'Gentle during removal, used a machine, no pain.'),
  R('nl6', 'nails', 'Kondapur', CITY, 2, 'Oct 2026', 'Two tips broke within a week. Repair was quick though.'),
  R('nl7', 'nails', 'Kondapur', CITY, 5, 'Sep 2026', 'Gel polish did not chip for three weeks.', 'nails'),
  R('nl8', 'nails', 'Kondapur', CITY, 4, 'Sep 2026', 'Good colours, she brought many options.'),
  R('nl9', 'nails', 'Kondapur', CITY, 5, 'Aug 2026', 'Felt safe and comfortable at home, very professional.'),
  R('nl10', 'nails', 'Kondapur', CITY, 3, 'Aug 2026', 'Artist was rushed and the shape was uneven on one hand.'),
  R('nl11', 'nails', 'Kondapur', CITY, 5, 'Jul 2026', 'Refill was easy and quick.'),
  R('nl12', 'nails', 'Madhapur', CITY, 5, 'Nov 2026', 'Loved the overlays for my brittle nails.'),

  // ---------- Salon (rich in Kondapur) ----------
  R('sl1', 'salon', 'Kondapur', CITY, 5, 'Nov 2026', 'Opened a fresh wax stick every time, very hygienic.'),
  R('sl2', 'salon', 'Kondapur', CITY, 5, 'Nov 2026', 'Told her I was pregnant, she used hard wax and was careful.'),
  R('sl3', 'salon', 'Kondapur', CITY, 4, 'Nov 2026', 'Good threading, eyebrows came out even.', 'brows'),
  R('sl4', 'salon', 'Kondapur', CITY, 3, 'Oct 2026', 'Full legs did not include bikini line, I thought it would. Check what is covered.'),
  R('sl5', 'salon', 'Kondapur', CITY, 5, 'Oct 2026', 'On time, set up a clean sheet and took all the waste with her.'),
  R('sl6', 'salon', 'Kondapur', CITY, 2, 'Oct 2026', 'Slight redness after waxing, the beautician did not ask about my skin first.'),
  R('sl7', 'salon', 'Kondapur', CITY, 5, 'Sep 2026', 'Facial was relaxing, she asked about my skin type before choosing products.'),
  R('sl8', 'salon', 'Kondapur', CITY, 4, 'Sep 2026', 'Cleanup was good, a little rushed at the end.'),
  R('sl9', 'salon', 'Kondapur', CITY, 5, 'Aug 2026', 'Felt comfortable at home, polite and quiet.'),
  R('sl10', 'salon', 'Kondapur', CITY, 5, 'Aug 2026', 'I used my own wax and told them before booking, no issue.'),
  R('sl11', 'salon', 'Kondapur', CITY, 4, 'Jul 2026', 'Good service, came 15 minutes late.'),
  R('sl12', 'salon', 'Madhapur', CITY, 5, 'Nov 2026', 'Neat threading and waxing.', 'brows'),
];

// The ladder: your area (if enough reviews) -> your city -> everywhere. Code decides, the AI only reads the pool.
export function reviewPool(cat, area = 'Kondapur') {
  const all = REVIEWS.filter(r => r.cat === cat);
  const near = all.filter(r => r.area === area);
  if (near.length >= AREA_MIN) return { scope: 'area', label: `${near.length} reviews near you · ${area}`, reviews: near, area };
  const city = all.filter(r => r.city === CITY);
  if (city.length >= AREA_MIN) return { scope: 'city', label: `Only ${near.length} near you, so using ${city.length} reviews across ${CITY}`, reviews: city, area };
  if (all.length) return { scope: 'all', label: `Using all ${all.length} reviews for this service`, reviews: all, area };
  return { scope: 'none', label: 'No reviews for this service yet', reviews: [], area };
}
export const reviewById = Object.fromEntries(REVIEWS.map(r => [r.id, r]));
