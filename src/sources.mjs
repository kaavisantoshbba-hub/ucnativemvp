// Approved public sources. Each fact below is written in our own words from a public page.
// `checked` is the date the page was found. The owner must open each page, confirm the fact,
// and update `checked` before submission. Anything not here cannot appear in an answer.

export const CATEGORIES = {
  ac: { label: 'AC', ucPage: 'https://www.urbancompany.com/near-me/ac-service-near-me' },
  fridge: { label: 'Refrigerator', ucPage: 'https://www.urbancompany.com/fridge-repair-near-me' },
  washing_machine: { label: 'Washing machine', ucPage: 'https://www.urbancompany.com/washing-machine-repair-near-me' },
  sofa_cleaning: { label: 'Sofa cleaning', ucPage: 'https://www.urbancompany.com/hyderabad-professional-sofa-cleaning-sarwar-nagar' },
};

export const SOURCES = [
  {
    id: 'onida-ac-not-cooling',
    category: 'ac',
    type: 'help',
    title: 'Onida: split AC not cooling properly, common problems',
    url: 'https://onida.com/blog/split-ac-not-cooling-properly-10-common-problems-diy-fixes/',
    checked: '2026-12-11',
    facts: [
      'The most common reasons a split AC does not cool are a dirty filter, a blocked outdoor unit, or a wrongly set thermostat; these can be fixed quickly.',
      'If those do not help, the cause may be low refrigerant (gas), a dirty evaporator coil or a compressor fault, which need a licensed technician.',
      'A clogged air filter is the main reason a split AC does not cool well, and the easiest to fix.',
    ],
  },
  {
    id: 'samsung-in-ac-cooling',
    category: 'ac',
    type: 'help',
    title: 'Samsung India: how to ensure optimum AC cooling',
    url: 'https://www.samsung.com/in/support/home-appliances/samsung-air-conditioner-how-to-ensure-optimum-cooling/',
    checked: '2026-12-11',
    facts: [
      'Possible causes of slow cooling include wrong cooling mode settings, dirty filters, poor installation, and an AC too small for the room.',
      'Regular servicing helps avoid cooling problems; if the problem continues, get professional help.',
    ],
  },
  {
    id: 'lg-in-ac-cooling',
    category: 'ac',
    type: 'help',
    title: 'LG India: AC not cooling help',
    url: 'https://www.lg.com/in/support/product-support/troubleshoot/help-library/cs-CT52006833-20154844353760/',
    checked: '2026-12-11',
    facts: [
      'The most frequent cause is a dirty or clogged air filter, which restricts airflow across the cooling coils.',
    ],
  },
  {
    id: 'uc-ac-repair',
    type: 'service',
    category: 'ac',
    title: 'Urban Company: AC service and repair (Kolkata, Lake Town page)',
    url: 'https://www.urbancompany.com/kolkata-ac-service-repair-lake-town',
    checked: '2026-12-11',
    facts: [
      'Common problems the AC repair service handles: water leaking, AC not turning on, little or no cooling, unwanted noise or smell.',
      'AC repair includes an inspection followed by a repair quote, and the inspection fee is adjusted in the bill if the repair is done.',
      'AC repairs come with a warranty; the period differs by city, so check your city\'s Urban Company page.',
      'The visit ends with final checks and clean-up.',
    ],
  },
  {
    id: 'uc-ac-services',
    type: 'service',
    category: 'ac',
    title: 'Urban Company: AC service near me',
    url: 'https://www.urbancompany.com/near-me/ac-service-near-me',
    checked: '2026-12-11',
    facts: [
      'Listed AC services include foam and power-jet cleaning, anti-rust deep clean, filter cleaning, vent cleaning, gas leak fixing and gas refill, and PCB repair.',
      'Booking is possible through the app or the website.',
    ],
  },
  {
    id: 'samsung-in-fridge-direct-cool',
    type: 'help',
    category: 'fridge',
    title: 'Samsung India: troubleshoot low cooling on a direct-cool refrigerator',
    url: 'https://www.samsung.com/in/support/home-appliances/how-to-troubleshoot-low-cooling-on-a-samsung-direct-cool-refrigerator/',
    checked: '2026-12-11',
    facts: [
      'Low cooling is often caused by operating conditions rather than a fault.',
      'A temperature knob set too low for hot weather may not give enough cooling.',
      'Direct-cool fridges do not defrost by themselves; ice build-up restricts airflow and reduces cooling, so regular manual defrosting matters.',
      'If cooling does not improve after the checks, internal parts may need inspection by a professional.',
    ],
  },
  {
    id: 'samsung-in-fridge-power',
    type: 'help',
    category: 'fridge',
    title: 'Samsung India: no power and no cooling on a refrigerator',
    url: 'https://www.samsung.com/in/support/home-appliances/how-to-resolve-no-power-and-no-cooling-issues-on-a-samsung-refrigerator/',
    checked: '2026-12-11',
    facts: [
      'For no power and no cooling, check external electrical factors first, such as the power socket.',
      'Do not open up or repair the fridge yourself; unauthorised repair can cause injury or damage.',
    ],
  },
  {
    id: 'lg-in-fridge-cooling',
    type: 'help',
    category: 'fridge',
    title: 'LG India: refrigerator not cooling properly',
    url: 'https://www.lg.com/in/support/product-support/troubleshoot/help-library/cs-CT52006627-20153121335264/',
    checked: '2026-12-11',
    facts: [
      'Common simple causes of poor cooling: blocked air vents, wrong temperature settings, dirty condenser coils.',
      'Filling the fridge past about 70% of its space, or a door left slightly open, reduces cooling.',
      'A worn door seal (gasket) that leaves a gap needs a service technician.',
      'A fridge placed too close to a wall can cool less well.',
      'Right after installation cooling can feel weak; it needs time to reach the set temperature.',
    ],
  },
  {
    id: 'samsung-wm-drain',
    type: 'help',
    category: 'washing_machine',
    title: 'Samsung (UAE): fixing washing machine drain issues',
    url: 'https://www.samsung.com/ae/support/home-appliances/tips-on-fixing-samsung-washing-machine-drain-issue/',
    checked: '2026-12-11',
    facts: [
      'Common causes of a washer not draining: a clogged drain hose or filter, a blocked or faulty drain pump, wrong installation, or the wrong detergent.',
      'A machine that is not level can drain poorly; the feet can be adjusted.',
      'Check the display for an error code and look it up in the user manual.',
      'An overloaded drum can affect draining.',
    ],
  },
  {
    id: 'samsung-in-wm-drain-hose',
    type: 'help',
    category: 'washing_machine',
    title: 'Samsung India: why water is not draining from the washing machine',
    url: 'https://www.samsung.com/in/support/home-appliances/why-is-water-not-draining-properly-from-the-washing-machine',
    checked: '2026-12-11',
    facts: [
      'How the drain hose is fitted affects draining; for top-load machines, joined hoses should not be longer than 3 metres in total.',
    ],
  },
  {
    id: 'uc-fridge-repair',
    type: 'service',
    category: 'fridge',
    title: 'Urban Company: fridge repair near me',
    url: 'https://www.urbancompany.com/fridge-repair-near-me',
    checked: '2026-12-11',
    facts: [
      'Fridge repair starts with a check-up visit; the visit fee is adjusted in the final repair quote if the repair is done.',
      'You can ask the professional to give you back the old part that was replaced.',
      'If the fridge is under brand warranty, say so before the professional visits.',
    ],
  },
  {
    id: 'uc-wm-repair',
    type: 'service',
    category: 'washing_machine',
    title: 'Urban Company: washing machine repair (Bangalore, HBR Layout page)',
    url: 'https://www.urbancompany.com/bangalore-washing-machine-repair-hbr-layout',
    checked: '2026-12-11',
    facts: [
      'The washing machine check-up is a complete check to find the issue before any repair, listed at about 60 minutes.',
      'A quote is shared and must be approved by the customer before the repair begins.',
    ],
  },
  {
    id: 'uc-wm-tips',
    type: 'help',
    category: 'washing_machine',
    title: 'Urban Company: washing machine repair near me',
    url: 'https://www.urbancompany.com/washing-machine-repair-near-me',
    checked: '2026-12-11',
    facts: [
      'Before calling for repair, you can empty all objects out of the drum and filter and run the machine again.',
    ],
  },
  {
    id: 'uc-sofa-cleaning',
    type: 'service',
    category: 'sofa_cleaning',
    title: 'Urban Company: sofa and carpet cleaning (Hyderabad page)',
    url: 'https://www.urbancompany.com/hyderabad-professional-sofa-cleaning-sarwar-nagar',
    checked: '2026-12-11',
    facts: [
      'Sofa cleaning includes dry vacuuming of the front and back of the sofa to remove dust.',
      'Fabric sofas get wet shampooing with a professional cleaning solution, then wet vacuuming to remove dirty water.',
      'The sofa is wiped and sanitised with a microfibre cloth; leather sofas get a leather polish.',
      'After cleaning, the sofa needs about 3 to 4 hours to dry before use.',
      'Point out the stains and spots you want the cleaner to focus on before work starts.',
    ],
  },
];

