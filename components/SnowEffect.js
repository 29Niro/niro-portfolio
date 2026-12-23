'use client';

import { useEffect, useRef, useState } from 'react';

// "auto" snows from 1 December to 6 January, by the visitor's own clock, so
// statically cached pages switch on and off without a redeploy.
export const isSnowSeason = (date = new Date()) => {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 6);
};

const random = (min, max) => min + Math.random() * (max - min);

const createFlake = (width, height) => ({
  x: random(0, width),
  y: random(-height, 0),
  radius: random(1, 3.2),
  speed: random(25, 70), // px per second
  drift: random(-12, 12),
  phase: random(0, Math.PI * 2),
  opacity: random(0.3, 0.8),
});

const SnowEffect = ({ mode = 'auto' }) => {
  const canvasRef = useRef(null);
  const [active, setActive] = useState(false);

  // decided after mount to avoid a server/client mismatch
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () =>
      setActive(!motion.matches && (mode === 'on' || (mode !== 'off' && isSnowSeason())));
    update();
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!active || !canvas) return;
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let flakes = [];
    let frame;
    let last = performance.now();

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      // fewer flakes on small screens
      const count = Math.min(140, Math.round(width / 10));
      flakes = Array.from({ length: count }, () => createFlake(width, height));
    };

    const draw = (now) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fff';
      for (const flake of flakes) {
        flake.phase += delta;
        flake.y += flake.speed * delta;
        flake.x += (flake.drift + Math.sin(flake.phase) * 15) * delta;
        if (flake.y > height + flake.radius) {
          Object.assign(flake, createFlake(width, height), { y: -flake.radius });
        }
        if (flake.x > width) flake.x = 0;
        if (flake.x < 0) flake.x = width;
        ctx.globalAlpha = flake.opacity;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="snow"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
};

export default SnowEffect;
