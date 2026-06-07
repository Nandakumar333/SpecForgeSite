/**
 * SpecForge SaaS Mock Applications Module
 * Implements high-fidelity, interactive, and multi-page preview frameworks 
 * for CRM, Kanban Board, E-learning Academy, and Stripe Billing.
 *
 * Dependencies (loaded before this script):
 *   utils.js  → showToast(), launchConfetti()
 *   pipeline.js → demoState
 */

let activeCRMTab = 'dashboard';
let activePMTab = 'board';
let activeAcademyTab = 'lessons';
let activeBillingTab = 'subscriptions';

// In-memory data store for live workflow feel
const appData = {
  crm: {
    contacts: [
      { name: 'Alice Smith', company: 'Stark Industries', email: 'alice@stark.com', status: 'Hot Lead' },
      { name: 'Bruce Wayne', company: 'Wayne Enterprises', email: 'bruce@wayne.com', status: 'Warm Lead' },
      { name: 'Diana Prince', company: 'Themyscira LLC', email: 'diana@themy.org', status: 'Follow Up' },
      { name: 'Tony Stark', company: 'Stark Industries', email: 'tony@stark.com', status: 'Hot Lead' }
    ],
    outbox: [
      { to: 'tony@stark.com', subject: 'Elevating Stark Industries SaaS velocity', date: '2026-05-27', tone: 'Professional', status: 'Dispatched' }
    ]
  },
  pm: {
    tasks: [
      { id: 't1', title: 'Design PostgreSQL Schema', priority: 'High', column: 'todo' },
      { id: 't2', title: 'Setup Nginx Rate Limits', priority: 'Medium', column: 'todo' },
      { id: 't3', title: 'OAuth 2.0 Integration', priority: 'Critical', column: 'todo' },
      { id: 't4', title: 'Stripe Webhook Listeners', priority: 'High', column: 'progress' },
      { id: 't5', title: 'CI/CD YAML Actions', priority: 'Low', column: 'review' },
      { id: 't6', title: 'Create SpecForge Scaffold', priority: 'Critical', column: 'done' }
    ],
    team: [
      { name: 'Nandakumar K.', role: 'Lead Architect', status: 'Active' },
      { name: 'Gemini Agent', role: 'AI Code Engine', status: 'Forging' },
      { name: 'Developer', role: 'Full Stack Engineer', status: 'Active' }
    ]
  },
  academy: {
    quizAnswered: false,
    quizPassed: false,
    videoProgress: 0,
    playing: false
  },
  billing: {
    activePlan: 'Starter',
    transactions: [
      { id: 'tx_9821', plan: 'Starter Workspace Sign-up', amount: '$0.00', date: '2026-05-27', status: 'Paid' }
    ]
  }
};

let videoInterval;

document.addEventListener('DOMContentLoaded', () => {
  bindGlobalSaaSAppEvents();
});

/* ───────────────────────────── SAAS APP MODAL OPEN/CLOSE ───────────────────────────── */
window.openLiveAppDemo = function() {
  const overlay = document.getElementById('preview-app-modal');
  const body = document.getElementById('preview-app-body');
  const urlTxt = document.getElementById('browser-url-txt');
  
  if (!overlay || !body || !urlTxt) return;
  
  const pt = document.getElementById('prompt-text') ? document.getElementById('prompt-text').value.toLowerCase() : '';
  
  overlay.classList.add('active');
  body.innerHTML = '';
  
  let appType = 'crm';
  if (pt.includes('crm') || pt.includes('customer')) appType = 'crm';
  else if (pt.includes('project') || pt.includes('kanban') || pt.includes('task') || pt.includes('manage')) appType = 'pm';
  else if (pt.includes('learning') || pt.includes('course') || pt.includes('lms') || pt.includes('academy')) appType = 'academy';
  else if (pt.includes('billing') || pt.includes('invoice') || pt.includes('subscription')) appType = 'billing';
  else if (demoState.prompt.includes('CRM')) appType = 'crm';
  else if (demoState.prompt.includes('Kanban')) appType = 'pm';
  else if (demoState.prompt.includes('learning')) appType = 'academy';
  else if (demoState.prompt.includes('billing')) appType = 'billing';

  // Open corresponding app based on prompt detection
  if (appType === 'crm') {
    urlTxt.textContent = 'https://crm-platform.specforge.app/dashboard';
    renderCRMSaaS(body);
  } else if (appType === 'pm') {
    urlTxt.textContent = 'https://kanban-manager.specforge.app/board';
    renderPMSaaS(body);
  } else if (appType === 'academy') {
    urlTxt.textContent = 'https://specforge-academy.org/student/portal';
    renderAcademySaaS(body);
  } else if (appType === 'billing') {
    urlTxt.textContent = 'https://stripe-billing.specforge.app/subscriptions';
    renderBillingSaaS(body);
  }
};

window.closeAppPreview = function() {
  const overlay = document.getElementById('preview-app-modal');
  if (overlay) overlay.classList.remove('active');
  
  // Stop any academy video playback intervals
  if (videoInterval) {
    clearInterval(videoInterval);
    appData.academy.playing = false;
  }
};

window.minimizeAppPreview = function() {
  const overlay = document.getElementById('preview-app-modal');
  const container = overlay ? overlay.querySelector('.preview-container') : null;
  const dock = document.getElementById('minimized-dock-card');
  
  if (!overlay || !container || !dock) return;
  
  // Animate shrink down and fade out
  container.style.transform = 'scale(0.1) translate(200%, 200%)';
  overlay.style.opacity = '0';
  
  setTimeout(() => {
    overlay.classList.remove('active');
    // Reset transform for next opening
    container.style.transform = '';
    overlay.style.opacity = '';
    
    // Show the minimized dock card in bottom right
    dock.style.display = 'flex';
    showToast("Application minimized to dock.", "📥");
  }, 300);
};

window.maximizeAppPreview = function() {
  const container = document.querySelector('.preview-container');
  if (container) {
    container.classList.toggle('maximized');
    if (container.classList.contains('maximized')) {
      showToast("Fullscreen mode enabled.", "⤢");
    } else {
      showToast("Window size restored.", "⤨");
    }
  }
};

window.restoreAppPreview = function() {
  const dock = document.getElementById('minimized-dock-card');
  const overlay = document.getElementById('preview-app-modal');
  
  if (dock) dock.style.display = 'none';
  if (overlay) {
    overlay.classList.add('active');
    showToast("Application restored.", "📤");
  }
};

