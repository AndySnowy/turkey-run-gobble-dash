// The turkey: runs, jumps, slides, dashes, and looks terrified the whole time.
import { GROUND_Y, TUNING } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 250;
    this.feetY = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.sliding = 0;
    this.dashing = 0;
    this.dashCooldown = 0;
    this.invulnerable = 0;
    this.runCycle = 0;
    this.squash = 0;
    this.dead = false;
  }

  get width() {
    return this.sliding > 0 ? 86 : 62;
  }

  get height() {
    return this.sliding > 0 ? 42 : 74;
  }

  get top() {
    return this.feetY - this.height;
  }

  jump(sounds) {
    if (!this.onGround) return false;
    this.vy = TUNING.jumpVelocity;
    this.onGround = false;
    this.sliding = 0;
    if (sounds) sounds.jump();
    return true;
  }

  slide() {
    if (this.onGround && this.sliding <= 0) this.sliding = TUNING.slideTime;
  }

  dash(sounds) {
    if (this.dashCooldown > 0 || this.dashing > 0) return false;
    this.dashing = TUNING.dashTime;
    this.dashCooldown = TUNING.dashCooldown;
    this.invulnerable = Math.max(this.invulnerable, TUNING.dashTime);
    if (sounds) sounds.dash();
    return true;
  }

  update(dt, input, sounds) {
    if (this.dead) return;
    const left = input.held('ArrowLeft', 'KeyA');
    const right = input.held('ArrowRight', 'KeyD');
    if (left) this.x -= 190 * dt;
    if (right) this.x += 190 * dt;
    this.x = Math.max(90, Math.min(760, this.x));
    if (input.wasPressed('ArrowUp', 'KeyW', 'Space') || input.pointer.clicked) this.jump(sounds);
    if (input.wasPressed('ArrowDown', 'KeyS')) this.slide();
    if (input.wasPressed('ShiftLeft', 'ShiftRight', 'KeyX')) this.dash(sounds);
    if (this.sliding > 0) this.sliding -= dt;
    if (this.dashing > 0) this.dashing -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.invulnerable > 0) this.invulnerable -= dt;
    if (!this.onGround) {
      this.vy += TUNING.gravity * dt;
      this.feetY += this.vy * dt;
      if (this.feetY >= GROUND_Y) {
        this.feetY = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.squash = 0.12;
      }
    }
    if (this.squash > 0) this.squash -= dt;
    this.runCycle += dt * (this.dashing > 0 ? 26 : 15);
  }

  stumble() {
    this.invulnerable = 1.2;
    this.vy = -320;
    this.onGround = false;
  }

  draw(ctx, time) {
    if (this.invulnerable > 0 && Math.floor(time * 14) % 2 === 0 && !this.dead) return;
    const w = this.width;
    const h = this.height;
    const x = this.x;
    const feet = this.feetY;
    const squashK = this.squash > 0 ? 1 + this.squash * 1.6 : 1;
    const stretchK = !this.onGround ? 1.12 : 1;
    ctx.save();
    ctx.translate(x, feet);
    ctx.scale(squashK, (1 / squashK) * stretchK);
    const legSwing = this.onGround ? Math.sin(this.runCycle) * 10 : 4;
    // Tail fan: five proud feathers.
    for (let i = -2; i <= 2; i++) {
      const angle = -Math.PI / 2 + i * 0.42;
      const tx = Math.cos(angle) * 34;
      const ty = -h * 0.72 + Math.sin(angle) * 34;
      ctx.save();
      ctx.translate(-w * 0.32, -h * 0.42);
      ctx.rotate(i * 0.38);
      ctx.fillStyle = i % 2 === 0 ? '#8b5e34' : '#6b4423';
      ctx.beginPath();
      ctx.ellipse(-8, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(-8, -40, 4.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      void tx;
      void ty;
    }
    // Body.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.5, w * 0.52, h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9c6b30';
    ctx.beginPath();
    ctx.ellipse(2, -h * 0.44, w * 0.4, h * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(-4, -h * 0.48, w * 0.3, h * 0.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -h * 0.08);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(10, -h * 0.08);
    ctx.lineTo(10 - legSwing, 0);
    ctx.stroke();
    // Neck and head.
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(w * 0.32, -h * 0.78);
    ctx.quadraticCurveTo(w * 0.48, -h * 1.05, w * 0.42, -h * 1.18);
    ctx.stroke();
    ctx.fillStyle = '#f5f0e6';
    ctx.beginPath();
    ctx.arc(w * 0.44, -h * 1.22, 15, 0, Math.PI * 2);
    ctx.fill();
    // Beak and wattle.
    ctx.fillStyle = '#e8912d';
    ctx.beginPath();
    ctx.moveTo(w * 0.44 + 12, -h * 1.24);
    ctx.lineTo(w * 0.44 + 26, -h * 1.18);
    ctx.lineTo(w * 0.44 + 12, -h * 1.12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d64541';
    ctx.beginPath();
    ctx.ellipse(w * 0.44 + 8, -h * 1.06, 5, 9, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Panicked eye.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(w * 0.44 + 6, -h * 1.26, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(w * 0.44 + 7.5, -h * 1.28, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Dash trail.
    if (this.dashing > 0) {
      ctx.fillStyle = 'rgba(255, 214, 90, 0.35)';
      ctx.beginPath();
      ctx.ellipse(x - 46, feet - 30, 40, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
