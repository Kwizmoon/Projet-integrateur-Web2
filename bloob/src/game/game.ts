import { hud, actions } from './hud.ts';
import { pick3, UPGRADES, type Upgrade } from './upgrades.ts';
import { api } from '../api.ts';
import { createEnemy, createBoss, RedBoss, ShooterBoss, Grunt, BOSS_LEVEL, Projectile, EatingProjectile, type Enemy } from '../enemies.ts';
import { randomPotion, COLORS, POTION_INFO, type Potion } from './potions.ts';

const startButton = document.getElementById('start') as HTMLButtonElement;
const title = document.getElementById('title') as HTMLElement;

startButton.addEventListener('click', () => {
  start();
  startMusic();
  startButton.hidden = true;
  title.hidden = true;
});

const music = new Audio('/Arcade_Music.mp3');
const deathSound = new Audio('/boop.mp3');
const levelUpSound = new Audio('/levelup.mp3');
const selectUpgrade = new Audio('/upgrade.mp3');
const potionSound = new Audio('/potions.mp3');
const gameOverSound = new Audio('/gameOver.mp3');
const xpSound = new Audio('/xp-pick-uo.mp3');

music.loop = true;
music.volume = 0.3;
deathSound.volume = 0.6;


function startMusic() {
  if (music.paused) music.play().catch((e) => console.log(e));
}

function playSound(base: HTMLAudioElement, volume = 0.6) {
  try {
    const son = base.cloneNode() as HTMLAudioElement;
    son.volume = Math.min(1, volume * hud.volume);
    son.play()?.catch((e) => console.log(e));
  } catch (e) {
    console.log(e);
  }
}

// Le canvas remplit toujours la fenêtre

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

const WORLD = 4000;

// Joueur

function createPlayer() {
  return { x: WORLD / 2, y: WORLD / 2, r: 20, speed: 300, hp: 50, maxHp: 50, shots: 0 };
}

const player = createPlayer();

type State = 'menu' | 'playing' | 'upgrade' | 'gameover';
let state: State = 'menu';
let survived = 0;
let invuln = 0;

// Commencer la partie

function start() {
  Object.assign(player, createPlayer());
  enemies.length = 0;
  projectiles.length = 0;
  enemySpeedMul = 1;
  spawnTimer = 0;
  survived = 0;
  invuln = 0;
  state = 'playing';
  level = 4;
  picked.length = 0;
  music.currentTime = 0;
  startMusic();
  orbs.length = 0;
  xp = 0;
  xpNeeded = 5;

  redBossSpawned = false;
  shooterBossSpawned = false;

  potions.length = 0;
  for (let i = 0; i < 5; i++) potions.push(randomPotion());
  potionTimer = 0;
  speedBoost = 0;
  power = 1;
  powerTime = 0;
  attackBoost = 0;
  popups.length = 0;
  randomPotion();
  trail.length = 0;
  sparks.length = 0;
  healFx = 0;
  drawR = player.r;
  growFx = 0;
  bullets.length = 0;
  fireTimer = 0;
  kills = 0;
  runActive = true;

  api('/stats/start', { method: 'POST' });
}

window.addEventListener('keydown', (e) => {
  if (state === 'gameover' && e.code === 'Space') start();
  else if (state === 'upgrade') choose(Number(e.key) - 1);
});

const mouse = { x: 0, y: 0 };

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

// Ennemis et boss

let redBossSpawned = false;
let shooterBossSpawned = false;

export const enemies: Enemy[] = [];
const projectiles: Projectile[] = [];

const MAX_ENEMIES = 40;
const SPAWN_INTERVAL = 1.2;

let spawnTimer = 0;
let enemySpeedMul = 1;

// Variables d'XP

interface Orb {
  x: number;
  y: number;
  r: number;
}

const orbs: Orb[] = [];
const ORB_XP = 1;
let xp = 0;
let xpNeeded = 5;

// Nombre d'ennemis tués

let kills = 0;
let runActive = false;

// Potions

const potions: Potion[] = [];
let potionTimer = 0;
let speedBoost = 0;
let power = 1;
let powerTime = 0;
const POWER_TIME = 10;
let attackBoost = 0;
const MAGNET_TIME = 8;
let magnetBoost = 0;

let playerFlash = 0;
const PLAYER_FLASH_TIME = 0.2;

const MAX_POTIONS = 6;
const POTION_INTERVAL = 8;
const SPEED_BONUS = 1.1;
const SPEED_TIME = 8;

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

