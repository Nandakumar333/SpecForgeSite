/**
 * SpecForge Pipeline Module
 * 7-step interactive SaaS compilation engine — no ES6 modules.
 */

var demoState = {
  panel: 0,
  prompt: '',
  arch: 'Microservices',
  scale: 'Medium (10k–100k users)',
  stack: { fe: 'Next.js', be: 'Node.js', db: 'PostgreSQL', cache: 'Redis', stream: 'Kafka' },
  deploy: 'SpecForge Cloud',
};

var tabLabels = ['Prompt', 'Clarify', 'Specs', 'Stack', 'Services', 'Deploy', 'Live!'];
var urls = [
  'specforge.app/new',
  'specforge.app/clarify',
  'specforge.app/spec/breakdown',
  'specforge.app/spec/stack',
  'specforge.app/spec/services',
  'specforge.app/spec/deploy',
  'app.specforge.app/your-crm 🟢'
];

var specYAMLS = {
  1: 'spec: "01"\ntitle: "App Overview & Strategy"\ndescription: "Core market specifications, customer profile target criteria, and MVP scaling constraints."\nfeatures:\n  - user_personas: "Sales Leads, Small Business Owners, Project Managers"\n  - monetization: "Subscription model SaaS, priority features locked"\n  - competitive_advantage: "Zero DevOps time, instant cascading re-generations"',
  2: 'spec: "02"\ntitle: "Architecture Map & Topology"\ntopology: "Microservices"\ngateway: "Nginx reverse proxy on Port 80"\nnetwork_mesh: "Docker compose overlay networking bridge"\ncaching:\n  strategy: "Redis Cache Key-Value storage"\n  ttl: "3600 seconds"\nevent_broker: "Apache Kafka messaging pipeline broker"',
  3: 'spec: "03"\ntitle: "Feature Breakdown & Modules"\nmodules:\n  - Auth: "JWT secure validation, multi-tenancy access scopes"\n  - Billing: "Stripe transaction log sync, checkout portal integrations"\n  - Notification: "SMTP e-mail dispatcher hooked into Kafka events pipeline"\n  - Core Module: "CRM or PM main dashboards with fully reactive client updates"\n  - AI Engine: "Python FastAPI container using LangChain pipelines"',
  4: 'spec: "04"\ntitle: "Tech Stack Allocations"\nfrontend: "Next.js (default)"\nbackend: "Node.js (default)"\ndatabase: "PostgreSQL relational DB"\ncaching_layer: "Redis"\nevent_streaming: "Kafka Cluster"',
  5: 'spec: "05"\ntitle: "Services Ports & Dependencies"\nports:\n  auth_service: 3001\n  billing_service: 3002\n  crm_core: 3003\n  ai_engine: 3004\n  notification_service: 3005\n  analytics_service: 3006\n  admin_dashboard: 3007\ndeployment_containerization: "Docker Compose"',
  6: 'spec: "06"\ntitle: "Infrastructure & CI/CD Pipelines"\ncloud_provider: "SpecForge Managed Cloud AP-South-1"\nmonitoring: "Datadog health dashboards"\nci_cd: "GitHub Actions automated runner"\nssl_provisioning: "Let\'s Encrypt automated TLS certificates"'
};

var activeEditingSpec = 3;
var specTermTimeout;
var svcTimers = [];

