// Game: the state machine, collisions, scoring and the farmer's slow pursuit.
import { ESCAPE_DISTANCE, GROUND_Y, TUNING, VIEW_H, VIEW_W, stageAt, stageIndexAt } from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Obstacles } from './obstacles.js';
import { Pickups } from './pickups.js';
import { World } from './world.js';
import { buttonRect, drawButton, drawEnd, drawHud, drawPaused, drawTitle } from './screens.js';

export class Game {
  constructor(input, sounds) {
    this.input = input;
    this.sounds = sounds;
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.obstacles = new Obstacles();
    this.pickups = new Pickups();
    this.world = new World();
    this.state = 'title';
    this.score = 0;
    this.distance = 0;
    this.lives = TUNING.startLives;
    this.corn = 0;
    this.speed = TUNING.baseSpeed;
    this.farmerGap = TUNING.startFarmerGap;
    this.scroll = 0;
    this.time = 0;
    this.paused = false;
    this.frozen = false;
    this.best = 0;
    this.stageIndex = 0;
    this.stageName = 'The Farmyard';
    this.dashCooldown = 0;
    this.muted = false;
    try {
      this.best = Number(localStorage.getItem('gobble-dash-best') || 0) || 0;
    } catch {
      this.best = 0;
    }
    this.startButton = buttonRect(VIEW_W / 2, 648, 300, 56);
    this.restartButton = buttonRect(VIEW_W / 2, 420, 300, 56);
  }

  get dashReady() {
    return this.turkey.dashCooldown <= 0;
  }

  reset() {
    this.turkey.reset();
    this.farmer.reset();
    this.obstacles.reset();
    this.pickups.reset();
    this.world.reset();
    this.score = 0;
    this.distance = 0;
    this.lives = TUNING.startLives;
    this.corn = 0;
    this.speed = TUNING.baseSpeed;
    this.farmerGap = TUNING.startFarmerGap;
    this.scroll = 0;
    this.stageIndex = 0;
    this.stageName = 'The Farmyard';
    this.paused = false;
  }

  startRun() {
    this.reset();
    this.state = 'play';
    this.sounds.ensure();
    this.sounds.gobble();
  }

  endRun(kind) {
    this.state = kind;
    if (this.score > this.best) {
      this.best = this.score;
      try {
        localStorage.setItem('gobble-dash-best', String(this.best));
      } catch {
        // Storage may be unavailable; the best score is a nicety, not a rule.
      }
    }
    if (kind === 'escaped') this.sounds.fanfare();
    else this.sounds.caught();
  }

  // Screenshot mode: drop the game into a staged scene without playing it.
  seedShot(shot) {
    this.reset();
    if (shot === 'play' || shot === 'kitchen' || shot === 'caught' || shot === 'escaped') {
      this.state = 'play';
      this.distance = shot === 'kitchen' ? 720 : shot === 'caught' ? 540 : shot === 'escaped' ? 1000 : 180;
      this.score = Math.floor(this.distance * 10) + 1250;
      this.corn = shot === 'kitchen' ? 14 : 7;
      this.lives = shot === 'caught' ? 1 : 3;
      this.farmerGap = shot === 'caught' ? 2.2 : 11;
      this.speed = TUNING.baseSpeed + this.distance * TUNING.speedPerMeter;
      this.stageIndex = stageIndexAt(this.distance);
      this.stageName = stageAt(this.distance).name;
      this.world.lastStage = this.stageIndex;
      this.obstacles.list = [];
      this.pickups.list = [];
      if (shot === 'play') {
        this.obstacles.list.push({ kind: 'fence', x: 700, y: GROUND_Y - 66, w: 46, h: 66, passed: false });
        this.obstacles.list.push({ kind: 'hay', x: 980, y: GROUND_Y - 58, w: 92, h: 58, passed: false });
        this.pickups.seedLine(560, 'corn', 4);
      } else if (shot === 'kitchen') {
        this.obstacles.list.push({ kind: 'oven', x: 760, y: GROUND_Y - 96, w: 110, h: 96, flame: 1, cycle: 1.2, passed: false });
        this.obstacles.list.push({ kind: 'knifeFall', x: 1020, y: -140, w: 34, h: 90, landed: false, linger: 0, telegraph: 0.4, vy: 0, passed: false });
        this.pickups.seedLine(600, 'corn', 3);
        this.pickups.list.push({ kind: 'golden', x: 1120, y: GROUND_Y - 190, taken: false });
      } else if (shot === 'caught') {
        this.farmer.gap = 2.2;
      } else if (shot === 'escaped') {
        this.endRun('escaped');
        return;
      }
      if (shot === 'caught') {
        this.endRun('caught');
        return;
      }
    }
  }

