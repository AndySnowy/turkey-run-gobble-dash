// The world: autumn skies, parallax hills, farmhouse, barn, kitchen and forest.
import { GROUND_Y, VIEW_W, VIEW_H, stageAt } from './config.js';

export class World {
  constructor() {
    this.clouds = [];
    for (let i = 0; i < 6; i++) {
      this.clouds.push({ x: Math.random() * VIEW_W, y: 50 + Math.random() * 130, s: 0.6 + Math.random() * 0.9, v: 8 + Math.random() * 14 });
    }
    this.hillSeed = [];
    for (let i = 0; i < 40; i++) this.hillSeed.push(Math.random());
    this.banner = null;
    this.bannerTime = 0;
    this.lastStage = 0;
  }

  reset() {
    this.banner = null;
    this.bannerTime = 0;
    this.lastStage = 0;
  }

  update(dt, speed, distance, stageIndex) {
    for (const cloud of this.clouds) {
      cloud.x -= (cloud.v + speed * 0.03) * dt;
      if (cloud.x < -160) {
        cloud.x = VIEW_W + 120;
        cloud.y = 50 + Math.random() * 130;
      }
    }
    if (stageIndex !== this.lastStage) {
      this.lastStage = stageIndex;
      this.banner = stageAt(distance).name;
      this.bannerTime = 2.4;
    }
    if (this.bannerTime > 0) this.bannerTime -= dt;
  }

