const SCREENERS = {
  gad7: {
    name: 'GAD-7',
    full: 'Generalized Anxiety Disorder 7',
    lead: 'Over the last two weeks, how often have you been bothered by the following?',
    max: 21,
    questions: [
      'Feeling nervous, anxious, or on edge',
      'Not being able to stop or control worrying',
      'Worrying too much about different things',
      'Trouble relaxing',
      'Being so restless that it is hard to sit still',
      'Becoming easily annoyed or irritable',
      'Feeling afraid as if something awful might happen'
    ],
    bands: [
      { min: 0, label: 'Minimal anxiety', copy: 'Your answers suggest anxiety is not a major weight right now. If something specific brought you here, that is still worth a conversation.' },
      { min: 5, label: 'Mild anxiety', copy: 'Mild symptoms are still worth paying attention to. Therapy can help you understand the pattern and practise ways to respond to it.' },
      { min: 10, label: 'Moderate anxiety', copy: 'Symptoms at this level can get in the way of daily life. CBT and exposure work are well researched for anxiety, and we can talk about what would fit you.' },
      { min: 15, label: 'Severe anxiety', copy: 'Scores in this range point to a heavy symptom load, and there are well-researched treatments for anxiety. It is worth speaking with your family doctor as well as booking the free fifteen minutes so we can make a plan together.' }
    ]
  },
  phq9: {
    name: 'PHQ-9',
    full: 'Patient Health Questionnaire 9',
    lead: 'Over the last two weeks, how often have you been bothered by the following?',
    max: 27,
    questions: [
      'Little interest or pleasure in doing things',
      'Feeling down, depressed, or hopeless',
      'Trouble falling or staying asleep, or sleeping too much',
      'Feeling tired or having little energy',
      'Poor appetite or overeating',
      'Feeling bad about yourself, or that you are a failure or have let people down',
      'Trouble concentrating on things like reading or watching television',
      'Moving or speaking slowly, or being fidgety and restless',
      'Thoughts that you would be better off dead, or of hurting yourself'
    ],
    bands: [
      { min: 0, label: 'Minimal depression', copy: 'Your answers do not point to depression right now. If something else brought you here, that is still worth talking through.' },
      { min: 5, label: 'Mild depression', copy: 'Mild symptoms are still worth paying attention to. Therapy can help you look at your routines and the thinking underneath.' },
      { min: 10, label: 'Moderate depression', copy: 'Symptoms at this level can get in the way of daily life. CBT and behavioural activation are well researched for depression, and I also use compassion-focused work.' },
      { min: 15, label: 'Moderately severe depression', copy: 'This is a real weight, and it is treatable. It is worth talking with your doctor about your options as well as starting regular sessions.' },
      { min: 20, label: 'Severe depression', copy: 'Scores in this range point to a heavy symptom load. Please do not sit with it alone. Speak with your family doctor or another health professional soon, and reach out here too if therapy is part of what you want. If you are struggling to stay safe, call or text 988 now.' }
    ]
  }
};
const SCREENER_OPTS = ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'];
const BOX_PATH = 'M40 46C140 38 250 42 358 40C362 140 356 250 360 356C250 362 140 356 42 360C38 250 44 140 40 46Z';
const PHASES = ['Breathe in', 'Hold', 'Breathe out', 'Hold'];
const state = { menu: null, sent: false, sending: false, sendError: false };

const ROUTES = {
  home: '/',
  about: '/about/',
  contact: '/contact/',
  individual: '/individual-counselling/',
  couples: '/couples-counselling/',
  meditation: '/meditation-mindfulness/',
  anxiety: '/anxiety-therapy/',
  depression: '/depression-therapy/',
  mens: '/mens-mental-health/',
  emdr: '/emdr-therapy/',
  internet: '/behavioural-addiction/',
  grief: '/grief-counselling/',
  emotions: '/emotional-regulation/'
};

function sizeMobilePanel() {
  const mp = document.getElementById('mobilePanel');
  const headerEl = document.querySelector('header');
  if (!mp || !headerEl) return;
  const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
  const headerBottom = headerEl.getBoundingClientRect().bottom;
  const avail = Math.max(160, vh - headerBottom - 10);
  mp.style.setProperty('max-height', avail + 'px', 'important');
}
window.addEventListener('resize', () => { if (state.menu === 'mobile') sizeMobilePanel(); });
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (state.menu === 'mobile') sizeMobilePanel(); });

let bodyScrollLocked = false;
let savedScrollY = 0;

function lockBodyScroll() {
  if (bodyScrollLocked) return;
  bodyScrollLocked = true;
  savedScrollY = window.scrollY || window.pageYOffset || 0;
  document.body.style.position = 'fixed';
  document.body.style.top = '-' + savedScrollY + 'px';
  document.body.style.left = '0';
  document.body.style.right = '0';
  document.body.style.width = '100%';
}

function unlockBodyScroll() {
  if (!bodyScrollLocked) return;
  bodyScrollLocked = false;
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.left = '';
  document.body.style.right = '';
  document.body.style.width = '';
  window.scrollTo(0, savedScrollY);
}

function render() {
  const show = (id, on) => {
    const el = document.getElementById(id);
    if (el) el.style.setProperty('display', on ? 'flex' : 'none', 'important');
    const btn = document.querySelector('[aria-controls="' + id + '"]');
    if (btn) btn.setAttribute('aria-expanded', on ? 'true' : 'false');
  };
  show('servicesMenu', state.menu === 'services');
  show('specMenu', state.menu === 'spec');
  show('mobilePanel', state.menu === 'mobile');
  if (state.menu === 'mobile') { sizeMobilePanel(); lockBodyScroll(); } else unlockBodyScroll();
  const sentEl = document.getElementById('sentMsg');
  if (sentEl) sentEl.style.display = state.sent ? 'block' : 'none';
  const errEl = document.getElementById('sendErrorMsg');
  if (errEl) errEl.style.display = state.sendError ? 'block' : 'none';
  const btn = document.getElementById('submitBtn');
  if (btn) { btn.disabled = state.sending; btn.textContent = state.sending ? 'Sending…' : 'Send message'; }
}

function toggleServices(e) {
  e.preventDefault(); e.stopPropagation();
  state.menu = state.menu === 'services' ? null : 'services';
  render();
}

function toggleSpec(e) {
  e.preventDefault(); e.stopPropagation();
  state.menu = state.menu === 'spec' ? null : 'spec';
  render();
}