const trail: TrailPoint[] = [];
const TRAIL_LIFE = 0.5;

interface Spark {
  dx: number;
  dy: number;
  life: number;
}

const sparks: Spark[] = [];
let healFx = 0;
const HEAL_FX_TIME = 0.8;

let level = 1;
const picked: string[] = [];

interface Popup {
  text: string;
  color: string;
  life: number;
}

const popups: Popup[] = [];
const POPUP_TIME = 2;

let drawR = player.r;
let growFx = 0;
const GROW_FX_TIME = 0.5;

const bullets: Projectile[] = [];
let fireTimer = 0;
const SHOT_RADIUS = 400;
const SHOT_INTERVAL = 1.2;
const BULLET_SPEED = 650;
const ATTACK_BOOST_TIME = 10;


// Choix des upgrades

let choices: Upgrade[] = [];

function offerUpgrades() {
  playSound(levelUpSound);
  choices = pick3();
  hud.choices = choices.map((c) => ({
    id: c.id,
    name: c.name,
    desc: c.desc,
    icon: c.icon
  }));
  state = 'upgrade';
}

function choose(i: number) {
  const c = choices[i];
  if (!c || state !== 'upgrade') return;

  playSound(selectUpgrade);

  const before = player.r;
  c.apply(player);

  if (player.r > before) growFx = GROW_FX_TIME;

  picked.push(c.id);
  hud.choices = [];
  state = 'playing';
}

actions.pick = choose;
actions.grant = (id) => {
  UPGRADES.find((u) => u.id === id)?.apply(player);
};
actions.restart = () => {
  start();
  startMusic();
};

