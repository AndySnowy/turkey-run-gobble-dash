// Gobble Dash tuning: one place for every number the game balances on.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 618;
export const TURKEY_X = 250;
export const ESCAPE_DISTANCE = 1000;
export const PIXELS_PER_METER = 14;

export const TUNING = {
  baseSpeed: 330,
  topSpeed: 660,
  speedPerMeter: 0.32,
  gravity: 2600,
  jumpVelocity: -980,
  slideTime: 0.45,
  dashTime: 0.55,
  dashSpeed: 980,
  dashCooldown: 3.0,
  startLives: 3,
  startFarmerGap: 14,
  farmerCatchGap: 0,
  stumbleGapLoss: 3.5,
  dashGapGain: 2.5,
  cornGapGain: 0.35,
  cornScore: 50,
  goldenCornScore: 150,
  featherScore: 75,
  pieScore: 100,
  distanceScorePerMeter: 10,
  stageBonus: 500,
};

export const STAGES = [
  {
    key: 'farmyard',
    name: 'The Farmyard',
    from: 0,
    skyTop: '#f9c46b',
    skyMid: '#f4a261',
    skyLow: '#e76f51',
    hillFar: '#c98f4e',
    hillNear: '#8a5a2b',
    ground: '#7a4a21',
    groundTop: '#a4713b',
    grass: '#5d8a3c',
    accent: 'Pumpkin patch and fences — jump everything, grab the corn.',
  },
  {
    key: 'barn',
    name: 'The Barn',
    from: 300,
    skyTop: '#e9c46a',
    skyMid: '#d08c3a',
    skyLow: '#9c6644',
    hillFar: '#7d5a3c',
    hillNear: '#5d3a1e',
    ground: '#4a2f1a',
    groundTop: '#6b4a2a',
    grass: '#6d7a2e',
    accent: 'Hay bales and swinging knives in the dark barn.',
  },
  {
    key: 'kitchen',
    name: 'The Kitchen',
    from: 600,
    skyTop: '#f4d35e',
    skyMid: '#ee964b',
    skyLow: '#c1440e',
    hillFar: '#8c3b2e',
    hillNear: '#5e2a20',
    ground: '#3d1f16',
    groundTop: '#6e3b22',
    grass: '#7a6a3f',
    accent: 'Ovens! The carving knife is close — dodge the fire jets.',
  },
  {
    key: 'forest',
    name: 'The Forest Gate',
    from: 900,
    skyTop: '#a7c957',
    skyMid: '#6a994e',
    skyLow: '#386641',
    hillFar: '#4c7a45',
    hillNear: '#2d4a22',
    ground: '#243d1c',
    groundTop: '#3f6212',
    grass: '#4d7c0f',
    accent: 'Almost free — sprint through the forest gate!',
  },
];

export function stageAt(distance) {
  let current = STAGES[0];
  for (const stage of STAGES) {
    if (distance >= stage.from) current = stage;
  }
  return current;
}

export function stageIndexAt(distance) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i++) {
    if (distance >= STAGES[i].from) index = i;
  }
  return index;
}