function toggleMobile(e) {
  e.preventDefault(); e.stopPropagation();
  state.menu = state.menu === 'mobile' ? null : 'mobile';
  render();
}

function submitForm(e) {
  if (e) e.preventDefault();
  const form = e ? e.target : document.querySelector('form');
  if (!form || state.sending) return;
  const data = new FormData(form);
  data.append('access_key', '710095fb-f55f-4aa8-b63b-0cbccb80bb2e');
  data.append('subject', 'New enquiry from varuncounselling.com');
  data.append('from_name', 'V.S. Counselling website');
  state.sending = true; state.sendError = false;
  render();
  fetch('https://api.web3forms.com/submit', { method: 'POST', body: data })
    .then(r => r.json())
    .then(res => {
      if (res && res.success) { state.sending = false; state.sent = true; state.sendError = false; form.reset(); }
      else { state.sending = false; state.sendError = true; }
      render();
    })
    .catch(() => { state.sending = false; state.sendError = true; render(); });
}

if (window.matchMedia) {
  const rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onRMChange = () => { if (rmq.matches) showAllSections(); };
  if (rmq.addEventListener) rmq.addEventListener('change', onRMChange);
  else if (rmq.addListener) rmq.addListener(onRMChange);
}

document.addEventListener('click', () => { if (state.menu) { state.menu = null; render(); } });

/* ---------- Box breathing widget ---------- */
let boxBreathRAF = null;
const boxBreathState = { running: false, elapsed: 0, t0: null, reduced: false, mounted: false, len: 1 };
let bbFgPath, bbDot, bbPhaseSpan, bbCountSpan, bbToggleBtn;

function mountBoxBreath() {
  const mount = document.getElementById('boxBreathMount');
  if (!mount || boxBreathState.mounted) return;
  boxBreathState.mounted = true;
  mount.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:relative;width:100%;max-width:340px;margin:0 auto';

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 400');
  svg.style.cssText = 'width:100%;display:block;overflow:visible';

  const bgPath = document.createElementNS(svgNS, 'path');
  bgPath.setAttribute('d', BOX_PATH);
  bgPath.setAttribute('fill', 'none');
  bgPath.setAttribute('stroke', '#2E3FCB');
  bgPath.setAttribute('stroke-width', '7');
  bgPath.setAttribute('stroke-linecap', 'round');
  bgPath.setAttribute('stroke-linejoin', 'round');
  bgPath.setAttribute('opacity', '0.15');

  bbFgPath = document.createElementNS(svgNS, 'path');
  bbFgPath.setAttribute('d', BOX_PATH);
  bbFgPath.setAttribute('fill', 'none');
  bbFgPath.setAttribute('stroke', '#2E3FCB');
  bbFgPath.setAttribute('stroke-width', '8.5');
  bbFgPath.setAttribute('stroke-linecap', 'round');
  bbFgPath.setAttribute('stroke-linejoin', 'round');

  bbDot = document.createElementNS(svgNS, 'circle');
  bbDot.setAttribute('r', '9');
  bbDot.setAttribute('fill', '#CC2018');

  svg.appendChild(bgPath); svg.appendChild(bbFgPath); svg.appendChild(bbDot);

  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px';
  bbPhaseSpan = document.createElement('span');
  bbPhaseSpan.style.cssText = "font-family:'Heading Now','Archivo',sans-serif;font-style:italic;font-weight:600;font-size:30px;color:#CC2018;line-height:1";
  bbCountSpan = document.createElement('span');
  bbCountSpan.style.cssText = "font-family:'Archivo',sans-serif;font-weight:400;font-size:17px;color:#141310;opacity:0.75";
  overlay.appendChild(bbPhaseSpan); overlay.appendChild(bbCountSpan);

  bbToggleBtn = document.createElement('button');
  bbToggleBtn.type = 'button';
  bbToggleBtn.style.cssText = 'position:absolute;left:50%;bottom:-54px;transform:translateX(-50%);background:none;border:1.5px solid rgba(20,19,16,0.25);border-radius:999px;padding:9px 20px;font-size:14px;font-weight:500;color:#141310;cursor:pointer';
  bbToggleBtn.onclick = boxBreathToggle;

  wrap.appendChild(svg); wrap.appendChild(overlay); wrap.appendChild(bbToggleBtn);
  mount.appendChild(wrap);

  boxBreathState.len = bbFgPath.getTotalLength ? bbFgPath.getTotalLength() : 1;

  boxBreathState.reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (boxBreathState.reduced) {
    boxBreathState.running = false;
    boxBreathState.elapsed = 16000;
    boxBreathPaint();
  } else {
    boxBreathState.running = true;
    boxBreathState.elapsed = 0;
    boxBreathStartLoop();
  }
}

function unmountBoxBreath() {
  if (boxBreathRAF) cancelAnimationFrame(boxBreathRAF);
  boxBreathRAF = null;
  boxBreathState.mounted = false;
  boxBreathState.running = false;
  const mount = document.getElementById('boxBreathMount');
  if (mount) mount.innerHTML = '';
}

function boxBreathPaint() {
  const len = boxBreathState.len;
  const p = (boxBreathState.elapsed % 16000) / 16000;
  const idx = Math.min(3, Math.floor(p * 4));
  const count = 4 - Math.floor((p * 16) % 4);
  bbFgPath.style.strokeDasharray = len;
  bbFgPath.style.strokeDashoffset = len * (1 - p);
  const pt = bbFgPath.getPointAtLength ? bbFgPath.getPointAtLength(len * p) : { x: 40, y: 46 };
  bbDot.setAttribute('cx', pt.x);
  bbDot.setAttribute('cy', pt.y);
  bbPhaseSpan.textContent = PHASES[idx];
  bbCountSpan.textContent = boxBreathState.running ? count : 'Paused';
  bbToggleBtn.textContent = boxBreathState.running ? 'Pause' : 'Start';
}

function boxBreathTick(now) {
  boxBreathState.elapsed += now - boxBreathState.t0;
  boxBreathState.t0 = now;
  boxBreathPaint();
  boxBreathRAF = requestAnimationFrame(boxBreathTick);
}

function boxBreathStartLoop() {
  boxBreathState.t0 = performance.now();
  boxBreathPaint();
  boxBreathRAF = requestAnimationFrame(boxBreathTick);
}

function boxBreathToggle() {
  if (boxBreathState.running) {
    cancelAnimationFrame(boxBreathRAF);
    boxBreathState.running = false;
    boxBreathPaint();
  } else {
    boxBreathState.running = true;
    boxBreathStartLoop();
  }
}

