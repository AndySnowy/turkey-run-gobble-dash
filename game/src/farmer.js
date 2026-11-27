// The farmer: he never stops walking, and he gets closer every time you stumble.
import { GROUND_Y } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = 14;
    this.walkCycle = 0;
    this.grumbling = 0;
  }

  get screenX() {
    // 14 px per meter behind the turkey; off-screen left when the gap is wide.
    return 250 - this.gap * 14;
  }

  get visible() {
    return this.screenX > -140;
  }

  get danger() {
    if (this.gap <= 4) return 'critical';
    if (this.gap <= 8) return 'close';
    return 'far';
  }

  update(dt, speed) {
    this.walkCycle += dt * (6 + speed / 90);
    if (this.grumbling > 0) this.grumbling -= dt;
  }

  draw(ctx) {
    if (!this.visible) return;
    const x = this.screenX;
    const feet = GROUND_Y;
    const swing = Math.sin(this.walkCycle) * 9;
    ctx.save();
    ctx.translate(x, feet);
    // Straw hat.
    ctx.fillStyle = '#d9b64a';
    ctx.beginPath();
    ctx.ellipse(0, -118, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.ellipse(0, -124, 20, 12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    // Head.
    ctx.fillStyle = '#f0c297';
    ctx.beginPath();
    ctx.arc(0, -104, 15, 0, Math.PI * 2);
    ctx.fill();
    // Angry brows and moustache.
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-11, -110);
    ctx.lineTo(-3, -106);
    ctx.moveTo(11, -110);
    ctx.lineTo(3, -106);
    ctx.stroke();
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(0, -94, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body: checked shirt and denim overalls.
    ctx.fillStyle = '#b3402e';
    ctx.fillRect(-19, -88, 38, 46);
    ctx.fillStyle = '#e8e0d0';
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if ((row + col) % 2 === 0) ctx.fillRect(-19 + col * 13, -88 + row * 15, 13, 15);
      }
    }
    ctx.fillStyle = '#3b5b8c';
    ctx.fillRect(-19, -48, 38, 48);
    ctx.fillStyle = '#2c476e';
    ctx.fillRect(-19, -48, 38, 8);
    // Arms reaching forward, one gripping the pitchfork.
    ctx.strokeStyle = '#b3402e';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12, -78);
    ctx.lineTo(34, -58);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14, -78);
    ctx.lineTo(-28, -60 + swing * 0.4);
    ctx.stroke();
    // Pitchfork.
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(34, -58);
    ctx.lineTo(58, -128);
    ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(58 + i * 6, -128);
      ctx.lineTo(58 + i * 9, -148);
      ctx.stroke();
    }
    // Legs, mid-stride.
    ctx.strokeStyle = '#2c476e';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(-8 + swing, 0);
    ctx.moveTo(8, -4);
    ctx.lineTo(8 - swing, 0);
    ctx.stroke();
    // Boots.
    ctx.fillStyle = '#4a2f1a';
    ctx.fillRect(-8 + swing - 7, -6, 16, 7);
    ctx.fillRect(8 - swing - 7, -6, 16, 7);
    ctx.restore();
    // Shout bubble when he is right behind you.
    if (this.danger === 'critical') {
      ctx.save();
      ctx.font = 'bold 20px sans-serif';
      ctx.fillStyle = '#fff8e7';
      ctx.strokeStyle = '#7a2e1d';
      ctx.lineWidth = 3;
      const text = 'GET BACK HERE!';
      const tw = ctx.measureText(text).width;
      const bx = Math.max(8, x - tw / 2);
      ctx.beginPath();
      ctx.roundRect(bx - 10, GROUND_Y - 196, tw + 20, 34, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7a2e1d';
      ctx.fillText(text, bx, GROUND_Y - 172);
      ctx.restore();
    }
  }
}
