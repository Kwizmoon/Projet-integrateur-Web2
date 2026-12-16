// Le canvas va toujours remplir la fenêtre

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d') !;

function resize(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

function update(dt: number) {

}

function render(){
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0,0, canvas.width, canvas.height);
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