/* ───────────────────────────── PANELS HTML ───────────────────────────── */
var panelsHTML = [
/* 0 - Prompt */
'<div class="demo-panel active" id="panel-0">' +
'  <div class="prompt-area">' +
'    <h3>What do you want to build?</h3>' +
'    <p>Describe your SaaS idea in one sentence. We handle the architecture, specs, and deployment.</p>' +
'    <div class="prompt-examples">' +
'      <button class="prompt-chip" onclick="selectChip(this,\'A B2B SaaS CRM platform featuring real-time deal metrics, automated sales routing, and an AI outreach email assistant.\')">AI CRM Platform</button>' +
'      <button class="prompt-chip" onclick="selectChip(this,\'A real-time Kanban project manager dashboard supporting task drag-and-drop, sprints tracking, and instant notifications.\')">Project Manager</button>' +
'      <button class="prompt-chip" onclick="selectChip(this,\'An interactive E-learning LMS student portal featuring video lessons, multi-chapter outline, and graded quizzes.\')">E-Learning SaaS</button>' +
'      <button class="prompt-chip" onclick="selectChip(this,\'A subscription invoicing billing portal with visual transaction logs, dynamic metrics reports, and Stripe payment integration.\')">Billing Dashboard</button>' +
'    </div>' +
'    <div class="prompt-input-wrap">' +
'      <textarea class="prompt-input" id="prompt-text" placeholder="e.g. A B2B invoicing SaaS with team roles, PDF generation, and Stripe billing..."></textarea>' +
'      <button class="prompt-go" onclick="goToPanel1()">Next →</button>' +
'    </div>' +
'    <p style="font-size:.75rem;color:var(--muted2)">✦ Or click an example above to fill automatically</p>' +
'  </div>' +
'</div>',

/* 1 - Clarify */
'<div class="demo-panel" id="panel-1">' +
'  <div class="clarify-wrap">' +
'    <h3>Architecture Clarification</h3>' +
'    <div class="clarify-sub" id="clarify-prompt-display">— your prompt here —</div>' +
'    <div class="q-block">' +
'      <div class="q-label">Architecture pattern</div>' +
'      <div class="q-options">' +
'        <button class="q-opt sel" onclick="selectQ(this,\'arch\',\'Microservices\')">Microservices</button>' +
'        <button class="q-opt" onclick="selectQ(this,\'arch\',\'Monolith\')">Monolith</button>' +
'        <button class="q-opt" onclick="selectQ(this,\'arch\',\'Serverless\')">Serverless</button>' +
'        <button class="q-opt" onclick="selectQ(this,\'arch\',\'Hybrid\')">Hybrid</button>' +
'      </div>' +
'    </div>' +
'    <div class="q-block">' +
'      <div class="q-label">Expected scale</div>' +
'      <div class="q-options">' +
'        <button class="q-opt" onclick="selectQ(this,\'scale\',\'Small (<10k users)\')">Small (&lt;10k)</button>' +
'        <button class="q-opt sel" onclick="selectQ(this,\'scale\',\'Medium (10k–100k users)\')">Medium (10k–100k)</button>' +
'        <button class="q-opt" onclick="selectQ(this,\'scale\',\'Large (100k+)\')">Large (100k+)</button>' +
'      </div>' +
'    </div>' +
'    <div class="q-block">' +
'      <div class="q-label">Compliance requirements</div>' +
'      <div class="q-options">' +
'        <button class="q-opt" onclick="toggleQ(this)">GDPR</button>' +
'        <button class="q-opt" onclick="toggleQ(this)">SOC 2</button>' +
'        <button class="q-opt" onclick="toggleQ(this)">HIPAA</button>' +
'        <button class="q-opt sel" onclick="toggleQ(this)">None for now</button>' +
'      </div>' +
'    </div>' +
'    <button class="clarify-next" onclick="goToPanel2()">Generate Feature Breakdown →</button>' +
'  </div>' +
'</div>',

/* 2 - Spec Breakdown */
'<div class="demo-panel" id="panel-2">' +
'  <div class="spec-breakdown">' +
'    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.2rem">' +
'      <div>' +
'        <h3 style="font-family:\'Clash Display\',sans-serif;font-size:1.3rem;font-weight:700">Spec 03 — Feature Breakdown</h3>' +
'        <p style="font-size:.8rem;color:var(--muted);margin-top:.2rem">Click any spec card to view/edit YAML</p>' +
'      </div>' +
'      <span style="font-size:.72rem;font-family:\'JetBrains Mono\',monospace;color:var(--emerald);background:var(--emerald-dim);padding:.3rem .7rem;border-radius:6px">AI-generated • editable</span>' +
'    </div>' +
'    <div class="spec-progress">' +
'      <span id="spec-status-indicator">Compiling specs...</span>' +
'      <div class="spec-bar"><div class="spec-bar-fill" id="spec-bar-fill"></div></div>' +
'      <span id="spec-ratio-indicator">4/7 complete</span>' +
'    </div>' +
'    <div class="spec-cards">' +
'      <div class="spec-card2 done" onclick="openSpecEditor(1)"><div class="sc-header"><span class="sc-num">SPEC 01</span><span class="sc-status done">✓ done</span></div><div class="sc-title">App Overview</div><div class="sc-desc">Core purpose, value propositions, and scope of CRM/PM module.</div></div>' +
'      <div class="spec-card2 done" onclick="openSpecEditor(2)"><div class="sc-header"><span class="sc-num">SPEC 02</span><span class="sc-status done">✓ done</span></div><div class="sc-title">Architecture</div><div class="sc-desc">Microservices topology, API boundaries, and network reverse proxy bindings.</div></div>' +
'      <div class="spec-card2 done" onclick="openSpecEditor(3)"><div class="sc-header"><span class="sc-num">SPEC 03</span><span class="sc-status done">✓ done</span></div><div class="sc-title">Feature Breakdown</div><div class="sc-desc">Module scopes for Auth, Billing, dashboard portals, and databases.</div></div>' +
'      <div class="spec-card2" onclick="openSpecEditor(4)"><div class="sc-header"><span class="sc-num">SPEC 04</span><span class="sc-status active" id="sc-status-04">● generating</span></div><div class="sc-title">Dev Stack</div><div class="sc-desc">Frontend, backend, databases, and message stream allocations.</div></div>' +
'      <div class="spec-card2" onclick="openSpecEditor(5)"><div class="sc-header"><span class="sc-num">SPEC 05</span><span class="sc-status pending" id="sc-status-05">○ pending</span></div><div class="sc-title">Microservices List</div><div class="sc-desc">Comprehensive list of ports, technologies, and package configurations.</div></div>' +
'      <div class="spec-card2" onclick="openSpecEditor(6)"><div class="sc-header"><span class="sc-num">SPEC 06</span><span class="sc-status pending" id="sc-status-06">○ pending</span></div><div class="sc-title">Deploy Config</div><div class="sc-desc">Cloud environments, Terraform configs, and CI/CD parameters.</div></div>' +
'    </div>' +
'    <div class="term-box" id="spec-terminal"></div>' +
'    <button class="spec-next" id="spec-next-btn" onclick="gotoPanel(3)" disabled style="opacity: 0.5; pointer-events: none;">● Compiling Specifications...</button>' +
'  </div>' +
'</div>',

/* 3 - Stack */
'<div class="demo-panel" id="panel-3">' +
'  <div class="stack-wrap">' +
'    <h3>Spec 04 — Dev Stack Selection</h3>' +
'    <div class="stack-sub">Recommended based on your setup. Click any stack card to alter it.</div>' +
'    <div class="stack-row">' +
'      <div class="stack-card sel" onclick="selectStack(this,\'fe\',\'Next.js\')"><div class="stack-icon">⚛️</div><div class="stack-name">Next.js</div><div class="stack-tag">frontend</div></div>' +
'      <div class="stack-card" onclick="selectStack(this,\'fe\',\'React + Vite\')"><div class="stack-icon">⚡</div><div class="stack-name">React + Vite</div><div class="stack-tag">frontend</div></div>' +
'      <div class="stack-card" onclick="selectStack(this,\'fe\',\'Vue 3\')"><div class="stack-icon">💚</div><div class="stack-name">Vue 3</div><div class="stack-tag">frontend</div></div>' +
'    </div>' +
'    <div class="stack-row">' +
'      <div class="stack-card sel" onclick="selectStack(this,\'be\',\'Node.js\')"><div class="stack-icon">🟢</div><div class="stack-name">Node.js</div><div class="stack-tag">backend</div></div>' +
'      <div class="stack-card" onclick="selectStack(this,\'be\',\'Python FastAPI\')"><div class="stack-icon">🐍</div><div class="stack-name">Python API</div><div class="stack-tag">backend</div></div>' +
'      <div class="stack-card" onclick="selectStack(this,\'be\',\'Go Fiber\')"><div class="stack-icon">🐹</div><div class="stack-name">Go Fiber</div><div class="stack-tag">backend</div></div>' +
'    </div>' +
'    <div class="stack-row">' +
'      <div class="stack-card sel" onclick="selectStack(this,\'db\',\'PostgreSQL\')"><div class="stack-icon">🐘</div><div class="stack-name">PostgreSQL</div><div class="stack-tag">database</div></div>' +
'      <div class="stack-card sel" onclick="selectStack(this,\'cache\',\'Redis\')"><div class="stack-icon">🔴</div><div class="stack-name">Redis</div><div class="stack-tag">cache</div></div>' +
'      <div class="stack-card sel" onclick="selectStack(this,\'stream\',\'Kafka\')"><div class="stack-icon">📨</div><div class="stack-name">Kafka</div><div class="stack-tag">streaming</div></div>' +
'    </div>' +
'    <button class="stack-next" onclick="gotoPanel(4)">Generate Microservices →</button>' +
'  </div>' +
'</div>',

/* 4 - Services */
'<div class="demo-panel" id="panel-4">' +
'  <div class="services-wrap">' +
'    <h3>Spec 05 — Microservices</h3>' +
'    <div class="svc-sub">8 services structured. Select all or compile individually.</div>' +
'    <div class="svc-actions">' +
'      <button class="svc-btn" onclick="runAllServices()">▶ Run All Services</button>' +
'      <button class="svc-btn outline" onclick="resetServices()">↺ Reset</button>' +
'    </div>' +
'    <div class="svc-grid" id="svc-grid"></div>' +
'    <div class="term-box" id="services-terminal"></div>' +
'    <button class="svc-deploy" onclick="gotoPanel(5)" id="svc-next-btn" disabled style="opacity: 0.5; pointer-events: none; background: var(--bg2); color: var(--muted);">● Awaiting Services Compilation...</button>' +
'  </div>' +
'</div>',

/* 5 - Deploy */
'<div class="demo-panel" id="panel-5">' +
'  <div class="deploy-wrap">' +
'    <h3>Spec 06 — Deployment</h3>' +
'    <div class="deploy-sub">Choose where your app lives. Both options come with CI/CD, SSL, and monitoring.</div>' +
'    <div class="deploy-options">' +
'      <div class="deploy-opt" onclick="selectDeploy(this,\'AWS\')"><div class="deploy-icon">☁️</div><div class="deploy-name">Your Cloud</div><div class="deploy-desc">AWS / GCP / Azure — deploy to your own infra. Full IaC included.</div></div>' +
'      <div class="deploy-opt sel" onclick="selectDeploy(this,\'SpecForge Cloud\')"><div class="deploy-icon">⚡</div><div class="deploy-name">SpecForge Cloud</div><div class="deploy-desc">Managed hosting. Zero DevOps. Live in under 2 minutes.</div></div>' +
'    </div>' +
'    <div style="background:var(--bg2);border:1px solid var(--border);border-radius:12px;padding:1rem;margin-bottom:1.2rem;text-align:left">' +
'      <div style="font-size:.72rem;font-family:\'JetBrains Mono\',monospace;color:var(--muted);margin-bottom:.5rem">deploy.config.yml</div>' +
'      <div style="font-family:\'JetBrains Mono\',monospace;font-size:.72rem;line-height:1.8;color:var(--muted)">' +
'        <span style="color:var(--blue)">provider</span>: <span style="color:var(--emerald)" id="deploy-provider-txt">specforge</span><br>' +
'        <span style="color:var(--blue)">region</span>: <span style="color:var(--gold)">ap-south-1</span><br>' +
'        <span style="color:var(--blue)">ssl</span>: <span style="color:var(--emerald)">true</span> &nbsp;<span style="color:var(--muted2)"># auto</span><br>' +
'        <span style="color:var(--blue)">ci_cd</span>: <span style="color:var(--emerald)">github-actions</span><br>' +
'        <span style="color:var(--blue)">monitoring</span>: <span style="color:var(--emerald)">datadog</span>' +
'      </div>' +
'    </div>' +
'    <button class="deploy-launch" onclick="launchAppDeployment()">🚀 Launch App</button>' +
'  </div>' +
'</div>',

/* 6 - Live */
'<div class="demo-panel" id="panel-6">' +
'  <div class="live-wrap">' +
'    <div class="live-check">🚀</div>' +
'    <h3>Your app is live!</h3>' +
'    <p style="color:var(--muted);font-size:.9rem;margin-bottom:.5rem" id="deploy-info-txt">Deployed in 1m 42s to SpecForge Cloud (ap-south-1)</p>' +
'    <div class="live-url">🟢 <span id="live-url-txt">your-crm.specforge.app</span></div>' +
'    <div class="live-metrics">' +
'      <div class="live-metric"><div class="lm-num">8</div><div class="lm-label">Services live</div></div>' +
'      <div class="live-metric"><div class="lm-num">7</div><div class="lm-label">Specs complete</div></div>' +
'      <div class="live-metric"><div class="lm-num">100%</div><div class="lm-label">Health check</div></div>' +
'      <div class="live-metric"><div class="lm-num">&lt;2min</div><div class="lm-label">Deploy time</div></div>' +
'    </div>' +
'    <p style="font-size:.78rem;color:var(--muted);margin-bottom:1.5rem">CI/CD pipeline active • SSL enabled • Monitoring connected</p>' +
'    <div style="display:flex;gap:.7rem;justify-content:center;flex-wrap:wrap">' +
'      <button class="btn-hero" onclick="openLiveAppDemo()" style="font-size:.85rem;box-shadow:0 0 15px var(--emerald);">⚡ Open Live App Demo</button>' +
'      <button class="live-restart" onclick="gotoPanel(0)">↺ Reset Pipeline</button>' +
'    </div>' +
'  </div>' +
'</div>'
];

