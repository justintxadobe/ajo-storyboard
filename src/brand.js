const BRANDS_KEY = 'ajo_brands';
const ACTIVE_KEY = 'ajo_active_brand';

export const DEFAULT_BRAND = {
  key: 'luma',
  name: 'Luma',
  subtitle: 'Omni-Channel Orchestration & Execution — Luma',
  productName: 'Journey Optimizer',
  customerName: 'Sarah Miller',
  customerEmail: 'smiller@email.com',
  customerMemberId: '#LU47829',
  customerAge: '34',
  customerLocation: 'Austin, TX',
  customerAffinity: 'Womens Yoga & Running',
  profileText: 'For Sarah Miller that profile holds identity attributes — email, member ID, age, location, affinity.',
  eventsText: 'It streams in behavioral Experience Events — purchases, app launches, push notification opens, product views, and in-app message views.',
  eventsLines: ['Purchase', 'App Launch', 'Push Notification Open', 'Product View', 'In-App Message View'],
  segmentationText: 'Those signals resolve into segments — Luma Rewards member, high activewear propensity, womens running affinity, active in the last 7 days.',
  segmentLines: ['Luma Rewards Member', 'High Propensity: Activewear', 'Affinity Womens Running', 'Active Last 7 Days'],
  sourcesText: 'The raw signal comes from everywhere Luma operates — SDKs, cloud apps, 3rd-party, enterprise systems and the ETL ecosystem.',
  customActionText: "It can also fire custom actions to external systems, like Luma's loyalty platform.",
  customActionSystem: 'Loyalty System',
  eventExampleLines: ['Purchase', 'App Launch', 'Product View', 'Store Arrival', 'CC Apply'],
  scheduledBatchLines: ['Friday at 10am', 'Cardholders'],
  segmentExitLines: ['Active Shopper (Exit)'],
  audiencePill: '[Luma Rewards members]',
  audiencePill2: "[viewed Women's Activewear]",
  journeyPill: '[Luma Rewards members]',
};

export function loadBrands() {
  try { return JSON.parse(localStorage.getItem(BRANDS_KEY)) || {}; } catch { return {}; }
}

export function saveBrands(brands) {
  try { localStorage.setItem(BRANDS_KEY, JSON.stringify(brands)); } catch {}
}

export function loadActiveBrandKey() {
  try { return localStorage.getItem(ACTIVE_KEY) || 'luma'; } catch { return 'luma'; }
}

export function saveActiveBrandKey(key) {
  try { localStorage.setItem(ACTIVE_KEY, key); } catch {}
}

export function resolveBrand(brands, key) {
  if (key === 'luma' || !brands[key]) return DEFAULT_BRAND;
  return brands[key];
}

export function applyBrandToStages(stages, brand) {
  return stages.map((s, i) => {
    if (i === 4) return { ...s, text: brand.profileText };
    if (i === 5) return { ...s, text: brand.eventsText };
    if (i === 6) return { ...s, text: brand.segmentationText };
    if (i === 7) return { ...s, text: brand.sourcesText };
    if (i === 13) return { ...s, text: brand.customActionText };
    return s;
  });
}

