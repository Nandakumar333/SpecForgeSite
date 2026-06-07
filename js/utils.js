/**
 * SpecForge Utilities
 * Canvas confetti and toast notifications — available globally.
 */

/* ───────────────────────────── CANVAS CONFETTI ───────────────────────────── */
function launchConfetti() {
  const duration = 2.5 * 1000;
  const animationEnd = Date.now() + duration;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99999;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  const resizeHandler = () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  };
  window.addEventListener('resize', resizeHandler);

  const colors = ['#00e5a0', '#5b9cf6', '#a78bfa', '#f0c060', '#ff6b6b'];
  const particles = [];

  for (let i = 0; i < 80; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height - height,
      r: Math.random() * 5 + 3,
      d: Math.random() * width,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10 - 5,
      tiltAngleIncremental: Math.random() * 0.07 + 0.02,
      tiltAngle: 0
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    let remaining = false;
    particles.forEach(p => {
      p.tiltAngle += p.tiltAngleIncremental;
      p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
      p.x += Math.sin(p.d);
      p.tilt = Math.sin(p.tiltAngle - p.r / 2) * 15;
      if (p.y < height) remaining = true;
      ctx.beginPath();
      ctx.lineWidth = p.r;
      ctx.strokeStyle = p.color;
      ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
      ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
      ctx.stroke();
    });

    if (Date.now() < animationEnd && remaining) {
      requestAnimationFrame(draw);
    } else {
      window.removeEventListener('resize', resizeHandler);
      canvas.remove();
    }
  }
  draw();
}

/* ───────────────────────────── TOAST NOTIFICATIONS ───────────────────────────── */
var _toastTimeout;
function showToast(message, icon) {
  icon = icon || '⚡';
  var toast = document.getElementById('floating-toast');
  var toastText = document.getElementById('toast-text');
  if (!toast || !toastText) return;

  toast.classList.remove('active');
  clearTimeout(_toastTimeout);

  toast.querySelector('span:first-child').textContent = icon;
  toastText.textContent = message;

  // Force reflow to restart CSS transition
  void toast.offsetWidth;

  toast.classList.add('active');
  _toastTimeout = setTimeout(function () {
    toast.classList.remove('active');
  }, 4000);
}