/* ───────────────────────────── INIT ───────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  initTabs();
  injectPanels();
  gotoPanel(0);

  // Sync prompt in real-time when user types
  var pt = document.getElementById('prompt-text');
  if (pt) {
    pt.addEventListener('input', function () {
      demoState.prompt = pt.value.trim();
    });
  }
});

function initTabs() {
  var tabsEl = document.getElementById('demo-tabs');
  if (!tabsEl) return;
  tabsEl.innerHTML = '';
  tabLabels.forEach(function (t, i) {
    var btn = document.createElement('button');
    btn.className = 'demo-tab' + (i === 0 ? ' active' : '');
    btn.textContent = t;
    btn.onclick = function () { gotoPanel(i); };
    tabsEl.appendChild(btn);
  });
}

function injectPanels() {
  var container = document.getElementById('demo-panels');
  if (!container) return;
  container.innerHTML = panelsHTML.join('');
}

/* ───────────────────────────── PANEL CONTROLLER ───────────────────────────── */
function gotoPanel(n) {
  demoState.panel = n;
  document.querySelectorAll('.demo-panel').forEach(function (p, i) {
    p.style.display = i === n ? 'flex' : 'none';
    p.classList.toggle('active', i === n);
  });
  document.querySelectorAll('.demo-tab').forEach(function (t, i) {
    t.classList.toggle('active', i === n);
  });
  var urlTxt = document.getElementById('url-text');
  if (urlTxt) urlTxt.textContent = urls[n];

  if (n === 1) {
    var pt = document.getElementById('prompt-text');
    var disp = document.getElementById('clarify-prompt-display');
    if (pt && disp) disp.textContent = '"' + (pt.value.trim() || 'AI CRM Platform') + '"';
  }
  if (n === 2) { startSpecGenerationLogs(); }
  if (n === 4) {
    renderServicesList();
    var sTerm = document.getElementById('services-terminal');
    if (sTerm) {
      sTerm.innerHTML = '';
      writeTermLine(sTerm, '[System] Port topology generated. Choose Run All Services or compile individually.', 'info');
    }
    // Reset services proceed button on panel entry
    var sNextBtn = document.getElementById('svc-next-btn');
    if (sNextBtn) {
      sNextBtn.disabled = true;
      sNextBtn.style.opacity = '0.5';
      sNextBtn.style.pointerEvents = 'none';
      sNextBtn.style.background = 'var(--bg2)';
      sNextBtn.style.color = 'var(--muted)';
      sNextBtn.style.boxShadow = 'none';
      sNextBtn.style.animation = 'none';
      sNextBtn.textContent = '● Awaiting Services Compilation...';
    }
  }
  if (n === 6) {
    var pt2 = document.getElementById('prompt-text');
    var slug = (pt2 && pt2.value)
      ? pt2.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 20)
      : 'your-crm';
    var liveUrl = document.getElementById('live-url-txt');
    if (liveUrl) liveUrl.textContent = slug + '.specforge.app';
    if (urlTxt) urlTxt.textContent = slug + '.specforge.app 🟢';
    var depInfo = document.getElementById('deploy-info-txt');
    if (depInfo) depInfo.textContent = 'Deployed in 1m 42s to ' + demoState.deploy + ' (ap-south-1)';
  }
}

