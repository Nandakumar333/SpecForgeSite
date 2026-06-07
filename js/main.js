/**
 * SpecForge Main Entry
 * Handles landing page interactions, cursors, and waitlist processing.
 * No ES6 modules — all functions are global scope.
 */

document.addEventListener('DOMContentLoaded', function () {
  initCursor();
  initScrollReveal();
  initStepsList();
  initWaitlist();
});

/* ───────────── GLOBAL: scrollToSection (used by onclick handlers in HTML) ─────────── */
function scrollToSection(id) {
  var el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

/* ───────────────────────────── CUSTOM CURSOR ───────────────────────────── */
function initCursor() {
  var cur = document.getElementById('cursor');
  var ring = document.getElementById('cursor-ring');
  if (!cur || !ring) return;

  var mx = 0, my = 0, rx = 0, ry = 0;
  var active = false;

  // Only enable custom cursor if fine pointer is available (mouse/trackpad)
  var hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (!hasFinePointer) {
    cur.style.display = 'none';
    ring.style.display = 'none';
    return;
  }

  // Graceful fallback: if a touch event is ever detected, restore native cursor
  document.addEventListener('touchstart', function () {
    document.body.classList.add('touch-active');
    cur.style.display = 'none';
    ring.style.display = 'none';
  }, { once: true });

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;

    if (!active) {
      cur.style.opacity = '1';
      ring.style.opacity = '1';
      active = true;
    }

    cur.style.left = mx + 'px';
    cur.style.top = my + 'px';
  });

  document.addEventListener('mouseleave', function () {
    cur.style.opacity = '0';
    ring.style.opacity = '0';
    active = false;
  });

  function animRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(animRing);
  }
  animRing();

  // Document-wide cursor hover class delegation
  var hoverSelector = 'button, a, .q-opt, .prompt-chip, .stack-card, .deploy-opt, .spec-card2, .svc-item, select, textarea, input, .saas-menu-item, .kb-card, .composer-tone, .qq-opt, .bp-card, .deploy-launch, .browser-dot';

  document.addEventListener('mouseover', function (e) {
    var target = e.target.closest(hoverSelector);
    if (target) {
      cur.classList.add('hover');
      ring.classList.add('hover');
    }
  });

  document.addEventListener('mouseout', function (e) {
    var target = e.target.closest(hoverSelector);
    if (target) {
      cur.classList.remove('hover');
      ring.classList.remove('hover');
    }
  });
}

/* ───────────────────────────── SCROLL REVEAL ───────────────────────────── */
function initScrollReveal() {
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(function (r) { obs.observe(r); });
}

/* ───────────────────────────── TIMELINE STEPS LIST ───────────────────────────── */
function initStepsList() {
  var steps = [
    { num: '01', title: 'One-Line Prompt', desc: 'Describe your SaaS idea in plain language. SpecForge handles the rest.', tag: 'input' },
    { num: '02', title: 'Architecture Clarification', desc: 'Smart Q&A to shape your system — monolith vs microservices, scale targets, compliance.', tag: 'interactive' },
    { num: '03', title: 'Feature Breakdown', desc: 'AI breaks your idea into modules: auth, billing, dashboard, APIs — each with scope.', tag: 'AI-generated' },
    { num: '04', title: 'Dev Stack Selection', desc: "Frontend, backend, database, cache, event streaming — recommended by your app's weight.", tag: 'guided' },
    { num: '05', title: 'Microservices Listing', desc: 'See every service. Run all at once or generate individual services independently.', tag: 'granular' },
    { num: '06', title: 'Deployment Phase', desc: "Your own cloud (AWS/GCP/Azure) or SpecForge's managed infra. Your choice.", tag: 'flexible' },
    { num: '07', title: 'Live & Public', desc: 'App goes live with CI/CD, monitoring, docs, and a public URL — production-ready.', tag: 'live 🚀' }
  ];

  var sl = document.getElementById('step-list');
  if (!sl) return;

  steps.forEach(function (s, i) {
    var d = document.createElement('div');
    d.style.cssText = 'display:flex;gap:1.5rem;align-items:flex-start;padding:1.5rem 0 1.5rem 3.5rem;position:relative;border-bottom:1px solid var(--border);opacity:0;transform:translateX(-20px);transition:all .5s ease ' + (i * 0.08) + 's';

    d.innerHTML =
      '<div style="position:absolute;left:9px;top:50%;transform:translateY(-50%);width:22px;height:22px;border-radius:50%;background:var(--bg2);border:1.5px solid var(--border2);display:flex;align-items:center;justify-content:center;font-family:\'JetBrains Mono\',monospace;font-size:.65rem;color:var(--emerald)">' + s.num + '</div>' +
      '<div style="flex:1">' +
        '<div style="display:flex;align-items:center;gap:.8rem;margin-bottom:.3rem">' +
          '<span style="font-family:\'Clash Display\',sans-serif;font-weight:600;font-size:1.05rem">' + s.title + '</span>' +
          '<span style="font-size:.68rem;font-family:\'JetBrains Mono\',monospace;color:var(--emerald);background:var(--emerald-dim);border:1px solid var(--emerald-border);padding:.15rem .55rem;border-radius:999px">' + s.tag + '</span>' +
        '</div>' +
        '<p style="font-size:.85rem;color:var(--muted);line-height:1.6;max-width:560px">' + s.desc + '</p>' +
      '</div>';

    sl.appendChild(d);

    var stepObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateX(0)';
          stepObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.2 });

    stepObs.observe(d);
  });
}

/* ───────────────────────────── WAITLIST & DIGITAL TICKETS ───────────────────────────── */
function initWaitlist() {
  var wlForm = document.getElementById('wl-form');
  var btnSubmit = document.getElementById('btn-forge-spot');

  if (!wlForm || !btnSubmit) return;
}

function handleWaitlistSubmit() {
  var email = document.getElementById('wl-email').value.trim();
  var name = document.getElementById('wl-name').value.trim();
  var role = document.getElementById('wl-role').value;
  var wlForm = document.getElementById('wl-form');
  var btnSubmit = document.getElementById('btn-forge-spot');

  if (!email || email.indexOf('@') === -1) {
    var emailInput = document.getElementById('wl-email');
    emailInput.style.borderColor = 'var(--coral)';
    setTimeout(function () { emailInput.style.borderColor = ''; }, 1200);
    return;
  }

  btnSubmit.textContent = '● Minting pilot credentials...';
  btnSubmit.style.opacity = '0.7';
  btnSubmit.disabled = true;

  setTimeout(function () {
    btnSubmit.textContent = '● Securing signing keys...';
    setTimeout(function () {
      btnSubmit.textContent = '● Forging access keys...';
      setTimeout(function () {
        // Hide form and display premium Golden VIP Pass Ticket
        wlForm.style.display = 'none';

        var serialId = 'SF-2026-' + Math.floor(Math.random() * 9000 + 1000);
        var queuePos = '#' + Math.floor(Math.random() * 80 + 120) + ' in queue';

        document.getElementById('pass-serial-id').textContent = serialId;
        document.getElementById('pass-user-name').textContent = name || 'Anonymous Builder';
        document.getElementById('pass-user-role').textContent = role || 'Explorer';
        document.getElementById('pass-position-num').textContent = queuePos;

        document.getElementById('vip-ticket-pass').style.display = 'block';
        launchConfetti();
      }, 600);
    }, 650);
  }, 650);
}
