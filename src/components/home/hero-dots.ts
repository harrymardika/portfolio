/**
 * Hero dot field (docs/12-v2.md §E2): after the page has loaded, a small 2D canvas pulses a few dots of
 * the CSS dot pattern. It is created only with JavaScript and never for prefers-reduced-motion, so the
 * static pattern (and the LCP) is the same without it. Dots sit on the 22 px grid of the CSS pattern.
 */
const GRID = 22;
const DOT_COUNT = 9;
const RADIUS = 3;

interface Pulse {
  /** Position as a fraction of the field, so a resize keeps the dots in place. */
  fx: number;
  fy: number;
  period: number;
  phase: number;
}

function mount(field: HTMLElement): void {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'absolute inset-0 size-full';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  field.append(canvas);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cols = 1;
  let rows = 1;
  const resize = (): void => {
    const { width, height } = field.getBoundingClientRect();
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(1, Math.ceil(width / GRID));
    rows = Math.max(1, Math.ceil(height / GRID));
  };
  resize();
  window.addEventListener('resize', resize);

  const pulses: Pulse[] = Array.from({ length: DOT_COUNT }, () => ({
    fx: Math.random(),
    fy: Math.random(),
    period: 6000 + Math.random() * 5000,
    phase: Math.random() * Math.PI * 2,
  }));

  const draw = (now: number): void => {
    requestAnimationFrame(draw);
    if (document.hidden) return;
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width / dpr, height / dpr);
    // The accent colour comes from the token (text-accent on the canvas), so both themes match.
    ctx.fillStyle = getComputedStyle(canvas).color;
    for (const pulse of pulses) {
      const wave = Math.sin((now / pulse.period) * Math.PI * 2 + pulse.phase);
      ctx.globalAlpha = 0.15 + 0.55 * (0.5 + 0.5 * wave);
      // Slow drift of a few pixels around the grid point.
      const x = (Math.floor(pulse.fx * cols) + 0.5) * GRID + wave * 3;
      const y = (Math.floor(pulse.fy * rows) + 0.5) * GRID;
      ctx.beginPath();
      ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  requestAnimationFrame(draw);
}

const field = document.querySelector<HTMLElement>('[data-hero-field]');
if (field && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const start = (): void => {
    // Wait until the browser is idle, so the start never competes with the first paint.
    if ('requestIdleCallback' in window) window.requestIdleCallback(() => mount(field));
    else setTimeout(() => mount(field), 200);
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