function goToPanel1() {
  var t = document.getElementById('prompt-text');
  if (!t || !t.value.trim()) {
    if (t) { t.style.borderColor = 'var(--coral)'; setTimeout(function () { t.style.borderColor = ''; }, 1200); }
    return;
  }
  demoState.prompt = t.value.trim();
  gotoPanel(1);
}

function goToPanel2() { gotoPanel(2); }

function selectChip(el, text) {
  document.querySelectorAll('.prompt-chip').forEach(function (c) { c.classList.remove('selected'); });
  el.classList.add('selected');
  var pt = document.getElementById('prompt-text');
  if (pt) pt.value = text;
  demoState.prompt = text;
}

function selectQ(el, key, val) {
  el.closest('.q-options').querySelectorAll('.q-opt').forEach(function (b) { b.classList.remove('sel'); });
  el.classList.add('sel');
  demoState[key] = val;
}

function toggleQ(el) { el.classList.toggle('sel'); }

function selectStack(el, key, val) {
  el.closest('.stack-row').querySelectorAll('.stack-card').forEach(function (c) { c.classList.remove('sel'); });
  el.classList.add('sel');
  demoState.stack[key] = val;
  renderServicesList();
}

function selectDeploy(el, val) {
  document.querySelectorAll('.deploy-opt').forEach(function (o) { o.classList.remove('sel'); });
  el.classList.add('sel');
  demoState.deploy = val;
  var t = document.getElementById('deploy-provider-txt');
  if (t) t.textContent = val === 'SpecForge Cloud' ? 'specforge' : val.toLowerCase().replace(/\s/g, '-');
}

