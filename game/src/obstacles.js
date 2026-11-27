// Obstacles: fences, hay bales, falling and sliding carving knives, oven fire jets.
import { GROUND_Y, TUNING, stageAt } from './config.js';

const KINDS = {
  fence: { w: 46, h: 66, score: 25 },
  hay: { w: 92, h: 58, score: 40 },
  knifeSlide: { w: 74, h: 26, score: 60 },
  knifeFall: { w: 34, h: 90, score: 80 },
  oven: { w: 110, h: 96, score: 100 },
  mud: { w: 120, h: 14, score: 0 },
};

export class Obstacles {
  constructor() {
    this.list = [];
    this.spawnIn = 1.2;
  }

  reset() {
    this.list = [];
    this.spawnIn = 1.0;
  }

  spawn(distance, speed) {
    const stage = stageAt(distance);
    const roll = Math.random();
    let kind = 'fence';
    if (stage.key === 'farmyard') {
      kind = roll < 0.45 ? 'fence' : roll < 0.8 ? 'hay' : roll < 0.93 ? 'knifeSlide' : 'mud';
    } else if (stage.key === 'barn') {
      kind = roll < 0.25 ? 'fence' : roll < 0.5 ? 'hay' : roll < 0.72 ? 'knifeFall' : roll < 0.9 ? 'knifeSlide' : 'mud';
    } else if (stage.key === 'kitchen') {
      kind = roll < 0.2 ? 'oven' : roll < 0.45 ? 'knifeFall' : roll < 0.65 ? 'knifeSlide' : roll < 0.85 ? 'hay' : 'fence';
    } else {
      kind = roll < 0.3 ? 'fence' : roll < 0.6 ? 'hay' : roll < 0.85 ? 'knifeSlide' : 'knifeFall';
    }
    const def = KINDS[kind];
    const x = 1280 + 60;
    if (kind === 'knifeFall') {
      this.list.push({ kind, x: x + Math.random() * 120, y: -140, vy: 0, w: def.w, h: def.h, landed: false, linger: 0, telegraph: 0.55, passed: false });
    } else if (kind === 'oven') {
      this.list.push({ kind, x, y: GROUND_Y - def.h, w: def.w, h: def.h, flame: 0, cycle: Math.random() * 2, passed: false });
    } else if (kind === 'mud') {
      this.list.push({ kind, x, y: GROUND_Y - def.h, w: def.w, h: def.h, passed: false });
    } else {
      this.list.push({ kind, x, y: GROUND_Y - def.h, w: def.w, h: def.h, passed: false });
    }
  }