/* ---------- GAD-7 / PHQ-9 screener widgets ---------- */
const screenerState = { gad7: { answers: {}, submitted: false }, phq9: { answers: {}, submitted: false } };

function mountScreener(kind, mountId) {
  const mount = document.getElementById(mountId);
  if (!mount) return;
  renderScreener(kind, mount);
}

function renderScreener(kind, mount) {
  const cfg = SCREENERS[kind] || SCREENERS.gad7;
  const st = screenerState[kind];
  const answered = Object.keys(st.answers).length;
  const total = cfg.questions.reduce((a, _, i) => a + (st.answers[i] || 0), 0);
  const complete = answered === cfg.questions.length;
  let band = cfg.bands[0];
  cfg.bands.forEach(b => { if (total >= b.min) band = b; });
  const flagged = kind === 'phq9' && (st.answers[8] || 0) > 0;

  mount.innerHTML = '';
  const container = document.createElement('div');
  container.setAttribute('data-screener', '1');
  container.style.cssText = 'background:#E9DFBF;border-radius:28px;padding:44px 46px';

  const kicker = document.createElement('span');
  kicker.style.cssText = "font-family:'Heading Now','Archivo',sans-serif;font-style:italic;font-weight:500;font-size:14px;color:#2E3FCB;display:block;margin-bottom:8px";
  kicker.textContent = cfg.name + ' · ' + cfg.full;
  container.appendChild(kicker);

  const h2 = document.createElement('h2');
  h2.style.cssText = "font-family:'Heading Now','Archivo',sans-serif;font-style:italic;font-weight:600;font-size:38px;line-height:1.06;color:#CC2018;margin:0 0 12px";
  h2.textContent = 'Where are you right now?';
  container.appendChild(h2);

  const lead = document.createElement('p');
  lead.style.cssText = 'font-size:16px;font-weight:350;line-height:1.6;margin:0 0 14px;max-width:560px';
  lead.textContent = cfg.lead + ' This is the same short questionnaire used in clinics. It takes about a minute and nothing you enter is sent, saved, or seen by anyone.';
  container.appendChild(lead);

  const disclaimer = document.createElement('p');
  disclaimer.style.cssText = 'font-size:14.5px;font-weight:500;line-height:1.55;margin:0 0 26px;max-width:560px;color:#2E3FCB';
  disclaimer.textContent = 'This is an educational self-check, not a diagnosis or an assessment. A score cannot tell you whether you have a condition, and no one reviews your answers. Only a qualified health professional can diagnose, and this tool is not a substitute for that or for medical care.';
  container.appendChild(disclaimer);

  const qList = document.createElement('div');
  qList.style.cssText = 'display:flex;flex-direction:column;gap:16px';
  cfg.questions.forEach((q, qi) => {
    const row = document.createElement('div');
    row.style.cssText = 'border-top:1px solid rgba(20,19,16,0.15);padding-top:14px;display:flex;flex-direction:column;gap:10px';
    const qSpan = document.createElement('span');
    qSpan.style.cssText = 'font-size:15.5px;font-weight:400;line-height:1.45';
    qSpan.textContent = (qi + 1) + '. ' + q;
    row.appendChild(qSpan);
    const opts = document.createElement('div');
    opts.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px';
    SCREENER_OPTS.forEach((opt, oi) => {
      const on = st.answers[qi] === oi;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-opt', '1');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.style.cssText = 'border:' + (on ? '1.5px solid #CC2018' : '1.5px solid rgba(20,19,16,0.2)') +
        ';background:' + (on ? '#CC2018' : 'transparent') +
        ';color:' + (on ? '#FCF3E3' : '#141310') +
        ';border-radius:999px;padding:9px 15px;font-size:13.5px;font-weight:' + (on ? '600' : '400') +
        ';cursor:pointer;line-height:1.2;font-family:\'Heading Now\',\'Archivo\',sans-serif';
      btn.textContent = opt;
      btn.onclick = () => { st.answers[qi] = oi; renderScreener(kind, mount); };
      opts.appendChild(btn);
    });
    row.appendChild(opts);
    qList.appendChild(row);
  });
  container.appendChild(qList);

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:26px';
  const scoreBtn = document.createElement('button');
  scoreBtn.type = 'button';
  scoreBtn.disabled = !complete;
  scoreBtn.style.cssText = 'background:' + (complete ? '#CC2018' : 'rgba(20,19,16,0.12)') +
    ';color:' + (complete ? '#FCF3E3' : 'rgba(20,19,16,0.72)') +
    ';border:0;font-size:15.5px;font-weight:600;padding:15px 30px;border-radius:999px;cursor:' + (complete ? 'pointer' : 'default') +
    ';font-family:\'Heading Now\',\'Archivo\',sans-serif';
  scoreBtn.textContent = 'See my score';
  scoreBtn.onclick = () => { st.submitted = true; renderScreener(kind, mount); };
  actionRow.appendChild(scoreBtn);
  const countSpan = document.createElement('span');
  countSpan.style.cssText = 'font-size:14px;font-weight:400;opacity:0.75';
  countSpan.textContent = answered + ' of ' + cfg.questions.length + ' answered';
  actionRow.appendChild(countSpan);
  container.appendChild(actionRow);

  if (st.submitted && complete) {
    const result = document.createElement('div');
    result.style.cssText = 'margin-top:26px;background:#FCF3E3;border:1.5px solid #CC2018;border-radius:20px;padding:26px 28px;display:flex;flex-direction:column;gap:12px';

    const rk = document.createElement('span');
    rk.style.cssText = "font-family:'Heading Now','Archivo',sans-serif;font-style:italic;font-weight:600;font-size:13px;letter-spacing:0.06em;text-transform:uppercase;color:#2E3FCB";
    rk.textContent = 'Your score';
    result.appendChild(rk);

    const scoreLine = document.createElement('span');
    scoreLine.setAttribute('data-score', '1');
    scoreLine.style.cssText = "font-family:'Heading Now','Archivo',sans-serif;font-style:italic;font-weight:600;font-size:34px;line-height:1.05;color:#CC2018";
    scoreLine.textContent = total + ' of ' + cfg.max + ': ' + band.label;
    result.appendChild(scoreLine);

    const bandCopy = document.createElement('span');
    bandCopy.style.cssText = 'font-size:15.5px;font-weight:350;line-height:1.6';
    bandCopy.textContent = band.copy;
    result.appendChild(bandCopy);

    if (flagged) {
      const warn = document.createElement('span');
      warn.style.cssText = 'font-size:14.5px;font-weight:500;line-height:1.55;color:#CC2018';
      warn.textContent = 'You answered yes to thoughts of being better off dead or hurting yourself. Please talk to someone today. Call or text 988 in Canada, any hour. If you are not safe right now, go to your nearest emergency department.';
      result.appendChild(warn);
    }

    const resultActions = document.createElement('div');
    resultActions.style.cssText = 'display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:4px';
    const bookLink = document.createElement('a');
    bookLink.href = '/contact/';
    bookLink.style.cssText = 'background:#CC2018;color:#FCF3E3;font-size:15px;font-weight:600;padding:14px 26px;border-radius:999px';
    bookLink.className = 'cta';
    bookLink.textContent = 'Book a free 15 minutes';
    resultActions.appendChild(bookLink);
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.style.cssText = "background:none;border:0;padding:0;font-size:14.5px;font-weight:500;color:#141310;text-decoration:underline;cursor:pointer;font-family:'Heading Now','Archivo',sans-serif";
    resetBtn.textContent = 'Start over';
    resetBtn.onclick = () => { screenerState[kind] = { answers: {}, submitted: false }; renderScreener(kind, mount); };
    resultActions.appendChild(resetBtn);
    result.appendChild(resultActions);

    container.appendChild(result);
  }

  const footNote = document.createElement('p');
  footNote.style.cssText = 'font-size:13px;font-weight:350;line-height:1.55;margin:26px 0 0;padding-top:18px;border-top:1px solid rgba(20,19,16,0.15);opacity:0.75';
  footNote.textContent = cfg.name + ' (' + cfg.full + ') is a public-domain screening questionnaire reproduced here for education only. Scores indicate symptom severity, not a diagnosis, and can be affected by illness, medication, sleep, and life circumstances. This page is not monitored, results are not reviewed by a clinician, and completing it does not create a client–therapist relationship. If your symptoms are affecting your daily life, please speak with your family doctor or another qualified health professional. In an emergency, call 911; for mental-health crisis support in Canada, call or text 988 at any hour.';
  container.appendChild(footNote);

  mount.appendChild(container);
}

