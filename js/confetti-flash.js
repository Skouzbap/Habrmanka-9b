/**
 * Spustí záblesk přes obrazovku a padající konfety na vlastním canvasu.
 * Bez celého HTML obalu – vhodné pro vložení do existujícího projektu na GitHubu.
 *
 * @param {Object} [options]
 * @param {string[]} [options.colors] - Barvy konfet
 * @param {number} [options.count=90] - Počet částic konfet
 * @param {number} [options.duration=2200] - Délka animace v ms
 * @param {number} [options.flashOpacity=0.85] - Maximální neprůhlednost záblesku (0-1)
 * @param {number} [options.zIndex=9999] - Z-index overlay canvasu
 */
export function triggerConfettiFlash(options = {}) {
  if (typeof document === 'undefined') return;

  const {
    colors = ['#ff4d4d', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff', '#ffffff'],
    count = 90,
    duration = 2200,
    flashOpacity = 0.85,
    zIndex = 9999,
  } = options;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = String(zIndex);
  document.body.appendChild(canvas);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = window.innerWidth;
  let height = window.innerHeight;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: -20 - Math.random() * height * 0.4,
    w: 6 + Math.random() * 7,
    h: 4 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 4.5,
    vy: 2.2 + Math.random() * 4.8,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.22,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  const startTime = performance.now();
  let rafId = 0;

  const frame = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);

    ctx.clearRect(0, 0, width, height);

    // Záblesk na začátku animace
    const flashProgress = Math.min(elapsed / 260, 1);
    if (flashProgress < 1) {
      const alpha = (1 - flashProgress) * flashOpacity;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
    }

    // Konfety
    const fade = progress > 0.7 ? 1 - (progress - 0.7) / 0.3 : 1;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.angle += p.spin;

      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (progress < 1) {
      rafId = requestAnimationFrame(frame);
    } else {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.remove();
    }
  };

  rafId = requestAnimationFrame(frame);
}