  draw(ctx, distance, scroll, time) {
    const stage = stageAt(distance);
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(0.55, stage.skyMid);
    sky.addColorStop(1, stage.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    // Low autumn sun.
    ctx.fillStyle = 'rgba(255, 240, 180, 0.9)';
    ctx.beginPath();
    ctx.arc(1060, 120, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 180, 0.25)';
    ctx.beginPath();
    ctx.arc(1060, 120, 72, 0, Math.PI * 2);
    ctx.fill();
    // Clouds.
    ctx.fillStyle = 'rgba(255, 248, 231, 0.85)';
    for (const cloud of this.clouds) {
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, 52 * cloud.s, 18 * cloud.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + 34 * cloud.s, cloud.y + 6, 36 * cloud.s, 14 * cloud.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Far hills.
    ctx.fillStyle = stage.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 80) {
      const h = 90 + this.hillSeed[Math.floor(x / 80) % this.hillSeed.length] * 60;
      ctx.lineTo(x, GROUND_Y - h + Math.sin((x + scroll * 0.2) * 0.004) * 18);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    this.drawBackdrop(ctx, stage, scroll);
    // Near hills.
    ctx.fillStyle = stage.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 64) {
      const h = 34 + this.hillSeed[(Math.floor(x / 64) + 7) % this.hillSeed.length] * 34;
      ctx.lineTo(x, GROUND_Y - h + Math.sin((x + scroll * 0.5) * 0.006) * 10);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
    ctx.fillStyle = stage.grass;
    for (let x = 0; x < VIEW_W; x += 46) {
      const gx = x - (scroll % 46);
      const sway = Math.sin(time * 2 + x) * 2;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 12);
      ctx.lineTo(gx + 4 + sway, GROUND_Y - 4);
      ctx.lineTo(gx + 8, GROUND_Y + 12);
      ctx.closePath();
      ctx.fill();
    }
    // Distance signpost every 100 metres.
    const nextMark = Math.ceil(distance / 100) * 100;
    const markX = VIEW_W - ((distance % 100) / 100) * (VIEW_W + 400) + 200;
    if (nextMark > 0 && nextMark <= 1000) {
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(markX, GROUND_Y - 64, 8, 64);
      ctx.fillStyle = '#d9b64a';
      ctx.fillRect(markX - 4, GROUND_Y - 92, 96, 30);
      ctx.fillStyle = '#4a2f1a';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(`${nextMark}m`, markX + 6, GROUND_Y - 71);
    }
  }

  drawBackdrop(ctx, stage, scroll) {
    const off = (scroll * 0.35) % 900;
    if (stage.key === 'farmyard') {
      // Farmhouse.
      this.drawHouse(ctx, 980 - off, GROUND_Y);
      this.drawHouse(ctx, 1880 - off, GROUND_Y);
      // Pumpkins.
      for (let i = 0; i < 8; i++) {
        const px = ((i * 173 + 220 - off * 0.6) % 1400 + 1400) % 1400 - 60;
        ctx.fillStyle = '#e8912d';
        ctx.beginPath();
        ctx.ellipse(px, GROUND_Y - 12, 22, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6a994e';
        ctx.fillRect(px - 2, GROUND_Y - 32, 4, 8);
      }
    } else if (stage.key === 'barn') {
      this.drawBarn(ctx, 900 - off, GROUND_Y);
      this.drawBarn(ctx, 1800 - off, GROUND_Y);
    } else if (stage.key === 'kitchen') {
      // Kitchen windows and a chimney puffing smoke.
      for (let i = 0; i < 4; i++) {
        const wx = ((i * 320 + 140 - off * 0.5) % 1400 + 1400) % 1400 - 60;
        ctx.fillStyle = '#2c2c2c';
        ctx.fillRect(wx, GROUND_Y - 190, 150, 190);
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(wx + 18, GROUND_Y - 160, 46, 60);
        ctx.fillRect(wx + 86, GROUND_Y - 160, 46, 60);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.arc(wx + 130, GROUND_Y - 210 + Math.sin(performance.now() / 700 + i) * 6, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Pine trees at the forest gate.
      for (let i = 0; i < 10; i++) {
        const tx = ((i * 150 + 90 - off * 0.7) % 1400 + 1400) % 1400 - 60;
        ctx.fillStyle = '#2d4a22';
        ctx.beginPath();
        ctx.moveTo(tx, GROUND_Y - 150);
        ctx.lineTo(tx - 34, GROUND_Y - 60);
        ctx.lineTo(tx + 34, GROUND_Y - 60);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx, GROUND_Y - 190);
        ctx.lineTo(tx - 26, GROUND_Y - 110);
        ctx.lineTo(tx + 26, GROUND_Y - 110);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5d3a1a';
        ctx.fillRect(tx - 5, GROUND_Y - 62, 10, 62);
      }
    }
  }

  drawHouse(ctx, x, groundY) {
    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(x, groundY - 130, 170, 130);
    ctx.fillStyle = '#b3402e';
    ctx.beginPath();
    ctx.moveTo(x - 12, groundY - 130);
    ctx.lineTo(x + 85, groundY - 190);
    ctx.lineTo(x + 182, groundY - 130);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3b5b8c';
    ctx.fillRect(x + 70, groundY - 60, 34, 60);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(x + 22, groundY - 108, 34, 34);
    ctx.fillRect(x + 116, groundY - 108, 34, 34);
  }

  drawBarn(ctx, x, groundY) {
    ctx.fillStyle = '#8c2f22';
    ctx.fillRect(x, groundY - 170, 200, 170);
    ctx.fillStyle = '#6e2118';
    ctx.beginPath();
    ctx.moveTo(x - 8, groundY - 170);
    ctx.quadraticCurveTo(x + 100, groundY - 240, x + 208, groundY - 170);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(x + 86, groundY - 120, 28, 28);
    ctx.fillStyle = '#3d1f16';
    ctx.fillRect(x + 78, groundY - 70, 44, 70);
  }

  drawBanner(ctx) {
    if (!this.banner || this.bannerTime <= 0) return;
    const alpha = Math.min(1, this.bannerTime);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 44px sans-serif';
    const text = this.banner;
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = 'rgba(26, 20, 12, 0.72)';
    ctx.beginPath();
    ctx.roundRect((VIEW_W - tw) / 2 - 26, 84, tw + 52, 66, 14);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(text, (VIEW_W - tw) / 2, 130);
    ctx.restore();
  }
}