const COG_BANDS = [
  { key: 'safety', label: 'Safety & Control', tint: '#C7A98F' },
  { key: 'blame', label: 'Responsibility & Doing', tint: '#A6BE9A' },
  { key: 'worth', label: 'Worth & Belonging', tint: '#D9BC82' },
  { key: 'self', label: 'Self & Experience', tint: '#A6C0CE' }
];
const COG_DOMAINS = [
  { key: 'safety', label: 'Safety', band: 'safety', tint: '#C7A98F' },
  { key: 'choice', label: 'Choice & Control', band: 'safety', tint: '#C49A9A' },
  { key: 'power', label: 'Power', band: 'safety', tint: '#E0A183' },
  { key: 'responsibility', label: 'Responsibility', band: 'blame', tint: '#8FA8BC' },
  { key: 'achievement', label: 'Achievement', band: 'blame', tint: '#A6A6A4' },
  { key: 'worth', label: 'Value & Worth', band: 'worth', tint: '#D2B27B' },
  { key: 'belonging', label: 'Belonging', band: 'worth', tint: '#A3B394' },
  { key: 'relationships', label: 'Relationships', band: 'worth', tint: '#8CA3B8' },
  { key: 'emotions', label: 'Emotions', band: 'self', tint: '#A2BCC8' },
  { key: 'body', label: 'Physical Self', band: 'self', tint: '#BE9496' },
  { key: 'identity', label: 'Identity', band: 'self', tint: '#E2AE8F' },
  { key: 'spirituality', label: 'Spirituality', band: 'self', tint: '#D4BB86' }
];
const COGNITIONS = [
  ['responsibility','I should have prevented it.','I am accountable but not responsible for everything.','Pv','Prevented it'],
  ['responsibility','I am a burden to others.','I can learn from my mistakes.','Bu','A burden'],
  ['responsibility','I always let people down.','I take responsibility for my growth.','Ld','Let down'],
  ['responsibility','It\u2019s my fault things went wrong.','I trust others to carry their responsibilities.','Ft','My fault'],
  ['safety','I am always in danger.','I can create safe spaces for myself.','Dg','In danger'],
  ['safety','Bad things always happen to me.','I can choose to leave unsafe situations.','Bd','Bad things'],
  ['safety','The world is not safe.','I am resilient in unsafe moments.','Wd','World unsafe'],
  ['safety','I cannot protect myself.','I can protect myself when needed.','Pt','Cannot protect'],
  ['choice','I have no control over my life.','I can make empowered choices.','Ct','No control'],
  ['choice','I am stuck forever.','I have control over my actions.','Sk','Stuck'],
  ['choice','I always make the wrong choices.','I am free to change my path.','Wc','Wrong choices'],
  ['choice','My life is controlled by others.','My choices shape my future.','Co','Controlled'],
  ['power','I am weak and powerless.','I am stronger than I think.','Wk','Powerless'],
  ['power','I can\u2019t stop what\u2019s happening to me.','I can influence my situation.','St','Cannot stop'],
  ['power','I am at the mercy of others.','I can make my voice heard.','Mc','At their mercy'],
  ['power','I have no influence over my life.','I am powerful in my own way.','If','No influence'],
  ['worth','I am invisible to others.','I am worthy of love and kindness.','Iv','Invisible'],
  ['worth','I have no purpose in life.','My flaws do not define me.','Pu','No purpose'],
  ['worth','I am flawed beyond repair.','I have inherent value and purpose.','Fl','Flawed'],
  ['worth','I don\u2019t deserve to be loved.','I am deserving of respect.','Dv','Undeserving'],
  ['belonging','I don\u2019t fit in anywhere.','I can find my community.','Fi','Do not fit'],
  ['belonging','I will always be an outsider.','I am connected to others in meaningful ways.','Ou','Outsider'],
  ['belonging','No one understands me.','I create my sense of belonging.','Un','Not understood'],
  ['belonging','I don\u2019t belong in my family or friends group.','I am welcome and valued here.','Bl','Do not belong'],
  ['emotions','My feelings are too much for others.','My emotions are valid and acceptable.','Tm','Too much'],
  ['emotions','I shouldn\u2019t feel this way.','I can express my feelings safely.','Sf','Should not feel'],
  ['emotions','I need to hide my emotions.','I can hold space for my emotions.','Hd','Must hide'],
  ['emotions','Feeling emotions makes me weak.','Feeling emotions is part of being human.','Ew','Feeling is weak'],
  ['relationships','I don\u2019t deserve good relationships.','I am worthy of healthy, loving relationships.','Dr','Undeserving'],
  ['relationships','People always leave me.','I can nurture meaningful connections.','Lv','They leave'],
  ['relationships','I am unlovable.','I bring value to my relationships.','Ul','Unlovable'],
  ['relationships','I ruin every relationship I\u2019m in.','I am capable of maintaining lasting bonds.','Ru','I ruin it'],
  ['achievement','I never succeed.','I am capable of achieving my goals.','Sc','Never succeed'],
  ['achievement','I am incapable of achieving my goals.','My efforts lead to growth and learning.','Gl','Incapable'],
  ['achievement','I fail at everything I try.','I celebrate my progress, no matter how small.','Fa','Always fail'],
  ['achievement','I am not good at anything.','I am skilled and capable in many ways.','Ng','Not good'],
  ['body','My body is broken.','My body is strong and resilient.','Br','Broken'],
  ['body','I hate how I look.','I am learning to love my body.','Lk','How I look'],
  ['body','I can\u2019t trust my body.','My body supports me every day.','Tb','Cannot trust'],
  ['body','My body is not enough.','I can take care of my body with love and kindness.','Be','Not enough'],
  ['identity','I don\u2019t know who I am.','I am discovering and embracing my true self.','Kw','Do not know'],
  ['identity','I am nothing without others.','I am more than enough, just as I am.','Nw','Nothing without'],
  ['identity','I don\u2019t have a purpose.','My identity is valuable and valid.','Pp','No purpose'],
  ['identity','I am ashamed of who I am.','I am proud of who I am becoming.','As','Ashamed'],
  ['spirituality','I am disconnected from everything.','I am connected to something greater than myself.','Dc','Disconnected'],
  ['spirituality','I have no place in the universe.','My existence has meaning and value.','Pl','No place'],
  ['spirituality','I am being punished.','I am part of the flow of life.','Pn','Punished'],
  ['spirituality','My existence is meaningless.','I am at peace with the universe around me.','Ml','Meaningless']
];
function cogTint(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
/* ---------- EMDR cognition table ---------- */
const cogState = { filter: 'all', selected: null, anchor: null, openDomain: null };
let cogBound = false;

function mountCognitions() {
  const mount = document.getElementById('cognitionMount');
  if (!mount) return;
  if (!cogBound) {
    cogBound = true;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && cogState.selected) {
        cogState.selected = null; cogState.anchor = null; renderCognitions();
      }
    });
    document.addEventListener('click', (e) => {
      if (!cogState.selected) return;
      if (e.target.closest && (e.target.closest('[data-cogcell]') || e.target.closest('[data-cogpop]'))) return;
      cogState.selected = null; cogState.anchor = null; renderCognitions();
    }, true);
  }
  renderCognitions();
}

