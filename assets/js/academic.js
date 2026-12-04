const themeButton = document.querySelector('#theme-toggle');
const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#nav-links');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateThemeLabel() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeButton.setAttribute('aria-label', dark ? 'Switch to mint theme' : 'Switch to dark theme');
}

themeButton.hidden = false;
updateThemeLabel();
themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('yanan-theme', next); } catch (error) { /* The current page still switches. */ }
  updateThemeLabel();
  if (network) network.redraw();
});

menuButton.hidden = false;
menuButton.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', String(menuButton.getAttribute('aria-expanded') === 'false'));
});
navigation.addEventListener('click', () => menuButton.setAttribute('aria-expanded', 'false'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.focus();
  }
});

// A sparse graph drifts across the hero. Draw just one frame for reduced motion.
function startNetwork(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const points = Array.from({ length: 68 }, () => ({
    x: Math.random(), y: Math.random(), phase: Math.random() * Math.PI * 2
  }));
  let width, height, visible = true, frame = 0, color;
  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = ctx.strokeStyle = color;
    const phase = motion.matches ? 0 : time / 14000;
    const count = Math.min(points.length, Math.max(18, Math.round(width * height / 14500)));
    const at = points.slice(0, count).map(p => ({
      x: p.x * width + 12 * Math.cos(phase + p.phase),
      y: p.y * height + 10 * Math.sin(phase + p.phase)
    }));
    at.forEach((a, i) => {
      for (let j = 0; j < i; j++) {
        const b = at[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance >= 136) continue;
        ctx.globalAlpha = .28 * (1 - distance / 136);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.globalAlpha = .39;
      ctx.beginPath(); ctx.arc(a.x, a.y, 2, 0, Math.PI * 2); ctx.fill();
    });
  }
  function loop(time) {
    draw(time);
    frame = requestAnimationFrame(loop);
  }
  function redraw() {
    cancelAnimationFrame(frame);
    color = getComputedStyle(canvas).color;
    draw(performance.now());
    if (!motion.matches && visible && !document.hidden) frame = requestAnimationFrame(loop);
  }
  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    redraw();
  }
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      redraw();
    }).observe(canvas);
  }
  motion.addEventListener('change', redraw);
  document.addEventListener('visibilitychange', redraw);
  return { redraw };
}
const canvas = document.querySelector('.net-canvas');
const network = canvas ? startNetwork(canvas) : null;

const cat = document.querySelector('.cat');
if (cat) {
  let previous = window.scrollY, timer;
  function placeCat() {
    if (motion.matches) return;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
    const track = Math.max(0, window.innerWidth - cat.offsetWidth - 32);
    cat.style.setProperty('--x', (16 + fraction * track) + 'px');
    if (window.scrollY === previous) return;
    cat.classList.toggle('flip', window.scrollY < previous);
    previous = window.scrollY;
    cat.classList.add('running');
    clearTimeout(timer);
    timer = setTimeout(() => cat.classList.remove('running'), 180);
  }
  placeCat();
  window.addEventListener('scroll', placeCat, { passive: true });
  window.addEventListener('resize', placeCat);
  motion.addEventListener('change', placeCat);
}