/* ───────────────────────────── CRM SAAS INTERACTIVE MOCK ───────────────────────────── */
function renderCRMSaaS(container) {
  let sidebarMenu = `
    <div class="saas-sidebar">
      <div class="saas-logo"><div class="saas-logo-icon">C</div>SF CRM</div>
      <div class="saas-menu">
        <button class="saas-menu-item ${activeCRMTab === 'dashboard' ? 'active' : ''}" onclick="switchCRMTab('dashboard')">📊 Dashboard</button>
        <button class="saas-menu-item ${activeCRMTab === 'contacts' ? 'active' : ''}" onclick="switchCRMTab('contacts')">👥 Contacts</button>
        <button class="saas-menu-item ${activeCRMTab === 'outbox' ? 'active' : ''}" onclick="switchCRMTab('outbox')">🤖 AI Outbox</button>
        <button class="saas-menu-item ${activeCRMTab === 'settings' ? 'active' : ''}" onclick="switchCRMTab('settings')">⚙️ Settings</button>
      </div>
    </div>
  `;

  let mainContent = '';
  const techStackBadge = `<div class="health-pill"><span class="health-dot"></span>Stack: ${demoState.stack.fe} + ${demoState.stack.be} + ${demoState.stack.db}</div>`;

  if (activeCRMTab === 'dashboard') {
    let leadsRows = appData.crm.contacts.slice(0, 3).map((lead, idx) => `
      <tr>
        <td>${lead.name}</td>
        <td>${lead.company}</td>
        <td>${lead.email}</td>
        <td><span class="lead-status ${lead.status.toLowerCase().replace(/\s/g, '-')}">${lead.status}</span></td>
        <td><button class="btn-crm-action" onclick="loadCRMComposer('${lead.name}', '${lead.company}')">🤖 Draft</button></td>
      </tr>
    `).join('');

    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>Sales Lead Dashboard</h2>
            <p>Multi-tenant isolated • Hooked directly into live ${demoState.stack.db} database</p>
          </div>
          ${techStackBadge}
        </div>
        <div class="crm-metrics">
          <div class="crm-metric-card"><div class="cm-label">Total Leads</div><div class="cm-val">${appData.crm.contacts.length}</div><div class="cm-trend">▲ 14% this week</div></div>
          <div class="crm-metric-card"><div class="cm-label">Response Rate</div><div class="cm-val">48.2%</div><div class="cm-trend">▲ 4.2%</div></div>
          <div class="crm-metric-card"><div class="cm-label">Active Campaigns</div><div class="cm-val">8</div><div class="cm-trend">● Stable</div></div>
          <div class="crm-metric-card"><div class="cm-label">AI Dispatches</div><div class="cm-val">${appData.crm.outbox.length}</div><div class="cm-trend">▲ Pro enabled</div></div>
        </div>
        <div class="crm-cols">
          <div class="crm-table-container">
            <h3 style="font-family:'Clash Display',sans-serif;font-size:0.95rem;font-weight:600;">Active Hot Leads</h3>
            <table class="crm-table">
              <thead>
                <tr><th>Name</th><th>Company</th><th>Email</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                ${leadsRows}
              </tbody>
            </table>
          </div>
          <div class="crm-composer">
            <h3 style="font-family:'Clash Display',sans-serif;font-size:0.95rem;font-weight:600;">🤖 AI Outreach Assistant</h3>
            <div class="composer-row">
              <span class="composer-label">Selected Lead</span>
              <input class="composer-input" id="crm-composer-lead" type="text" value="${appData.crm.contacts[0].name} (${appData.crm.contacts[0].company})" readonly/>
            </div>
            <div class="composer-row">
              <span class="composer-label">Select Tone</span>
              <div class="composer-tones">
                <button class="composer-tone active" onclick="setComposerTone(this)">Professional</button>
                <button class="composer-tone" onclick="setComposerTone(this)">Friendly</button>
                <button class="composer-tone" onclick="setComposerTone(this)">Direct</button>
              </div>
            </div>
            <div class="composer-row">
              <span class="composer-label">Drafted Outreach</span>
              <textarea class="composer-input composer-textarea" id="crm-composer-body" placeholder="Click draft to compose using SpecForge AI Engine..."></textarea>
            </div>
            <button class="btn-compose" onclick="generateCRMDraft()">⚡ Compose Outreach Email</button>
            <button class="btn-compose" style="background:var(--emerald-dim);color:var(--emerald);border:1px solid var(--emerald-border);margin-top:-0.4rem;display:none;" id="btn-crm-send" onclick="sendCRMEmail()">📧 Dispatch Email</button>
          </div>
        </div>
      </div>
    `;
  } else if (activeCRMTab === 'contacts') {
    let contactsRows = appData.crm.contacts.map(c => `
      <tr>
        <td><strong>${c.name}</strong></td>
        <td>${c.company}</td>
        <td><code>${c.email}</code></td>
        <td><span class="lead-status ${c.status.toLowerCase().replace(/\s/g, '-')}">${c.status}</span></td>
        <td><button class="btn-crm-action" style="background:transparent;border:1px solid var(--border3);color:var(--text);" onclick="loadCRMComposer('${c.name}', '${c.company}'); switchCRMTab('dashboard');">Select</button></td>
      </tr>
    `).join('');

    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>Contacts Directory</h2>
            <p>Full-access sales accounts database schema</p>
          </div>
          ${techStackBadge}
        </div>
        <div class="crm-table-container">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
            <h3 style="font-family:'Clash Display',sans-serif;font-size:0.95rem;font-weight:600;">All Customer Contacts</h3>
            <button class="nav-cta" style="font-size:0.75rem;padding:0.4rem 0.8rem;" onclick="addMockCRMContact()">➕ Add New Contact</button>
          </div>
          <table class="crm-table">
            <thead>
              <tr><th>Name</th><th>Company</th><th>Email Address</th><th>Tag</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${contactsRows}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (activeCRMTab === 'outbox') {
    let outboxRows = appData.crm.outbox.map(o => `
      <tr>
        <td><code>${o.to}</code></td>
        <td>${o.subject}</td>
        <td>${o.date}</td>
        <td><span class="nav-pill" style="font-size:0.6rem;padding:0.15rem 0.45rem;">${o.tone}</span></td>
        <td><span class="lead-status hot" style="background:rgba(0,229,160,0.15);color:var(--emerald);">${o.status}</span></td>
      </tr>
    `).join('');

    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>AI Outbox Dispatcher History</h2>
            <p>Archived outreach records sent via event pipeline broker: ${demoState.stack.stream}</p>
          </div>
          ${techStackBadge}
        </div>
        <div class="crm-table-container">
          <h3 style="font-family:'Clash Display',sans-serif;font-size:0.95rem;font-weight:600;margin-bottom:0.8rem;">Sent Campaigns</h3>
          ${appData.crm.outbox.length === 0 ? '<p style="color:var(--muted);font-size:0.8rem;text-align:center;padding:2rem;">No campaigns dispatched yet.</p>' : `
            <table class="crm-table">
              <thead>
                <tr><th>Recipient</th><th>Email Subject</th><th>Date Dispatched</th><th>Tone</th><th>Status</th></tr>
              </thead>
              <tbody>
                ${outboxRows}
              </tbody>
            </table>
          `}
        </div>
      </div>
    `;
  } else if (activeCRMTab === 'settings') {
    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>SaaS Dashboard Settings</h2>
            <p>Configure SpecForge B2B tenant models and compliance boundaries</p>
          </div>
          ${techStackBadge}
        </div>
        <div class="crm-composer" style="max-width:600px;">
          <h3 style="font-family:'Clash Display',sans-serif;font-size:1rem;font-weight:600;margin-bottom:0.5rem;">AI LLM Processing Model</h3>
          <div class="composer-row">
            <span class="composer-label">Primary Reasoning LLM</span>
            <select class="composer-input">
              <option>Gemini 1.5 Pro (Recommended)</option>
              <option>Claude 3.5 Sonnet</option>
              <option>GPT-4o Engine</option>
            </select>
          </div>
          <div class="composer-row">
            <span class="composer-label">Database Pooling Max Connections</span>
            <input class="composer-input" type="number" value="20"/>
          </div>
          <div class="composer-row" style="flex-direction:row;gap:0.8rem;align-items:center;margin-top:0.4rem;">
            <input type="checkbox" id="isolated-check" checked style="accent-color:var(--emerald);"/>
            <span style="font-size:0.75rem;color:var(--text);">Enforce SQL Row-Level Multi-tenant Isolation</span>
          </div>
          <button class="btn-crm-action" style="margin-top:0.8rem;" onclick="showToast('Configurations successfully synced & hot-reloaded!');">Save Configurations</button>
        </div>
      </div>
    `;
  }

  container.innerHTML = sidebarMenu + mainContent;
}

window.switchCRMTab = function(tabName) {
  activeCRMTab = tabName;
  const body = document.getElementById('preview-app-body');
  if (body) renderCRMSaaS(body);
};

window.loadCRMComposer = function(name, company) {
  const leadInput = document.getElementById('crm-composer-lead');
  const bodyText = document.getElementById('crm-composer-body');
  const sendBtn = document.getElementById('btn-crm-send');
  
  if (leadInput) leadInput.value = `${name} (${company})`;
  if (bodyText) bodyText.value = '';
  if (sendBtn) sendBtn.style.display = 'none';
};

window.setComposerTone = function(el) {
  el.closest('.composer-tones').querySelectorAll('.composer-tone').forEach(btn => btn.classList.remove('active'));
  el.classList.add('active');
};

window.generateCRMDraft = function() {
  const leadVal = document.getElementById('crm-composer-lead').value;
  const toneVal = document.querySelector('.composer-tone.active').textContent;
  const txt = document.getElementById('crm-composer-body');
  const sendBtn = document.getElementById('btn-crm-send');
  
  if (!leadVal || !txt) return;

  const firstName = leadVal.split(' ')[0];
  const company = leadVal.includes('(') ? leadVal.split('(')[1].replace(')', '') : 'your company';
  
  let emailBody = '';
  if (toneVal === 'Professional') {
    emailBody = `Subject: Elevating ${company} SaaS build velocity... \n\nHi ${firstName},\n\nI noticed ${company} is scaling its developer footprint. SpecForge compiles full-stack applications directly from a single technical specification document, bypassing weeks of manual setup.\n\nI'd love to show you how we can integrate. Let me know if you have 5 minutes this week.\n\nBest,\nSales Team`;
  } else if (toneVal === 'Friendly') {
    emailBody = `Subject: Quick question regarding developer workflow at ${company}! \n\nHey ${firstName},\n\nHope you are having a wonderful week! I saw the amazing stuff you guys are building at ${company}.\n\nWe built SpecForge to completely eliminate boilerplate hell. It compiles full production SaaS scaffolds in under 2 minutes. Let me know if you'd like a quick look!\n\nCheers,\nSales Team`;
  } else {
    emailBody = `Subject: Bypassing boilerplate hell at ${company} \n\nHi ${firstName},\n\nSpecForge builds B2B microservice SaaS setups straight from one prompt. Zero config, fully deployed to your cloud.\n\nAre you open to a brief 5-minute call tomorrow?\n\nBest,\nSales Team`;
  }
  
  txt.value = '';
  let i = 0;
  function typeChar() {
    // If user closed the modal during drafting, stop typing
    if (!document.getElementById('crm-composer-body')) return;
    
    if (i < emailBody.length) {
      txt.value += emailBody.charAt(i);
      i++;
      setTimeout(typeChar, 7);
    } else {
      if (sendBtn) sendBtn.style.display = 'block';
    }
  }
  typeChar();
};