/* ───────────────────────────── SPEC GENERATION LOGS ───────────────────────────── */
function writeTermLine(term, text, type) {
  var line = document.createElement('div');
  line.className = 'term-line ' + (type || '');
  line.textContent = text;
  term.appendChild(line);
  term.scrollTop = term.scrollHeight;
}

function startSpecGenerationLogs() {
  var term = document.getElementById('spec-terminal');
  var fill = document.getElementById('spec-bar-fill');
  var ratio = document.getElementById('spec-ratio-indicator');
  var specInd = document.getElementById('spec-status-indicator');
  if (!term || !fill || !ratio || !specInd) return;

  if (specTermTimeout) clearTimeout(specTermTimeout);

  term.innerHTML = '';
  fill.style.width = '10%';
  ratio.textContent = '1/7 complete';
  specInd.textContent = 'Compiling App Overview specs...';

  // Reset proceed button to compiling state
  var nextBtn = document.getElementById('spec-next-btn');
  if (nextBtn) {
    nextBtn.disabled = true;
    nextBtn.style.opacity = '0.5';
    nextBtn.style.pointerEvents = 'none';
    nextBtn.style.boxShadow = 'none';
    nextBtn.style.animation = 'none';
    nextBtn.textContent = '● Compiling Specifications...';
  }

  var sc4 = document.getElementById('sc-status-04');
  var sc5 = document.getElementById('sc-status-05');
  var sc6 = document.getElementById('sc-status-06');
  if (sc4) { sc4.className = 'sc-status pending'; sc4.textContent = '○ pending'; }
  if (sc5) { sc5.className = 'sc-status pending'; sc5.textContent = '○ pending'; }
  if (sc6) { sc6.className = 'sc-status pending'; sc6.textContent = '○ pending'; }

  var logs = [
    { text: '[Pipeline] Initializing spec compiler...', type: '', width: '15%', ratio: '1/7 complete', ind: 'Booting Pipeline compiler...' },
    { text: '[Pipeline] Connected to Gemini 1.5 Pro Spec Model successfully.', type: 'info', width: '25%', ratio: '2/7 complete', ind: 'Structuring target specifications...' },
    { text: '[Pipeline] Parsing user prompt: "' + (demoState.prompt || 'AI CRM Platform') + '"', type: 'accent', width: '30%', ratio: '2/7 complete', ind: 'Parsing guidelines...' },
    { text: '[Pipeline] Architecture constraints configured: ' + demoState.arch, type: 'accent', width: '35%', ratio: '2/7 complete', ind: 'Setting architecture...' },
    { text: '[Pipeline] Expected Scale: ' + demoState.scale, type: 'accent', width: '40%', ratio: '3/7 complete', ind: 'Compiling scalability parameters...' },
    { text: '[SPEC-01] Analysing target personas & value proposition...', type: 'info', width: '45%', ratio: '3/7 complete', ind: 'Compiling SPEC 01 (App Overview)...' },
    { text: '[SPEC-01] Created overview.yaml spec successfully.', type: 'success', width: '50%', ratio: '3/7 complete', ind: 'SPEC 01 compiled.' },
    { text: '[SPEC-02] Designing service topologies and networking boundary...', type: 'info', width: '55%', ratio: '4/7 complete', ind: 'Compiling SPEC 02 (Architecture)...' },
    { text: '[SPEC-02] Created architecture.yaml spec successfully.', type: 'success', width: '60%', ratio: '4/7 complete', ind: 'SPEC 02 compiled.' },
    { text: '[SPEC-03] Modeling features, databases and RBAC user permissions...', type: 'info', width: '65%', ratio: '5/7 complete', ind: 'Compiling SPEC 03 (Features)...' },
    { text: '[SPEC-03] Created features.yaml spec successfully.', type: 'success', width: '70%', ratio: '5/7 complete', ind: 'SPEC 03 compiled.' },
    { text: '[SPEC-04] Auto-detecting dev stack components...', type: 'info', width: '80%', ratio: '6/7 complete', ind: 'Recommending optimal dev stack...' },
    { text: '[SPEC-04] Stack recommendation generated.', type: 'success', width: '90%', ratio: '6/7 complete', ind: 'SPEC 04 ready.' },
    { text: '[Pipeline] Pipeline generation complete! 100% specifications built.', type: 'success', width: '100%', ratio: '7/7 complete', ind: 'Specifications Complete!' }
  ];

  var idx = 0;
  function printNext() {
    if (idx < logs.length) {
      writeTermLine(term, logs[idx].text, logs[idx].type);
      fill.style.width = logs[idx].width;
      ratio.textContent = logs[idx].ratio;
      specInd.textContent = logs[idx].ind;
      if (idx === 7 && sc4) { sc4.className = 'sc-status done'; sc4.textContent = '✓ done'; if (sc5) { sc5.className = 'sc-status active'; sc5.textContent = '● generating'; } }
      if (idx === 10 && sc5) { sc5.className = 'sc-status done'; sc5.textContent = '✓ done'; if (sc6) { sc6.className = 'sc-status active'; sc6.textContent = '● generating'; } }
      if (idx === 13 && sc6) { sc6.className = 'sc-status done'; sc6.textContent = '✓ done'; }
      idx++;
      specTermTimeout = setTimeout(printNext, 120 + Math.random() * 100);
    } else {
      // Spec compilation complete — enable proceed next button!
      var nextBtnFinish = document.getElementById('spec-next-btn');
      if (nextBtnFinish) {
        nextBtnFinish.disabled = false;
        nextBtnFinish.style.opacity = '1';
        nextBtnFinish.style.pointerEvents = 'auto';
        nextBtnFinish.style.boxShadow = '0 0 20px rgba(0, 229, 160, 0.4)';
        nextBtnFinish.textContent = 'Choose Your Dev Stack →';
        nextBtnFinish.style.animation = 'pulse-glow 2s infinite';
      }
    }
  }
  printNext();
}