function update(dt: number) {
  if (state !== 'playing' || hud.paused) return;

  survived += dt;
  invuln = Math.max(0, invuln - dt);

  playerFlash = Math.max(0, playerFlash - dt);

  // Déplacement du joueur

  const dx = mouse.x - canvas.width / 2;
  const dy = mouse.y - canvas.height / 2;
  const dist = Math.hypot(dx, dy);

  speedBoost = Math.max(0, speedBoost - dt);
  const speed = player.speed * (speedBoost > 0 ? SPEED_BONUS : 1);

  powerTime = Math.max(0, powerTime - dt);
  attackBoost = Math.max(0, attackBoost - dt);
  growFx = Math.max(0, growFx - dt);
  drawR += (player.r - drawR) * Math.min(1, dt * 12);

  if (powerTime === 0) power = 1;

  if (dist > 10) {
    player.x += (dx / dist) * speed * dt;
    player.y += (dy / dist) * speed * dt;
  }

  // Garder le joueur dans le monde

  player.x = Math.max(player.r, Math.min(WORLD - player.r, player.x));
  player.y = Math.max(player.r, Math.min(WORLD - player.r, player.y));

  if (speedBoost > 0) {
    trail.push({ x: player.x, y: player.y, life: TRAIL_LIFE });
  }

  for (let i = trail.length - 1; i >= 0; i--) {
    trail[i].life -= dt;
    if (trail[i].life <= 0) trail.splice(i, 1);
  }

  // Apparition des boss aux niveaux 5 et 10
  
  const bossAlive = enemies.some(
    (e) => e instanceof RedBoss || e instanceof ShooterBoss
  );
  

  if (level >= BOSS_LEVEL) {
  if (level >= 10 && !shooterBossSpawned && !bossAlive) {
    enemies.push(
      createBoss(player, canvas.width, canvas.height, (x, y) => new ShooterBoss(x, y))
    );
    shooterBossSpawned = true;
  } else if (level >= 5 && !redBossSpawned) {
    enemies.push(
      createBoss(player, canvas.width, canvas.height, (x, y, unit) => new RedBoss(x, y, unit))
    );
    redBossSpawned = true;
  }
}

  spawnTimer -= dt;

  if (spawnTimer <= 0 && enemies.length < MAX_ENEMIES) {
    enemies.push(createEnemy(level, player, canvas.width, canvas.height));
    spawnTimer = Math.max(0.3, SPAWN_INTERVAL - level * 0.1);
  }

  for (const e of enemies) {
    e.hurtTimer = Math.max(0, e.hurtTimer - dt);
  }

  for (const e of enemies) {
    e.update(dt, player, projectiles, enemySpeedMul);
  }

  // RedBoss mange les ennemis et lance des sbires

  const boss = enemies.find((e): e is RedBoss => e instanceof RedBoss);

  if (boss) {
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];

      if (e !== boss && boss.touches(e)) {
        enemies.splice(i, 1);
        boss.eat();
      }
    }

    if (boss.projectileCooldown <= 0) {
      const minionIndex = enemies.findIndex((e) => e instanceof Grunt);

      if (minionIndex !== -1) {
        const minion = enemies[minionIndex];

        const angle = Math.atan2(
          player.y - minion.y,
          player.x - minion.x
        );

        const projectile = new Projectile(
          minion.x,
          minion.y,
          Math.cos(angle) * 350,
          Math.sin(angle) * 350
        );

        projectile.color = '#e94560';
        projectile.r = minion.r;
        projectile.life = 4;

        projectiles.push(projectile);
        enemies.splice(minionIndex, 1);

        boss.projectileCooldown = 4;
      }
    }
  }

  // Collision entre les ennemis et le joueur

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];

    if (!e.touches(player)) continue;

    if (e instanceof RedBoss) {
      killPlayer();
      break;
    } else {
      if (e.hit(power)) {
        hurtPlayer();
        if (e.dead) killEnemy(e);
      }
    }
  }

  // Collision des projectiles

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.update(dt);

    // Le projectile du ShooterBoss mange les ennemis

    if (p instanceof EatingProjectile) {
      if (p.hits(player)) {
        killPlayer();
        break;
      }
      if (!p.redirected && p.r >= p.maxGrowthRadius) {
        p.redirect(player);
      }
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];

        if (e instanceof RedBoss || e instanceof ShooterBoss) continue;

        if (Math.hypot(p.x - e.x, p.y - e.y) < p.r + e.r) {
          enemies.splice(j, 1);
          p.grow();
        }
      }
    }

    // Le projectile du RedBoss devient un Grunt

    if (p.fromBoss && p.transformTimer <= 0) {
      const grunt = new Grunt(p.x, p.y);
      grunt.r = p.r;
      grunt.speed = 500;
      enemies.push(grunt);
      projectiles.splice(i, 1);
      continue;
    }

    if (p.hits(player)) {
      projectiles.splice(i, 1);
      hurtPlayer();
    } else if (p.dead) {
      projectiles.splice(i, 1);
    }
  }

  // Projectiles automatiques du joueur

  fireTimer -= dt;

  if (player.shots > 0 && fireTimer <= 0) {
    const near = enemies.filter(
      (e) => Math.hypot(e.x - player.x, e.y - player.y) < SHOT_RADIUS * (attackBoost > 0 ? 2 : 1)
    );

    if (near.length > 0) {
      for (let k = 0; k < player.shots; k++) {
        const t = near[Math.floor(Math.random() * near.length)];
        const a = Math.atan2(t.y - player.y, t.x - player.x);

        const b = new Projectile(
          player.x,
          player.y,
          Math.cos(a) * BULLET_SPEED * (attackBoost > 0 ? 2 : 1),
          Math.sin(a) * BULLET_SPEED * (attackBoost > 0 ? 2 : 1)
        );

        b.damage = power;
        b.color = power > 1 ? '#ff6b6b' : '#4ecdc4';
        b.r = power > 1 ? 8 : 5;
        b.life = 1.2;
        bullets.push(b);
      }

      fireTimer = SHOT_INTERVAL / (attackBoost > 0 ? 2 : 1);
    }
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.update(dt);

    const target = enemies.find((e) => b.hits(e));

    if (target) {
      bullets.splice(i, 1);
      if (target.hit(b.damage) && target.dead) killEnemy(target);
    } else if (b.dead) {
      bullets.splice(i, 1);
    }
  }

  // Ramasser les orbes d'XP

  for (let i = orbs.length - 1; i >= 0; i--) {
    const o = orbs[i];

    if (Math.hypot(o.x - player.x, o.y - player.y) < o.r + player.r) {
      orbs.splice(i, 1);
      xp += ORB_XP;

      if (xp >= xpNeeded) {
        xp -= xpNeeded;
        xpNeeded += 5;
        level++;
        offerUpgrades();
      }
    }
  }

  potionTimer -= dt;

  for (let i = popups.length - 1; i >= 0; i--) {
    popups[i].life -= dt;
    if (popups[i].life <= 0) popups.splice(i, 1);
  }

  healFx = Math.max(0, healFx - dt);

  for (let i = sparks.length - 1; i >= 0; i--) {
    sparks[i].life -= dt;
    if (sparks[i].life <= 0) sparks.splice(i, 1);
  }

  if (potionTimer <= 0 && potions.length < MAX_POTIONS) {
    potions.push(randomPotion());
    potionTimer = POTION_INTERVAL;
  }

  for (let i = potions.length - 1; i >= 0; i--) {
    const p = potions[i];

    if (!p.touches(player)) continue;

    potions.splice(i, 1);
    playSound(potionSound);

    popups.push({
      text: POTION_INFO[p.kind],
      color: COLORS[p.kind],
      life: POPUP_TIME
    });

    if (p.kind === 'heal') {
      player.hp = Math.min(player.maxHp, player.hp + 10);
      healFx = HEAL_FX_TIME;

      for (let k = 0; k < 8; k++) {
        sparks.push({
          dx: (Math.random() - 0.5) * player.r * 3,
          dy: Math.random() * player.r,
          life: HEAL_FX_TIME
        });
      }
    } else if (p.kind === 'speed') {
      speedBoost = SPEED_TIME;
    } else if (p.kind === 'power'){
      power = 5;
      powerTime = POWER_TIME;
    } else if (p.kind === 'attack_speed'){
      attackBoost = ATTACK_BOOST_TIME;
    } else if (p.kind === 'magnet') {
      magnetBoost = MAGNET_TIME;  
    }
  }

  if (magnetBoost > 0) {
    magnetBoost -= dt;

    for (const o of orbs) {
        const dx = player.x - o.x;
        const dy = player.y - o.y;
        const dist = Math.hypot(dx, dy);

        if (dist > player.r) {
            const speed = 500;
            o.x += (dx / dist) * speed * dt;
            o.y += (dy / dist) * speed * dt;
        }
    }
  }
}