window.sendCRMEmail = function() {
  const leadVal = document.getElementById('crm-composer-lead').value;
  const bodyVal = document.getElementById('crm-composer-body').value;
  
  if (!leadVal || !bodyVal) return;
  
  const company = leadVal.includes('(') ? leadVal.split('(')[1].replace(')', '') : 'Enterprise';
  const email = leadVal.toLowerCase().replace(/\s/g, '').split('(')[0] + '@' + company.toLowerCase().replace(/\s/g, '') + '.com';

  // Push draft into outbox database history
  appData.crm.outbox.unshift({
    to: email,
    subject: bodyVal.split('\n')[0].replace('Subject: ', ''),
    date: new Date().toISOString().slice(0, 10),
    tone: document.querySelector('.composer-tone.active').textContent,
    status: 'Dispatched'
  });

  launchConfetti();
  showToast("Outreach Email dispatched via Notification Service!");
  
  // Reload
  switchCRMTab('dashboard');
};

window.addMockCRMContact = function() {
  const names = ['Logan Howlett', 'Selina Kyle', 'Clark Kent', 'Barry Allen'];
  const companies = ['X-Mansion Corp', 'Gotham Retail', 'Daily Planet', 'S.T.A.R. Labs'];
  const tags = ['Hot Lead', 'Warm Lead', 'Follow Up'];
  
  const randIdx = Math.floor(Math.random() * names.length);
  const name = names[randIdx];
  const company = companies[randIdx];
  const email = name.toLowerCase().replace(/\s/g, '.') + '@' + company.toLowerCase().replace(/[^a-z]/g, '') + '.com';
  const status = tags[Math.floor(Math.random() * tags.length)];

  appData.crm.contacts.push({ name, company, email, status });
  
  showToast(`Contact "${name}" successfully registered in Postgres!`);
  switchCRMTab('contacts');
};


