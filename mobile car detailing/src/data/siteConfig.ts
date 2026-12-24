import { isValidTelHref, sanitizeDigits } from '../utils/validation';

const envPhoneHref = import.meta.env.VITE_CONTACT_PHONE_HREF;
const safePhoneHref =
  envPhoneHref && isValidTelHref(envPhoneHref) ? envPhoneHref : 'tel:+910000000000';

/**
 * Centralized business configuration.
 * Brand identity and contact channels are read from Vite environment variables
 * (see `.env.example`) with safe placeholder defaults so no personal contact
 * information is hardcoded in source control.
 */
export const siteConfig = {
  brand: {
    name: import.meta.env.VITE_BRAND_NAME || 'PureGloss',
    tagline: import.meta.env.VITE_BRAND_TAGLINE || 'Mobile Detailing Studio',
    city: import.meta.env.VITE_BRAND_CITY || 'Kochi & Ernakulam',
    serviceAreas: ['Kanyakumari', 'Nagercoil', 'Thuckalay', 'Marthandam', 'Kaliyakkavilai', 'Parassala'],
    rating: '5.0',
    reviewCount: '80+',
    phoneDisplay: import.meta.env.VITE_CONTACT_PHONE_DISPLAY || '+91 00000 00000',
    phoneHref: safePhoneHref,
    whatsappNumber: sanitizeDigits(import.meta.env.VITE_WHATSAPP_NUMBER || '910000000000'),
    email: import.meta.env.VITE_CONTACT_EMAIL || 'hello@example.com',
    hours: 'Mon – Sun · 7:00 AM – 8:00 PM',
  },
  partnerChemistry: [
    { name: 'CarPro', note: 'Ceramic & IronX' },
    { name: 'Koch Chemie', note: 'German Interior Care' },
    { name: 'Soft99', note: 'Hydrophobic Seals' },
    { name: 'Gtechniq', note: 'Surface Protection' },
    { name: 'pH-Neutral', note: '100% Paint Safe' },
  ],
  vehicleSizes: [
    { id: 'hatchback', label: 'Hatchback', subtitle: 'Swift, i20, Polo, Tiago' },
    { id: 'sedan', label: 'Sedan / Compact SUV', subtitle: 'City, Virtus, Creta, Nexon' },
    { id: 'suv', label: 'Full SUV / Luxury', subtitle: 'Fortuner, XUV700, BMW, Mercedes' },
  ] as const,
  packages: [
    {
      id: 'deep-clean',
      name: 'Deep Clean',
      badge: 'Essential Reset',
      popular: false,
      summary: 'Complete inside-out restoration at your doorstep with a complimentary 1-month wax shield.',
      prices: {
        hatchback: '₹1,499',
        sedan: '₹1,799',
        suv: '₹2,199',
      },
      duration: {
        hatchback: '2.5 hrs',
        sedan: '3 hrs',
        suv: '3.5 hrs',
      },
      includes: [
        'pH-neutral snow foam & two-bucket safe wash',
        'Deep alloy, caliper, tyre & wheel-arch scrub',
        'Rubber trim, emblem & tight-crevice brushing',
        'Seat shampoo/leather gentle conditioning',
        'Dashboard, console, vents & floor mat extraction',
        'Complimentary 1-month carnauba-polymer wax seal',
      ],
    },
    {
      id: 'deep-clean-plus',
      name: 'Deep Clean Plus',
      badge: 'Most Popular',
      popular: true,
      summary: 'Full interior & exterior detail paired with chemical decontamination and 1-year ceramic protection.',
      prices: {
        hatchback: '₹2,499',
        sedan: '₹2,899',
        suv: '₹3,499',
      },
      duration: {
        hatchback: '3.5 hrs',
        sedan: '4 hrs',
        suv: '4.5 hrs',
      },
      includes: [
        'Everything in Deep Clean package',
        'Iron fallout & embedded tar decontamination',
        'Clay bar treatment for glass-smooth clear coat',
        '1-Year hydrophobic SiO2 ceramic paint sealant',
        'Deep cabin steam sanitization & odour neutralizer',
        'UV matte dressing on all interior plastics & trims',
      ],
    },
    {
      id: 'interior-reset',
      name: 'Interior Reset',
      badge: 'Cabin Focused',
      popular: false,
      summary: 'Targeted cabin rejuvenation tackling spills, sticky switches, roof lining, and trapped odours.',
      prices: {
        hatchback: '₹1,199',
        sedan: '₹1,399',
        suv: '₹1,699',
      },
      duration: {
        hatchback: '2 hrs',
        sedan: '2.5 hrs',
        suv: '3 hrs',
      },
      includes: [
        'Deep vacuuming of carpets, tracks & boot',
        'Fabric stain extraction or leather pH-balanced clean',
        'Steering wheel, stalks & buckle grime removal',
        'Roof liner spot treatment & visor detailing',
        'AC vent steam sanitization & bacterial wipe-down',
        'Streak-free interior glass & mirror finish',
      ],
    },
  ],
  addOns: [
    {
      id: 'scratch-removal',
      name: 'Scratch & Swirl Correction',
      price: 'From ₹999',
      detail: 'Single-stage machine polish to restore clarity and remove light scuffs.',
    },
    {
      id: 'headlight-restoration',
      name: 'Headlight Restoration',
      price: '₹699',
      detail: 'Wet-sand, polish & UV seal for yellowed or hazy headlamp lenses.',
    },
    {
      id: 'windshield-coat',
      name: 'Rain-Repellent Glass Coat',
      price: '₹599',
      detail: 'Hydrophobic windshield seal for crisp visibility in heavy monsoon rain.',
    },
    {
      id: 'engine-bay',
      name: 'Engine Bay Detailing',
      price: '₹499',
      detail: 'Safe low-moisture degreasing and satin dressing for hoses and covers.',
    },
    {
      id: 'water-spot',
      name: 'Hard Water Spot Removal',
      price: '₹799',
      detail: 'Mineral deposit treatment for etched glass and dark paint panels.',
    },
    {
      id: 'odour-ozone',
      name: 'Cabin Odour & AC Flush',
      price: '₹649',
      detail: 'Eliminates smoke, food, or dampness odours deep inside cabin vents.',
    },
  ],
  steps: [
    {
      num: '01',
      title: 'Pick your package & slot',
      description:
        'Choose a detailing package and preferred morning or afternoon window. No advance payment required.',
    },
    {
      num: '02',
      title: 'Our mobile bay arrives',
      description:
        'A trained 2-specialist crew arrives at your home or workplace with pro tools, microfibers, and global chemistry.',
    },
    {
      num: '03',
      title: 'Inspect, love it, then pay',
      description:
        'Walk around your car under daylight with our lead detailer. Settle via UPI, card, or cash only when satisfied.',
    },
  ],
  transformations: [
    {
      id: 'exterior',
      label: 'Exterior Paint & Gloss',
      title: 'Swirl-free mirror depth & ceramic water beading',
      caption: 'Iron decontamination, clay bar smoothing, and 1-year SiO2 ceramic sealant applied right in the client’s driveway.',
      beforeImage: '/images/sedan-before.jpg',
      afterImage: '/images/hero-detail.jpg',
      beforeLabel: 'Before · Road Dust & Haze',
      afterLabel: 'After · Mirror Ceramic Gloss',
      metrics: [
        { label: 'Water Contact Angle', value: '110°' },
        { label: 'Protection', value: '12 Months' },
        { label: 'Wash Method', value: '2-Bucket Safe' },
      ],
    },
    {
      id: 'interior',
      label: 'Interior Restoration',
      title: 'Sanitized leather, spotless mats & matte trims',
      caption: 'Embedded stains, crumbs, and oils lifted from perforated leather, carpets, and vents using 140 °C dry steam.',
      beforeImage: '/images/interior-before.jpg',
      afterImage: '/images/interior-detail.jpg',
      beforeLabel: 'Before · Stains & Grime',
      afterLabel: 'After · Steam & Leather Care',
      metrics: [
        { label: 'Steam Temp', value: '140 °C' },
        { label: 'Leather Finish', value: 'Factory Matte' },
        { label: 'Drying Time', value: 'Zero Residue' },
      ],
    },
  ],
  reviews: [
    {
      name: 'Arjun Menon',
      vehicle: 'Hyundai i20 N-Line · Kakkanad',
      rating: 5,
      quote:
        'They spent nearly four hours in my apartment parking lot and cleaned inside the seat rails and AC vents—places no local wash ever touches.',
      packageTag: 'Deep Clean Plus',
    },
    {
      name: 'Sneha Nair',
      vehicle: 'Honda City ZX · Edappally',
      rating: 5,
      quote:
        'Zero hassle. I handed over the keys before a work call and walked down to a cabin that smelled fresh and felt brand new. Paid via UPI after inspecting.',
      packageTag: 'Interior Reset',
    },
    {
      name: 'Vikram Kurian',
      vehicle: 'BMW 330i · Panampilly Nagar',
      rating: 5,
      quote:
        'Finally a doorstep service that uses fresh microfiber towels per panel and proper pH-neutral foam. The 1-year ceramic sealant beads rain effortlessly.',
      packageTag: 'Deep Clean Plus',
    },
  ],
  faqs: [
    {
      q: 'Do you need water or electricity from my home?',
      a: 'We carry low-water eco-wash chemistry and cordless equipment for tight spaces, though access to a standard power socket and tap water helps us run our full high-pressure snow-foam and extraction setup. Just let us know in the booking note if you live in an apartment without tap access.',
    },
    {
      q: 'Do I have to pay anything in advance to book?',
      a: 'No advance payment is required. You book your slot, inspect the finished vehicle with our lead technician at the end of the service, and pay via UPI, card, or cash only once you are completely satisfied.',
    },
    {
      q: 'How long does a typical doorstep detailing session take?',
      a: 'Interior Reset takes around 2 to 2.5 hours, Deep Clean takes 2.5 to 3.5 hours, and Deep Clean Plus with clay decontamination and ceramic sealing takes 3.5 to 4.5 hours depending on vehicle size and condition.',
    },
    {
      q: 'Is the wash safe for matte wraps, ceramic coatings, or luxury leather?',
      a: 'Yes. We exclusively use pH-neutral shampoos, fresh high-GSM plush microfibers, and dedicated soft boar-hair brushes for emblems and leather stitching—never harsh household detergents or silicone shine sprays.',
    },
    {
      q: 'What happens if it rains on the day of my appointment?',
      a: 'If you have covered or basement parking, we can complete the full detail uninterrupted. If your bay is open-air and heavy rain hits, we reschedule your slot at zero extra cost to the earliest clear window.',
    },
  ],
};