function cogPick(key) {
  cogState.filter = key; cogState.selected = null; cogState.anchor = null; cogState.openDomain = null;
  renderCognitions();
}

function cogToggle(sym, e) {
  if (cogState.selected === sym) {
    cogState.selected = null; cogState.anchor = null; renderCognitions(); return;
  }
  const host = document.getElementById('cogDetail');
  const node = e && e.currentTarget;
  let anchor = null;
  if (host && node) {
    const h = host.getBoundingClientRect(), r = node.getBoundingClientRect();
    anchor = { left: r.left - h.left, top: r.top - h.top, bottom: r.bottom - h.top, w: r.width, hostW: h.width };
  }
  cogState.selected = sym; cogState.anchor = anchor;
  renderCognitions();
}

function cogEl(tag, style, attrs) {
  const n = document.createElement(tag);
  if (style) n.style.cssText = style;
  if (attrs) Object.keys(attrs).forEach(k => n.setAttribute(k, attrs[k]));
  return n;
}

function renderCognitions() {
  const mount = document.getElementById('cognitionMount');
  if (!mount) return;
  const reduced = prefersReducedMotion();
  const filter = cogState.filter, selected = cogState.selected;
  const all = filter === 'all';
  const FF = "font-family:'Heading Now','Archivo',sans-serif";
  mount.innerHTML = '';

  const root = cogEl('div', '', { 'data-cogtable': '1' });

  /* ---------- desktop ---------- */
  const desk = cogEl('div', '', { 'data-cogdesktop': '1' });

  const bar = cogEl('div', 'display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-bottom:' + (all ? '0' : '18px'));
  if (!all) {
    const dom = COG_DOMAINS.find(d => d.key === filter) || {};
    const st = cogEl('span', 'font-size:13px;font-weight:400;color:rgba(20,19,16,0.7)');
    st.textContent = 'Showing ' + dom.label + '.';
    bar.appendChild(st);
    const reset = cogEl('button', 'border:1.5px solid #CC2018;background:#CC2018;color:#FCF3E3;border-radius:999px;padding:7px 16px;font-size:13px;font-weight:500;cursor:pointer;line-height:1.2;' + FF,
      { type: 'button', 'data-cogchip': 'all' });
    reset.textContent = 'Show all twelve';
    reset.onclick = () => cogPick('all');
    bar.appendChild(reset);
  }
  desk.appendChild(bar);

  const cell = (dom, row, big) => {
    const neg = row[1], sym = row[3];
    const idx = COGNITIONS.findIndex(c => c[3] === sym) + 1;
    const on = selected === sym;
    const b = cogEl('button',
      'position:relative;min-width:0;width:100%;border-radius:5px;' +
      'min-height:' + (big ? '0' : '84px') + ';padding:' + (big ? '16px 14px 14px' : '9px 8px 10px') + ';cursor:pointer;' +
      'display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;text-align:left;' + FF + ';' +
      'border:1.5px solid #141310;background:' + (on ? dom.tint : '#FCF3E3') + ';' +
      'box-shadow:' + (on ? 'none' : '2px 2px 0 rgba(20,19,16,0.16)') + ';' +
      (reduced ? '' : 'transition:background-color .16s ease, transform .12s ease, box-shadow .12s ease;'),
      { type: 'button', 'data-cogcell': sym, 'aria-pressed': on ? 'true' : 'false', 'aria-label': neg });
    const n = cogEl('span', 'font-size:' + (big ? '11px' : '9px') + ';font-weight:500;color:rgba(20,19,16,0.72);line-height:1;margin-bottom:' + (big ? '6px' : '0'));
    n.textContent = idx;
    b.appendChild(n);
    const l = cogEl('span', 'font-size:' + (big ? '18px' : '10.5px') + ';font-weight:' + (big ? '400' : '450') +
      ';line-height:1.3;color:#141310;margin-top:0;padding-top:' + (big ? '8px' : '7px') +
      ';max-width:100%;overflow-wrap:break-word;hyphens:auto;display:block;text-wrap:pretty');
    l.textContent = neg;
    b.appendChild(l);
    b.onclick = (e) => cogToggle(sym, e);
    return b;
  };

  const colHead = (dom) => {
    const b = cogEl('button',
      'border:0;background:none;padding:0 2px 7px;cursor:pointer;width:100%;text-align:center;' + FF + ';' +
      'font-size:9.5px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;line-height:1.25;' +
      'color:rgba(20,19,16,0.72);min-height:34px;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:center',
      { type: 'button', 'data-cogchip': dom.key, 'aria-pressed': filter === dom.key ? 'true' : 'false' });
    b.textContent = dom.label;
    b.onclick = () => cogPick(filter === dom.key ? 'all' : dom.key);
    return b;
  };

  let grid;
  if (all) {
    grid = cogEl('div', 'display:grid;grid-template-columns:repeat(' + COG_DOMAINS.length + ',minmax(0,1fr));gap:12px;align-items:start',
      { 'data-coggrid': '1', 'data-cogall': '1' });
    COG_BANDS.forEach(bnd => {
      const doms = COG_DOMAINS.filter(d => d.band === bnd.key);
      const count = COGNITIONS.filter(c => doms.some(d => d.key === c[0])).length;
      const wrapB = cogEl('div', 'grid-column:span ' + doms.length + ';min-width:0;display:flex;flex-direction:column',
        { 'data-cogband': bnd.key });
      const barB = cogEl('div', 'background:' + bnd.tint + ';border-radius:6px 6px 0 0;padding:9px 12px;margin-bottom:10px;' +
        'min-height:46px;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:10px');
      const bt = cogEl('span', 'font-size:11px;font-weight:600;letter-spacing:0.07em;text-transform:uppercase;color:#141310;line-height:1.2');
      bt.textContent = bnd.label;
      const bc = cogEl('span', 'font-size:11px;font-weight:500;color:rgba(20,19,16,0.72)');
      bc.textContent = count;
      barB.appendChild(bt); barB.appendChild(bc);
      wrapB.appendChild(barB);
      const cols = cogEl('div', 'display:grid;grid-template-columns:repeat(' + doms.length + ',minmax(0,1fr));gap:7px;align-items:start');
      doms.forEach(dom => {
        const col = cogEl('div', 'display:flex;flex-direction:column;gap:7px;min-width:0');
        col.appendChild(colHead(dom));
        COGNITIONS.filter(c => c[0] === dom.key).forEach(row => col.appendChild(cell(dom, row, false)));
        cols.appendChild(col);
      });
      wrapB.appendChild(cols);
      grid.appendChild(wrapB);
    });
  } else {
    grid = cogEl('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;align-items:start',
      { 'data-coggrid': '1' });
    const dom = COG_DOMAINS.find(d => d.key === filter);
    COGNITIONS.filter(c => c[0] === filter).forEach(row => grid.appendChild(cell(dom, row, true)));
  }

  const host = cogEl('div', 'position:relative');
  host.id = 'cogDetail';
  host.appendChild(grid);

  if (selected) {
    const row = COGNITIONS.find(c => c[3] === selected);
    const dom = COG_DOMAINS.find(d => d.key === row[0]);
    const a = cogState.anchor;
    const W = 330;
    const above = !a || a.top > 190;
    let left = 0;
    if (a) left = Math.max(0, Math.min(a.left + a.w / 2 - W / 2, a.hostW - W));

    const pop = cogEl('div',
      'position:absolute;z-index:40;width:' + W + 'px;left:' + (a ? left : 0) + 'px;' +
      'top:' + (a ? (above ? (a.top - 12) : (a.bottom + 12)) : 0) + 'px;' +
      'transform:' + (above ? 'translateY(-100%)' : 'none') + ';' +
      'background:#FCF3E3;border:2px solid #141310;border-radius:14px;' +
      'box-shadow:5px 7px 0 rgba(20,19,16,0.2);padding:16px 18px 15px;' +
      'display:flex;flex-direction:column;gap:12px;text-align:left',
      { 'data-cogpop': selected, role: 'dialog', 'aria-label': row[1] });

    const tag = cogEl('div', 'display:flex;align-items:center;justify-content:space-between;gap:10px');
    const dlab = cogEl('span', 'display:inline-flex;align-items:center;gap:7px;font-size:10px;font-weight:600;letter-spacing:0.07em;text-transform:uppercase;color:rgba(20,19,16,0.72)');
    const dot = cogEl('span', 'width:9px;height:9px;border-radius:50%;background:' + dom.tint + ';display:block');
    dlab.appendChild(dot);
    dlab.appendChild(document.createTextNode(dom.label));
    const close = cogEl('button', 'background:none;border:0;padding:0;line-height:1;font-size:18px;color:rgba(20,19,16,0.72);cursor:pointer;' + FF,
      { type: 'button', 'aria-label': 'Close' });
    close.textContent = '×';
    close.onclick = () => { cogState.selected = null; cogState.anchor = null; renderCognitions(); };
    tag.appendChild(dlab); tag.appendChild(close);
    pop.appendChild(tag);

    const side = (label, text, color, weight, size) => {
      const box = cogEl('div', 'display:block');
      const l = cogEl('span', 'display:block;font-size:10px;font-weight:600;letter-spacing:0.07em;text-transform:uppercase;color:rgba(20,19,16,0.72);margin-bottom:5px');
      l.textContent = label;
      const v = cogEl('span', FF + ';font-size:' + size + 'px;font-weight:' + weight + ';line-height:1.32;color:' + color + ';display:block');
      v.textContent = text;
      box.appendChild(l); box.appendChild(v);
      return box;
    };
    pop.appendChild(side('The belief', row[1], '#141310', 400, 16));
    const ar = cogEl('span', 'font-size:17px;color:' + dom.tint + ';font-weight:600;line-height:1', { 'aria-hidden': 'true' });
    ar.textContent = '↓';
    pop.appendChild(ar);
    pop.appendChild(side('What it could become', row[2], '#2E3FCB', 500, 17));
    host.appendChild(pop);
  }
  desk.appendChild(host);
  root.appendChild(desk);

  /* ---------- mobile ---------- */
  const mob = cogEl('div', 'display:none', { 'data-cogmobile': '1' });
  const chips = cogEl('div', 'display:flex;gap:8px;overflow-x:auto;padding:2px 20px 14px;margin:0 -20px;-webkit-overflow-scrolling:touch',
    { 'data-cogchips': '1' });
  const mkChip = (key, label, tint) => {
    const on = filter === key;
    const b = cogEl('button',
      'flex:0 0 auto;border:1.5px solid ' + (on ? '#CC2018' : 'rgba(20,19,16,0.25)') +
      ';background:' + (on ? '#CC2018' : 'transparent') + ';color:' + (on ? '#FCF3E3' : '#141310') +
      ';border-radius:999px;padding:9px 15px;font-size:13.5px;font-weight:' + (on ? '600' : '400') +
      ';min-height:44px;cursor:pointer;line-height:1.2;' + FF +
      ';display:inline-flex;align-items:center;gap:7px;white-space:nowrap',
      { type: 'button', 'data-cogchip': key, 'aria-pressed': on ? 'true' : 'false' });
    if (tint) b.appendChild(cogEl('span', 'width:9px;height:9px;border-radius:50%;background:' + tint + ';display:block'));
    b.appendChild(document.createTextNode(label));
    b.onclick = () => cogPick(key);
    return b;
  };
  chips.appendChild(mkChip('all', 'All themes', null));
  COG_DOMAINS.forEach(d => chips.appendChild(mkChip(d.key, d.label, d.tint)));
  mob.appendChild(chips);

  const list = cogEl('div', 'display:flex;flex-direction:column;gap:10px');
  const groups = all ? COG_DOMAINS : COG_DOMAINS.filter(d => d.key === filter);
  groups.forEach(dom => {
    // one theme open at a time, so the section does not run to 48 rows on a phone
    const openHere = (!all) || cogState.openDomain === dom.key;
    const g = cogEl('div', 'display:flex;flex-direction:column;gap:8px');
    const h = cogEl('button', 'width:100%;text-align:left;border:0;cursor:pointer;background:' + dom.tint +
      ';border-radius:' + (openHere ? '8px 8px 0 0' : '8px') + ';padding:13px 14px;margin-bottom:2px;min-height:48px;' +
      'display:flex;align-items:center;justify-content:space-between;gap:10px;' + FF +
      ';font-size:11.5px;font-weight:600;letter-spacing:0.07em;text-transform:uppercase;color:#141310',
      { type: 'button', 'data-cogchip': dom.key, 'aria-expanded': openHere ? 'true' : 'false' });
    h.appendChild(document.createTextNode(dom.label));
    if (all) {
      const meta = cogEl('span', 'display:inline-flex;align-items:center;gap:9px;flex:0 0 auto');
      const cnt = cogEl('span', 'font-size:11px;font-weight:500;color:rgba(20,19,16,0.72);text-transform:none;letter-spacing:0');
      cnt.textContent = COGNITIONS.filter(c => c[0] === dom.key).length;
      const chev = cogEl('span', 'font-size:15px;color:rgba(20,19,16,0.72);line-height:1;transform:' + (openHere ? 'rotate(180deg)' : 'none'), { 'aria-hidden': 'true' });
      chev.textContent = '\u2304';
      meta.appendChild(cnt); meta.appendChild(chev);
      h.appendChild(meta);
      h.onclick = () => {
        cogState.openDomain = openHere ? null : dom.key;
        cogState.selected = null; cogState.anchor = null;
        renderCognitions();
      };
    }
    g.appendChild(h);
    (openHere ? COGNITIONS.filter(c => c[0] === dom.key) : []).forEach(row => {
      const sym = row[3], on = selected === sym;
      const idx = COGNITIONS.findIndex(c => c[3] === sym) + 1;
      const box = cogEl('div', 'display:block');
      const b = cogEl('button',
        'width:100%;text-align:left;cursor:pointer;min-height:56px;border:1.5px solid #141310;' +
        'border-radius:' + (on ? '12px 12px 0 0' : '12px') + ';background:' + (on ? dom.tint : '#FCF3E3') +
        ';padding:13px 14px;display:flex;align-items:center;gap:12px;' + FF,
        { type: 'button', 'data-cogcell': sym, 'aria-expanded': on ? 'true' : 'false' });
      const n = cogEl('span', 'font-size:11px;font-weight:500;color:rgba(20,19,16,0.72);flex:0 0 auto;width:20px');
      n.textContent = idx;
      const t = cogEl('span', 'font-size:15px;font-weight:450;line-height:1.35;color:#141310;flex:1 1 auto');
      t.textContent = row[1];
      const c = cogEl('span', 'font-size:15px;color:rgba(20,19,16,0.72);flex:0 0 auto;transform:' + (on ? 'rotate(180deg)' : 'none'), { 'aria-hidden': 'true' });
      c.textContent = '⌄';
      b.appendChild(n); b.appendChild(t); b.appendChild(c);
      b.onclick = () => { cogState.selected = on ? null : sym; cogState.anchor = null; renderCognitions(); };
      box.appendChild(b);
      if (on) {
        const x = cogEl('div', 'border:1.5px solid #141310;border-top:0;border-radius:0 0 12px 12px;background:#FCF3E3;' +
          'padding:14px 14px 16px;display:flex;flex-direction:column;gap:6px');
        const l = cogEl('span', 'font-size:10px;font-weight:600;letter-spacing:0.07em;text-transform:uppercase;color:rgba(20,19,16,0.72)');
        l.textContent = 'What it could become';
        const v = cogEl('span', FF + ';font-size:17px;font-weight:500;line-height:1.35;color:#2E3FCB');
        v.textContent = row[2];
        x.appendChild(l); x.appendChild(v);
        box.appendChild(x);
      }
      g.appendChild(box);
    });
    list.appendChild(g);
  });
  mob.appendChild(list);
  root.appendChild(mob);

  mount.appendChild(root);
}

