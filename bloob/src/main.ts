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
}


function render(){
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0,0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvas.width / 2 - player.x, canvas.height / 2 - player.y);

  drawGrid();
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