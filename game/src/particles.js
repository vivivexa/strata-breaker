// Particles and floating score text: brick shards, charm sparkles,
// quake dust, and the +points popups that make scoring readable.

export function makeParticles() {
  const bits = [];
  const texts = [];

  function burst(x, y, color, count, speed, life, size) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.9);
      bits.push({
        x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.25,
        life: life * (0.5 + Math.random() * 0.8), age: 0,
        size: size * (0.5 + Math.random()), color,
        spin: Math.random() * Math.PI, spinV: (Math.random() - 0.5) * 9,
      });
    }
  }

  function popup(x, y, text, color, big) {
    texts.push({ x, y, text, color, age: 0, life: big ? 1.15 : 0.85, big: !!big });
  }

  function update(dt) {
    for (let i = bits.length - 1; i >= 0; i -= 1) {
      const p = bits[i];
      p.age += dt;
      if (p.age >= p.life) { bits.splice(i, 1); continue; }
      p.vy += 520 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.spin += p.spinV * dt;
    }
    for (let i = texts.length - 1; i >= 0; i -= 1) {
      const t = texts[i];
      t.age += dt;
      t.y -= 46 * dt;
      if (t.age >= t.life) texts.splice(i, 1);
    }
  }

  function draw(ctx) {
    for (const p of bits) {
      const a = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spin);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      ctx.restore();
    }
    ctx.textAlign = 'center';
    for (const t of texts) {
      const a = 1 - t.age / t.life;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${t.big ? 30 : 21}px system-ui, sans-serif`;
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(28,10,24,0.85)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }

  return { burst, popup, update, draw, count: () => bits.length };
}
