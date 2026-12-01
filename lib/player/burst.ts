type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  alpha: number;
  age: number;
};

const COUNT = 16;
/** Pixels per second squared, at full size. */
const GRAVITY = 1500;
/** Air slows the sideways drift and the climb a little. */
const DRAG = 0.9;
const MAX_AGE = 1.8;

const random = (low: number, high: number) =>
  low + Math.random() * (high - low);

/**
 * A short fountain of particles on a canvas. Each one is thrown up and a little
 * sideways, then gravity brings it down to the line it came from, where it is
 * gone. The loop runs only while something is in the air. Browser only.
 */
export function createBurst(element: HTMLCanvasElement) {
  let particles: Particle[] = [];
  let frame = 0;
  /** Where they fall back to, in canvas pixels. */
  let floor = 0;
  let color = "";

  function draw(seconds: number, scale: number) {
    const context = element.getContext("2d");
    if (!context) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(element.clientWidth * ratio);
    const height = Math.round(element.clientHeight * ratio);
    if (element.width !== width || element.height !== height) {
      element.width = width;
      element.height = height;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, element.clientWidth, element.clientHeight);
    context.fillStyle = color;

    const gravity = GRAVITY * scale;
    const drag = Math.exp(-DRAG * seconds);
    particles = particles.filter((particle) => {
      particle.age += seconds;
      particle.vy += gravity * seconds;
      particle.vx *= drag;
      particle.vy *= drag;
      particle.x += particle.vx * seconds;
      particle.y += particle.vy * seconds;
      particle.angle += particle.spin * seconds;
      // Coming down, it fades out over the last bit before the line.
      const fade =
        particle.vy > 0
          ? Math.min(1, Math.max(0, (floor + 6 - particle.y) / 22))
          : 1;
      if (fade <= 0 || particle.age > MAX_AGE) return false;

      context.save();
      context.globalAlpha = particle.alpha * fade;
      context.translate(particle.x, particle.y);
      context.rotate(particle.angle);
      // Tumbling: the flat side turns toward and away from the viewer.
      context.scale(1, Math.cos(particle.age * 11 + particle.spin));
      context.beginPath();
      context.roundRect(
        -particle.size / 2,
        -particle.size / 2,
        particle.size,
        particle.size * 0.6,
        1,
      );
      context.fill();
      context.restore();
      return true;
    });
  }

  return {
    /** Sends the particles up from this point of the page, in client pixels. */
    emit(point: { x: number; y: number }) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const box = element.getBoundingClientRect();
      // Smaller players throw less high, as a smaller thing would.
      const scale = Math.min(1, Math.max(0.65, box.width / 700));
      const x = point.x - box.left;
      floor = point.y - box.top;
      color = getComputedStyle(element).color;
      for (let index = 0; index < COUNT; index++) {
        // Mostly upward, fanned out to either side.
        const angle = -Math.PI / 2 + random(-0.6, 0.6);
        const speed = random(300, 540) * scale;
        particles.push({
          x,
          y: floor,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: random(3, 5.5) * Math.max(scale, 0.8),
          angle: random(0, Math.PI),
          spin: random(-9, 9),
          alpha: random(0.7, 1),
          age: 0,
        });
      }
      if (frame) return;
      let before = performance.now();
      const tick = (now: number) => {
        const seconds = Math.min(0.032, (now - before) / 1000);
        before = now;
        draw(seconds, scale);
        frame = particles.length ? requestAnimationFrame(tick) : 0;
      };
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      particles = [];
    },
  };
}