function endRun() {
  if (!runActive) return;

  runActive = false;

  api('/stats/me', {
    method: 'PATCH',
    body: JSON.stringify({
      survivedSeconds: survived,
      enemiesKilled: kills,
      level
    }),
  });
}

function hurtPlayer() {
  player.hp -= 1;
  playerFlash = PLAYER_FLASH_TIME;

  const son = deathSound.cloneNode() as HTMLAudioElement;
  son.volume = 0.6;
  son.currentTime = 0.4;
  son.play().catch((e) => console.log(e));

  if (player.hp <= 0) {
    killPlayer();
  }
}

function killPlayer() {
  player.hp = 0;
  endRun();
  state = 'gameover';
  music.pause();
  playSound(gameOverSound);
}

function killEnemy(e: Enemy) {
  kills++;

  const i = enemies.indexOf(e);
  if (i >= 0) enemies.splice(i, 1);

  // Les boss donnent 10 orbes

  const n = e instanceof RedBoss || e instanceof ShooterBoss ? 10 : 1;

  for (let k = 0; k < n; k++) {
    const spread = n > 1 ? 60 : 0;

    orbs.push({
      x: e.x + (Math.random() - 0.5) * spread,
      y: e.y + (Math.random() - 0.5) * spread,
      r: 6
    });
  }
}

// Blob