/* ---------- Scroll reveal ---------- */
let io, sweep, mapCheck, runMapSequence;
function prefersReducedMotion() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function buildTrails() {
  document.querySelectorAll('[data-m="vdash"] svg').forEach(svg => {
    if (svg.dataset.built) return;
    const ink = svg.querySelector('[data-m="ink"]');
    const src = svg.querySelector('[data-m="draw"]');
    if (!ink || !src) return;
    svg.dataset.built = '1';
    const L = src.getTotalLength();
    const NS = 'http://www.w3.org/2000/svg';
    const segs = [];
    const chunks = [];
    for (let a = 0; a < L - 1; a += 22) {
      const dashEnd = Math.min(a + 13, L);
      for (let c = a; c < dashEnd - 0.2; c += 3) chunks.push([c, Math.min(c + 3.15, dashEnd)]);
    }
    for (const [ca, cb] of chunks) {
      const a = ca, b = cb;
      let d = '';
      for (let t = a; t < b; t += 1.6) {
        const p = src.getPointAtLength(t);
        d += (d ? 'L' : 'M') + p.x.toFixed(2) + ' ' + p.y.toFixed(2);
      }
      const e = src.getPointAtLength(b);
      d += 'L' + e.x.toFixed(2) + ' ' + e.y.toFixed(2);
      const seg = document.createElementNS(NS, 'path');
      seg.setAttribute('d', d);
      seg.setAttribute('stroke', '#4052CE');
      seg.setAttribute('stroke-width', '4.5');
      seg.setAttribute('stroke-linecap', 'round');
      seg.setAttribute('fill', 'none');
      seg.style.visibility = 'hidden';
      svg.appendChild(seg);
      segs.push(seg);
    }
    ink.remove();
    const mask = src.closest('mask');
    if (mask) mask.remove();
    svg.__segs = segs;
  });
}

