import type { TrackedVegetable } from '../types/dashboard';

export type NilgirisElevationZone =
  | 'High Altitude (>1,800m · Ooty / Doddabetta)'
  | 'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)'
  | 'Lower Hills (<1,200m · Gudalur / Pandalur)';

export interface CropGuidanceEntry {
  crop: TrackedVegetable;
  recommendedMonths: number[]; // 1-12
  sowingLabel: string;
  suitableZones: NilgirisElevationZone[];
  durationDaysMin: number;
  durationDaysMax: number;
  durationLabel: string;
  soilSuitability: string;
  weatherSuitability: string;
  reasonForRecommendation: string;
  notRecommendedReason: string;
  referenceSource: string;
  needsLocalVerification: boolean;
  verificationNote?: string;
}

export const NILGIRIS_ZONES: NilgirisElevationZone[] = [
  'High Altitude (>1,800m · Ooty / Doddabetta)',
  'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
  'Lower Hills (<1,200m · Gudalur / Pandalur)',
];

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function getSeasonLabelForMonth(month: number): string {
  if (month >= 3 && month <= 5) return 'Summer / Irrigated Season (March – May)';
  if (month >= 6 && month <= 9) return 'South-West Monsoon Season (June – September)';
  if (month >= 10 && month <= 12) return 'North-East Monsoon / Main Autumn (October – December)';
  return 'Winter / Dry Cool Season (January – February)';
}

export function computeExpectedHarvestWindow(
  sowingMonth: number,
  minDays: number,
  maxDays: number,
): string {
  const startMonthOffset = Math.floor(minDays / 30);
  const endMonthOffset = Math.ceil(maxDays / 30);
  const startIdx = (sowingMonth - 1 + startMonthOffset) % 12;
  const endIdx = (sowingMonth - 1 + endMonthOffset) % 12;
  if (startIdx === endIdx) {
    return `${MONTH_NAMES[startIdx]} (estimate)`;
  }
  return `${MONTH_NAMES[startIdx]} – ${MONTH_NAMES[endIdx]} (estimate)`;
}

