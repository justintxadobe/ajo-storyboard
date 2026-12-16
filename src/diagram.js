// AJO Storyboard — faithful rebuild of slide 2's animated build (18 clicks, two scenes).
// Order follows the deck's own animation timeline; the two scenes (data->profile, then
// orchestration->channels) are shown separately because the source shapes overlap spatially.
// Coordinate space matches the slide (~1280x720 px @96dpi). Stage auto-scales.

export const STAGE_W = 1300;
export const STAGE_H = 730;
// shifts the whole composition right so there's gray margin on the LEFT too
export const OFFSET_X = 70;
// shifts the whole composition UP to shorten the top header band (negative = up)
export const OFFSET_Y = -40;

// default agenda title + topics — editable at runtime via the admin panel
export const AGENDA_TITLE = 'Today’s Conversation';
export const AGENDA_ITEMS = [
  { text: 'AJO Overview', sub: [
    'Data / Real-time Customer Profile',
    'Journey Orchestration',
    'Channels',
    'Decisioning',
    'Loyalty',
  ]},
];

// CX Coworker capability overview — footer link card
export const CX_COWORKER_CARD = {
  title: 'CX Coworker',
  sections: [
    { body: 'CX Coworker is an AI assistant that helps customer experience teams work with Adobe Experience Platform and its applications — discovering data, building audiences, creating journeys and campaigns, diagnosing issues, and analyzing performance — all through natural conversation.' },
    { body: 'Here are the top 5 capabilities of CX Coworker:' },
    { head: 'Audience Creation & Management', body: 'Build, explain, troubleshoot, and activate audiences using natural language. From discovering fields and writing PQL, to estimating size, detecting duplicates, and activating to destinations — the full audience lifecycle is covered.' },
    { head: 'Journey & Campaign Orchestration', body: 'Design and create multi-step customer journeys and campaigns in Adobe Journey Optimizer from plain-English descriptions (or even uploaded images), get journey recommendations aligned to marketing goals, and analyze conflicts between journeys.' },
    { head: 'Operational Insights & Diagnostics', body: 'Query your AEP/AJO environment instantly: find entities, check dataflow health, monitor capacity, investigate ingestion failures, and run hypothesis-driven diagnostics when something isn’t working as expected.' },
    { head: 'Analytics & Reporting (CJA)', body: 'Pull real-time reports from Customer Journey Analytics, compare metrics, run funnel analyses, perform root-cause investigations on metric anomalies, generate executive summaries, and even build reusable analytical skills.' },
    { head: 'Product Knowledge & Documentation', body: 'Get instant, sourced answers to any “how do I…” or “what is…” question about Adobe Experience Platform, AJO, CJA, or Target — drawn directly from official Adobe documentation rather than guesswork.' },
    { body: 'Beyond these five, there’s also deep support for schema exploration, experimentation/A/B testing, Adobe Target management, market research, and predictive ML modeling. Want me to dive deeper into any of these?' },
  ],
};

// Audience Agent capability card — shared by the Segmentation node hover and the footer link
export const AUDIENCE_CARD = {
  title: 'Audience Agent',
  sections: [
    { head: 'Conversational Audience Exploration', items: [
      'Find audience sizes of existing audiences',
      'Search for audiences based on full or partial attribute names',
      'Detect duplicate audiences (same rules, different names/destinations)',
      'Discover XDM fields you can use to define an audience',
      'Find audiences not activated or used in campaigns',
      'List audiences mapped to new destinations in a given time period',
      'Identify largest/fastest-growing account audiences',
    ] },
    { head: 'Audience Size Change Detection', items: [
      'Detect audiences that have suddenly grown or shrunk',
      'Find audiences that increased/decreased by a given percentage over a time period',
      'Identify fastest growing audience',
    ] },
    { head: 'Audience Creation', items: [
      'Create an audience from natural language (e.g., "people who live in California")',
      'AI generates the PQL expression from your description',
      { text: 'Three-step guided plan:', sub: [
        'Identify audience characteristics — AI generates PQL, you approve',
        'Estimate audience size — preview the potential reach before committing',
        'Create and persist — review via data grid, then one-click create',
      ] },
      'Supports iteration (refine before persisting)',
    ] },
  ],
};

