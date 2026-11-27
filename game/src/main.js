// Boot: canvas, loop, and the ?shot= hook the screenshots use.
import { VIEW_H, VIEW_W } from './config.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}

canvas.width = VIEW_W;
canvas.height = VIEW_H;
fitCanvas();
window.addEventListener('resize', fitCanvas);

const input = new Input(canvas);
const sounds = new SoundBank();
const game = new Game(input, sounds);
window.__gobbleDash = game;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const name = shot === 'start' ? 'title' : shot;
  game.seedShot(name);
  if (name === 'title') game.state = 'title';
}
if (params.get('still')) game.frozen = true;
if (params.get('seed')) {
  let seed = Number(params.get('seed')) || 1;
  Math.random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

let last = performance.now();
let statusTimer = 0;

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  game.update(dt);
  game.render(ctx);
  statusTimer += dt;
  if (statusTimer > 0.5) {
    statusTimer = 0;
    statusEl.textContent =
      game.state === 'play'
        ? `Score ${Math.floor(game.score)}, ${Math.floor(game.distance)} metres, ${game.lives} lives, farmer ${game.farmerGap.toFixed(1)} metres behind`
        : game.state === 'title'
          ? 'Gobble Dash title screen. Press Enter to start the escape.'
          : game.state === 'escaped'
            ? `You escaped! Score ${Math.floor(game.score)}. Press R to run again.`
            : `Caught! Score ${Math.floor(game.score)}. Press R to run again.`;
  }
  input.endFrame();
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointerdown', () => sounds.ensure(), { once: true });
window.addEventListener('keydown', () => sounds.ensure(), { once: true });
requestAnimationFrame(frame);