export const sourceById = Object.fromEntries(SOURCES.map(s => [s.id, s]));

export function sourcesForPrompt() {
  return SOURCES.map(s => ({ id: s.id, category: s.category, type: s.type, facts: s.facts }));
}

// What Urban Company publicly says the customer gets, per service. Written by code, never by the AI.
export const UC_PROMISES = {
  ac: [
    ['An inspection first, then a repair quote before any work.', 'uc-ac-repair'],
    ['The inspection fee is adjusted in the bill if you go ahead with the repair.', 'uc-ac-repair'],
    ["Repairs come with a warranty; check the period for your city on Urban Company's page.", 'uc-ac-repair'],
    ['The visit ends with final checks and clean-up.', 'uc-ac-repair'],
  ],
  fridge: [
    ['A check-up visit first; the visit fee is adjusted in the repair quote if you go ahead.', 'uc-fridge-repair'],
    ['You can ask for the old part back if one is replaced.', 'uc-fridge-repair'],
    ['If the fridge is under brand warranty, you can say so before the visit.', 'uc-fridge-repair'],
  ],
  washing_machine: [
    ['A complete check-up to find the issue before any repair.', 'uc-wm-repair'],
    ['A quote you approve before the repair begins.', 'uc-wm-repair'],
  ],
  sofa_cleaning: [
    ['Dry vacuuming, then shampooing and wet vacuuming for fabric sofas.', 'uc-sofa-cleaning'],
    ['You can point out the stains to focus on before they start.', 'uc-sofa-cleaning'],
    ['You are told to allow about 3 to 4 hours for the sofa to dry.', 'uc-sofa-cleaning'],
  ],
};