/* ───────────────────────────── SPEC EDITOR ───────────────────────────── */
function openSpecEditor(num) {
  activeEditingSpec = num;
  var modal = document.getElementById('spec-editor-modal');
  var title = document.getElementById('spec-modal-title');
  var editor = document.getElementById('spec-editor-text');
  if (modal && title && editor) {
    title.textContent = 'Spec Editor — SPEC 0' + num;
    editor.value = specYAMLS[num] || 'spec: "0' + num + '"\nstatus: "AI Generated"';
    modal.classList.add('active');
  }
}

function closeSpecModal(e, force) {
  if (force || e.target.id === 'spec-editor-modal') {
    document.getElementById('spec-editor-modal').classList.remove('active');
  }
}

function saveSpecAndCascade() {
  var editorVal = document.getElementById('spec-editor-text').value;
  specYAMLS[activeEditingSpec] = editorVal;
  document.getElementById('spec-editor-modal').classList.remove('active');
  var cards = document.querySelectorAll('#panel-2 .spec-card2');
  var term = document.getElementById('spec-terminal');
  if (term) { term.innerHTML = ''; writeTermLine(term, '[Cascade Rewrite] Spec 0' + activeEditingSpec + ' updated. Triggering cascade rewrite...', 'warning'); }
  cards.forEach(function (card, index) {
    var specNum = index + 1;
    if (specNum <= activeEditingSpec) return;
    setTimeout(function () {
      card.classList.remove('done');
      var statusEl = card.querySelector('.sc-status');
      if (statusEl) { statusEl.className = 'sc-status active'; statusEl.textContent = '● updating'; }
      card.style.borderColor = 'var(--gold)'; card.style.boxShadow = '0 0 15px rgba(240,192,96,.15)';
      if (term) writeTermLine(term, '[Cascade] Re-compiling SPEC 0' + specNum + ' based on upstream changes...', 'info');
      setTimeout(function () {
        card.classList.add('done');
        if (statusEl) { statusEl.className = 'sc-status done'; statusEl.textContent = '✓ done'; }
        card.style.borderColor = 'var(--emerald-border)'; card.style.boxShadow = '';
        if (term) {
          writeTermLine(term, '[Cascade] SPEC 0' + specNum + ' synchronized successfully.', 'success');
          if (specNum === 6) writeTermLine(term, '[Cascade] Downstream pipeline compilation complete!', 'success');
        }
      }, 700);
    }, (specNum - activeEditingSpec) * 250);
  });
}