  update(dt) {
    this.time += dt;
    // Frozen frames hold a staged scene still for screenshots; play is unaffected.
    if (this.frozen) return;
    const input = this.input;
    if (input.wasPressed('KeyM')) {
      this.sounds.muted = !this.sounds.muted;
    }
    if (this.state === 'title') {
      this.world.update(dt, 60, 0, 0);
      if (input.wasPressed('Enter', 'Space') || input.clickInside(this.startButton)) {
        this.startRun();
      }
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      if (input.wasPressed('KeyR', 'Enter', 'Space') || input.clickInside(this.restartButton)) {
        this.startRun();
      }
      return;
    }
    if (input.wasPressed('KeyP')) this.paused = !this.paused;
    if (this.paused) return;
    // Speed grows with distance; the dash is a burst on top.
    const targetSpeed = Math.min(TUNING.topSpeed, TUNING.baseSpeed + this.distance * TUNING.speedPerMeter);
    this.speed = targetSpeed;
    let speed = this.speed;
    if (this.turkey.dashing > 0) speed = TUNING.dashSpeed;
    this.turkey.update(dt, input, this.sounds);
    this.dashCooldown = this.turkey.dashCooldown;
    // Distance and scroll.
    const moved = speed * dt;
    this.distance += moved / 14;
    this.scroll += moved;
    // The farmer is relentless: the gap shrinks unless you outrun him.
    this.farmerGap -= 0.22 * dt;
    if (input.held('ArrowRight', 'KeyD')) this.farmerGap += 0.55 * dt;
    if (input.held('ArrowLeft', 'KeyA')) this.farmerGap -= 0.7 * dt;
    if (this.turkey.dashing > 0) this.farmerGap += 1.6 * dt;
    this.farmerGap = Math.max(0, Math.min(20, this.farmerGap));
    this.farmer.gap = this.farmerGap;
    this.farmer.update(dt, speed);
    if (this.farmer.danger === 'critical') this.sounds.alarm();
    // Stages.
    const nextStage = stageIndexAt(this.distance);
    if (nextStage !== this.stageIndex) {
      this.stageIndex = nextStage;
      this.stageName = stageAt(this.distance).name;
      this.score += TUNING.stageBonus;
      this.sounds.stageClear();
    }
    this.world.update(dt, speed, this.distance, this.stageIndex);
    this.obstacles.update(dt, speed, this.distance);
    this.pickups.update(dt, speed, this.distance);
    this.score += (moved / 14) * TUNING.distanceScorePerMeter;
    this.checkPickups();
    this.checkObstacles();
    // Mud slows you down and lets the farmer close in.
    for (const ob of this.obstacles.list) {
      if (ob.kind === 'mud' && this.overlaps(ob.x, GROUND_Y - 14, ob.w, 14)) {
        this.farmerGap -= 1.1 * dt;
        this.farmerGap = Math.max(0, this.farmerGap);
      }
    }
    if (this.distance >= ESCAPE_DISTANCE) {
      this.endRun('escaped');
      return;
    }
    if (this.farmerGap <= 0) {
      this.endRun('caught');
    }
  }

  overlaps(x, y, w, h) {
    const t = this.turkey;
    return t.x - t.width / 2 < x + w && t.x + t.width / 2 > x && t.top < y + h && t.feetY > y;
  }

  checkPickups() {
    const t = this.turkey;
    for (const p of this.pickups.list) {
      if (p.taken) continue;
      const dx = p.x - t.x;
      const dy = p.y - (t.feetY - t.height / 2);
      if (Math.abs(dx) < 46 && Math.abs(dy) < 56) {
        p.taken = true;
        if (p.kind === 'corn') {
          this.corn += 1;
          this.score += TUNING.cornScore;
          this.farmerGap = Math.min(20, this.farmerGap + TUNING.cornGapGain);
          this.sounds.pickup();
        } else if (p.kind === 'golden') {
          this.corn += 3;
          this.score += TUNING.goldenCornScore;
          this.farmerGap = Math.min(20, this.farmerGap + 1);
          this.sounds.golden();
        } else if (p.kind === 'pie') {
          this.lives = Math.min(TUNING.startLives, this.lives + 1);
          this.score += TUNING.pieScore;
          this.sounds.golden();
        } else if (p.kind === 'feather') {
          this.turkey.dashCooldown = 0;
          this.score += TUNING.featherScore;
          this.sounds.pickup();
        }
      }
    }
  }

  checkObstacles() {
    const t = this.turkey;
    for (const ob of this.obstacles.list) {
      if (!ob.passed && ob.x + ob.w < t.x - t.width / 2) {
        ob.passed = true;
        if (ob.kind !== 'mud') this.score += { fence: 25, hay: 40, knifeSlide: 60, knifeFall: 80, oven: 100 }[ob.kind] || 0;
      }
      const box = this.obstacles.hitbox(ob);
      if (!box) continue;
      if (t.invulnerable > 0 || t.dashing > 0) continue;
      if (this.overlaps(box.x, box.y, box.w, box.h)) {
        this.lives -= 1;
        this.farmerGap = Math.max(0, this.farmerGap - TUNING.stumbleGapLoss);
        this.farmer.gap = this.farmerGap;
        t.stumble();
        this.sounds.hit();
        ob.passed = true;
        if (this.lives <= 0) {
          this.endRun('caught');
          return;
        }
      }
    }
  }

  render(ctx) {
    this.world.draw(ctx, this.distance, this.scroll, this.time);
    if (this.state === 'title') {
      this.turkey.draw(ctx, this.time);
      this.farmer.draw(ctx);
      drawTitle(ctx, this.best, this.time);
      drawButton(ctx, this.startButton, 'START THE ESCAPE', true);
      return;
    }
    this.pickups.draw(ctx, this.time);
    this.obstacles.draw(ctx, this.time);
    this.farmer.draw(ctx);
    this.turkey.draw(ctx, this.time);
    this.world.drawBanner(ctx);
    if (this.state === 'play') {
      drawHud(ctx, this);
      if (this.paused) drawPaused(ctx);
      return;
    }
    drawHud(ctx, this);
    drawEnd(ctx, this.state, this);
    drawButton(ctx, this.restartButton, 'RUN AGAIN  [R]', true);
  }
}
