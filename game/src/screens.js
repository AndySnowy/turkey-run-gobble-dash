// Screens: the title card, the HUD, and both end screens with restart buttons.
import { ESCAPE_DISTANCE, GROUND_Y, TUNING, VIEW_H, VIEW_W } from './config.js';

export function buttonRect(cx, y, w, h) {
  return { x: cx - w / 2, y, w, h };
}

export function drawButton(ctx, rect, label, accent) {
  ctx.save();
  ctx.fillStyle = accent ? '#e8912d' : 'rgba(255, 248, 231, 0.92)';
  ctx.strokeStyle = '#4a2f1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = accent ? '#fff8e7' : '#4a2f1a';
  ctx.font = 'bold 24px sans-serif';
  const tw = ctx.measureText(label).width;
  ctx.fillText(label, rect.x + (rect.w - tw) / 2, rect.y + rect.h / 2 + 8);
  ctx.restore();
}

export function drawTitle(ctx, best, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 6, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const bob = Math.sin(time * 2) * 6;
  // Big turkey portrait on the title card.
  ctx.save();
  ctx.translate(300, 300 + bob);
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, 0, 120, 95, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.4);
    ctx.fillStyle = i % 2 === 0 ? '#8b5e34' : '#6b4423';
    ctx.beginPath();
    ctx.ellipse(-52, -70, 20, 58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#f5f0e6';
  ctx.beginPath();
  ctx.arc(86, -72, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(116, -76);
  ctx.lineTo(148, -64);
  ctx.lineTo(116, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d64541';
  ctx.beginPath();
  ctx.ellipse(112, -40, 10, 18, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(98, -80, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Title text.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('GOBBLE DASH', 520, 210);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('The Great Turkey Escape', 524, 262);
  ctx.font = '21px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  const story = [
    'Thanksgiving is coming, and the farmer has the oven on.',
    'Run 1,000 metres from the farmyard to the forest gate.',
    'Jump the fences, dodge the carving knives, slip past the ovens —',
    'and whatever you do, do not let the farmer catch you.',
  ];
  story.forEach((line, i) => ctx.fillText(line, 524, 312 + i * 30));
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('CONTROLS', 524, 462);
  ctx.font = '19px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  const controls = [
    '← → or A / D — run slower / faster',
    '↑ / W / Space / click — jump     ↓ / S — slide',
    'Shift / X — dash (pushes the farmer back)',
    'M — mute     R — restart     Enter — start',
  ];
  controls.forEach((line, i) => ctx.fillText(line, 524, 490 + i * 28));
  if (best > 0) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`Best score: ${best.toLocaleString()}`, 524, 620);
  }
  ctx.restore();
}

export function drawHud(ctx, game) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.beginPath();
  ctx.roundRect(14, 12, 560, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(game.score).toLocaleString()}`, 30, 40);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${Math.floor(game.distance)}m / ${ESCAPE_DISTANCE}m`, 30, 66);
  // Hearts, drawn so they read the same in every browser.
  for (let i = 0; i < TUNING.startLives; i++) {
    const hx = 612 + i * 40;
    const hy = 34;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.fillStyle = i < game.lives ? '#d64541' : 'rgba(255, 248, 231, 0.25)';
    ctx.strokeStyle = i < game.lives ? '#7a2e1d' : 'rgba(255, 248, 231, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-14, 0, -12, -12, 0, -5);
    ctx.bezierCurveTo(12, -12, 14, 0, 0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Stage + speed.
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.beginPath();
  ctx.roundRect(VIEW_W - 330, 12, 316, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(game.stageName, VIEW_W - 314, 40);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '18px sans-serif';
  ctx.fillText(`Speed ${Math.round(game.speed)}  •  Corn ${game.corn}`, VIEW_W - 314, 66);
  // Farmer proximity bar, bottom left.
  const barW = 320;
  const barX = 16;
  const barY = VIEW_H - 44;
  ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.beginPath();
  ctx.roundRect(barX - 6, barY - 26, barW + 12, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('FARMER', barX, barY - 8);
  const danger = game.farmerGap <= 4 ? '#d64541' : game.farmerGap <= 8 ? '#e8912d' : '#6a994e';
  const fillW = Math.max(0, Math.min(1, 1 - game.farmerGap / TUNING.startFarmerGap)) * barW;
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(barX, barY + 2, barW, 12);
  ctx.fillStyle = danger;
  ctx.fillRect(barX, barY + 2, fillW, 12);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '15px sans-serif';
  ctx.fillText(game.farmerGap <= 4 ? 'HE IS RIGHT BEHIND YOU!' : game.farmerGap <= 8 ? 'He is gaining…' : 'You are pulling away', barX + barW + 16, barY + 14);
  // Dash cooldown, bottom right.
  const dashReady = game.dashCooldown <= 0;
  ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.beginPath();
  ctx.roundRect(VIEW_W - 236, barY - 26, 222, 52, 10);
  ctx.fill();
  ctx.fillStyle = dashReady ? '#ffd23f' : '#cbb98f';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(dashReady ? 'DASH READY  [Shift]' : `Dash in ${game.dashCooldown.toFixed(1)}s`, VIEW_W - 222, barY + 8);
  ctx.restore();
}

export function drawEnd(ctx, kind, game) {
  ctx.save();
  ctx.fillStyle = kind === 'escaped' ? 'rgba(20, 60, 20, 0.55)' : 'rgba(60, 10, 6, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  if (kind === 'escaped') {
    ctx.fillStyle = '#a7f3a7';
    ctx.font = 'bold 72px sans-serif';
    ctx.fillText('YOU ESCAPED!', VIEW_W / 2, 190);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '26px sans-serif';
    ctx.fillText('The turkey bursts through the forest gate — no Thanksgiving dinner today!', VIEW_W / 2, 250);
    ctx.fillText('The farmer is left holding an empty oven mitt. Gobble gobble!', VIEW_W / 2, 288);
  } else {
    ctx.fillStyle = '#ffb3a7';
    ctx.font = 'bold 72px sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 190);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '26px sans-serif';
    ctx.fillText('The farmer grabs the turkey by the drumstick…', VIEW_W / 2, 250);
    ctx.fillText('The oven was already warm. Better luck next run!', VIEW_W / 2, 288);
  }
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(
    `Score ${Math.floor(game.score).toLocaleString()}   •   Distance ${Math.floor(game.distance)}m   •   Corn ${game.corn}   •   Best ${Math.floor(game.best).toLocaleString()}`,
    VIEW_W / 2,
    360,
  );
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 6, 0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2 - 10);
  ctx.font = '22px sans-serif';
  ctx.fillText('Press P to keep running', VIEW_W / 2, VIEW_H / 2 + 36);
  ctx.restore();
}
