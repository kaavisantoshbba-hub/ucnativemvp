// Real "starts at" prices copied by hand from Urban Company's public pages. Shown by code only, never written by the AI.
// Prices differ by city and change during sales, so every list says which page and date it came from.

export const PRICES = {
  ac: {
    page: 'https://www.urbancompany.com/near-me/ac-service-near-me', where: "UC's AC 'near me' page (city not stated)", checked: '2026-12-11',
    items: [
      { name: 'AC repair', price: 'Starts at ₹315', tags: ['repair', 'cooling', 'not cooling', 'noise', 'leak', 'water'] },
      { name: 'Foam-jet AC service', price: 'Starts at ₹625', tags: ['service', 'clean', 'cleaning'] },
      { name: 'Gas refill and check-up', price: '₹3,000 · 2 hrs 30 mins', tags: ['gas', 'refill'] },
      { name: 'AC installation', price: 'Starts at ₹1,360', tags: ['install'] },
    ],
  },
  fridge: {
    page: 'https://www.urbancompany.com/fridge-repair-near-me', where: "UC's fridge repair 'near me' page (city not stated)", checked: '2026-12-12',
    items: [{ name: 'Refrigerator check-up', price: 'Starts at ₹199 · 60 mins', tags: ['repair', 'check', 'cooling', 'ice', 'seal'] }],
  },
  washing_machine: {
    page: 'https://www.urbancompany.com/washing-machine-repair-near-me', where: "UC's washing machine 'near me' page (city not stated)", checked: '2026-12-05',
    items: [
      { name: 'Washing machine check-up', price: 'Starts at ₹199 · 60 mins', tags: ['repair', 'drain', 'noise', 'spin', 'check'] },
      { name: 'Washing machine jet service', price: 'Starts at ₹1,149 · 1 hr 30 mins', tags: ['service', 'clean', 'drum', 'smell'] },
      { name: 'Washing machine installation', price: 'Starts at ₹399', tags: ['install'] },
    ],
  },
  sofa_cleaning: {
    page: 'https://www.urbancompany.com/hyderabad-professional-sofa-cleaning-sarwar-nagar', where: "UC's Hyderabad sofa cleaning page", checked: '2026-12-12',
    items: [
      { name: 'Sofa cleaning', price: 'Starts at ₹669 · 40 mins', tags: ['sofa', 'stain', 'clean'] },
      { name: 'Carpet cleaning', price: 'Starts at ₹399', tags: ['carpet'] },
      { name: 'Mattress cleaning', price: 'Starts at ₹449', tags: ['mattress'] },
    ],
  },
  nails: {
    page: 'https://www.urbancompany.com/hyderabad-salon-nails', where: "UC's Hyderabad nail studio page", checked: '2026-12-11',
    items: [
      { name: 'Gel nail extensions, both hands', price: 'Starts at ₹1,399', tags: ['extension'] },
      { name: 'Gel extensions or overlays removal', price: 'Starts at ₹499', tags: ['removal', 'remove'] },
      { name: 'Package: gel extensions with removal', price: 'Starts at ₹1,699', tags: ['extension', 'removal', 'package'] },
      { name: 'Long-lasting gel polish, both hands', price: 'Starts at ₹599', tags: ['polish', 'gel'] },
      { name: 'Extensions refill', price: 'Starts at ₹999', tags: ['refill'] },
      { name: 'Extension repair, per tip', price: '₹99 · 15 mins', tags: ['repair', 'broken', 'tip'] },
    ],
  },
  salon: {
    page: 'https://www.urbancompany.com/bangalore-salon-at-home', where: "UC's Bangalore salon at home page", checked: '2026-12-11',
    items: [
      { name: 'Full legs waxing', price: 'Starts at ₹519', tags: ['wax', 'legs'] },
      { name: 'Half legs waxing', price: 'Starts at ₹309', tags: ['wax', 'legs'] },
      { name: 'Full arms incl. underarms', price: 'Starts at ₹429', tags: ['wax', 'arms', 'underarm'] },
      { name: 'Threading', price: 'Starts at ₹49', tags: ['thread', 'eyebrow', 'upper lip'] },
      { name: 'Power glow cleanup', price: '₹699 · 50 mins', tags: ['cleanup', 'face', 'skin'] },
      { name: 'Korean glass hydration facial', price: '₹1,749 · 1 hr 20 mins', tags: ['facial', 'face', 'skin'] },
    ],
  },
};

// Pick the price lines that match the question; fall back to the first three.
export function pricesFor(cat, text = '') {
  const p = PRICES[cat]; if (!p) return null;
  const t = text.toLowerCase();
  const hits = p.items.filter(i => i.tags.some(tag => t.includes(tag)));
  const items = (hits.length ? hits : p.items).slice(0, 3).map(({ name, price }) => ({ name, price }));
  return { items, page: p.page, where: p.where, checked: p.checked, all: p.items.length > items.length };
}