// One entry per click (S1..S18). act = which scene. actOf(): steps 1-9 = Act 1.
export const STAGES = [
  { act: 1, title: 'AJO Storyboard', text: 'An interactive overview of Adobe Journey Optimizer — click Next to begin.', intro: true },
  { act: 1, title: 'Today’s Conversation', text: 'What we’ll walk through today.', intro: true },
  { act: 1, title: 'Adobe Experience Platform', text: 'Everything begins on Adobe Experience Platform — the foundation under Adobe Journey Optimizer.' },
  { act: 1, title: 'Real-Time Customer Profile', text: 'AEP assembles a single Real-Time Customer Profile for each individual.' },
  { act: 1, title: 'Profile Info', text: "For Sarah Miller that profile holds identity attributes — email, member ID, age, location, affinity." },
  { act: 1, title: 'Experience Events', text: "It streams in behavioral Experience Events — purchases, app launches, push notification opens, product views, and in-app message views." },
  { act: 1, title: 'Audiences', text: "Those signals resolve into audiences — Luma Rewards member, high activewear propensity, womens running affinity, active in the last 7 days." },
  { act: 1, title: 'Enterprise Sources', text: 'The raw signal comes from everywhere Luma operates — SDKs, cloud apps, 3rd-party, enterprise systems and the ETL ecosystem.' },
  { act: 1, title: 'Batch Data Collection', text: 'Scheduled enterprise data is ingested through batch collection.' },
  { act: 1, title: 'Streaming Data Collection', text: 'Real-time behavior is ingested through streaming collection.' },
  { act: 1, title: 'Identity Service', text: 'Identity Service stitches every signal into that single profile.' },

  { act: 2, title: 'Journey Orchestration', text: 'Now Journey Optimizer takes over — Journey Orchestration is where the experience is designed.' },
  { act: 2, title: '1:1 Journey & Channels', text: 'A 1:1 Journey activates across native channels — email, push, in-app, SMS/MMS, web and WhatsApp.' },
  { act: 2, title: 'External — Custom Action', text: "It can also fire custom actions to external systems, like Luma's loyalty platform." },
  { act: 2, title: 'Trigger: Event', text: 'Journeys start from triggers. The first is a real-time Event.' },
  { act: 2, title: 'Event Examples', text: 'For example — a purchase, an app launch, a product view, a store arrival, a card application.' },
  { act: 2, title: 'Trigger: Segment Entry/Exit', text: 'A second trigger is Segment Entry/Exit — e.g. an active shopper leaving the segment.' },
  { act: 2, title: 'Trigger: Scheduled Batch', text: 'And a Scheduled Batch — e.g. Friday at 10am to all cardholders.' },
  { act: 2, title: 'Offer Decisioning & Offers', text: 'Inside the journey, Offer Decisioning ranks candidate offers — governed by content, eligibility and validity date.' },
  { act: 2, title: 'Destinations', text: 'Decisions also surface in inbound touchpoints — the call center, POS/web and the mobile app.' },
  { act: 2, title: 'Closed Loop', text: 'And decisions feed back out to the channels — closing the loop in real time.' },
  { act: 2, title: 'Loyalty', text: 'Decisioning gives way to Loyalty — another key capability in Adobe Journey Optimizer.' },
  { act: 2, title: 'Admin & Challenge', text: 'Loyalty Admin manages the program, and a Challenge is configured by its name, audience, schedule, task, rewards, content and messaging.' },
  { act: 2, title: 'Loyalty Agent', text: 'The Loyalty Agent helps manage loyalty in natural language.' },
  { act: 2, title: 'Demo', text: 'Now let’s see Adobe Journey Optimizer live.' },
];

