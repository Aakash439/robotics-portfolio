import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  opacity: number;
  isCrystal: boolean;
  rotation: number;
  rotSpeed: number;
}

/**
 * ChristmasAtmosphere
 * Subtle, Dieter Rams / Teenage Engineering-friendly snowfall overlay.
 * Renders crisp, low-opacity snow dots and tiny geometric crystals across the viewport
 * with gentle breeze drift, zero pointer interference, and automatic reduced-motion support.
 */
export const ChristmasAtmosphere: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let running = true;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let mouseOffsetX = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    window.addEventListener('resize', resize);
    resize();

    const onMouseMove = (e: MouseEvent) => {
      mouseOffsetX = ((e.clientX / Math.max(1, width)) - 0.5) * 18;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const isMobile = width < 768;
    const flakeCount = isMobile ? 26 : 52;

    const createFlake = (randomY: boolean): Snowflake => {
      const isCrystal = Math.random() < 0.22;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12,
        radius: isCrystal ? 2.6 + Math.random() * 2.0 : 1.1 + Math.random() * 2.1,
        speedY: 16 + Math.random() * 28,
        driftX: (Math.random() - 0.5) * 12,
        phase: Math.random() * Math.PI * 2,
        opacity: isCrystal ? 0.35 + Math.random() * 0.25 : 0.4 + Math.random() * 0.35,
        isCrystal,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.6,
      };
    };

    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => createFlake(true));

    const drawCrystal = (x: number, y: number, r: number, rot: number, opacity: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
    };

    let lastTime = performance.now();

    const loop = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += dt * 0.9;
        f.y += f.speedY * dt;
        f.x += (f.driftX + Math.sin(f.phase) * 10 + mouseOffsetX * 0.35) * dt;
        f.rotation += f.rotSpeed * dt;

        // Wrap around viewport edges
        if (f.y > height + 12) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x < -12) f.x = width + 10;
        if (f.x > width + 12) f.x = -10;

        if (f.isCrystal) {
          // Subtle cool drop shadow so crisp white crystals show cleanly on #ECECEB stone gray
          drawCrystal(f.x + 0.5, f.y + 0.5, f.radius, f.rotation, f.opacity * 0.22);
          drawCrystal(f.x, f.y, f.radius, f.rotation, f.opacity);
        } else {
          // Soft shadow rim for legibility on light aluminum background
          ctx.fillStyle = `rgba(148, 163, 184, ${f.opacity * 0.28})`;
          ctx.beginPath();
          ctx.arc(f.x + 0.6, f.y + 0.8, f.radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-40 block"
    />
  );
};