/* ───────────────────────────── PROJECT KANBAN BOARD SAAS MOCK ───────────────────────────── */
function renderPMSaaS(container) {
  let sidebarMenu = `
    <div class="saas-sidebar">
      <div class="saas-logo"><div class="saas-logo-icon">P</div>SF Board</div>
      <div class="saas-menu">
        <button class="saas-menu-item ${activePMTab === 'board' ? 'active' : ''}" onclick="switchPMTab('board')">📋 Task Board</button>
        <button class="saas-menu-item ${activePMTab === 'analytics' ? 'active' : ''}" onclick="switchPMTab('analytics')">📈 Analytics</button>
        <button class="saas-menu-item ${activePMTab === 'team' ? 'active' : ''}" onclick="switchPMTab('team')">👥 Team List</button>
      </div>
    </div>
  `;

  let mainContent = '';
  const techStackBadge = `<div class="health-pill"><span class="health-dot"></span>Tech: ${demoState.stack.fe} + ${demoState.stack.be} + ${demoState.stack.db}</div>`;

  if (activePMTab === 'board') {
    // Generate Column task listings
    const columns = ['todo', 'progress', 'review', 'done'];
    const colNames = ['To Do', 'In Progress', 'Review', 'Done'];
    
    let boardHTML = '';
    columns.forEach((col, idx) => {
      const colTasks = appData.pm.tasks.filter(t => t.column === col);
      let cardsHTML = colTasks.map(t => `
        <div class="kb-card" draggable="true" data-task-id="${t.id}" ondragstart="handleCardDragStart(event)" ondragend="handleCardDragEnd(event)">
          <span class="kb-card-title">${t.title}</span>
          <div class="kb-card-meta">
            <span class="kb-priority ${t.priority.toLowerCase()}">${t.priority}</span>
            <div class="kb-card-actions">
              ${idx > 0 ? `<button class="kb-card-btn" onclick="moveTaskManual('${t.id}', 'left')">←</button>` : ''}
              ${idx < columns.length - 1 ? `<button class="kb-card-btn" onclick="moveTaskManual('${t.id}', 'right')">→</button>` : ''}
            </div>
          </div>
        </div>
      `).join('');

      boardHTML += `
        <div class="kb-column" id="col-${col}" ondragover="handleColumnDragOver(event)" ondragleave="handleColumnDragLeave(event)" ondrop="handleColumnDrop(event, '${col}')">
          <div class="kb-col-header">
            <span class="kb-col-title">${colNames[idx]}</span>
            <span class="kb-col-count" id="count-${col}">${colTasks.length}</span>
          </div>
          <div class="kb-card-list" id="list-${col}">
            ${cardsHTML}
          </div>
        </div>
      `;
    });

    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>Workspace Task Board</h2>
            <p>Real-time collaborative planning • Supported by native Drag & Drop APIs</p>
          </div>
          <div style="display:flex;gap:0.6rem;">
            <button class="nav-cta" style="font-size:0.75rem;padding:0.45rem 1rem;" onclick="openKanbanTaskModal()">➕ Add Custom Task</button>
            ${techStackBadge}
          </div>
        </div>
        
        <div class="kanban-board">
          ${boardHTML}
        </div>
        
        <div class="kanban-task-modal" id="kanban-task-modal" onclick="window.closeKanbanTaskModal(event)">
          <div class="ktm-container" onclick="event.stopPropagation()">
            <h3 style="font-family:'Clash Display',sans-serif;">Add Custom Task</h3>
            <div class="composer-row">
              <span class="composer-label">Task Name</span>
              <input class="composer-input" id="ktm-name" type="text" placeholder="e.g. Optimize Redis caching Layer"/>
            </div>
            <div class="composer-row">
              <span class="composer-label">Priority</span>
              <select class="composer-input" id="ktm-priority">
                <option>Low</option>
                <option selected>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:0.5rem;margin-top:0.5rem;">
              <button class="btn-hero" style="font-size:0.75rem;padding:0.45rem 0.9rem;background:transparent;border:1px solid var(--border3);color:var(--text);box-shadow:none;" onclick="closeKanbanTaskModal(null, true)">Cancel</button>
              <button class="btn-crm-action" style="font-size:0.75rem;padding:0.45rem 1rem;" onclick="addKanbanTask()">Create Task</button>
            </div>
          </div>
        </div>
      </div>
    `;
  } else if (activePMTab === 'analytics') {
    const todoC = appData.pm.tasks.filter(t => t.column === 'todo').length;
    const progC = appData.pm.tasks.filter(t => t.column === 'progress').length;
    const revC = appData.pm.tasks.filter(t => t.column === 'review').length;
    const doneC = appData.pm.tasks.filter(t => t.column === 'done').length;
    const total = appData.pm.tasks.length;
    
    const donePct = total > 0 ? Math.round((doneC / total) * 100) : 0;
    const workPct = total > 0 ? Math.round(((progC + revC) / total) * 100) : 0;

    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>Sprint Analytics dashboard</h2>
            <p>Automated velocity charting from Postgres transactional data</p>
          </div>
          ${techStackBadge}
        </div>
        <div class="crm-metrics">
          <div class="crm-metric-card"><div class="cm-label">Completed Items</div><div class="cm-val">${doneC}</div><div class="cm-trend">Out of ${total} issues</div></div>
          <div class="crm-metric-card"><div class="cm-label">Completion Velocity</div><div class="cm-val">${donePct}%</div><div class="cm-trend">▲ Sprint goal high</div></div>
          <div class="crm-metric-card"><div class="cm-label">Work In Progress</div><div class="cm-val">${progC + revC}</div><div class="cm-trend">Under active review</div></div>
          <div class="crm-metric-card"><div class="cm-label">Sprint Carryover</div><div class="cm-val">${todoC}</div><div class="cm-trend">● Scheduled</div></div>
        </div>
        <div class="crm-table-container" style="max-width:600px;">
          <h3 style="font-family:'Clash Display',sans-serif;font-size:0.95rem;font-weight:600;margin-bottom:1.2rem;">Cumulative Sprint Burndown Outline</h3>
          <div class="q-block">
            <div class="q-label" style="display:flex;justify-content:space-between;"><span>Done (${doneC})</span><span>${donePct}%</span></div>
            <div class="spec-bar" style="height:8px;background:var(--bg3);"><div class="spec-bar-fill" style="width:${donePct}%;height:100%;"></div></div>
          </div>
          <div class="q-block">
            <div class="q-label" style="display:flex;justify-content:space-between;"><span>Active Work (${progC + revC})</span><span>${workPct}%</span></div>
            <div class="spec-bar" style="height:8px;background:var(--bg3);"><div class="spec-bar-fill" style="width:${workPct}%;height:100%;background:var(--purple);"></div></div>
          </div>
          <p style="font-size:0.75rem;color:var(--muted);margin-top:1rem;font-family:'JetBrains Mono',monospace;">⚡ ClickHouse pipeline synchronizations: Complete</p>
        </div>
      </div>
    `;
  } else if (activePMTab === 'team') {
    let teamRows = appData.pm.team.map(t => `
      <tr>
        <td><strong>${t.name}</strong></td>
        <td>${t.role}</td>
        <td><span class="health-pill" style="${t.status === 'Forging' ? 'color:var(--gold);background:rgba(240,192,96,0.1);border-color:rgba(240,192,96,0.25);' : ''}"><span class="health-dot" style="${t.status === 'Forging' ? 'background:var(--gold);' : ''}"></span>${t.status}</span></td>
      </tr>
    `).join('');

    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>Sprint Team Members</h2>
            <p>Multi-tenant isolated directory list</p>
          </div>
          ${techStackBadge}
        </div>
        <div class="crm-table-container" style="max-width:700px;">
          <h3 style="font-family:'Clash Display',sans-serif;font-size:0.95rem;font-weight:600;margin-bottom:0.8rem;">Assigned Accounts</h3>
          <table class="crm-table">
            <thead>
              <tr><th>Developer</th><th>Role</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${teamRows}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  container.innerHTML = sidebarMenu + mainContent;
}

window.switchPMTab = function(tabName) {
  activePMTab = tabName;
  const body = document.getElementById('preview-app-body');
  if (body) renderPMSaaS(body);
};

/* ───────────────────────────── KANBAN TASK CREATOR ───────────────────────────── */
window.openKanbanTaskModal = function() {
  const modal = document.getElementById('kanban-task-modal');
  if (modal) modal.classList.add('active');
};

window.closeKanbanTaskModal = function(e, force = false) {
  if (force || (e && e.target.id === 'kanban-task-modal')) {
    const modal = document.getElementById('kanban-task-modal');
    if (modal) modal.classList.remove('active');
  }
};

window.addKanbanTask = function() {
  const nameInput = document.getElementById('ktm-name');
  const prioSelect = document.getElementById('ktm-priority');
  
  if (!nameInput || !nameInput.value.trim()) return;
  
  const title = nameInput.value.trim();
  const priority = prioSelect ? prioSelect.value : 'Medium';
  const id = 't' + (appData.pm.tasks.length + 1);
  
  appData.pm.tasks.push({ id, title, priority, column: 'todo' });
  
  showToast(`Task "${title}" created successfully!`);
  nameInput.value = '';
  
  // Close modal and refresh board
  closeKanbanTaskModal(null, true);
  switchPMTab('board');
};

/* ───────────────────────────── KANBAN NATIVE DRAG & DROP API ───────────────────────────── */
let draggedCardId = null;

window.handleCardDragStart = function(e) {
  draggedCardId = e.target.getAttribute('data-task-id');
  e.target.classList.add('dragging');
  
  // Required for Firefox integration
  e.dataTransfer.setData('text/plain', draggedCardId);
  e.dataTransfer.effectAllowed = 'move';
};

window.handleCardDragEnd = function(e) {
  e.target.classList.remove('dragging');
  draggedCardId = null;
  
  // Remove drag-over classes from columns
  document.querySelectorAll('.kb-column').forEach(col => col.classList.remove('drag-over'));
};

window.handleColumnDragOver = function(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  
  const col = e.target.closest('.kb-column');
  if (col) col.classList.add('drag-over');
};

window.handleColumnDragLeave = function(e) {
  const col = e.target.closest('.kb-column');
  // Check if we are actually leaving the column, not just passing over child elements
  if (col && !col.contains(e.relatedTarget)) {
    col.classList.remove('drag-over');
  }
};

window.handleColumnDrop = function(e, targetColId) {
  e.preventDefault();
  
  const col = e.target.closest('.kb-column');
  if (col) col.classList.remove('drag-over');
  
  if (!draggedCardId) return;

  const task = appData.pm.tasks.find(t => t.id === draggedCardId);
  if (task && task.column !== targetColId) {
    const oldCol = task.column;
    task.column = targetColId;
    
    // Refresh board layout
    switchPMTab('board');
    
    if (targetColId === 'done') {
      launchConfetti();
      showToast("Task completed! Notification event triggered.");
    } else {
      showToast(`Task moved to ${targetColId.toUpperCase()} successfully.`);
    }
  }
};

window.moveTaskManual = function(taskId, direction) {
  const columns = ['todo', 'progress', 'review', 'done'];
  const task = appData.pm.tasks.find(t => t.id === taskId);
  
  if (!task) return;
  
  const curIdx = columns.indexOf(task.column);
  let nextIdx = curIdx + (direction === 'right' ? 1 : -1);
  
  if (nextIdx >= 0 && nextIdx < columns.length) {
    task.column = columns[nextIdx];
    switchPMTab('board');
    
    if (task.column === 'done') {
      launchConfetti();
      showToast("Task completed! Notification event triggered.");
    }
  }
};


/* ───────────────────────────── LMS ACADEMY PREVIEW MOCK ───────────────────────────── */
function renderAcademySaaS(container) {
  let sidebarMenu = `
    <div class="saas-sidebar">
      <div class="saas-logo"><div class="saas-logo-icon">A</div>SF Academy</div>
      <div class="saas-menu">
        <button class="saas-menu-item ${activeAcademyTab === 'lessons' ? 'active' : ''}" onclick="switchAcademyTab('lessons')">📖 Lessons</button>
        <button class="saas-menu-item ${activeAcademyTab === 'quiz' ? 'active' : ''}" onclick="switchAcademyTab('quiz')">✍️ Course Quiz</button>
        <button class="saas-menu-item ${activeAcademyTab === 'cert' ? 'active' : ''}" onclick="switchAcademyTab('cert')">🏆 Certificates</button>
      </div>
    </div>
  `;

  let mainContent = '';
  const techStackBadge = `<div class="health-pill"><span class="health-dot"></span>Tech: ${demoState.stack.fe} + FastAPI</div>`;

  if (activeAcademyTab === 'lessons') {
    const minStr = Math.floor(appData.academy.videoProgress / 100 * 765 / 60).toString().padStart(2, '0');
    const secStr = Math.floor(appData.academy.videoProgress / 100 * 765 % 60).toString().padStart(2, '0');

    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>Academy Student Portal</h2>
            <p>Interactive full-stack curriculum modules • Real video player integration</p>
          </div>
          ${techStackBadge}
        </div>
        
        <div class="academy-grid">
          <div class="academy-player">
            <div class="video-mock">
              <div class="video-glow"></div>
              <button class="play-btn-circle" id="lesson-play-btn" onclick="toggleAcademyVideo()">${appData.academy.playing ? '❚❚' : '▶'}</button>
              <div class="video-controls">
                <span style="font-size:0.65rem;font-family:'JetBrains Mono',monospace;" id="video-timer">${minStr}:${secStr} / 12:45</span>
                <div class="video-time-bar"><div class="video-time-fill" id="lesson-video-fill" style="width:${appData.academy.videoProgress}%;"></div></div>
                <span style="font-size:0.65rem;font-family:'JetBrains Mono',monospace;color:var(--emerald);">1080p 🟢</span>
              </div>
            </div>
            <div class="academy-lesson-info">
              <span style="font-size:0.68rem;font-family:'JetBrains Mono',monospace;color:var(--emerald);background:var(--emerald-dim);padding:0.15rem 0.5rem;border-radius:4px;border:1px solid var(--emerald-border);">MODULE 4 ACTIVE</span>
              <h3>Cascading Spec Rewrites and Container Topology Routing</h3>
              <p style="font-size:0.78rem;color:var(--muted);margin-top:0.4rem;">Learn how SpecForge structures downstream file rewrites when an architecture specification is edited by a developer, using a visual graph mesh representation.</p>
            </div>
          </div>
          
          <div class="academy-quiz" id="academy-sidebar-quiz-tip">
            <h3 style="font-family:'Clash Display',sans-serif;font-size:1rem;font-weight:600;">Module Quiz Status</h3>
            <p style="font-size:0.75rem;color:var(--muted);line-height:1.5;">Finish watching the video lesson sequence and jump over to the <strong>Course Quiz</strong> page to grade your knowledge and unlock your certification pass!</p>
            <div style="background:var(--bg3);border:1px solid var(--border2);padding:1rem;border-radius:8px;margin-top:0.5rem;text-align:center;">
              <span style="font-size:1.8rem;">📝</span>
              <div style="font-size:0.72rem;color:var(--text);font-weight:600;margin-top:0.4rem;">Status: ${appData.academy.quizPassed ? 'Passed (100%)' : 'Awaiting Quiz Submission'}</div>
              <button class="btn-crm-action" style="font-size:0.7rem;padding:0.35rem 0.8rem;margin-top:0.8rem;width:100%;" onclick="switchAcademyTab('quiz')">Go to Quiz Page →</button>
            </div>
          </div>
        </div>
      </div>
    `;
  } else if (activeAcademyTab === 'quiz') {
    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>Module 4 Graded Exam</h2>
            <p>Interactive knowledge verification engine</p>
          </div>
          ${techStackBadge}
        </div>
        
        <div class="academy-quiz" style="max-width:680px;" id="academy-quiz-block">
          <h3 style="font-family:'Clash Display',sans-serif;font-size:1rem;font-weight:600;">Module 4 Graded Exam</h3>
          <p style="font-size:0.75rem;color:var(--muted);margin-top:-0.4rem;">Answer all questions correctly to claim your PDF Completion Certificate.</p>
          
          <div class="quiz-q" data-q="1">
            <span class="qq-title">1. What compiles downstream configuration changes in SpecForge?</span>
            <div class="qq-opts">
              <button class="qq-opt" onclick="selectQuizOpt(this, 1, 'a')"><input type="radio" name="q1" value="a"/> A) Manual CRON cronjobs</button>
              <button class="qq-opt" onclick="selectQuizOpt(this, 1, 'b')"><input type="radio" name="q1" value="b"/> B) Cascade Spec Rewrite Engine (✓)</button>
              <button class="qq-opt" onclick="selectQuizOpt(this, 1, 'c')"><input type="radio" name="q1" value="c"/> C) Gateway Nginx Webpack</button>
            </div>
          </div>
          <div class="quiz-q" data-q="2">
            <span class="qq-title">2. What gateway hosts Nginx reverse proxy routes?</span>
            <div class="qq-opts">
              <button class="qq-opt" onclick="selectQuizOpt(this, 2, 'a')"><input type="radio" name="q2" value="a"/> A) Port 3001</button>
              <button class="qq-opt" onclick="selectQuizOpt(this, 2, 'b')"><input type="radio" name="q2" value="b"/> B) Port 8080</button>
              <button class="qq-opt" onclick="selectQuizOpt(this, 2, 'c')"><input type="radio" name="q2" value="c"/> C) Port 80 (✓)</button>
            </div>
          </div>
          <button class="btn-compose" style="background:var(--emerald);color:#000;font-weight:800;" onclick="submitAcademyQuiz()">🎓 Grade My Quiz & Mint Certificate</button>
        </div>
      </div>
    `;
  } else if (activeAcademyTab === 'cert') {
    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>Course Graduation Certificate</h2>
            <p>Verification pass and digital graduation diploma credentials</p>
          </div>
          ${techStackBadge}
        </div>
        
        <div style="display:flex;justify-content:center;padding:1rem 0;">
          ${appData.academy.quizPassed ? `
            <div class="academy-cert-wrap" style="display:flex; max-width:440px; width:100%;">
              <div class="cert-seal">🏆</div>
              <h3 style="font-family:'Clash Display',sans-serif;color:var(--gold);font-size:1.4rem;">Certificate of Completion</h3>
              <p style="font-size:0.75rem;color:var(--muted);max-width:280px;line-height:1.5;">This certifies that the developer has successfully finished the requirements for</p>
              <div style="font-size:1rem;font-weight:800;color:var(--text);border-bottom:1px solid var(--border3);padding-bottom:0.4rem;margin:0.2rem 0;">SpecForge full-stack Pipeline Master</div>
              <p style="font-size:0.65rem;color:var(--muted);font-family:'JetBrains Mono',monospace;">Serial: SECURE_SF_CERT_MINTED_2026</p>
              <button class="btn-crm-action" style="background:var(--gold);color:#000;font-weight:700;margin-top:0.5rem;width:100%;" onclick="alert('Graduation diploma PDF downloaded successfully!')">Download Certified Diploma</button>
            </div>
          ` : `
            <div class="crm-composer" style="max-width:480px; text-align:center; padding:3rem 2rem;">
              <span style="font-size:3rem;margin-bottom:0.5rem;">🔒</span>
              <h3 style="font-family:'Clash Display',sans-serif;font-size:1.2rem;">Certificates Locked</h3>
              <p style="color:var(--muted);font-size:0.8rem;line-height:1.6;margin-top:0.4rem;">You must successfully complete the Module 4 exam with 100% correct answers to unlock and generate your graduation credentials.</p>
              <button class="btn-crm-action" style="margin-top:1.2rem;width:100%;" onclick="switchAcademyTab('quiz')">Take Module Quiz Now</button>
            </div>
          `}
        </div>
      </div>
    `;
  }

  container.innerHTML = sidebarMenu + mainContent;
}

window.switchAcademyTab = function(tabName) {
  activeAcademyTab = tabName;
  const body = document.getElementById('preview-app-body');
  if (body) renderAcademySaaS(body);
};

window.toggleAcademyVideo = function() {
  const btn = document.getElementById('lesson-play-btn');
  const fill = document.getElementById('lesson-video-fill');
  const timer = document.getElementById('video-timer');
  
  if (!btn || !fill || !timer) return;
  
  appData.academy.playing = !appData.academy.playing;
  
  if (appData.academy.playing) {
    btn.textContent = '❚❚';
    btn.style.background = 'var(--emerald)';
    btn.style.color = '#000';
    
    videoInterval = setInterval(() => {
      appData.academy.videoProgress += 0.8;
      if (appData.academy.videoProgress >= 100) {
        appData.academy.videoProgress = 100;
        clearInterval(videoInterval);
        appData.academy.playing = false;
        btn.textContent = '▶';
        btn.style.background = '';
        btn.style.color = '';
        showToast("Lesson completed! You are now prepared for the module exam.");
      }
      fill.style.width = appData.academy.videoProgress + '%';
      
      const sec = Math.floor((appData.academy.videoProgress / 100) * 765);
      const minStr = Math.floor(sec / 60).toString().padStart(2, '0');
      const secStr = Math.floor(sec % 60).toString().padStart(2, '0');
      timer.textContent = `${minStr}:${secStr} / 12:45`;
    }, 150);
  } else {
    btn.textContent = '▶';
    btn.style.background = '';
    btn.style.color = '';
    clearInterval(videoInterval);
  }
};

window.selectQuizOpt = function(el, qNum, val) {
  const parent = el.closest('.qq-opts');
  parent.querySelectorAll('.qq-opt').forEach(opt => opt.classList.remove('sel'));
  el.classList.add('sel');
  parent.querySelector(`input[name="q${qNum}"]`).checked = true;
};

window.submitAcademyQuiz = function() {
  const q1 = document.querySelector('input[name="q1"]:checked');
  const q2 = document.querySelector('input[name="q2"]:checked');
  
  if (!q1 || !q2) {
    alert("Please answer all quiz questions first!");
    return;
  }
  
  if (q1.value === 'b' && q2.value === 'c') {
    appData.academy.quizPassed = true;
    launchConfetti();
    showToast("Quiz passed! Certified completions unlocked.");
    switchAcademyTab('cert');
  } else {
    alert("Incorrect answers. Review options and retry!");
  }
};


/* ───────────────────────────── STRIPE BILLING PORTAL SAAS MOCK ───────────────────────────── */
function renderBillingSaaS(container) {
  let sidebarMenu = `
    <div class="saas-sidebar">
      <div class="saas-logo"><div class="saas-logo-icon">B</div>SF Invoicing</div>
      <div class="saas-menu">
        <button class="saas-menu-item ${activeBillingTab === 'subscriptions' ? 'active' : ''}" onclick="switchBillingTab('subscriptions')">💳 Subscriptions</button>
        <button class="saas-menu-item ${activeBillingTab === 'reports' ? 'active' : ''}" onclick="switchBillingTab('reports')">📊 Transactions</button>
      </div>
    </div>
  `;

  let mainContent = '';
  const techStackBadge = `<div class="health-pill"><span class="health-dot"></span>Tech: ${demoState.stack.fe} + Stripe API</div>`;
  const isProActive = appData.billing.activePlan === 'Professional';

  if (activeBillingTab === 'subscriptions') {
    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>Stripe Billing Dashboard</h2>
            <p>Real-time transaction syncing • Multi-tenant payments portal</p>
          </div>
          <div class="health-pill" style="${isProActive ? '' : 'color:var(--gold);background:rgba(240,192,96,0.1);border-color:rgba(240,192,96,0.25);'}" id="billing-health-txt">
            <span class="health-dot" style="${isProActive ? '' : 'background:var(--gold);'}"></span>Plan: ${appData.billing.activePlan.toUpperCase()} TIER
          </div>
        </div>
        
        <div class="bill-wrap">
          <div class="bill-hero-card">
            <div class="bh-title">
              <h3>Upgrade Workspace Plan</h3>
              <p>Unlock unlimited spec projects, hosted reasoning AI endpoints, and priority CI/CD pipelines.</p>
            </div>
            <span style="font-size:0.75rem;font-family:'JetBrains Mono',monospace;color:var(--emerald);">Secure connection verified</span>
          </div>
          
          <div class="bill-pricing-grid">
            <div class="bp-card ${appData.billing.activePlan === 'Starter' ? 'sel' : ''}" id="bp-card-starter">
              <div class="bpc-header">
                <h4>Starter Tier</h4>
                <div class="bpc-price">$0<small>/mo</small></div>
              </div>
              <ul class="bpc-list">
                <li>3 Spec Projects</li>
                <li>BYO AI Keys</li>
                <li>Standard gateway</li>
              </ul>
              <button class="btn-bp-cta" style="${appData.billing.activePlan === 'Starter' ? 'border-color:var(--emerald);color:var(--emerald);' : ''}">
                ${appData.billing.activePlan === 'Starter' ? 'Active Plan' : 'Starter'}
              </button>
            </div>
            
            <div class="bp-card ${appData.billing.activePlan === 'Professional' ? 'sel' : ''}" id="bp-card-pro">
              <div class="bpc-header">
                <h4>Professional</h4>
                <div class="bpc-price">$49<small>/mo</small></div>
              </div>
              <ul class="bpc-list">
                <li>Unlimited Projects</li>
                <li>SpecForge AI Included</li>
                <li>Cascade Rewrite Engine</li>
              </ul>
              <button class="btn-bp-cta" ${appData.billing.activePlan === 'Professional' ? '' : 'onclick="openStripeCheckout()"'} style="${appData.billing.activePlan === 'Professional' ? 'border-color:var(--emerald);color:var(--emerald);' : ''}">
                ${appData.billing.activePlan === 'Professional' ? 'Active Plan' : 'Upgrade to Pro'}
              </button>
            </div>
            
            <div class="bp-card">
              <div class="bpc-header">
                <h4>Enterprise</h4>
                <div class="bpc-price">$149<small>/mo</small></div>
              </div>
              <ul class="bpc-list">
                <li>Full Audit Logs</li>
                <li>SSO RBAC Access</li>
                <li>SLA Dedicated Support</li>
              </ul>
              <button class="btn-bp-cta" onclick="alert('Enterprise sales representative contacted!')">Contact Sales</button>
            </div>
          </div>
        </div>
        
        <div class="stripe-checkout-modal" id="stripe-checkout-modal" onclick="closeStripeCheckout(event)">
          <div class="stripe-container" onclick="event.stopPropagation()">
            <div class="stripe-header">
              <span class="stripe-logo">stripe</span>
              <button style="background:none;border:none;color:var(--muted);cursor:pointer;" onclick="closeStripeCheckout(null, true)">✕</button>
            </div>
            <div style="border-bottom:1px solid var(--border);padding-bottom:0.8rem;margin-bottom:0.4rem;">
              <div style="font-size:0.65rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">PRO SUBSCRIPTION</div>
              <div style="font-size:1.1rem;font-weight:700;color:var(--text);">$49.00 / month</div>
            </div>
            <div class="stripe-form-group">
              <span class="composer-label" style="font-size:0.62rem;">Email Address</span>
              <input class="stripe-input" type="email" value="developer@specforge.app" id="stripe-email"/>
            </div>
            <div class="stripe-form-group">
              <span class="composer-label" style="font-size:0.62rem;">Card Details</span>
              <input class="stripe-input" type="text" placeholder="4242 4242 4242 4242" id="stripe-card"/>
            </div>
            <div class="stripe-form-row">
              <div class="stripe-form-group">
                <span class="composer-label" style="font-size:0.62rem;">Expires</span>
                <input class="stripe-input" type="text" placeholder="12 / 28"/>
              </div>
              <div class="stripe-form-group">
                <span class="composer-label" style="font-size:0.62rem;">CVC</span>
                <input class="stripe-input" type="text" placeholder="123"/>
              </div>
            </div>
            <button class="btn-stripe-pay" onclick="submitStripePayment()">
              <span class="stripe-spinner" id="stripe-spinner"></span>
              <span id="stripe-btn-txt">Pay $49.00</span>
            </button>
          </div>
        </div>
      </div>
    `;
  } else if (activeBillingTab === 'reports') {
    let txRows = appData.billing.transactions.map(tx => `
      <tr>
        <td><strong>${tx.id}</strong></td>
        <td>${tx.plan}</td>
        <td><code>${tx.amount}</code></td>
        <td>${tx.date}</td>
        <td><span class="lead-status warm" style="background:rgba(0,229,160,0.15);color:var(--emerald);">${tx.status}</span></td>
      </tr>
    `).join('');

    mainContent = `
      <div class="saas-main">
        <div class="saas-header">
          <div class="saas-title">
            <h2>Transaction Records</h2>
            <p>Secure history logged directly from Stripe webhooks</p>
          </div>
          ${techStackBadge}
        </div>
        <div class="crm-table-container">
          <h3 style="font-family:'Clash Display',sans-serif;font-size:0.95rem;font-weight:600;margin-bottom:0.8rem;">Invoice History</h3>
          <table class="crm-table">
            <thead>
              <tr><th>Transaction ID</th><th>Plan Scope</th><th>Billing Amount</th><th>Date Sync</th><th>Webhook Status</th></tr>
            </thead>
            <tbody>
              ${txRows}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  container.innerHTML = sidebarMenu + mainContent;
}

window.switchBillingTab = function(tabName) {
  activeBillingTab = tabName;
  const body = document.getElementById('preview-app-body');
  if (body) renderBillingSaaS(body);
};

window.openStripeCheckout = function() {
  const modal = document.getElementById('stripe-checkout-modal');
  if (modal) modal.classList.add('active');
};

window.closeStripeCheckout = function(e, force = false) {
  if (force || (e && e.target.id === 'stripe-checkout-modal')) {
    const modal = document.getElementById('stripe-checkout-modal');
    if (modal) modal.classList.remove('active');
  }
};

window.submitStripePayment = function() {
  const spinner = document.getElementById('stripe-spinner');
  const txt = document.getElementById('stripe-btn-txt');
  const emailInput = document.getElementById('stripe-email');
  
  if (!spinner || !txt) return;
  
  spinner.style.display = 'block';
  txt.textContent = 'Processing Payment...';
  
  setTimeout(() => {
    spinner.style.display = 'none';
    txt.textContent = '✓ Payment Successful!';
    
    setTimeout(() => {
      appData.billing.activePlan = 'Professional';
      
      const email = emailInput ? emailInput.value : 'developer@specforge.app';
      const txId = 'tx_' + Math.floor(Math.random() * 8000 + 1000);
      
      // Log transaction
      appData.billing.transactions.unshift({
        id: txId,
        plan: 'Professional Workspace Subscription Upgrade',
        amount: '$49.00',
        date: new Date().toISOString().slice(0, 10),
        status: 'Paid'
      });

      closeStripeCheckout(null, true);
      
      // Refresh billing portal
      switchBillingTab('subscriptions');
      
      launchConfetti();
      showToast("Subscription payment succeeded! Pro tier activated.");
    }, 800);
  }, 1600);
};


/* ───────────────────────────── GLOBAL COMPATIBILITY WIRING ───────────────────────────── */
function bindGlobalSaaSAppEvents() {
  // Backwards compatibility hooks for modal elements that need dynamic events
  window.closeAppPreview = closeAppPreview;
}
