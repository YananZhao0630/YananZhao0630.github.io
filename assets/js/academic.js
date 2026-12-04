// Render a static family of sampled waveforms behind the portrait.
const wave = document.querySelector('.wave-field');
function drawWaves() {
  if (!wave) return;
  const context = wave.getContext('2d');
  const { width, height } = wave.getBoundingClientRect();
  if (!context || !width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  wave.width = Math.round(width * scale);
  wave.height = Math.round(height * scale);
  context.scale(scale * width / 650, scale * height / 350);
  const color = getComputedStyle(wave).color;
  const gradient = context.createLinearGradient(0, 0, 650, 0);
  gradient.addColorStop(0, 'transparent');
  gradient.addColorStop(.22, color);
  gradient.addColorStop(.78, color);
  gradient.addColorStop(1, 'transparent');
  context.strokeStyle = gradient;
  context.lineWidth = .9;
  context.globalAlpha = .49;
  for (let line = 0; line < 30; line += 1) {
    const depth = line / 29;
    context.beginPath();
    for (let x = 0; x <= 650; x += 2) {
      const t = x / 650;
      const envelope = Math.sin(Math.PI * t) ** .65;
      const y = 172 + (depth - .5) * 72 + envelope * (
        65 * Math.sin(2.7 * Math.PI * t + 1.75 * depth) +
        25 * Math.cos(5.5 * Math.PI * t - 2.3 * depth));
      if (x === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }
}

const themeButton = document.querySelector('#theme-toggle');
function updateThemeLabel() {
  const light = document.documentElement.dataset.theme === 'light';
  themeButton.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
}
themeButton.hidden = false;
updateThemeLabel();
themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('yanan-theme', next); } catch (error) { /* Keep the session choice. */ }
  updateThemeLabel();
  drawWaves();
});

const menu = document.querySelector('.menu-button');
const navigation = document.querySelector('#nav-links');
menu.hidden = false;
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') === 'false'));
});
navigation.addEventListener('click', () => menu.setAttribute('aria-expanded', 'false'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

if (wave) {
  drawWaves();
  if ('ResizeObserver' in window) new ResizeObserver(drawWaves).observe(wave);
  else window.addEventListener('resize', drawWaves);
}