  update(dt, speed, distance) {
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      this.spawn(distance, speed);
      const gap = Math.max(0.55, 1.35 - speed / 900 - distance / 9000);
      this.spawnIn = gap * (0.75 + Math.random() * 0.5);
    }
    for (const ob of this.list) {
      if (ob.kind === 'knifeFall') {
        if (ob.telegraph > 0) {
          ob.telegraph -= dt;
          ob.x -= speed * dt * 0.4;
        } else if (!ob.landed) {
          ob.vy += 2600 * dt;
          ob.y += ob.vy * dt;
          ob.x -= speed * dt;
          if (ob.y + ob.h >= GROUND_Y) {
            ob.y = GROUND_Y - ob.h;
            ob.landed = true;
            ob.linger = 0.9;
          }
        } else {
          ob.linger -= dt;
          ob.x -= speed * dt;
        }
      } else if (ob.kind === 'oven') {
        ob.cycle += dt;
        ob.flame = Math.max(0, Math.sin(ob.cycle * 2.2)) > 0.45 ? 1 : 0;
        ob.x -= speed * dt;
      } else {
        ob.x -= speed * dt;
      }
    }
    this.list = this.list.filter((ob) => ob.x + ob.w > -80 && (ob.kind !== 'knifeFall' || ob.linger > -0.5));
  }

  hitbox(ob) {
    if (ob.kind === 'oven') {
      const flameH = ob.flame ? 74 : 0;
      return { x: ob.x + 6, y: ob.y - flameH, w: ob.w - 12, h: ob.h + flameH };
    }
    if (ob.kind === 'mud') return null;
    if (ob.kind === 'knifeFall' && !ob.landed) return null;
    return { x: ob.x + 4, y: ob.y + 4, w: ob.w - 8, h: ob.h - 8 };
  }

  isMud(ob) {
    return ob.kind === 'mud';
  }

  draw(ctx, time) {
    for (const ob of this.list) {
      if (ob.kind === 'fence') this.drawFence(ctx, ob);
      else if (ob.kind === 'hay') this.drawHay(ctx, ob);
      else if (ob.kind === 'knifeSlide') this.drawKnifeSlide(ctx, ob);
      else if (ob.kind === 'knifeFall') this.drawKnifeFall(ctx, ob, time);
      else if (ob.kind === 'oven') this.drawOven(ctx, ob, time);
      else if (ob.kind === 'mud') this.drawMud(ctx, ob);
    }
  }

  drawFence(ctx, ob) {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(ob.x, ob.y, 8, ob.h);
    ctx.fillRect(ob.x + ob.w - 8, ob.y, 8, ob.h);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(ob.x - 4, ob.y + 8, ob.w + 8, 10);
    ctx.fillRect(ob.x - 4, ob.y + 32, ob.w + 8, 10);
    ctx.fillStyle = '#a4713b';
    ctx.beginPath();
    ctx.moveTo(ob.x - 4, ob.y + 8);
    ctx.lineTo(ob.x + ob.w / 2, ob.y - 12);
    ctx.lineTo(ob.x + ob.w + 4, ob.y + 8);
    ctx.closePath();
    ctx.fill();
  }

  drawHay(ctx, ob) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b57f1f';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2 - 8, (ob.h / 2 - 6) * (1 - Math.abs(i) * 0.18), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ob.x + 10, ob.y + 12);
    ctx.lineTo(ob.x + ob.w - 10, ob.y + 12);
    ctx.stroke();
  }

  drawKnifeSlide(ctx, ob) {
    ctx.save();
    ctx.translate(ob.x + ob.w / 2, ob.y + ob.h / 2);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#dfe6ee';
    ctx.beginPath();
    ctx.moveTo(-34, -6);
    ctx.lineTo(18, -9);
    ctx.lineTo(34, 0);
    ctx.lineTo(18, 9);
    ctx.lineTo(-34, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-44, -5, 14, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-20, -5, 26, 2);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, GROUND_Y + 4, ob.w / 2, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawKnifeFall(ctx, ob, time) {
    if (ob.telegraph > 0) {
      const blink = Math.floor(time * 10) % 2 === 0;
      ctx.fillStyle = blink ? 'rgba(214, 69, 65, 0.55)' : 'rgba(214, 69, 65, 0.25)';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - 2, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a2e1d';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('!', ob.x + ob.w / 2 - 4, GROUND_Y - 56);
      return;
    }
    ctx.save();
    ctx.translate(ob.x + ob.w / 2, ob.y + ob.h / 2);
    ctx.fillStyle = '#dfe6ee';
    ctx.beginPath();
    ctx.moveTo(-8, -44);
    ctx.lineTo(8, -44);
    ctx.lineTo(4, 22);
    ctx.lineTo(0, 44);
    ctx.lineTo(-4, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-8, -44, 16, 16);
    ctx.restore();
  }

  drawOven(ctx, ob, time) {
    ctx.fillStyle = '#3d3d3d';
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
    ctx.fillStyle = '#5a5a5a';
    ctx.fillRect(ob.x + 8, ob.y + 8, ob.w - 16, ob.h - 16);
    ctx.fillStyle = '#1c1c1c';
    ctx.fillRect(ob.x + 16, ob.y + 30, ob.w - 32, 34);
    const flick = Math.sin(time * 9 + ob.x) * 4;
    ctx.fillStyle = ob.flame ? '#ff9f1c' : '#7a3b12';
    ctx.beginPath();
    ctx.moveTo(ob.x + 26, ob.y + 30);
    ctx.quadraticCurveTo(ob.x + ob.w / 2, ob.y - 6 + flick, ob.x + ob.w - 26, ob.y + 30);
    ctx.closePath();
    ctx.fill();
    if (ob.flame) {
      ctx.fillStyle = '#ff6b35';
      ctx.beginPath();
      ctx.moveTo(ob.x + ob.w / 2 - 26, ob.y);
      ctx.quadraticCurveTo(ob.x + ob.w / 2, ob.y - 62 - flick * 2, ob.x + ob.w / 2 + 26, ob.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.moveTo(ob.x + ob.w / 2 - 13, ob.y);
      ctx.quadraticCurveTo(ob.x + ob.w / 2, ob.y - 38 - flick, ob.x + ob.w / 2 + 13, ob.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#e8e0d0';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('OVEN', ob.x + ob.w / 2 - 16, ob.y + ob.h - 8);
  }

  drawMud(ctx, ob) {
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y + 8, ob.w / 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4f26';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2 - 18, ob.y + 7, 18, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