// act: 0 = shared. step = appears at this S. until = hidden after this S (within act).
export const NODES = [
  // ---------- shared chrome ---------- (keep:true items stay on the final Demo screen)
  { id: 'aep_panel', act: 0, step: 3, kind: 'panel', x: 78, y: 81, w: 1061, h: 619, bg: '#E5EAF5', keep: true },
  { id: 'header', act: 1, step: 3, kind: 'header', x: 430, y: 48, w: 328, h: 60, bg: '#FA0F00', fg: '#fff', title: 'Journey Optimizer' },
  { id: 'header2', act: 2, step: 12, kind: 'header', x: 90, y: 134, w: 172, h: 34, bg: '#FA0F00', fg: '#fff', title: 'Journey Optimizer', size: 15 },
  { id: 'jo_ai', act: 0, step: 3, kind: 'aibadge', x: 120, y: 706, w: 26, h: 26, popUp: true, img: 'assets/ai-sparkles.svg',
    list: ['AI Assistant', 'Content Accelerator', 'Generative Audiences', 'Send-Time Optimization', 'Experimentation & Optimization', 'Smart Goals & Insights', 'Agent Orchestrator', 'MCP Server'] },
  { id: 'aep_logo', act: 0, step: 3, kind: 'image', x: 157, y: 58, w: 38, h: 37, img: 'assets/aep-a.png', home: true },
  { id: 'aep_label', act: 0, step: 3, kind: 'label', x: 71, y: 100, w: 210, h: 24, title: 'Adobe Experience Platform', size: 13, fg: '#1a1a1a', align: 'center' },
  // Demo screen (S24): the word "demo" centered in the main blue panel
  { id: 'demo', act: 2, step: 25, kind: 'label', x: 409, y: 355, w: 400, h: 70, title: 'demo', size: 56, fg: '#FA0F00', align: 'center', keep: true },
  // Title / cover screen (S1 only): app name front and center
  { id: 'cover', act: 0, step: 1, until: 1, kind: 'cover', x: 78, y: 81, w: 1061, h: 619, bg: '#E5EAF5', title: 'Adobe Journey Optimizer', sub: 'Storyboard', version: 'v.Alpha' },
  // Agenda screen (S2 only): title + numbered topics on the blue panel (items injected at render from state)
  { id: 'agenda', act: 0, step: 2, until: 2, kind: 'agenda', x: 78, y: 81, w: 1061, h: 619, bg: '#E5EAF5', title: AGENDA_TITLE, items: AGENDA_ITEMS },
  // AEP intro statement, centered on screen 3 only
  { id: 'aep_intro', act: 1, step: 3, until: 3, kind: 'label', x: 259, y: 320, w: 700, h: 160, size: 36, weight: 700, lh: 1.4, fg: '#1a1a1a', fgSub: '#c0c4cf', align: 'center',
    title: 'Adobe Experience Platform', sub: 'unify customer data and experiences' },

  // ====================== ACT 1 (S2-S9, timeline order) ======================
  { id: 'rtcp', act: 1, step: 4, kind: 'rtcp', x: 96, y: 232, w: 120, h: 86, title: 'Real-Time Customer Profile' },
  { id: 'profile', act: 1, step: 5, kind: 'detail', x: 262, y: 400, w: 320, h: 150, icon: 'assets/icon_profile_info.png', title: 'Profile Info',
    lines: ['Name: Sarah Miller', 'Email: smiller@email.com', 'Member ID: #LU47829', 'Age: 34', 'Location: Austin, TX', 'Affinity: Womens Yoga & Running'] },
  { id: 'events', act: 1, step: 6, kind: 'detail', x: 345, y: 150, w: 300, h: 130, icon: 'assets/icon_experience_events.png', title: 'Experience Events',
    lines: ['Purchase', 'App Launch', 'Push Notification Open', 'Product View', 'In-App Message View'] },
  { id: 'segmentation', act: 1, step: 7, kind: 'detail', x: 384, y: 300, w: 320, h: 110, icon: 'assets/icon_segmentation.png', title: 'Audiences',
    lines: ['Luma Rewards Member', 'High Propensity: Activewear', 'Affinity Womens Running', 'Active Last 7 Days'] },
  { id: 'seg_ai', act: 1, step: 7, kind: 'aibadge', x: 510, y: 284, w: 24, h: 24, img: 'assets/ai-sparkles.svg', headTitle: 'CX Coworker | Audience Agent',
    tips: [
      [['t', 'Build an audience of '], ['pill', '[Luma Rewards members]'], ['t', ' who '], ['pill', "[viewed Women's Activewear]"], ['t', ' but '], ['pill', "[haven't purchased]"], ['t', ' in '], ['pill', '[30 days]']],
      [['t', 'Create an audience of '], ['pill', '[lapsed cardholders]'], ['t', ' who '], ['pill', '[spent over $500 last year]'], ['t', ' and '], ['pill', "[haven't shopped this quarter]"]],
      [['t', "What's the current size of "], ['pill', '+[audience]'], ['t', ' ?']],
      [['t', 'What audiences have changed more than 10% in the last 1 week?']],
    ] },
  { id: 'sources', act: 1, step: 8, kind: 'sources', x: -32, y: 330, w: 72, h: 286,
    items: [
      { img: 'assets/src-sdk.png', label: 'SDK' },
      { img: 'assets/src-cloud.png', label: 'Cloud Apps / 3rd Party' },
      { img: 'assets/src-enterprise.png', label: 'Enterprise Sources' },
      { img: 'assets/src-etl.png', label: 'ETL Ecosystem' },
    ] },
  { id: 'batch', act: 1, step: 9, kind: 'box', x: 86, y: 513, w: 140, h: 44, bg: '#3B4253', fg: '#fff', title: 'Batch Data Collection', size: 11.5 },
  { id: 'streaming', act: 1, step: 10, kind: 'box', x: 86, y: 441, w: 140, h: 44, bg: '#3B4253', fg: '#fff', title: 'Streaming Data Collection', size: 11.5 },
  { id: 'identity', act: 1, step: 11, kind: 'iconlabel', x: 96, y: 352, w: 120, h: 64, img: 'assets/identity.png', imgh: 30, title: 'Identity Service' },

  // ====================== ACT 2 (S10-S18, timeline order) ======================
  { id: 'orch', act: 2, step: 12, kind: 'box', x: 403, y: 129, w: 193, h: 45, bg: '#FFBBB1', title: 'Journey Orchestration' },
  { id: 'orch_ai', act: 2, step: 13, kind: 'aibadge', x: 590, y: 110, w: 24, h: 24, img: 'assets/ai-sparkles.svg', headTitle: 'CX Coworker | Journey Agent',
    tips: [
      [['t', 'Create a journey for '], ['pill', '[Luma Rewards members]'], ['t', ' who '], ['pill', '[abandoned cart]'], ['t', ' that waits '], ['pill', '[1 day]'], ['t', ' then sends a '], ['pill', '[reminder]']],
      [['t', 'Build a welcome journey for '], ['pill', '[new cardholders]'], ['t', ' across '], ['pill', '[email]'], ['t', ' and '], ['pill', '[push]'], ['t', ' then add a step that '], ['pill', '[waits for a purchase]'], ['t', ' then '], ['pill', '[exits the journey]']],
    ] },
  { id: 'journey', act: 2, step: 13, kind: 'box', x: 679, y: 210, w: 161, h: 31, bg: '#FFDBA9', title: '1:1 Journey',
    cardTitle: '1:1 Journey', cardDown: true, images: ['assets/journey-example.webp'] },
  { id: 'email', act: 2, step: 13, kind: 'box', x: 953, y: 124, w: 161, h: 31, bg: '#FBE7C9', title: 'Email' },
  { id: 'email_ai', act: 2, step: 13, kind: 'aibadge', x: 1106, y: 104, w: 24, h: 24, img: 'assets/ai-sparkles.svg', headTitle: 'AJO Inline AI', popLeft: true,
    tips: [
      [['t', 'Use the marketing brief to generate content for a re-engagement campaign targeting inactive subscribers, friendly tone, highlight exclusive offers and include a clear CTA']],
    ] },
  { id: 'push', act: 2, step: 13, kind: 'box', x: 953, y: 168, w: 161, h: 31, bg: '#FBE7C9', title: 'Push' },
  { id: 'inapp', act: 2, step: 13, kind: 'box', x: 953, y: 212, w: 161, h: 31, bg: '#FBE7C9', title: 'In-App' },
  { id: 'sms', act: 2, step: 13, kind: 'box', x: 953, y: 256, w: 161, h: 31, bg: '#FBE7C9', title: 'SMS/MMS/RCS' },
  { id: 'web', act: 2, step: 13, kind: 'box', x: 953, y: 301, w: 161, h: 31, bg: '#FBE7C9', title: 'Web' },
  { id: 'whatsapp', act: 2, step: 13, kind: 'box', x: 953, y: 346, w: 161, h: 31, bg: '#FBE7C9', title: 'WhatsApp' },

  { id: 'custom', act: 2, step: 14, kind: 'box', x: 953, y: 65, w: 163, h: 45, bg: '#C1E4F7', title: 'Custom Action (Loyalty System)', size: 11.5 },

  { id: 'event', act: 2, step: 15, kind: 'box', x: 474, y: 210, w: 161, h: 31, bg: '#C8E8AC', title: 'Event' },
  { id: 'segment', act: 2, step: 17, kind: 'box', x: 475, y: 252, w: 161, h: 31, bg: '#C8E8AC', title: 'Segment Entry / Exit' },
  { id: 'sched', act: 2, step: 18, kind: 'box', x: 474, y: 313, w: 160, h: 31, bg: '#C8E8AC', title: 'Scheduled Batch' },

  // examples — transient: enter on their trigger's beat, all clear before Offers (S17)
  { id: 'ex_event', act: 2, step: 16, until: 18, kind: 'examples', x: 174, y: 194, w: 193, h: 163, bg: '#C1E4F7', lines: ['Purchase', 'App Launch', 'Product View', 'Store Arrival', 'CC Apply'] },
  { id: 'ex_seg', act: 2, step: 17, until: 18, kind: 'examples', x: 170, y: 365, w: 193, h: 76, bg: '#C1E4F7', lines: ['Active Shopper (Exit)'] },
  { id: 'ex_sched', act: 2, step: 18, until: 18, kind: 'examples', x: 171, y: 448, w: 193, h: 78, bg: '#C1E4F7', lines: ['Friday at 10am', 'Cardholders'] },

  { id: 'offerdec', act: 2, step: 19, until: 21, kind: 'box', x: 397, y: 430, w: 193, h: 45, bg: '#FFBBB1', title: 'Decisioning' },
  { id: 'offerdec_ai', act: 2, step: 19, until: 21, kind: 'aibadge', x: 584, y: 412, w: 24, h: 24, img: 'assets/ai-sparkles.svg',
    card: { title: 'AI Models', sections: [
      { head: 'Auto-optimization', body: 'A reinforcement learning model that maximizes offer click-through rate (CTR) using Thompson sampling and Bayesian inference. It explores all offers, then ranks items based on predicted CTR. Retrained every 6 hours.' },
      { head: 'Personalized optimization', body: 'Leverages individual customer data (profile attributes, behavioral signals) to train business-oriented models that serve personalized offers per audience and maximize custom KPIs.' },
    ] } },
  { id: 'offer1', act: 2, step: 19, until: 21, kind: 'box', x: 413, y: 486, w: 161, h: 31, bg: '#FBE7C9', title: 'Offer 1' },
  { id: 'offer2', act: 2, step: 19, until: 21, kind: 'box', x: 413, y: 521, w: 161, h: 31, bg: '#FBE7C9', title: 'Offer 2' },
  { id: 'offer3', act: 2, step: 19, until: 21, kind: 'box', x: 413, y: 557, w: 161, h: 31, bg: '#FBE7C9', title: 'Offer 3' },
  { id: 'content', act: 2, step: 19, until: 21, kind: 'box', x: 470, y: 595, w: 125, h: 21, bg: '#FFDBA9', title: 'Content', size: 11 },
  { id: 'elig', act: 2, step: 19, until: 21, kind: 'box', x: 470, y: 621, w: 125, h: 21, bg: '#FFDBA9', title: 'Eligibility', size: 11 },
  { id: 'valid', act: 2, step: 19, until: 21, kind: 'box', x: 470, y: 647, w: 125, h: 21, bg: '#FFDBA9', title: 'Validity Date', size: 11 },

  // ---- S20+: Loyalty replaces the Decisioning cluster, building out one box per screen ----
  { id: 'loyalty', act: 2, step: 22, kind: 'box', x: 397, y: 430, w: 193, h: 45, bg: '#FFBBB1', title: 'Loyalty' },
  { id: 'loy_admin', act: 2, step: 23, kind: 'box', x: 413, y: 486, w: 161, h: 31, bg: '#FBE7C9', title: 'Admin',
    cardTitle: 'Administration',
    // loyalty-admin-3 = Data Connectors (shown first), then admin settings 1 & 2
    images: ['assets/loyalty-admin-3.webp', 'assets/loyalty-admin-1.webp', 'assets/loyalty-admin-2.webp'] },
  { id: 'loy_chal', act: 2, step: 23, kind: 'box', x: 413, y: 521, w: 161, h: 31, bg: '#FBE7C9', title: 'Challenge' },
  { id: 'loy_agent', act: 2, step: 24, kind: 'box', x: 413, y: 557, w: 161, h: 31, bg: '#FBE7C9', title: 'Loyalty Agent',
    card: {
      title: 'Loyalty Agent',
      sections: [
        { head: 'At-Risk & Opportunity Detection', items: [
          'Identifies and surfaces at-risk cohorts in real time',
          'Surfaces high-value member opportunities',
          'Detects underperforming engagement tactics',
        ] },
        { head: 'Predictive Insights & Recommendations', items: [
          'Conversational interface for discovering predictive insights',
          { text: 'Recommends actions based on analysis of:', sub: ['Member behavior', 'Loyalty performance', 'Life cycle progression'] },
        ] },
        { head: 'Optimization & Measurement', items: [
          'Optimize challenges, incentives, and journeys faster',
          { text: 'Measure true impact on:', sub: ['Retention', 'Frequency', 'Lifetime value'] },
          'Guided recommendations',
          'One-click approvals',
        ] },
      ],
    } },
  { id: 'loy_aud', act: 2, step: 23, kind: 'box', x: 748, y: 411, w: 163, h: 31, bg: '#C1E4F7', title: 'Name', size: 11.5 },
  { id: 'loy_date', act: 2, step: 23, kind: 'box', x: 748, y: 455, w: 163, h: 31, bg: '#C1E4F7', title: 'Audience | Schedule', size: 11.5 },
  { id: 'loy_task', act: 2, step: 23, kind: 'box', x: 748, y: 499, w: 163, h: 31, bg: '#C1E4F7', title: 'Task', size: 11.5,
    cardTitle: 'Tasks',
    images: ['assets/loyalty-task-1.webp', 'assets/loyalty-task-2.webp'] },
  { id: 'loy_rewards', act: 2, step: 23, kind: 'box', x: 748, y: 543, w: 163, h: 31, bg: '#C1E4F7', title: 'Rewards', size: 11.5 },
  { id: 'loy_content', act: 2, step: 23, kind: 'box', x: 748, y: 587, w: 163, h: 31, bg: '#C1E4F7', title: 'Challenge Content', size: 11.5 },
  { id: 'loy_msg', act: 2, step: 23, kind: 'box', x: 748, y: 631, w: 163, h: 31, bg: '#C1E4F7', title: 'Messaging', size: 11.5,
    cardTitle: 'Messaging',
    images: ['assets/loyalty-messaging-1.webp', 'assets/loyalty-messaging-2.webp'] },

  { id: 'callctr', act: 2, step: 20, until: 21, kind: 'box', x: 812, y: 435, w: 193, h: 45, bg: '#C1E4F7', title: 'Call Center' },
  { id: 'posweb', act: 2, step: 20, until: 21, kind: 'box', x: 812, y: 507, w: 193, h: 45, bg: '#C1E4F7', title: 'POS/Web' },
  { id: 'mobile', act: 2, step: 20, until: 21, kind: 'box', x: 812, y: 578, w: 193, h: 45, bg: '#C1E4F7', title: 'Mobile App' },
];

