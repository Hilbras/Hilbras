type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
};

let started = false;

export function startParticles(): void {
  if (started) return;
  started = true;

  const found = document.getElementById("particle-canvas") as HTMLCanvasElement | null;
  const surface = found?.getContext("2d", { alpha: true });
  if (!found || !surface) return;

  const canvas = found;
  const context = surface;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const widthQuery = window.matchMedia("(min-width: 768px)");

  let reduced = motionQuery.matches;
  let animate = !reduced && widthQuery.matches;
  let width = 0;
  let height = 0;
  let particles: Particle[] = [];
  let accent = readAccent();
  let frame = 0;
  let lastFrame = 0;

  function readAccent(): string {
    return (
      getComputedStyle(document.documentElement).getPropertyValue("--gold").trim() || "#d4af37"
    );
  }

  function shouldAnimate(): boolean {
    return !reduced && widthQuery.matches;
  }

  function seed(): void {
    const density = Math.round((width * height) / 32000);
    const count = Math.min(width < 900 ? 24 : 54, Math.max(16, density));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.16,
      radius: Math.random() * 1.15 + 0.45,
      alpha: Math.random() * 0.35 + 0.18,
    }));
  }

  function resize(): void {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    seed();
    draw();
  }

  function draw(): void {
    context.clearRect(0, 0, width, height);

    context.globalAlpha = 0.32;
    context.fillStyle = accent;
    context.beginPath();
    for (const particle of particles) {
      context.moveTo(particle.x + particle.radius, particle.y);
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    }
    context.fill();

    context.globalAlpha = 0.08;
    context.strokeStyle = accent;
    context.lineWidth = 0.6;
    context.beginPath();
    for (let index = 0; index < particles.length; index += 1) {
      const particle = particles[index]!;
      for (let otherIndex = index + 1; otherIndex < particles.length; otherIndex += 1) {
        const other = particles[otherIndex]!;
        const dx = particle.x - other.x;
        const dy = particle.y - other.y;
        if (dx * dx + dy * dy > 10816) continue;
        context.moveTo(particle.x, particle.y);
        context.lineTo(other.x, other.y);
      }
    }
    context.stroke();

    context.globalAlpha = 1;
  }

  function tick(now = 0): void {
    frame = window.requestAnimationFrame(tick);
    if (now - lastFrame < 32) return;
    lastFrame = now;

    for (const particle of particles) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < -20) particle.x = width + 20;
      if (particle.x > width + 20) particle.x = -20;
      if (particle.y < -20) particle.y = height + 20;
      if (particle.y > height + 20) particle.y = -20;
    }
    draw();
  }

  function stop(): void {
    window.cancelAnimationFrame(frame);
    frame = 0;
  }

  function syncMotion(): void {
    stop();
    animate = shouldAnimate();
    if (animate) tick();
    else draw();
  }

  resize();
  if (animate) tick();
  else draw();

  window.addEventListener("resize", resize, { passive: true });

  motionQuery.addEventListener("change", (event) => {
    reduced = event.matches;
    syncMotion();
  });

  widthQuery.addEventListener("change", syncMotion);

  new MutationObserver(() => {
    accent = readAccent();
    if (!animate) draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (animate) tick();
  });
}
