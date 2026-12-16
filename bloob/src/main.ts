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
const player = { x: WORLD/2 , y: WORLD/2, r: 20, speed: 300};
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

function update(dt: number) {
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
    spawnTimer = SPAWN_INTERVAL; // le temps qu'il spawn (1.2 sec)
  }

  for (const e of enemies){
    const ex = player.x - e.x;
    const ey = player.y - e.y;
    const d = Math.hypot(ex, ey) || 1
    e.x += (ex / d) * e.speed * enemySpeedMul * dt;
    e.y += (ey / d) * e.speed * enemySpeedMul * dt;
  }
}

function render(){
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0,0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvas.width / 2 - player.x, canvas.height / 2 - player.y);

  drawGrid();
  for (const e of enemies) drawCircle(e.x, e.y, e.r, '#e94560');
  drawCircle(player.x, player.y, player.r, '#4ecdc4');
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
}
requestAnimationFrame(frame);