export function applyBrandToNodes(nodes, brand) {
  return nodes.map((n) => {
    if (n.id === 'profile') return { ...n, lines: [
      `Name: ${brand.customerName}`,
      `Email: ${brand.customerEmail}`,
      `Member ID: ${brand.customerMemberId}`,
      `Age: ${brand.customerAge}`,
      `Location: ${brand.customerLocation}`,
      `Affinity: ${brand.customerAffinity}`,
    ]};
    if (n.id === 'events') return { ...n, lines: brand.eventsLines };
    if (n.id === 'ex_event') return { ...n, lines: brand.eventsLines };
    if (n.id === 'segmentation') return { ...n, lines: brand.segmentLines };
    if (n.id === 'header' || n.id === 'header2') return { ...n, title: brand.productName || 'Journey Optimizer' };
    if (n.id === 'custom') return { ...n, title: `Custom Action (${brand.customActionSystem || 'Loyalty System'})` };
    if (n.id === 'ex_event') return { ...n, lines: brand.eventExampleLines || ['Purchase', 'App Launch', 'Product View', 'Store Arrival', 'CC Apply'] };
    if (n.id === 'ex_sched') return { ...n, lines: brand.scheduledBatchLines || ['Friday at 10am', 'Cardholders'] };
    if (n.id === 'ex_seg') return { ...n, lines: brand.segmentExitLines || ['Active Shopper (Exit)'] };
    if (n.id === 'seg_ai') return { ...n, tips: [
      [['t', 'Build an audience of '], ['pill', brand.audiencePill], ['t', ' who '], ['pill', brand.audiencePill2], ['t', ' but '], ['pill', "[haven't purchased]"], ['t', ' in '], ['pill', '[30 days]']],
      ...n.tips.slice(1),
    ]};
    if (n.id === 'orch_ai') return { ...n, tips: [
      [['t', 'Create a journey for '], ['pill', brand.journeyPill], ['t', ' who '], ['pill', '[abandoned cart]'], ['t', ' that waits '], ['pill', '[1 day]'], ['t', ' then sends a '], ['pill', '[reminder]']],
      ...n.tips.slice(1),
    ]};
    return n;
  });
}

export const CLAUDE_PROMPT = `You are preparing data for an Adobe Journey Optimizer interactive storyboard. Visit the brand's website, understand their business, and generate a JSON configuration that customizes the storyboard with brand-specific content.

Visit this website: [PASTE BRAND URL HERE]

Return ONLY a valid JSON object in exactly this format (no markdown, no explanation, just the raw JSON):

{
  "key": "[YOUR_INITIALS].[brand_name_lowercase]",
  "name": "[Brand Name]",
  "subtitle": "Omni-Channel Orchestration & Execution — [Brand Name]",
  "customerName": "[Realistic first and last name for a typical customer]",
  "customerEmail": "[realistic@email.com]",
  "customerMemberId": "[realistic member ID format for this brand, e.g. #AB12345]",
  "customerAge": "[typical customer age as a number]",
  "customerLocation": "[realistic US city, State]",
  "customerAffinity": "[primary product category affinity relevant to this brand]",
  "profileText": "For [customerName] that profile holds identity attributes — email, member ID, age, location, affinity.",
  "eventsText": "It streams in behavioral Experience Events — [list exactly 5 relevant behavioral events for this brand, comma-separated, must include at least one mobile app interaction such as app launch, push notification open, or in-app message view].",
  "eventsLines": ["[event 1]", "[event 2 - mobile app interaction]", "[event 3]", "[event 4]", "[event 5]"],
  "segmentationText": "Those signals resolve into segments — [brand loyalty program name] member, [high propensity segment], [affinity segment], active in the last 7 days.",
  "segmentLines": ["[Loyalty Program] Member", "High Propensity: [category]", "Affinity [specific segment]", "Active Last 7 Days"],
  "sourcesText": "The raw signal comes from everywhere [Brand Name] operates — SDKs, cloud apps, 3rd-party, enterprise systems and the ETL ecosystem.",
  "customActionText": "It can also fire custom actions to external systems, like [Brand Name]'s loyalty platform.",
  "customActionSystem": "[Brand Name's external system, e.g. Loyalty System, CRM Platform, Points Engine]",
  "audiencePill": "[[Loyalty Program] members]",
  "audiencePill2": "[viewed [primary product category]]",
  "journeyPill": "[[Loyalty Program] members]"
}

Rules:
- Replace every placeholder in brackets with real brand-specific content
- Keep the exact JSON structure — do not add or remove fields
- The key field must use your initials followed by a dot and the brand name in lowercase with no spaces (e.g. jj.nordstrom)
- Make the customer persona realistic and relevant to the brand's typical shopper
- eventsLines must contain exactly 5 items — no more, no fewer
- At least one event must be a mobile app interaction (e.g. App Launch, Push Notification Open, In-App Message View)
- Segments should reflect meaningful audience groupings for this brand's marketing`;