function drawTrail(svg, ms) {
  const segs = svg && svg.__segs;
  if (!segs) return;
  if (!ms) { segs.forEach(seg => { seg.style.visibility = 'visible'; }); return; }
  const t0 = performance.now();
  let shown = 0;
  const tick = (now) => {
    const n = Math.min(segs.length, Math.ceil((now - t0) / ms * segs.length));
    while (shown < n) segs[shown++].style.visibility = 'visible';
    if (shown < segs.length) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function showAllSections() {
  document.querySelectorAll('[data-m="dash"] img').forEach(im => {
    im.style.transition = 'none';
    im.style.clipPath = 'none';
  });
  buildTrails();
  document.querySelectorAll('[data-m="vdash"] svg').forEach(sv => drawTrail(sv, 0));
  document.querySelectorAll('section, [data-step], [data-fade]').forEach(el => {
    el.dataset.reveal = '1';
    el.style.transition = 'none';
    el.style.transitionDelay = '';
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}

function setupReveal() {
  if (prefersReducedMotion()) { showAllSections(); return; }
  if (!('IntersectionObserver' in window)) return;
  if (!io) {
    buildTrails();
    runMapSequence = () => {
      const steps = [...document.querySelectorAll('[data-step]')]
        .sort((a, b) => a.dataset.step - b.dataset.step);
      const across = document.querySelectorAll('[data-m="dash"] img');
      let t = 120;
      steps.forEach((el, i) => {
        setTimeout(() => { el.style.opacity = '1'; el.style.transform = 'none'; }, t);
        t += 560;
        const line = across[i], svg = el.querySelector('[data-m="vdash"] svg');
        if (!line && !svg) return;
        setTimeout(() => {
          if (line) line.style.clipPath = 'inset(0)';
          if (svg) drawTrail(svg, 1500);
        }, t);
        t += 900;
      });
    };
    const reveal = (el) => { el.style.opacity = '1'; el.style.transform = 'none'; io.unobserve(el); };
    io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting || en.boundingClientRect.top < window.innerHeight) reveal(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    sweep = () => {
      document.querySelectorAll('[data-reveal]').forEach(el => {
        if (el.style.opacity === '0' && el.getBoundingClientRect().top < window.innerHeight) reveal(el);
      });
    };
    window.addEventListener('scroll', sweep, { passive: true });
    window.addEventListener('resize', sweep);
  }
  document.querySelectorAll('[data-fade]').forEach(el => {
    if (el.dataset.reveal) return;
    el.dataset.reveal = '1';
    const n = parseInt(el.dataset.fade, 10) || 1;
    el.style.transition = 'opacity 0.75s cubic-bezier(0.22,0.61,0.36,1), transform 0.75s cubic-bezier(0.22,0.61,0.36,1)';
    el.style.transitionDelay = ((n - 1) * 0.18) + 's';
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) { el.style.opacity = '1'; el.style.transform = 'none'; return; }
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    io.observe(el);
  });
  document.querySelectorAll('section, [data-step]').forEach(el => {
    if (el.dataset.reveal) return;
    el.dataset.reveal = '1';
    const step = el.dataset.step ? parseInt(el.dataset.step, 10) : 0;
    const r = el.getBoundingClientRect();
    const visible = r.top < window.innerHeight * 0.9;
    el.style.transition = 'opacity 0.7s cubic-bezier(0.22,0.61,0.36,1), transform 0.7s cubic-bezier(0.22,0.61,0.36,1)';
    if (step) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(16px)';
      return;
    }
    if (visible) { el.style.opacity = '1'; el.style.transform = 'none'; return; }
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    io.observe(el);
  });
  const map = document.querySelector('[data-m="map"]');
  if (map && !map.dataset.seq) {
    map.dataset.seq = '1';
    const check = () => {
      if (map.dataset.seqRun) return;
      if (map.getBoundingClientRect().top > window.innerHeight * 0.88) return;
      map.dataset.seqRun = '1';
      window.removeEventListener('scroll', check);
      runMapSequence();
    };
    mapCheck = check;
    window.addEventListener('scroll', check, { passive: true });
    requestAnimationFrame(check);
  }
  if (sweep) requestAnimationFrame(sweep);
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !state.menu) return;
  const id = { services: 'servicesMenu', spec: 'specMenu', mobile: 'mobilePanel' }[state.menu];
  state.menu = null; render();
  const btn = document.querySelector('[aria-controls="' + id + '"]');
  if (btn) btn.focus();
});

function boot() {
  // Old links used /#about and so on; send them to the real page.
  const old = (location.hash || '').replace('#', '');
  if (location.pathname === '/' && old !== 'home' && ROUTES[old]) { location.replace(ROUTES[old]); return; }
  render();
  mountScreener('gad7', 'gad7Mount');
  mountScreener('phq9', 'phq9Mount');
  mountCognitions();
  mountBoxBreath();
  setupReveal();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
// Coming back with the browser's Back button should not find a menu still open.
window.addEventListener('pageshow', (e) => { if (e.persisted) { state.menu = null; render(); } });
