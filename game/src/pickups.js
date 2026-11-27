// Pickups: corn for score, golden corn for a feast, pie to heal, feather to dash.
import { GROUND_Y } from './config.js';

export class Pickups {
  constructor() {
    this.list = [];
    this.spawnIn = 2.2;
  }

  reset() {
    this.list = [];
    this.spawnIn = 2.0;
  }

  seedLine(x, kind, count) {
    for (let i = 0; i < count; i++) {
      this.list.push({ kind, x: x + i * 56, y: GROUND_Y - 120 - Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 70, taken: false });
    }
  }

  update(dt, speed, distance) {
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      const roll = Math.random();
      const x = 1280 + 80;
      if (roll < 0.55) this.seedLine(x, 'corn', 4);
      else if (roll < 0.7) this.seedLine(x, 'corn', 3);
      else if (roll < 0.82) this.list.push({ kind: 'golden', x, y: GROUND_Y - 190, taken: false });
      else if (roll < 0.92) this.list.push({ kind: 'pie', x, y: GROUND_Y - 150, taken: false });
      else this.list.push({ kind: 'feather', x, y: GROUND_Y - 170, taken: false });
      this.spawnIn = 1.6 + Math.random() * 1.8;
    }
    for (const p of this.list) p.x -= speed * dt;
    this.list = this.list.filter((p) => !p.taken && p.x > -60);
  }

  draw(ctx, time) {
    for (const p of this.list) {
      const bob = Math.sin(time * 3 + p.x * 0.02) * 5;
      if (p.kind === 'corn') this.drawCorn(ctx, p.x, p.y + bob, 1);
      else if (p.kind === 'golden') this.drawCorn(ctx, p.x, p.y + bob, 1.5, true);
      else if (p.kind === 'pie') this.drawPie(ctx, p.x, p.y + bob);
      else this.drawFeather(ctx, p.x, p.y + bob);
    }
  }

  drawCorn(ctx, x, y, scale, golden) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = golden ? '#ffd23f' : '#f4d35e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 20, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = golden ? '#e8a33d' : '#d9a441';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 6 - 3, -14);
      ctx.lineTo(i * 6 - 3, 14);
      ctx.stroke();
    }
    ctx.fillStyle = '#6a994e';
    ctx.beginPath();
    ctx.ellipse(-8, 16, 10, 5, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPie(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#c1440e';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 22, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8912d';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 18, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(-4, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(18, 0);
    ctx.stroke();
    ctx.restore();
  }

  drawFeather(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.5);
    ctx.fillStyle = '#f5f0e6';
    ctx.beginPath();
    ctx.ellipse(0, -8, 9, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8b5e34';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, -28);
    ctx.stroke();
    ctx.restore();
  }
}