function drawBlob(
  x: number,
  y: number,
  r: number,
  color: string,
  lookX: number,
  lookY: number,
  waving: boolean
) {
  const t = performance.now() / 1000;
  const squash = Math.sin(t * 5) * 0.04;
  const d = Math.hypot(lookX, lookY) || 1;
  const ox = (lookX / d) * r * 0.08;
  const oy = (lookY / d) * r * 0.08;
  const dark = '#14162e';

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 + squash, 1 - squash);

  // Petit bras qui salue dans le menu

  if (waving) {
    ctx.save();
    ctx.translate(-r * 0.85, -r * 0.3);
    ctx.rotate(Math.sin(t * 8) * 0.4 - 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.25, r * 0.16, r * 0.32, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  // Corps

  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.1, r * 0.95, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  // Yeux

  ctx.fillStyle = dark;

  for (const ex of [-0.38, 0.32]) {
    ctx.beginPath();
    ctx.ellipse(r * ex + ox, -r * 0.2 + oy, r * 0.13, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bouche

  ctx.beginPath();
  ctx.arc(ox * 0.6, r * 0.12 + oy * 0.6, r * 0.22, 0, Math.PI);
  ctx.closePath();
  ctx.fillStyle = dark;
  ctx.fill();

  ctx.restore();
}

function render() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvas.width / 2 - player.x, canvas.height / 2 - player.y);

  drawGrid();

  // Potions

  for (const p of potions) p.draw(ctx);

  ctx.textAlign = 'center';
  ctx.font = 'bold 20px sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#000';

  popups.forEach((p, i) => {
    const rise = (1 - p.life / POPUP_TIME) * 20;
    const y = player.y - player.r - 20 - i * 26 - rise;

    ctx.globalAlpha = Math.min(1, p.life);
    ctx.strokeText(p.text, player.x, y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, player.x, y);
  });

  ctx.globalAlpha = 1;

  // Orbes d'XP

  for (const o of orbs) drawCircle(o.x, o.y, o.r, '#fff9dd');

  // Ennemis et projectiles

  for (const e of enemies) e.draw(ctx);
  for (const p of projectiles) p.draw(ctx);
  for (const b of bullets) b.draw(ctx);

  // Traînée de vitesse

  for (const t of trail) {
    const k = t.life / TRAIL_LIFE;
    ctx.globalAlpha = k * 0.5;
    drawCircle(t.x, t.y, player.r * k, '#3498db');
  }

  ctx.globalAlpha = 1;

  // Aura de puissance

  if (powerTime > 0) {
    const pulse = Math.sin(performance.now() / 120) * 0.5 + 0.5;
    const ending = powerTime < 2 && Math.floor(powerTime * 8) % 2 === 0;

    if (!ending) {
      ctx.globalAlpha = 0.25 + pulse * 0.2;
      drawCircle(player.x, player.y, player.r + 14 + pulse * 8, '#e74c3c');

      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r + 6 + pulse * 4, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ff6b6b';
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // Effet de soin

  if (healFx > 0) {
    const k = 1 - healFx / HEAL_FX_TIME;
    ctx.globalAlpha = 1 - k;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r + k * 50, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#2ecc71';
    ctx.stroke();
  }

  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2ecc71';

  for (const s of sparks) {
    const k = s.life / HEAL_FX_TIME;
    ctx.globalAlpha = k;
    ctx.fillText('+', player.x + s.dx, player.y + s.dy - (1 - k) * 60);
  }

  ctx.globalAlpha = 1;

  // Joueur

  const flashing = invuln > 0 && Math.floor(invuln * 10) % 2 === 0;

  if (growFx > 0) {
    const k = 1 - growFx / GROW_FX_TIME;
    ctx.globalAlpha = 1 - k;
    ctx.beginPath();
    ctx.arc(player.x, player.y, drawR + k * 40, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const pop = growFx > 0
    ? 1 + Math.sin((1 - growFx / GROW_FX_TIME) * Math.PI) * 0.25
    : 1;

  const lookX = mouse.x - canvas.width / 2;
  const lookY = mouse.y - canvas.height / 2;
  if (state !== 'gameover') {
    drawBlob(
    player.x,
    player.y,
    drawR * pop,
    playerFlash > 0 ? '#ffa4a480' : (flashing ? '#ffffff' : (powerTime > 0 ? '#ff8a80' : '#4ecdc4')), // for hurt flash and powerup
    lookX,
    lookY,
    state === 'menu'
  );
  }


  ctx.restore();

  if (state === 'menu') return;

  ctx.fillStyle = 'white';
  ctx.font = '20px sans-serif';
  ctx.textAlign = 'left';
}

function drawCircle(x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawGrid() {
  ctx.strokeStyle = '#2a2a4a';
  ctx.lineWidth = 1;
  ctx.beginPath();

  for (let i = 0; i <= WORLD; i += 100) {
    ctx.moveTo(i, 0);
    ctx.lineTo(i, WORLD);
    ctx.moveTo(0, i);
    ctx.lineTo(WORLD, i);
  }

  ctx.stroke();

  ctx.strokeStyle = '#e94560';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, WORLD, WORLD);
}

let last = performance.now();

function frame(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;

  update(dt);
  render();
  requestAnimationFrame(frame);

  hud.hp = player.hp;
  hud.maxHp = player.maxHp;
  hud.time = survived;
  hud.level = level;
  hud.xp = xp;
  hud.xpNeeded = xpNeeded;
  hud.state = state;
  hud.kills = kills;

  music.volume = 0.3 * hud.volume / 2;
}

requestAnimationFrame(frame);

// start();