// Connectors. type: smooth (default, auto-orient) | drop | elbow | sweep. arrow:false hides head.
export const LINKS = [
  // --- Act 1 ---
  { from: 'header', to: 'rtcp', act: 1, step: 4, until: 4, type: 'drop', arrow: false },
  { from: 'rtcp', to: 'profile', act: 1, step: 5, toIcon: true, arrow: false },
  { from: 'rtcp', to: 'events', act: 1, step: 6, toIcon: true, arrow: false },
  { from: 'rtcp', to: 'segmentation', act: 1, step: 7, toIcon: true, arrow: false },
  { from: 'sources', to: 'batch', act: 1, step: 9, arrow: false },
  { from: 'sources', to: 'streaming', act: 1, step: 10, arrow: false },
  { from: 'streaming', to: 'identity', act: 1, step: 11, arrow: false },
  { from: 'identity', to: 'rtcp', act: 1, step: 11, arrow: false },

  // --- Act 2 ---
  { from: 'journey', to: 'email', act: 2, step: 13, arrow: false },
  { from: 'journey', to: 'push', act: 2, step: 13, arrow: false },
  { from: 'journey', to: 'inapp', act: 2, step: 13, arrow: false },
  { from: 'journey', to: 'sms', act: 2, step: 13, arrow: false },
  { from: 'journey', to: 'web', act: 2, step: 13, arrow: false },
  { from: 'journey', to: 'whatsapp', act: 2, step: 13, arrow: false },
  { from: 'journey', to: 'custom', act: 2, step: 14, arrow: false },
  { from: 'event', to: 'journey', act: 2, step: 15 },
  { from: 'ex_event', to: 'event', act: 2, step: 16, until: 18 },
  { from: 'ex_seg', to: 'segment', act: 2, step: 17, until: 18 },
  { from: 'ex_sched', to: 'sched', act: 2, step: 18, until: 18 },
  { from: 'offerdec', to: 'callctr', act: 2, step: 20, until: 21, type: 'elbow', arrow: false },
  { from: 'offerdec', to: 'posweb', act: 2, step: 20, until: 21, type: 'elbow', arrow: false },
  { from: 'offerdec', to: 'mobile', act: 2, step: 20, until: 21, type: 'elbow', arrow: false },
  { from: 'offerdec', to: 'whatsapp', act: 2, step: 21, until: 21, type: 'elbow-up', arrow: false },
  // Challenge -> its config (Audience / Date / Task), off to the right like the destinations
  { from: 'loy_chal', to: 'loy_aud', act: 2, step: 23, arrow: false },
  { from: 'loy_chal', to: 'loy_date', act: 2, step: 23, arrow: false },
  { from: 'loy_chal', to: 'loy_task', act: 2, step: 23, arrow: false },
  { from: 'loy_chal', to: 'loy_rewards', act: 2, step: 23, arrow: false },
  { from: 'loy_chal', to: 'loy_content', act: 2, step: 23, arrow: false },
  { from: 'loy_chal', to: 'loy_msg', act: 2, step: 23, arrow: false },
];