/* ───────────────────────────── SERVICE GENERATION ───────────────────────────── */
function renderServicesList() {
  var be = demoState.stack.be, fe = demoState.stack.fe, db = demoState.stack.db;
  var cache = demoState.stack.cache, stream = demoState.stack.stream;
  var services = [
    { name: 'Auth Service', tech: be + ' • JWT • :3001' },
    { name: 'Billing Service', tech: be + ' • Stripe • :3002' },
    { name: 'CRM Core', tech: be + ' • ' + db + ' • :3003' },
    { name: 'AI Engine', tech: 'FastAPI • LangChain • :3004' },
    { name: 'Notification Svc', tech: be + ' • ' + stream + ' • :3005' },
    { name: 'Analytics Service', tech: 'Python • ClickHouse • :3006' },
    { name: 'API Gateway', tech: 'Nginx • Rate Limit • :80' },
    { name: 'Admin Dashboard', tech: fe + ' • Tailwind • :3007' }
  ];
  var grid = document.getElementById('svc-grid');
  if (!grid) return;
  grid.innerHTML = '';
  services.forEach(function (s, i) {
    var div = document.createElement('div');
    div.className = 'svc-item'; div.setAttribute('data-svc', i);
    div.innerHTML = '<div class="svc-check" id="sc' + i + '">○</div><div class="svc-info"><div class="svc-name">' + s.name + '</div><div class="svc-tech">' + s.tech + '</div></div><button style="font-size:.68rem;color:var(--emerald);background:none;border:none;margin-left:auto;font-family:\'JetBrains Mono\',monospace;" onclick="genSvc(' + i + ')">generate</button>';
    grid.appendChild(div);
  });
}

