import { hud } from './hud';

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

music.loop = true;
music.volume = 0.3;

deathSound.volume = 0.6;

function startMusic(){
  if(music.paused) music.play().catch((e) => console.log(e));
}

// Le canvas va toujours remplir la fenêtre

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d') !;

function resize(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

const WORLD = 4000; // Le monde est 4000 x 4000, plus grand que l'écran

//--- Joueur ---- HEALTH, GAME OVER, RESTART

function createPlayer(){
  return { x: WORLD/2 , y: WORLD/2, r: 20, speed: 300, hp: 1000, maxHp: 1000};
}
const player = createPlayer();

type State = 'menu' | 'playing'| 'upgrade' | 'gameover';
let state: State = 'menu';
let survived = 0; // temps de survie pour ce niveau
let invuln = 0; // Temps de non vulnérabilité

// ----------- Commencer la partie -------------- //
function start(){
  Object.assign(player, createPlayer());
  enemies.length = 0;
  enemySpeedMul = 1;
  spawnTimer = 0;
  survived = 0;
  invuln = 0;
  state = 'playing';
  level = 1;
  picked.length = 0;
  music.currentTime = 0;
  startMusic();
  orbs.length = 0;
  xp = 0;
  xpNeeded = 5;
}

window.addEventListener('keydown', (e) => {
 if (state === 'gameover' && e.code === 'Space') {
    start();
 } else if (state === 'upgrade') {
    const choice = choices[Number(e.key) - 1]; // keys 1, 2, 3
      if (choice) {
        choice.apply();
        picked.push(choice.id);
        state = 'playing';
      }
    }
});

const mouse = {x: 0, y: 0};
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

// Enemies

interface Enemy { x: number, y: number, r: number; speed: number; }

const MAX_ENEMIES = 40;
const SPAWN_INTERVAL = 1.2;

const enemies: Enemy[] = [];
let spawnTimer = 0;
let enemySpeedMul = 1; // Les upgrades vont les réduire plus tard


// Variables d'XP / cercles

interface Orb { x: number; y: number; r: number; }
const orbs: Orb[] = [];
const ORB_XP = 1;
let xp = 0;
let xpNeeded = 5;

function clamp(v: number, min: number, max: number){
  return Math.max(min, Math.min(max, v));
}

function spawnEnemy(){
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.max(canvas.width, canvas.height) / 2 + 50;

  enemies.push({
    x: clamp(player.x + Math.cos(angle) * dist, 0, WORLD),
    y: clamp(player.y + Math.sin(angle) * dist, 0, WORLD),
    r: 14,
    speed: 120 + Math.random() * 60,
  });
}

const LEVEL_TIME = 20; // Seconde par level
let level = 1;
const picked: string[] = []; // ids des upgrades choisis pour ce level

//---------Choix des upgrades -----------//

interface Upgrade { id: string; name: string; apply: () => void; }

const UPGRADES: Upgrade[] = [
  {id: 'speed', name: '15% speed', apply: () => { player.speed *= 1.15 }},
  {id: 'hp', name: '+1 max HP and heal fully', apply: () => {player.maxHp += 1; player.hp = player.maxHp; }},
  {id: 'small', name: 'Smaller body (-10%)', apply: () => { enemySpeedMul *= 0.9; }},
];

let choices: Upgrade[] = [];
function pick3(): Upgrade[] {
 const pool = [...UPGRADES];
 const out: Upgrade[] = [];
 while (out.length < 3 && pool.length > 0) {
 out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
 }
 return out;
}

function offerUpgrades(){
  choices = pick3();
  state = 'upgrade';
}

function update(dt: number) {

  if(state !== 'playing') return;
  survived += dt;
  invuln = Math.max(0, invuln - dt);

  // La caméra est centré sur le Player, alors la souris offset du centre de l'écran. Le centre correspond à la direction du Player
  const dx = mouse.x - canvas.width / 2;
  const dy = mouse.y - canvas.height / 2;
  const dist = Math.hypot(dx,dy);
  const speed = player.speed;

  if(dist > 10){
    player.x += (dx/dist) * speed * dt;
    player.y += (dy/dist) * speed * dt;
  }

  // Garder le player dans le monde
  player.x = Math.max(player.r, Math.min(WORLD - player.r, player.x));
  player.y = Math.max(player.r, Math.min(WORLD - player.r, player.y));

  spawnTimer -= dt; // Timer de l'ennemi réduite
  if(spawnTimer <= 0 && enemies.length < MAX_ENEMIES){
    spawnEnemy();
    spawnTimer = Math.max(0.3, SPAWN_INTERVAL - level * 0.1); // le temps qu'il spawn (1.2 sec)
  }

  for (const e of enemies){
    const ex = player.x - e.x;
    const ey = player.y - e.y;
    const d = Math.hypot(ex, ey) || 1
    e.x += (ex / d) * e.speed * enemySpeedMul * dt;
    e.y += (ey / d) * e.speed * enemySpeedMul * dt;
  }

  for(let i = enemies.length - 1; i >= 0; i--){
    const e = enemies[i];
    const touching = Math.hypot(e.x - player.x, e.y - player.y) < e.r + player.r;

    if(touching && invuln === 0){
      player.hp -= 1;
      invuln = 0;
      enemies.splice(i, 1); // Ennemi meurt
      orbs.push({ x: e.x, y: e.y, r: 6});

      const son = deathSound.cloneNode() as HTMLAudioElement;
      son.volume = 0.6;
      son.currentTime = 0.4
      son.play().catch((e) => console.log(e));

      if(player.hp <= 0) {
        state = 'gameover';
        music.pause();
      }
    }
  }

  for(let i = orbs.length - 1; i >= 0; i--){
    const o = orbs[i];
    if(Math.hypot(o.x - player.x, o.y - player.y) < o.r + player.r){
      orbs.splice(i, 1);
      xp += ORB_XP;
      if(xp >= xpNeeded){
        xp -= xpNeeded;
        xpNeeded = Math.ceil(xpNeeded * 1.3);
        level++;
        offerUpgrades();
      }
    }
  }
}

function render(){
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0,0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvas.width / 2 - player.x, canvas.height / 2 - player.y);

  drawGrid();

  // Design des orbs pour XP
  for (const o of orbs) drawCircle(o.x, o.y, o.r, '#f5d442');

  // Design des ennemis
  for (const e of enemies) drawCircle(e.x, e.y, e.r, '#e94560');
  const flashing = invuln > 0 && Math.floor(invuln * 10) % 2 === 0;
  drawCircle(player.x, player.y, player.r, flashing? '#ffffff' : '#4ecdc4');

  ctx.restore();

  if(state === 'menu') return;

  ctx.fillStyle = 'white';
  ctx.font = '20px sans-serif';
  ctx.textAlign = 'left';
  //ctx.fillText(`HP: ${player.hp}/${player.maxHp}`, 20, 30);
  //ctx.fillText(`Time: ${survived.toFixed(1)}s`, 20, 58);

  if(state === 'gameover'){
    ctx.textAlign = 'center';
    ctx.font = '48px sans-serif';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2);
    ctx.font = '20px sans-serif';
    ctx.fillText('Press Space to restart', canvas.width / 2, canvas.height / 2 + 40);
  }

  ctx.textAlign = 'left';
  ctx.font = '20px sans-serif';
 // ctx.fillText(`Level: ${level}`, 20, 86);

  if (state === 'upgrade') {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const w = Math.min(420, canvas.width - 40);
    const h = 64;
    const gap = 16;
    const top = cy - (choices.length * (h + gap) - gap) / 2;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'white';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText(`Level ${level}: pick an upgrade`, cx, top - 50);

    choices.forEach((c, i) => {
      const y = top + i * (h + gap);

      ctx.beginPath();
      ctx.roundRect(cx - w / 2, y, w, h, 14);
      ctx.fillStyle = '#25254a';
      ctx.fill();
      ctx.strokeStyle = '#4ecdc4';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#4ecdc4';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`${i + 1}`, cx - w / 2 + 32, y + h / 2);

      ctx.fillStyle = 'white';
      ctx.font = '20px sans-serif';
      ctx.fillText(c.name, cx + 20, y + h / 2);
  });

  ctx.textBaseline = 'alphabetic';
}
}

function drawCircle(x: number, y: number, r: number, color: string){
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawGrid(){
  ctx.strokeStyle = '#2a2a4a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for(let i = 0; i <= WORLD; i += 100){
    ctx.moveTo(i, 0);
    ctx.lineTo(i, WORLD);
    ctx.moveTo(0, i);
    ctx.lineTo(WORLD, i);
  }
  ctx.stroke();

  ctx.strokeStyle = '#e94560'; // World border
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, WORLD, WORLD); // 0, 0, 400, 400
}

let last = performance.now();
function frame(now: number){
  const dt = Math.min((now - last) / 1000, 0.05); // Seconds since last frame, capped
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
}
requestAnimationFrame(frame);


//start();