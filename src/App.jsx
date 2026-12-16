import { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import { useMemo } from 'react';
import { NODES, LINKS, STAGES, STAGE_W, STAGE_H, OFFSET_X, OFFSET_Y, AUDIENCE_CARD, CX_COWORKER_CARD, AGENDA_ITEMS, AGENDA_TITLE } from './diagram';
import { DEFAULT_BRAND, loadBrands, saveBrands, loadActiveBrandKey, saveActiveBrandKey, resolveBrand, applyBrandToStages, applyBrandToNodes, CLAUDE_PROMPT } from './brand';
import './App.css';

const MAX_STAGE = STAGES.length - 1;
const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

// S = 1-based step (stage is 0-based). act for a given step.
const actOf = (s) => (s <= 11 ? 1 : 2);
const DEMO_STEP = STAGES.length;   // final screen: show only keep:true items

function isVisible(item, S) {
  if (item.act !== 0 && item.act !== actOf(S)) return false;
  if (S < item.step) return false;
  if (item.until != null && S > item.until) return false;
  if (S === DEMO_STEP && !item.keep) return false;
  return true;
}

// ---- connector geometry (auto-orients by relative position) ----
function path(link) {
  const a = byId[link.from], b = byId[link.to];
  const acx = a.x + a.w / 2, acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2, bcy = b.y + b.h / 2;

  if (link.type === 'elbow') {
    const ax = a.x + a.w, ay = acy, bx = b.x, by = bcy;
    const mx = ax + (bx - ax) * 0.42;
    return `M ${ax} ${ay} L ${mx} ${ay} L ${mx} ${by} L ${bx} ${by}`;
  }
  if (link.type === 'sweep') {
    const ax = a.x + a.w, ay = acy, bx = b.x, by = bcy;
    return `M ${ax} ${ay} C ${ax + 130} ${ay + 80}, ${bx - 150} ${by + 150}, ${bx} ${by}`;
  }
  if (link.type === 'elbow-up') {
    // out the TOP of the source, up and across, then into the BOTTOM of the target (riser up)
    const ax = acx, ay = a.y, bx = bcx, by = b.y + b.h;
    const my = by + 30;   // horizontal band just below the target box
    return `M ${ax} ${ay} L ${ax} ${my} L ${bx} ${my} L ${bx} ${by}`;
  }
  if (link.type === 'drop') {
    // bottom-center of source -> top-center of target (S-curve)
    const ax = acx, ay = a.y + a.h, bx = bcx, by = b.y;
    const my = (ay + by) / 2;
    return `M ${ax} ${ay} C ${ax} ${my}, ${bx} ${my}, ${bx} ${by}`;
  }
  if (link.toIcon) {
    // source right-center -> LEFT edge of target's header icon (~18px down)
    const ax = a.x + a.w, ay = acy, bx = b.x, by = b.y + 18;
    const mx = (ax + bx) / 2;
    return `M ${ax} ${ay} C ${mx} ${ay}, ${mx} ${by}, ${bx} ${by}`;
  }

  // auto: horizontal if mostly sideways, else vertical
  const dx = bcx - acx, dy = bcy - acy;
  if (Math.abs(dx) >= Math.abs(dy)) {
    const ax = dx >= 0 ? a.x + a.w : a.x;
    const bx = dx >= 0 ? b.x : b.x + b.w;
    const mx = (ax + bx) / 2;
    return `M ${ax} ${acy} C ${mx} ${acy}, ${mx} ${bcy}, ${bx} ${bcy}`;
  }
  const ay = dy >= 0 ? a.y + a.h : a.y;
  const by = dy >= 0 ? b.y : b.y + b.h;
  const my = (ay + by) / 2;
  return `M ${acx} ${ay} C ${acx} ${my}, ${bcx} ${my}, ${bcx} ${by}`;
}

function AdobeMark() {
  return <img className="adobe" src="assets/adobe-logo.svg" alt="Adobe" draggable="false" />;
}

function PersonCircle() {
  return (
    <span className="rtcp__circle">
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        <circle cx="12" cy="8" r="4" fill="#fff" />
        <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="#fff" />
      </svg>
    </span>
  );
}

function AiBadge({ n }) {
  const [i, setI] = useState(0);
  if (n.card) {
    const c = n.card;
    return (
      <>
        <img className="ai-spark" src={n.img} alt="" draggable="false" />
        <div className="ai-pop ai-pop--card">
          <div className="ai-pop__hd">
            <span className="ai-pop__logo"><img src="assets/aep-a.png" alt="" draggable="false" /></span>
            {c.title || 'AI Assistant | CX Coworker'}
          </div>
          <div className="card-doc">
            {c.sections.map((s, si) => (
              <div key={si} className="card-sec">
                <div className="card-sec__h">{s.head}</div>
                {s.body
                  ? <p className="card-sec__p">{s.body}</p>
                  : (
                    <ul className="card-sec__list">
                      {s.items.map((it, j) => typeof it === 'string'
                        ? <li key={j}>{it}</li>
                        : <li key={j}>{it.text}<ul className="card-sub">{it.sub.map((u, k) => <li key={k}>{u}</li>)}</ul></li>)}
                    </ul>
                  )}
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }
  if (n.list) {
    return (
      <>
        <img className="ai-spark" src={n.img} alt="" draggable="false" />
        <div className="ai-pop">
          <div className="ai-pop__hd">
            <span className="ai-pop__logo"><img src="assets/aep-a.png" alt="" draggable="false" /></span>
            {n.headTitle || 'AI Assistant | CX Coworker'}
          </div>
          <div className="ai-pop__list">
            {n.list.map((item, k) => (
              <div key={k} className="ai-li"><img className="ai-li__ic" src="assets/ai-sparkles.svg" alt="" draggable="false" />{item}</div>
            ))}
          </div>
        </div>
      </>
    );
  }
  const tips = n.tips;
  const idx = Math.min(i, tips.length - 1);
  const tip = tips[idx];
  const go = (d) => setI((p) => (p + d + tips.length) % tips.length);
  return (
    <>
      <img className="ai-spark" src={n.img} alt="" draggable="false" />
      <div className="ai-pop">
        <div className="ai-pop__hd">
          <span className="ai-pop__logo"><img src="assets/aep-a.png" alt="" draggable="false" /></span>
          {n.headTitle || 'AI Assistant | CX Coworker'}
        </div>
        <div className="ai-pop__body">
          {tip.flatMap((s, k) => s[0] === 'pill'
            ? [<span key={`p${k}`} className="ai-pill">{s[1]}</span>]
            : s[1].split(' ').filter(Boolean).map((w, j) => <span key={`t${k}-${j}`} className="ai-word">{w}</span>))}
        </div>
        {tips.length > 1 && (
          <div className="ai-pop__nav">
            <button type="button" className="ai-nav-btn" onClick={() => go(-1)} aria-label="Previous prompt">‹</button>
            <div className="ai-dots">
              {tips.map((_, k) => (
                <button key={k} type="button" className={`ai-dot ${k === idx ? 'is-on' : ''}`} onClick={() => setI(k)} aria-label={`Prompt ${k + 1}`} />
              ))}
            </div>
            <button type="button" className="ai-nav-btn" onClick={() => go(1)} aria-label="Next prompt">›</button>
          </div>
        )}
      </div>
    </>
  );
}

function CardHead({ title }) {
  return (
    <div className="ai-pop__hd">
      <span className="ai-pop__logo"><img src="assets/aep-a.png" alt="" draggable="false" /></span>
      {title}
    </div>
  );
}

function CardBody({ card }) {
  return (
    <>
      <CardHead title={card.title || 'AI Assistant | CX Coworker'} />
      <div className="card-doc">
        {card.sections.map((s, i) => (
          <div key={i} className="card-sec">
            {s.head && <div className="card-sec__h">{s.head}</div>}
            {s.body
              ? <p className="card-sec__p">{s.body}</p>
              : (
                <ul className="card-sec__list">
                  {s.items.map((it, j) => typeof it === 'string'
                    ? <li key={j}>{it}</li>
                    : <li key={j}>{it.text}<ul className="card-sub">{it.sub.map((u, k) => <li key={k}>{u}</li>)}</ul></li>)}
                </ul>
              )}
          </div>
        ))}
      </div>
    </>
  );
}

function CardPop({ card }) {
  return <div className="ai-pop"><CardBody card={card} /></div>;
}

function Node({ n, S, onReset }) {
  const visible = isVisible(n, S);
  const active = S === n.step;
  const style = { left: n.x, top: n.y, width: n.w, height: n.h };
  const cls = `node node--${n.kind} ${visible ? 'is-visible' : ''} ${active ? 'is-active' : ''} ${n.popUp ? 'is-up' : ''} ${n.popLeft ? 'is-left' : ''} ${n.card ? 'has-card' : ''} ${n.images ? 'has-imgcard' : ''} ${n.cardDown ? 'is-down' : ''} ${n.home ? 'is-clickable' : ''}`;
  if (n.bg) style.background = n.bg;
  if (n.fg) style.color = n.fg;
  if (n.size) style.fontSize = `${n.size}px`;
  if (n.weight) style.fontWeight = n.weight;
  if (n.lh) style.lineHeight = n.lh;
  if (n.align === 'right') { style.textAlign = 'right'; style.justifyContent = 'flex-end'; }
  if (n.align === 'left') { style.textAlign = 'left'; style.justifyContent = 'flex-start'; }

  let inner;
  if (n.kind === 'image') inner = <img src={n.img} alt="" draggable="false" />;
  else if (n.kind === 'aibadge') inner = <AiBadge n={n} />;
  else if (n.kind === 'adobe') inner = <AdobeMark />;
  else if (n.kind === 'rtcp') inner = (<><PersonCircle /><span className="il__label">{n.title}</span></>);
  else if (n.kind === 'iconlabel') inner = (<><img className="il__icon" style={{ height: n.imgh }} src={n.img} alt="" draggable="false" /><span className="il__label">{n.title}</span></>);
  else if (n.kind === 'detail') inner = (
    <>
      {n.icon
        ? <div className="detail__head"><img className="detail__icon" src={n.icon} alt="" draggable="false" />{n.title && <span className="detail__label">{n.title}</span>}</div>
        : <img className="detail__hd" style={{ width: n.imgw }} src={n.img} alt="" draggable="false" />}
      <div className="detail__lines">{n.lines.map((l) => <div key={l} className="detail__ln">{l}</div>)}</div>
      {n.card && <CardPop card={n.card} />}
    </>
  );
  else if (n.kind === 'sources') inner = (
    <>{n.items.map((it) => (
      <div className="src__row" key={it.label}>
        <img src={it.img} alt="" draggable="false" />
        <span>{it.label}</span>
      </div>
    ))}</>
  );
  else if (n.kind === 'examples') inner = (
    <><div className="ex__hd">Examples</div>{n.lines.map((l) => <div className="ex__ln" key={l}>{l}</div>)}</>
  );
  else if (n.kind === 'cover') inner = (
    <>
      <img className="cover__logo" src="assets/aep-a.png" alt="" draggable="false" />
      <div className="cover__title">{n.title}</div>
      {n.sub && <div className="cover__sub">{n.sub}</div>}
      {n.version && <div className="cover__version">{n.version}</div>}
    </>
  );
  else if (n.kind === 'agenda') inner = (
    <>
      <div className="agenda__title">{n.title}</div>
      <ol className="agenda__list">
        {n.items.map((raw, i) => {
          const it = typeof raw === 'string' ? { text: raw, sub: [] } : raw;
          return (
            <li key={i}>
              {it.text}
              {it.sub && it.sub.length > 0 && (
                <ul className="agenda__sub">{it.sub.map((s, k) => <li key={k}>{s}</li>)}</ul>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
  else if (n.kind === 'panel') inner = null;
  else if (n.card) inner = (
    <>
      <span>{n.title}</span>
      <CardPop card={n.card} />
    </>
  );
  else if (n.images) inner = (
    <>
      <span>{n.title}</span>
      <div className="ai-pop">
        <CardHead title={n.cardTitle || n.title} />
        <ImgCarousel images={n.images} alt={n.cardTitle || n.title} />
      </div>
    </>
  );
  else inner = n.sub ? (
    <><span className="label__title">{n.title}</span><span className="label__sub" style={n.fgSub ? { color: n.fgSub } : undefined}>{n.sub}</span></>
  ) : <span>{n.title}</span>;

  const handlers = n.home ? { onClick: onReset, role: 'button', tabIndex: 0, title: 'Back to beginning' } : null;
  return <div className={cls} style={style} {...handlers}>{inner}</div>;
}

function initialStage() {
  const m = new URLSearchParams(window.location.search).get('stage');
  const n = m == null ? 0 : parseInt(m, 10);
  return Number.isFinite(n) ? Math.max(0, Math.min(MAX_STAGE, n)) : 0;
}

// ---- AI Assistant vs CX Coworker capability matrix ----
const Y = (note) => ({ icon: '✅', note });
const N = { icon: '❌' };
const L = (note) => ({ note, muted: true });
const MATRIX = [
  ['Product knowledge / docs', Y(), Y()],
  ['Operational insights (journeys)', Y('(Beta, journeys only)'), Y('(all entity types)')],
  ['Journey creation from NL', Y('Journey Create Agent'), Y()],
  ['Journey analysis (fallout, conflicts, overlap)', Y('Journey Analyze Agent'), Y()],
  ['Audience exploration & management', Y('Audience Agent'), Y()],
  ['Audience creation (PQL generation)', Y('(via Audience Agent)'), Y('Full pipeline w/ waterfall, validation')],
  ['Experimentation analysis & insights', Y('Experimentation Agent'), Y()],
  ['Experiment design / strategy', N, Y('(forward-looking blueprints)')],
  ['Agent Orchestrator (multi-agent)', Y(), Y('(built-in workflow chaining)')],
  ['Content generation (email, push, SMS, web)', Y('(in-canvas, Firefly)'), N],
  ['Send-Time Optimization', Y('(built-in feature)'), N],
  ['AI ranking models for decisioning', Y('(built-in feature)'), N],
  ['Brand alignment scoring', Y(), N],
  ['Image → HTML conversion', Y(), N],
  ['CJA analytics & reporting', N, Y()],
  ['CJA root-cause analysis', N, Y()],
  ['ML model training & scoring', N, Y()],
  ['Visual artifacts (charts, dashboards)', L('Limited (in-canvas charts)'), Y('Rich composable artifacts')],
  ['Multi-step workflows with approval gates', N, Y()],
  ['Direct API execution (create/update/delete)', L('Limited (via agents)'), Y('(full AEP/AJO/CJA API access)')],
  ['Product support ticket creation', Y('Product Support Agent'), N],
  ['Use Case Playbooks', Y('(pre-built templates)'), N],
];

function Cell({ c }) {
  if (!c) return null;
  return (
    <span className="mcell">
      {c.icon && <span className="micon">{c.icon}</span>}
      {c.note && <span className={`mnote${c.muted ? ' muted' : ''}`}>{c.note}</span>}
    </span>
  );
}

function MatrixContent() {
  return (
    <>
      <CardHead title="AI Assistant | CX Coworker" />
      <div className="matrix-title">CX Coworker vs AI Assistant — Updated Comparison</div>
      <div className="matrix-scroll">
        <table className="matrix-table">
          <thead>
            <tr><th>Capability</th><th>AI Assistant</th><th>CX Coworker</th></tr>
          </thead>
          <tbody>
            {MATRIX.map((row, i) => (
              <tr key={i}>
                <td className="cap">{row[0]}</td>
                <td><Cell c={row[1]} /></td>
                <td><Cell c={row[2]} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ---- Journey Agent capabilities doc ----
const JA_ANALYZE = [
  ['Journey Fallout Analysis', 'Identify where and why customers drop off during journeys; detect disengagement patterns'],
  ['Audience Overlap Detection', 'Analyze audience overlap across multiple journeys to prevent fatigue from over-targeting'],
  ['Schedule Conflict Detection', 'Identify timing conflicts between scheduled journeys targeting the same audience'],
  ['Operational Insights', 'Prompt-based queries like "show me all live journeys" or "which audiences are used in more than X journeys"'],
];
const JA_ANALYZE_PROMPTS = [
  'Perform a fallout analysis for journey [Journey Name]',
  'Are there any scheduling conflicts for journey [Journey Name]?',
  'Show me audience overlap conflicts for journey [Journey Name]',
  'Which audiences are used in more than 5 journeys?',
];
const JA_CREATE = [
  ['Natural Language Journey Creation', 'Describe your desired journey and have it built automatically'],
  ['Event- and Audience-Based Starts', 'Event-triggered, audience-based, business-event, or audience qualification journeys'],
  ['Conditional Logic', 'Build split paths based on customer attributes or behavior'],
  ['Multi-Channel Messaging', 'Add email, push, and SMS actions'],
  ['Scheduling', 'Configure start dates and timing between steps'],
];
const JA_CREATE_PROMPTS = [
  'Create a journey that starts when a customer makes a purchase online and sends a thank you push notification.',
  'Build a journey targeting my day hikers audience with three emails over two weeks, starting 12/20.',
  'Create a journey that starts when a user enters my store location and follows up based on whether they have a valid email address.',
];

function DocTable({ head, rows }) {
  return (
    <table className="matrix-table ja-table">
      <thead><tr><th>{head[0]}</th><th>{head[1]}</th></tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}><td className="cap">{r[0]}</td><td><span className="mnote">{r[1]}</span></td></tr>
        ))}
      </tbody>
    </table>
  );
}

function JourneyAgentContent() {
  return (
    <>
      <CardHead title="Journey Agent" />
      <div className="ja-sub">AI Assistant — Journey Agent Capabilities · Adobe Journey Optimizer</div>
      <div className="matrix-scroll">
        <div className="ja-skill">Journey Analyze Skill</div>
        <div className="ja-desc">Helps you optimize journey performance through natural language analysis.</div>
        <DocTable head={['Capability', 'Description']} rows={JA_ANALYZE} />
        <div className="ja-section">Sample Prompts</div>
        <ul className="ja-prompts">{JA_ANALYZE_PROMPTS.map((p, i) => <li key={i}>“{p}”</li>)}</ul>

        <div className="ja-skill">Journey Create Skill</div>
        <div className="ja-desc">Helps you build journeys from natural language prompts, translating goals into structured journey configurations.</div>
        <DocTable head={['Capability', 'Description']} rows={JA_CREATE} />
        <div className="ja-section">Sample Prompts</div>
        <ul className="ja-prompts">{JA_CREATE_PROMPTS.map((p, i) => <li key={i}>“{p}”</li>)}</ul>
      </div>
    </>
  );
}

// click-through image carousel (used inside a footer popover)
function ImgCarousel({ images, alt }) {
  const [i, setI] = useState(0);
  const idx = Math.min(i, images.length - 1);
  const go = (d) => setI((p) => (p + d + images.length) % images.length);
  return (
    <div className="img-carousel">
      <img className="footer-img" src={images[idx]} alt={`${alt} ${idx + 1}`} loading="eager" decoding="async" draggable="false" />
      {images.length > 1 && (
        <div className="img-carousel__nav">
          <button type="button" className="ai-nav-btn" onClick={() => go(-1)} aria-label="Previous image">‹</button>
          <div className="ai-dots">
            {images.map((_, k) => (
              <button key={k} type="button" className={`ai-dot ${k === idx ? 'is-on' : ''}`} onClick={() => setI(k)} aria-label={`Image ${k + 1}`} />
            ))}
          </div>
          <button type="button" className="ai-nav-btn" onClick={() => go(1)} aria-label="Next image">›</button>
        </div>
      )}
    </div>
  );
}

// footer link that reveals a popover on hover (opens upward)
function FooterPop({ label, variant, children }) {
  return (
    <span className="footer-pop-wrap">
      <button type="button" className="matrix-link">{label}</button>
      <div className={`footer-pop footer-pop--${variant}`}>{children}</div>
    </span>
  );
}

const BRAND_FIELDS = [
  { key: 'name', label: 'Brand Name' },
  { key: 'subtitle', label: 'Subtitle' },
  { key: 'productName', label: 'Product Label (red header, default: Journey Optimizer)' },
  { key: 'customerName', label: 'Customer Name' },
  { key: 'customerEmail', label: 'Customer Email' },
  { key: 'customerMemberId', label: 'Member ID' },
  { key: 'customerAge', label: 'Age' },
  { key: 'customerLocation', label: 'Location' },
  { key: 'customerAffinity', label: 'Affinity' },
  { key: 'profileText', label: 'Profile Text', multiline: true },
  { key: 'eventsText', label: 'Events Text', multiline: true },
  { key: 'eventsLines', label: 'Experience Events (one per line)', multiline: true, array: true },
  { key: 'segmentationText', label: 'Segmentation Text', multiline: true },
  { key: 'segmentLines', label: 'Segments (one per line)', multiline: true, array: true },
  { key: 'sourcesText', label: 'Sources Text', multiline: true },
  { key: 'customActionText', label: 'Custom Action Text', multiline: true },
  { key: 'customActionSystem', label: 'Custom Action System (shown in parentheses)' },
  { key: 'eventExampleLines', label: 'Event Examples (one per line)', multiline: true, array: true },
  { key: 'segmentExitLines', label: 'Segment Entry/Exit Examples (one per line)', multiline: true, array: true },
  { key: 'scheduledBatchLines', label: 'Scheduled Batch Examples (one per line)', multiline: true, array: true },
  { key: 'audiencePill', label: 'Audience Pill 1' },
  { key: 'audiencePill2', label: 'Audience Pill 2' },
  { key: 'journeyPill', label: 'Journey Pill' },
];

function AdminModal({ items, setItems, title, setTitle, presets, currentName, onSelectPreset, onSavePreset, onDeletePreset, onImportPresets, brands, activeBrandKey, onBrandChange, onBrandImport, onBrandSave, onBrandDelete, onClose }) {
  const [tab, setTab] = useState('agenda');
  const [copied, setCopied] = useState(false);
  const [nameInput, setNameInput] = useState(currentName);
  const [importMsg, setImportMsg] = useState('');
  const [brandJson, setBrandJson] = useState('');
  const [brandMsg, setBrandMsg] = useState('');
  const [promptCopied, setPromptCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editFields, setEditFields] = useState({});
  const [editMsg, setEditMsg] = useState('');
  const [importing, setImporting] = useState(false);
  const fileRef = useRef(null);
  const brandFileRef = useRef(null);

  const activeBrandObj = activeBrandKey === 'luma' ? null : brands[activeBrandKey];

  const exportBrand = () => {
    if (!activeBrandObj) return;
    const blob = new Blob([JSON.stringify(activeBrandObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeBrandObj.key || 'brand'}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const startEdit = () => {
    if (!activeBrandObj) return;
    const init = {};
    BRAND_FIELDS.forEach(({ key, array }) => {
      const val = activeBrandObj[key] ?? DEFAULT_BRAND[key];
      init[key] = array ? (val || []).join('\n') : (val || '');
    });
    setEditFields(init);
    setEditMsg('');
    setEditing(true);
  };

  const cancelEdit = () => { setEditing(false); setEditMsg(''); };

  const saveEdit = () => {
    const updated = { ...activeBrandObj };
    BRAND_FIELDS.forEach(({ key, array }) => {
      if (array) {
        updated[key] = editFields[key].split('\n').map((s) => s.trim()).filter(Boolean);
      } else {
        updated[key] = editFields[key];
      }
    });
    const err = onBrandSave(updated);
    if (err) { setEditMsg(err); } else { setEditing(false); setEditMsg(''); }
  };
  useEffect(() => { setNameInput(currentName); }, [currentName]);
  const names = Object.keys(presets).sort((a, b) => a.localeCompare(b));
  const exportLibrary = () => {
    const blob = new Blob([JSON.stringify(presets, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ajo-presentations.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };
  const onImportFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(reader.result);
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          const n = onImportPresets(obj);
          setImportMsg(n > 0 ? `Imported ${n} presentation${n === 1 ? '' : 's'}.` : 'No presentations found in that file.');
        } else {
          setImportMsg('That file isn’t a presentations library.');
        }
      } catch {
        setImportMsg('Could not read that file.');
      }
      setTimeout(() => setImportMsg(''), 2600);
    };
    reader.readAsText(file);
    e.target.value = '';
  };
  const exportItems = async () => {
    const fmt = (it) => (it.sub && it.sub.length
      ? `  { text: ${JSON.stringify(it.text)}, sub: [${it.sub.map((s) => JSON.stringify(s)).join(', ')}] },`
      : `  ${JSON.stringify(it.text)},`);
    const snippet = `export const AGENDA_TITLE = ${JSON.stringify(title)};\nexport const AGENDA_ITEMS = [\n` + items.map(fmt).join('\n') + '\n];';
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard unavailable */ }
  };
  // main items
  const update = (i, v) => setItems(items.map((it, k) => (k === i ? { ...it, text: v } : it)));
  const remove = (i) => setItems(items.filter((_, k) => k !== i));
  const add = () => setItems([...items, { text: 'New topic', sub: [] }]);
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
  };
  // sub-items
  const subAdd = (i) => setItems(items.map((it, k) => (k === i ? { ...it, sub: [...it.sub, 'Sub-item'] } : it)));
  const subUpdate = (i, j, v) => setItems(items.map((it, k) => (k === i ? { ...it, sub: it.sub.map((s, m) => (m === j ? v : s)) } : it)));
  const subRemove = (i, j) => setItems(items.map((it, k) => (k === i ? { ...it, sub: it.sub.filter((_, m) => m !== j) } : it)));
  const subMove = (i, j, d) => setItems(items.map((it, k) => {
    if (k !== i) return it;
    const t = j + d;
    if (t < 0 || t >= it.sub.length) return it;
    const sub = it.sub.slice();
    [sub[j], sub[t]] = [sub[t], sub[j]];
    return { ...it, sub };
  }));
  const brandKeys = Object.keys(brands);
  const onBrandFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(reader.result);
        if (obj && typeof obj === 'object' && obj.key && obj.name) {
          setBrandJson(JSON.stringify(obj, null, 2));
          setBrandMsg('');
        } else {
          setBrandMsg('That file does not look like a valid brand config.');
        }
      } catch {
        setBrandMsg('Could not read that file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(CLAUDE_PROMPT).then(() => { setPromptCopied(true); setTimeout(() => setPromptCopied(false), 2000); });
  };

  return (
    <div className="matrix-overlay" onClick={onClose}>
      <div className="admin-card" onClick={(e) => e.stopPropagation()}>
        <button className="matrix-close" onClick={onClose} aria-label="Close">×</button>
        <div className="admin-tabs">
          <button type="button" className={`admin-tab ${tab === 'agenda' ? 'is-active' : ''}`} onClick={() => setTab('agenda')}>Agenda</button>
          <button type="button" className={`admin-tab ${tab === 'brand' ? 'is-active' : ''}`} onClick={() => setTab('brand')}>Brand</button>
          <button type="button" className={`admin-tab ${tab === 'guide' ? 'is-active' : ''}`} onClick={() => setTab('guide')}>Guide</button>
        </div>

        {tab === 'brand' && (
          <div className="admin-brand">
            {!editing ? (<>
            <div className="admin-sub">Switch between customer brands. Changes apply instantly.</div>
            <div className="admin-presetbar">
              <span className="admin-flabel">Active Brand</span>
              <select className="admin-select" value={activeBrandKey} onChange={(e) => onBrandChange(e.target.value)}>
                <option value="luma">Luma (default)</option>
                {brandKeys.map((k) => <option key={k} value={k}>{brands[k].name} ({k})</option>)}
              </select>
              <button type="button" className="admin-export" onClick={() => { setImporting((v) => !v); setBrandJson(''); setBrandMsg(''); }}>
                {importing ? 'Cancel' : 'Import'}
              </button>
              {activeBrandKey !== 'luma' && (<>
                <button type="button" className="admin-export" onClick={startEdit}>Edit</button>
                <button type="button" className="admin-export" onClick={exportBrand}>Export</button>
                <button type="button" className="admin-pdel" onClick={() => onBrandDelete(activeBrandKey)} title="Remove this brand">Delete</button>
              </>)}
            </div>
            {importing && (<>
            <div className="admin-sub" style={{ marginBottom: 8 }}>Browse for a brand JSON file or paste Claude-generated JSON below.</div>
            <div className="admin-actions" style={{ marginBottom: 8 }}>
              <button type="button" className="admin-export" onClick={() => brandFileRef.current && brandFileRef.current.click()}>Browse for file…</button>
              <input ref={brandFileRef} type="file" accept="application/json,.json" hidden onChange={onBrandFile} />
            </div>
            <textarea
              className="admin-input admin-brandta"
              value={brandJson}
              onChange={(e) => { setBrandJson(e.target.value); setBrandMsg(''); }}
              placeholder={'{\n  "key": "jj.nordstrom",\n  "name": "Nordstrom",\n  ...\n}'}
              rows={6}
            />
            {brandMsg && <div className={`admin-libnote ${brandMsg.includes('success') ? '' : 'admin-libnote--msg'}`}>{brandMsg}</div>}
            <div className="admin-actions" style={{ marginTop: 8 }}>
              <button type="button" className="admin-save" onClick={() => { const err = onBrandImport(brandJson); if (err) { setBrandMsg(err); } else { setBrandMsg('Brand imported successfully.'); setBrandJson(''); setImporting(false); } }} disabled={!brandJson.trim()}>Import</button>
              <button type="button" className="admin-export" onClick={copyPrompt}>{promptCopied ? '✓ Copied!' : 'Copy Claude prompt'}</button>
            </div>
            <div className="admin-sub" style={{ marginTop: 12 }}>Paste the Claude prompt into Claude Enterprise, add the brand URL, and paste the output above.</div>
            </>)}
            <div className="admin-actions" style={{ marginTop: 16 }}>
              <button type="button" className="admin-done" onClick={onClose}>Done</button>
            </div>
            </>) : (
            <div className="admin-brand-edit">
              <div className="admin-titlebar">
                <span className="admin-flabel">Edit Brand: {activeBrandObj && activeBrandObj.name}</span>
              </div>
              <div className="admin-edit-scroll">
                {BRAND_FIELDS.map(({ key, label, multiline }) => (
                  <div className="admin-edit-row" key={key}>
                    <label className="admin-edit-label">{label}</label>
                    {multiline ? (
                      <textarea
                        className="admin-input admin-brandta"
                        value={editFields[key] || ''}
                        onChange={(e) => setEditFields((f) => ({ ...f, [key]: e.target.value }))}
                        rows={3}
                      />
                    ) : (
                      <input
                        type="text"
                        className="admin-input"
                        value={editFields[key] || ''}
                        onChange={(e) => setEditFields((f) => ({ ...f, [key]: e.target.value }))}
                      />
                    )}
                  </div>
                ))}
              </div>
              {editMsg && <div className="admin-libnote admin-libnote--msg">{editMsg}</div>}
              <div className="admin-actions" style={{ marginTop: 12 }}>
                <button type="button" className="admin-save" onClick={saveEdit}>Save</button>
                <button type="button" className="admin-export" onClick={cancelEdit}>Cancel</button>
              </div>
            </div>
            )}
          </div>
        )}

        {tab === 'agenda' && <>
        <div className="admin-sub">Save a named agenda per presentation, then load it any time.</div>
        <div className="admin-presetbar">
          <span className="admin-flabel">Presentation</span>
          <select
            className="admin-select"
            value={names.includes(currentName) ? currentName : ''}
            onChange={(e) => e.target.value && onSelectPreset(e.target.value)}
            disabled={names.length === 0}
          >
            <option value="" disabled hidden>{names.length ? 'Load a saved presentation…' : '(none saved yet)'}</option>
            {names.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <button type="button" className="admin-pdel" onClick={() => currentName && onDeletePreset(currentName)} disabled={!names.includes(currentName)} title="Delete this presentation">Delete</button>
        </div>
        <div className="admin-library">
          <button type="button" className="admin-lib" onClick={exportLibrary} disabled={names.length === 0} title="Download all saved presentations as a file">⬇ Export library…</button>
          <button type="button" className="admin-lib" onClick={() => fileRef.current && fileRef.current.click()} title="Load presentations from a file (e.g. from another browser)">⬆ Import library…</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImportFile} />
          {importMsg
            ? <span className="admin-libnote admin-libnote--msg">{importMsg}</span>
            : <span className="admin-libnote">{names.length} saved · move between browsers</span>}
        </div>
        <div className="admin-titlebar">
          <span className="admin-flabel">Title</span>
          <input className="admin-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Agenda title (e.g. Today’s Conversation)" />
        </div>
        <div className="admin-rows">
          {items.map((it, i) => (
            <div className="admin-item" key={i}>
              <div className="admin-row">
                <span className="admin-num">{i + 1}</span>
                <input className="admin-input" value={it.text} onChange={(e) => update(i, e.target.value)} placeholder="Topic text" />
                <div className="admin-row__btns">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up">↑</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" title="Move down">↓</button>
                  <button type="button" className="admin-del" onClick={() => remove(i)} aria-label="Remove topic" title="Remove topic">×</button>
                </div>
              </div>
              {it.sub.map((s, j) => (
                <div className="admin-row admin-row--sub" key={j}>
                  <span className="admin-subdot">–</span>
                  <input className="admin-input" value={s} onChange={(e) => subUpdate(i, j, e.target.value)} placeholder="Sub-item text" />
                  <div className="admin-row__btns">
                    <button type="button" onClick={() => subMove(i, j, -1)} disabled={j === 0} aria-label="Move up" title="Move up">↑</button>
                    <button type="button" onClick={() => subMove(i, j, 1)} disabled={j === it.sub.length - 1} aria-label="Move down" title="Move down">↓</button>
                    <button type="button" className="admin-del" onClick={() => subRemove(i, j)} aria-label="Remove sub-item" title="Remove sub-item">×</button>
                  </div>
                </div>
              ))}
              <button type="button" className="admin-subadd" onClick={() => subAdd(i)}>+ Add sub-item</button>
            </div>
          ))}
          {items.length === 0 && <div className="admin-empty">No topics yet — add one below.</div>}
        </div>
        <button type="button" className="admin-add" onClick={add}>+ Add topic</button>
        <div className="admin-savebar">
          <input
            className="admin-name"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Presentation name (e.g. Nordstrom Q3)"
            onKeyDown={(e) => { if (e.key === 'Enter') onSavePreset(nameInput); }}
          />
          <button type="button" className="admin-save" onClick={() => onSavePreset(nameInput)} disabled={!nameInput.trim()}>
            {names.includes(nameInput.trim()) ? 'Update' : 'Save'}
          </button>
        </div>
        <div className="admin-actions">
          <button type="button" className="admin-export" onClick={exportItems} title="Copy a code snippet so this agenda can be baked into the app">{copied ? '✓ Copied!' : 'Export for code'}</button>
          <button type="button" className="admin-reset" onClick={() => { setItems(normItems(AGENDA_ITEMS)); setTitle(AGENDA_TITLE); }}>Reset to default</button>
          <button type="button" className="admin-done" onClick={onClose}>Done</button>
        </div>
        </>}

        {tab === 'guide' && (
          <div className="admin-guide">
            <div className="admin-sub">How to customize this storyboard with your customer's brand.</div>

            <div className="guide-step">
              <div className="guide-step__num">1</div>
              <div className="guide-step__body">
                <div className="guide-step__title">Open the config panel</div>
                <div className="guide-step__desc">Click the <strong>gear icon ⚙</strong> in the top navigation bar to open this panel. Use the <strong>Brand</strong> tab to manage brands and the <strong>Agenda</strong> tab to set talking points.</div>
              </div>
            </div>

            <div className="guide-step">
              <div className="guide-step__num">2</div>
              <div className="guide-step__body">
                <div className="guide-step__title">Generate a brand with Claude</div>
                <div className="guide-step__desc">In the <strong>Brand</strong> tab, click <strong>Import</strong> then <strong>Copy Claude prompt</strong>. Paste the prompt into <a className="guide-link" href="https://claude.ai" target="_blank" rel="noreferrer">claude.ai</a>, replace <code>[PASTE BRAND URL HERE]</code> with the customer's website, and send. Claude will return a JSON object — paste it into the text area and click <strong>Import</strong>.</div>
              </div>
            </div>

            <div className="guide-step">
              <div className="guide-step__num">3</div>
              <div className="guide-step__body">
                <div className="guide-step__title">Import an existing brand file</div>
                <div className="guide-step__desc">If you already have a brand JSON file, click <strong>Import → Browse for file…</strong> and select it. Brand files are portable — export them from one browser and import on another.</div>
              </div>
            </div>

            <div className="guide-step">
              <div className="guide-step__num">4</div>
              <div className="guide-step__body">
                <div className="guide-step__title">Fine-tune brand fields</div>
                <div className="guide-step__desc">After importing, select the brand in the dropdown and click <strong>Edit</strong> to adjust individual fields. Array fields (like events or segment lines) accept one value per line. Changes save locally and apply instantly across all diagram screens.</div>
              </div>
            </div>

            <div className="guide-step">
              <div className="guide-step__num">5</div>
              <div className="guide-step__body">
                <div className="guide-step__title">Export and share</div>
                <div className="guide-step__desc">Click <strong>Export</strong> to download the brand as a JSON file. Share it with teammates so they can import the same brand in their own browser without re-generating it.</div>
              </div>
            </div>

            <div className="guide-fields">
              <div className="guide-fields__title">Key configurable fields</div>
              <div className="guide-fields__grid">
                <div className="guide-field"><span className="guide-field__key">name / subtitle</span><span className="guide-field__desc">Brand name and header subtitle text</span></div>
                <div className="guide-field"><span className="guide-field__key">customerName … affinity</span><span className="guide-field__desc">Customer persona shown on Screen 5 Profile card</span></div>
                <div className="guide-field"><span className="guide-field__key">eventsLines</span><span className="guide-field__desc">Experience events on Screen 6 (one per line, exactly 5)</span></div>
                <div className="guide-field"><span className="guide-field__key">segmentLines</span><span className="guide-field__desc">Audience segments on Screen 7 (one per line)</span></div>
                <div className="guide-field"><span className="guide-field__key">customActionSystem</span><span className="guide-field__desc">Parenthetical label on Screen 14 Custom Action node</span></div>
                <div className="guide-field"><span className="guide-field__key">eventExampleLines</span><span className="guide-field__desc">Event Examples on Screen 16 (one per line)</span></div>
                <div className="guide-field"><span className="guide-field__key">segmentExitLines</span><span className="guide-field__desc">Segment Entry/Exit examples on Screen 17 (one per line)</span></div>
                <div className="guide-field"><span className="guide-field__key">scheduledBatchLines</span><span className="guide-field__desc">Scheduled Batch examples on Screen 18 (one per line)</span></div>
              </div>
            </div>

            <div className="admin-actions" style={{ marginTop: 16 }}>
              <button type="button" className="admin-done" onClick={onClose}>Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const AGENDA_KEY = 'ajo_agenda_items';
const PRESETS_KEY = 'ajo_agenda_presets';
const CURRENT_KEY = 'ajo_agenda_current';
const TITLE_KEY = 'ajo_agenda_title';
// each agenda item is { text, sub: [] }; plain strings are accepted for back-compat
const normItem = (it) => (typeof it === 'string'
  ? { text: it, sub: [] }
  : { text: it && it.text ? it.text : '', sub: Array.isArray(it && it.sub) ? it.sub.slice() : [] });
const normItems = (arr) => (Array.isArray(arr) ? arr.map(normItem) : []);
function loadAgenda() {
  try {
    const raw = localStorage.getItem(AGENDA_KEY);
    if (raw) { const a = JSON.parse(raw); if (Array.isArray(a)) return normItems(a); }
  } catch { /* ignore */ }
  return normItems(AGENDA_ITEMS);
}
// a preset holds a title + items; arrays are accepted (back-compat → default title)
const normPreset = (v) => (Array.isArray(v)
  ? { title: AGENDA_TITLE, items: normItems(v) }
  : { title: (v && v.title) || AGENDA_TITLE, items: normItems(v && v.items) });
function loadPresets() {
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    if (raw) {
      const o = JSON.parse(raw);
      if (o && typeof o === 'object' && !Array.isArray(o)) {
        const out = {};
        for (const k of Object.keys(o)) out[k] = normPreset(o[k]);
        return out;
      }
    }
  } catch { /* ignore */ }
  return {};
}
function loadCurrent() {
  try { return localStorage.getItem(CURRENT_KEY) || ''; } catch { return ''; }
}
function loadTitle() {
  try { return localStorage.getItem(TITLE_KEY) || AGENDA_TITLE; } catch { return AGENDA_TITLE; }
}

export default function App() {
  const [stage, setStage] = useState(initialStage);
  const [playing, setPlaying] = useState(false);
  const [footerCollapsed, setFooterCollapsed] = useState(false);
  const [scale, setScale] = useState(1);
  const [adminOpen, setAdminOpen] = useState(false);
  const [agendaItems, setAgendaItems] = useState(loadAgenda);
  const [agendaTitle, setAgendaTitle] = useState(loadTitle);
  const [presets, setPresets] = useState(loadPresets);
  const [currentName, setCurrentName] = useState(loadCurrent);
  const [brands, setBrands] = useState(loadBrands);
  const [activeBrandKey, setActiveBrandKey] = useState(loadActiveBrandKey);
  const wrapRef = useRef(null);
  const S = stage + 1;

  const activeBrand = useMemo(() => resolveBrand(brands, activeBrandKey), [brands, activeBrandKey]);
  const activeStages = useMemo(() => applyBrandToStages(STAGES, activeBrand), [activeBrand]);
  const activeNodes = useMemo(() => applyBrandToNodes(NODES, activeBrand), [activeBrand]);

  const handleBrandChange = useCallback((key) => {
    setActiveBrandKey(key);
    saveActiveBrandKey(key);
  }, []);

  const handleBrandImport = useCallback((json) => {
    try {
      const b = JSON.parse(json);
      if (!b.key || !b.name) return 'Missing required fields: key and name.';
      const next = { ...loadBrands(), [b.key]: b };
      saveBrands(next);
      setBrands(next);
      setActiveBrandKey(b.key);
      saveActiveBrandKey(b.key);
      return null;
    } catch { return 'Invalid JSON — please check the format.'; }
  }, []);

  const handleBrandSave = useCallback((updated) => {
    if (!updated.key) return 'Brand key is missing.';
    const next = { ...loadBrands(), [updated.key]: updated };
    saveBrands(next);
    setBrands(next);
  }, []);

  const handleBrandDelete = useCallback((key) => {
    const next = { ...loadBrands() };
    delete next[key];
    saveBrands(next);
    setBrands(next);
    if (activeBrandKey === key) {
      setActiveBrandKey('luma');
      saveActiveBrandKey('luma');
    }
  }, [activeBrandKey]);

  useEffect(() => {
    try { localStorage.setItem(AGENDA_KEY, JSON.stringify(agendaItems)); } catch { /* ignore */ }
  }, [agendaItems]);
  useEffect(() => {
    try { localStorage.setItem(TITLE_KEY, agendaTitle); } catch { /* ignore */ }
  }, [agendaTitle]);
  useEffect(() => {
    try { localStorage.setItem(PRESETS_KEY, JSON.stringify(presets)); } catch { /* ignore */ }
  }, [presets]);
  useEffect(() => {
    try { localStorage.setItem(CURRENT_KEY, currentName); } catch { /* ignore */ }
  }, [currentName]);

  const selectPreset = useCallback((name) => {
    const p = presets[name];
    if (p) { setAgendaItems(p.items.slice()); setAgendaTitle(p.title); setCurrentName(name); }
  }, [presets]);
  const savePreset = useCallback((name) => {
    const n = name.trim();
    if (!n) return;
    setPresets((p) => ({ ...p, [n]: { title: agendaTitle, items: agendaItems.slice() } }));
    setCurrentName(n);
  }, [agendaItems, agendaTitle]);
  const deletePreset = useCallback((name) => {
    setPresets((p) => { const c = { ...p }; delete c[name]; return c; });
    setCurrentName((cn) => (cn === name ? '' : cn));
  }, []);
  const importPresets = useCallback((obj) => {
    const clean = {};
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if (Array.isArray(v) || (v && typeof v === 'object')) clean[k] = normPreset(v);
    }
    setPresets((p) => ({ ...p, ...clean }));
    return Object.keys(clean).length;
  }, []);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(el.clientWidth / STAGE_W, el.clientHeight / STAGE_H));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const next = useCallback(() => setStage((s) => Math.min(MAX_STAGE, s + 1)), []);
  const prev = useCallback(() => { setPlaying(false); setStage((s) => Math.max(0, s - 1)); }, []);
  const reset = useCallback(() => { setPlaying(false); setStage(0); }, []);

  useEffect(() => {
    if (!playing) return;
    if (stage >= MAX_STAGE) { setPlaying(false); return; }
    const t = setTimeout(next, 2300);
    return () => clearTimeout(t);
  }, [playing, stage, next]);

  useEffect(() => {
    const onKey = (e) => {
      // don't hijack keys while typing in a field or while the admin panel is open
      const t = e.target;
      if (adminOpen || (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable))) return;
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); setPlaying(false); next(); }
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key.toLowerCase() === 'r') reset();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, reset, adminOpen]);

  const cap = activeStages[stage];
  const act = cap.act;
  const panels = activeNodes.filter((n) => n.kind === 'panel');
  const rest = activeNodes.filter((n) => n.kind !== 'panel').map((n) => (n.id === 'agenda' ? { ...n, items: agendaItems, title: agendaTitle } : n));

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img className="brand__logo" src="assets/aep-a.png" alt="Adobe" draggable="false" />
          <div>
            <div className="brand__title">Adobe Journey Optimizer</div>
            <div className="brand__sub">{activeBrand.subtitle}</div>
          </div>
        </div>
        <div className="controls">
          <button className="btn-icon" onClick={reset} disabled={stage === 0} aria-label="Back to beginning" title="Back to beginning">
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <path d="M3 11.5 12 4l9 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5.5 10v9.5h13V10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button className="btn-icon" onClick={() => { setPlaying(false); setStage(0); setAdminOpen(true); }} aria-label="Configure agenda" title="Configure agenda">
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9 19 19M19 5l-2.1 2.1M7.1 16.9 5 19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <button className="btn-icon" onClick={prev} disabled={stage === 0} aria-label="Back" title="Back">
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button className="btn-primary" onClick={() => { if (stage >= MAX_STAGE) reset(); else { setPlaying(false); next(); } }}>
            {stage >= MAX_STAGE ? '↺ Restart' : 'Next ›'}
          </button>
          <button className="btn-icon" onClick={() => setPlaying((p) => !p)} disabled={stage >= MAX_STAGE} aria-label={playing ? 'Pause' : 'Play'} title={playing ? 'Pause' : 'Play'}>
            {playing ? (
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
                <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path d="M7 5 19 12 7 19Z" fill="currentColor" />
              </svg>
            )}
          </button>
          <button className="btn-icon" onClick={() => setFooterCollapsed((c) => !c)} aria-label={footerCollapsed ? 'Show footer' : 'Hide footer'} title={footerCollapsed ? 'Show footer' : 'Hide footer'}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              {footerCollapsed
                ? <path d="M3 17h18M3 12h18M3 7h18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                : <path d="M3 12h18M3 7h18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
            </svg>
          </button>
        </div>
      </header>

      <div className="stageWrap" ref={wrapRef}>
        <div className="stage" style={{ width: STAGE_W, height: STAGE_H, transform: `translate(-50%, -50%) scale(${scale})` }}>
         <div style={{ position: 'absolute', left: OFFSET_X, top: OFFSET_Y, width: STAGE_W, height: STAGE_H }}>
          {panels.map((n) => <Node key={n.id} n={n} S={S} onReset={reset} />)}

          <svg className="links" viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width={STAGE_W} height={STAGE_H}>
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#8a93a3" />
              </marker>
            </defs>
            {LINKS.filter((l) => isVisible(l, S)).map((l) => (
              <path
                key={`${l.from}-${l.to}`}
                className={`link is-on ${S === l.step ? 'is-fresh' : ''}`}
                d={path(l)}
                pathLength="1"
                markerEnd={l.arrow ? 'url(#arrow)' : undefined}
              />
            ))}
          </svg>

          {rest.map((n) => <Node key={n.id} n={n} S={S} onReset={reset} />)}
          {S !== DEMO_STEP && S !== 1 && S !== 2 && (
          <div className="footer-links" style={{ left: 154, top: 712 }}>
            {/* Hidden for now — re-add to restore the AI Assistant | CX Coworker comparison matrix
            <FooterPop label="AI Assistant | CX Coworker" variant="doc"><MatrixContent /></FooterPop>
            <span className="footer-sep">·</span>
            */}
            <FooterPop label="CX Coworker" variant="cardwide"><CardBody card={CX_COWORKER_CARD} /></FooterPop>
            <span className="footer-sep">·</span>
            <FooterPop label="Journey Agent" variant="doc"><JourneyAgentContent /></FooterPop>
            <span className="footer-sep">·</span>
            <FooterPop label="Audience Agent" variant="card"><CardBody card={AUDIENCE_CARD} /></FooterPop>
            <span className="footer-sep">·</span>
            <FooterPop label="CX Coworker Welcome" variant="img">
              <img className="footer-img" src="assets/cx-coworker-welcome.webp" alt="CX Coworker welcome screen" loading="eager" decoding="async" draggable="false" />
            </FooterPop>
            <span className="footer-sep">·</span>
            <FooterPop label="Audience Agent Ex." variant="frame">
              <iframe className="footer-frame" src="audience_agent.html" title="Audience Agent — audience creation session" loading="lazy" />
            </FooterPop>
            <span className="footer-sep">·</span>
            <FooterPop label="Journey Agent Ex." variant="frame">
              <iframe className="footer-frame" src="journey_agent.html" title="Journey Agent — win-back journey creation session" loading="lazy" />
            </FooterPop>
            <span className="footer-sep">·</span>
            <FooterPop label="Email AI Ex." variant="carousel">
              <ImgCarousel images={['assets/email-agent-1.webp', 'assets/email-agent-2.webp', 'assets/email-agent-3.webp']} alt="AJO Inline AI example" />
            </FooterPop>
          </div>
          )}
         </div>
        </div>
      </div>

      <footer className={`caption${footerCollapsed ? ' caption--collapsed' : ''}`}>
        <div className={`caption__step act${act}`}>{`${cap.intro ? 'Overview' : 'Act ' + act} · ${stage + 1}/${activeStages.length}`}</div>
        <div className="caption__body">
          <div className="caption__title">{cap.title}</div>
          <div className="caption__text">{cap.text}</div>
        </div>
        <div className="dots">
          {activeStages.map((st, i) => (
            <button
              key={i}
              className={`dot act${st.act} ${i === stage ? 'is-cur' : ''} ${i < stage ? 'is-done' : ''}`}
              onClick={() => { setPlaying(false); setStage(i); }}
              aria-label={`Go to step ${i + 1}`}
            />
          ))}
        </div>
      </footer>

      {adminOpen && (
        <AdminModal
          items={agendaItems}
          setItems={setAgendaItems}
          title={agendaTitle}
          setTitle={setAgendaTitle}
          presets={presets}
          currentName={currentName}
          onSelectPreset={selectPreset}
          onSavePreset={savePreset}
          onDeletePreset={deletePreset}
          onImportPresets={importPresets}
          brands={brands}
          activeBrandKey={activeBrandKey}
          onBrandChange={handleBrandChange}
          onBrandImport={handleBrandImport}
          onBrandSave={handleBrandSave}
          onBrandDelete={handleBrandDelete}
          onClose={() => setAdminOpen(false)}
        />
      )}
    </div>
  );
}