function genSvc(i) {
  clearSvcTimers();
  var el = document.getElementById('sc' + i);
  if (!el) return;
  var parent = el.closest('.svc-item');
  var term = document.getElementById('services-terminal');
  el.className = 'svc-check running'; el.textContent = '↻';
  if (parent) { parent.classList.add('generating'); parent.classList.remove('complete'); }
  var sName = parent.querySelector('.svc-name').textContent;
  if (term) { term.innerHTML = ''; writeTermLine(term, '[Docker] Spinning up ' + sName + '...', 'info'); }
  setTimeout(function () {
    el.className = 'svc-check done'; el.textContent = '✓';
    if (parent) { parent.classList.remove('generating'); parent.classList.add('complete'); }
    if (term) { writeTermLine(term, '[Docker] Container compiled!', 'success'); writeTermLine(term, '[' + sName + '] Listening 🟢', 'success'); }
    checkAllServicesCompiled();
  }, 1000);
}

function runAllServices() {
  clearSvcTimers();
  var term = document.getElementById('services-terminal');
  if (term) { term.innerHTML = ''; writeTermLine(term, '[Docker] Compose build requested for all 8 services...', 'warning'); }
  var i;
  for (i = 0; i < 8; i++) { var el = document.getElementById('sc' + i); if (el) { el.className = 'svc-check running'; el.textContent = '↻'; if (el.closest('.svc-item')) { el.closest('.svc-item').classList.add('generating'); el.closest('.svc-item').classList.remove('complete'); } } }
  var names = ['Auth Service', 'Billing Service', 'CRM Core', 'AI Engine', 'Notification Svc', 'Analytics Service', 'API Gateway', 'Admin Dashboard'];
  for (i = 0; i < 8; i++) {
    (function (idx) {
      var t = setTimeout(function () {
        var el = document.getElementById('sc' + idx);
        if (el) { el.className = 'svc-check done'; el.textContent = '✓'; var p = el.closest('.svc-item'); if (p) { p.classList.remove('generating'); p.classList.add('complete'); } }
        if (term) { writeTermLine(term, '[Docker] ' + names[idx] + ' compiled ✓', 'success'); }
        if (idx === 7) {
          if (term) writeTermLine(term, '[System] All 8 services up and healthy 🟢', 'success');
          checkAllServicesCompiled();
        }
      }, 400 + idx * 250);
      svcTimers.push(t);
    })(i);
  }
}

function resetServices() {
  clearSvcTimers();
  for (var i = 0; i < 8; i++) { var el = document.getElementById('sc' + i); if (el) { el.className = 'svc-check'; el.textContent = '○'; var p = el.closest('.svc-item'); if (p) p.classList.remove('generating', 'complete'); } }
  var term = document.getElementById('services-terminal');
  if (term) { term.innerHTML = ''; writeTermLine(term, '[System] Terminal reset.', 'info'); }

  // Reset next button state
  var sNextBtn = document.getElementById('svc-next-btn');
  if (sNextBtn) {
    sNextBtn.disabled = true;
    sNextBtn.style.opacity = '0.5';
    sNextBtn.style.pointerEvents = 'none';
    sNextBtn.style.background = 'var(--bg2)';
    sNextBtn.style.color = 'var(--muted)';
    sNextBtn.style.boxShadow = 'none';
    sNextBtn.style.animation = 'none';
    sNextBtn.textContent = '● Awaiting Services Compilation...';
  }
}

function checkAllServicesCompiled() {
  var allDone = true;
  for (var i = 0; i < 8; i++) {
    var el = document.getElementById('sc' + i);
    if (!el || !el.classList.contains('done')) {
      allDone = false;
      break;
    }
  }
  if (allDone) {
    var nextBtn = document.getElementById('svc-next-btn');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.style.opacity = '1';
      nextBtn.style.pointerEvents = 'auto';
      nextBtn.style.background = 'linear-gradient(135deg, var(--emerald), #0095ff)';
      nextBtn.style.color = '#000';
      nextBtn.style.boxShadow = '0 0 25px rgba(0, 229, 160, 0.4)';
      nextBtn.style.animation = 'pulse-glow 2s infinite';
      nextBtn.textContent = 'Choose Deployment →';
      launchConfetti();
      showToast("All microservices are compiled and running healthy!");
    }
  }
}

function clearSvcTimers() { svcTimers.forEach(clearTimeout); svcTimers = []; }

/* ───────────────────────────── DEPLOY LAUNCH ───────────────────────────── */
function launchAppDeployment() {
  var btn = document.querySelector('.deploy-launch');
  if (!btn) return;
  btn.textContent = '● Building cloud infrastructure...'; btn.style.opacity = '0.7'; btn.disabled = true;
  setTimeout(function () {
    btn.textContent = '● Provisioning SSL & Monitoring...';
    setTimeout(function () {
      btn.textContent = '🚀 Deployed!'; btn.style.background = 'var(--emerald)'; btn.style.color = '#000';
      setTimeout(function () {
        btn.textContent = '🚀 Launch App'; btn.style.background = ''; btn.style.color = ''; btn.style.opacity = ''; btn.disabled = false;
        gotoPanel(6);
      }, 600);
    }, 1000);
  }, 1000);
}