// Grounded in TNAU High-Altitude Cropping Pattern, Tamil Nadu Soil Classification (Lateritic Soil),
// and Nilgiris Horticulture Department elevation-based crop calendars.
export const NILGIRIS_CROP_GUIDANCE: CropGuidanceEntry[] = [
  {
    crop: 'Potato',
    recommendedMonths: [3, 4, 8, 9, 10, 11],
    sowingLabel: 'March – April (Irrigated) & August – November (Main/Rainfed)',
    suitableZones: [
      'High Altitude (>1,800m · Ooty / Doddabetta)',
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
    ],
    durationDaysMin: 90,
    durationDaysMax: 120,
    durationLabel: 'Approximately 90–120 days (variety dependent)',
    soilSuitability: 'Deep, friable, well-drained lateritic loam (pH 4.8–5.8) free of waterlogging.',
    weatherSuitability: 'Cool highland temperatures (12°C–22°C); avoid severe Dec–Jan frost pockets and peak waterlogged monsoon.',
    reasonForRecommendation:
      'TNAU and Nilgiris Horticulture identify irrigated spring (Mar–Apr) and autumn/NE monsoon transitions (Aug–Nov) as optimal for tuber bulking in Ooty and Coonoor lateritic slopes.',
    notRecommendedReason:
      'Peak frost in Jan–Feb or heavy continuous downpours in June–July increase late blight and tuber rot risk.',
    referenceSource: 'TNAU High-Altitude Cropping Pattern & Nilgiris Horticulture Dept.',
    needsLocalVerification: false,
  },
  {
    crop: 'Cabbage',
    recommendedMonths: [2, 3, 4, 7, 8, 9, 10],
    sowingLabel: 'February – April & July – October',
    suitableZones: [
      'High Altitude (>1,800m · Ooty / Doddabetta)',
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
    ],
    durationDaysMin: 85,
    durationDaysMax: 110,
    durationLabel: 'Approximately 85–110 days from transplanting',
    soilSuitability: 'Well-drained fertile lateritic clay-loam enriched with organic compost (pH 5.5–6.5).',
    weatherSuitability: 'Thrives in cool humid conditions (13°C–21°C) required for compact head formation.',
    reasonForRecommendation:
      'Cool Nilgiris day-night temperature gradients during spring and post-monsoon promote firm, crack-free heads with lower diamondback moth pressure.',
    notRecommendedReason:
      'Heavy June storms damage young transplants; dry May heat without irrigation reduces head compactness.',
    referenceSource: 'TNAU Horticultural Crop Guide (Hill Zone)',
    needsLocalVerification: false,
  },
  {
    crop: 'Carrot',
    recommendedMonths: [1, 2, 3, 4, 8, 9, 10, 11],
    sowingLabel: 'January – April & August – November',
    suitableZones: [
      'High Altitude (>1,800m · Ooty / Doddabetta)',
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
    ],
    durationDaysMin: 80,
    durationDaysMax: 100,
    durationLabel: 'Approximately 80–100 days (depending on Nantes/Kuroda variety)',
    soilSuitability: 'Deep, stone-free, loose sandy-lateritic loam (pH 5.5–6.5) for straight root development.',
    weatherSuitability: 'Best root colour and sweetness develop between 15°C and 20°C with steady moisture.',
    reasonForRecommendation:
      'Ooty and Ketty valley slopes support crisp temperate carrot varieties across winter-spring and autumn beds when drainage is well-managed.',
    notRecommendedReason:
      'Torrential South-West monsoon rains (Jun–Jul) cause root forking, splitting, and foliar Alternaria blight.',
    referenceSource: 'Nilgiris Horticulture Department & TNAU Hill Vegetables',
    needsLocalVerification: false,
  },
  {
    crop: 'Garlic',
    recommendedMonths: [4, 5, 9, 10, 11],
    sowingLabel: 'April – May (Irrigated) & September – November (Main)',
    suitableZones: [
      'High Altitude (>1,800m · Ooty / Doddabetta)',
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
    ],
    durationDaysMin: 120,
    durationDaysMax: 150,
    durationLabel: 'Approximately 120–150 days (Ooty local / Singapore varieties)',
    soilSuitability: 'Well-drained friable lateritic soil rich in humus (pH 5.5–6.5); avoids compacted clay.',
    weatherSuitability: 'Cool vegetative start followed by relatively drier days at bulb curing.',
    reasonForRecommendation:
      'Traditional Nilgiris GI-zone garlic thrives when planted ahead of cool dry curing windows, ensuring tight cloves and high pungency.',
    notRecommendedReason:
      'Planting into waterlogged monsoon months causes basal rot and poor bulb curing.',
    referenceSource: 'TNAU High-Altitude Cropping Pattern (Nilgiris Garlic)',
    needsLocalVerification: false,
  },
  {
    crop: 'Beans',
    recommendedMonths: [2, 3, 4, 5, 8, 9, 10],
    sowingLabel: 'February – May & August – October',
    suitableZones: [
      'High Altitude (>1,800m · Ooty / Doddabetta)',
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
      'Lower Hills (<1,200m · Gudalur / Pandalur)',
    ],
    durationDaysMin: 55,
    durationDaysMax: 75,
    durationLabel: 'Approximately 55–75 days (bush vs. pole French bean varieties)',
    soilSuitability: 'Well-drained lateritic loam (pH 5.5–6.5); sensitive to standing water.',
    weatherSuitability: 'Optimal pod set at 15°C–24°C; frost and heavy winds drop blossoms.',
    reasonForRecommendation:
      'Short-duration French beans fit smoothly between longer potato/cabbage cycles across Nilgiris terraces outside severe frost and peak monsoon.',
    notRecommendedReason:
      'December–January frost in high-altitude blocks damages tender seedlings and flowers.',
    referenceSource: 'TNAU & Nilgiris Horticulture Cropping Calendar',
    needsLocalVerification: false,
  },
  {
    crop: 'Beetroot',
    recommendedMonths: [2, 3, 4, 8, 9, 10, 11],
    sowingLabel: 'February – April & August – November',
    suitableZones: [
      'High Altitude (>1,800m · Ooty / Doddabetta)',
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
    ],
    durationDaysMin: 70,
    durationDaysMax: 90,
    durationLabel: 'Approximately 70–90 days',
    soilSuitability: 'Deep, well-worked lateritic loam with balanced lime/organic matter (pH 5.8–6.8 preferred).',
    weatherSuitability: 'Cool conditions (14°C–22°C) yield uniform deep-red roots with higher sugar content.',
    reasonForRecommendation:
      'Performs reliably on Nilgiris terraced beds during spring and autumn, especially where acidic lateritic soils are lightly limed.',
    notRecommendedReason:
      'Excessive monsoon moisture encourages damping-off and Cercospora leaf spot.',
    referenceSource: 'TNAU Hill Zone Vegetable Cultivation Guide',
    needsLocalVerification: false,
  },
  {
    crop: 'Broccoli',
    recommendedMonths: [2, 3, 8, 9, 10],
    sowingLabel: 'February – March & August – October',
    suitableZones: [
      'High Altitude (>1,800m · Ooty / Doddabetta)',
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
    ],
    durationDaysMin: 75,
    durationDaysMax: 95,
    durationLabel: 'Approximately 75–95 days (hybrid dependent)',
    soilSuitability: 'Well-drained, boron-sufficient organic lateritic loam (pH 5.8–6.5).',
    weatherSuitability: 'Requires cool temperatures (12°C–20°C) for tight floret formation; high heat causes bolting.',
    reasonForRecommendation:
      'Cool Nilgiris upper and mid elevations match broccoli vernalization needs during mild spring and autumn windows.',
    notRecommendedReason:
      'Warm lower-hill temperatures or heavy rains reduce floret density and trigger hollow stem.',
    referenceSource: 'Nilgiris Horticulture Extension Advisory',
    needsLocalVerification: true,
    verificationNote: 'Needs local verification: confirm hybrid suitability and boron micronutrient status with your block horticulture officer.',
  },
  {
    crop: 'Peas',
    recommendedMonths: [8, 9, 10, 11, 2],
    sowingLabel: 'August – November & February (Cool Windows)',
    suitableZones: [
      'High Altitude (>1,800m · Ooty / Doddabetta)',
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
    ],
    durationDaysMin: 70,
    durationDaysMax: 90,
    durationLabel: 'Approximately 70–90 days',
    soilSuitability: 'Well-drained lateritic clay-loam (pH 5.8–6.8) with Rhizobium inoculation.',
    weatherSuitability: 'Cool dry-to-moderate humidity (10°C–18°C); high temperatures sharply reduce pod fill.',
    reasonForRecommendation:
      'Garden peas thrive in cool post-monsoon Nilgiris slopes where moderate temperatures support sweet pod filling.',
    notRecommendedReason:
      'Warm summer months (Apr–May) and heavy monsoon rains (Jun–Jul) trigger powdery mildew and poor flowering.',
    referenceSource: 'TNAU High-Altitude Cropping Pattern',
    needsLocalVerification: false,
  },
  {
    crop: 'Radish',
    recommendedMonths: [1, 2, 3, 4, 8, 9, 10, 11, 12],
    sowingLabel: 'Year-round except peak heavy monsoon (Best: Aug–Apr)',
    suitableZones: [
      'High Altitude (>1,800m · Ooty / Doddabetta)',
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
      'Lower Hills (<1,200m · Gudalur / Pandalur)',
    ],
    durationDaysMin: 35,
    durationDaysMax: 50,
    durationLabel: 'Approximately 35–50 days (quick catch crop)',
    soilSuitability: 'Loose, friable, well-drained lateritic sandy-loam (pH 5.5–6.8).',
    weatherSuitability: 'Adaptable across cool-to-mild hill temperatures (12°C–24°C).',
    reasonForRecommendation:
      'Fast-maturing intercrop/catch crop for Nilgiris terraces outside peak June–July downpours, providing quick farmer cashflow.',
    notRecommendedReason:
      'Peak monsoon waterlogging (Jun–Jul) causes soft rot and poor root shape.',
    referenceSource: 'TNAU Vegetable Cropping Guide',
    needsLocalVerification: false,
  },
  {
    crop: 'Chow Chow',
    recommendedMonths: [4, 5, 6, 7],
    sowingLabel: 'April – July (Pre-monsoon & Early Monsoon)',
    suitableZones: [
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
      'Lower Hills (<1,200m · Gudalur / Pandalur)',
    ],
    durationDaysMin: 120,
    durationDaysMax: 150,
    durationLabel: 'Approximately 120–150 days to first harvest (perennial vine)',
    soilSuitability: 'Rich, deep, well-drained lateritic soil along trellised slopes (pH 5.5–6.5).',
    weatherSuitability: 'Thrives in humid mid-elevation hill climate (15°C–25°C) with good rainfall; frost intolerant.',
    reasonForRecommendation:
      'Coonoor, Kotagiri, and Kothagiri-slope trellises support vigorous Chow Chow vines planted with pre-monsoon and early monsoon moisture.',
    notRecommendedReason:
      'High-altitude winter frost (>1,800m Dec–Jan) kills tender vines; needs frost-free mid/lower elevations.',
    referenceSource: 'Nilgiris Horticulture Department (Mid-Elevation Crops)',
    needsLocalVerification: false,
  },
  {
    crop: 'Tomato',
    recommendedMonths: [1, 2, 3, 4, 8, 9],
    sowingLabel: 'January – April & August – September (Mid/Lower Hills)',
    suitableZones: [
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
      'Lower Hills (<1,200m · Gudalur / Pandalur)',
    ],
    durationDaysMin: 95,
    durationDaysMax: 120,
    durationLabel: 'Approximately 95–120 days (nursery + field harvest)',
    soilSuitability: 'Well-drained lateritic loam (pH 5.5–6.8) with raised beds to prevent bacterial wilt.',
    weatherSuitability: 'Moderate warm hill days (18°C–26°C); frost-free locations only.',
    reasonForRecommendation:
      'Mid and lower Nilgiris slopes (Coonoor foothills & Gudalur) provide frost-free warmth for tomato fruit set outside peak monsoon blight.',
    notRecommendedReason:
      'Upper frost-prone Ooty peaks (>1,800m) and heavy June–July rains cause severe late blight and frost injury.',
    referenceSource: 'TNAU & Nilgiris Horticulture Elevation Advisory',
    needsLocalVerification: true,
    verificationNote: 'Needs local verification: open-field cultivation is unsuitable above 1,800m in winter; polyhouse or mid/lower hills recommended.',
  },
  {
    crop: 'Cucumber',
    recommendedMonths: [2, 3, 4, 5, 9],
    sowingLabel: 'February – May & September (Lower/Mid Hills or Protected)',
    suitableZones: [
      'Mid Altitude (1,200–1,800m · Coonoor / Kotagiri)',
      'Lower Hills (<1,200m · Gudalur / Pandalur)',
    ],
    durationDaysMin: 50,
    durationDaysMax: 65,
    durationLabel: 'Approximately 50–65 days',
    soilSuitability: 'Well-drained sandy-lateritic loam enriched with farmyard manure (pH 5.5–6.8).',
    weatherSuitability: 'Warm frost-free climate (18°C–28°C) with good sunlight; sensitive to cold mist.',
    reasonForRecommendation:
      'Warm spring/early-summer windows in lower and mid Nilgiris zones (Gudalur & lower Coonoor) support fast cucurbit vine growth.',
    notRecommendedReason:
      'High-altitude cool mist (<15°C) and monsoon humidity retard pollination and trigger downy mildew.',
    referenceSource: 'TNAU Horticultural Guide & Nilgiris Block Advisories',
    needsLocalVerification: true,
    verificationNote: 'Needs local verification: recommended mainly for Gudalur / lower elevations or protected polyhouse cultivation in upper Nilgiris.',
  },
];
