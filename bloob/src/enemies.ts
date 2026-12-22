import { enemies } from "./game";

export interface Target { x: number; y: number; r: number }

const SHOOTER_LEVEL = 5;   // les triangles apparaissent à ce niveau
const CHARGER_LEVEL = 10;  // les carrés apparaissent à ce niveau

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const WORLD = 4000;

// ---------- Projectile (tiré par les triangles) ----------
export class Projectile {
  x: number; y: number; vx: number; vy: number;
  r = 6;
  life = 4; // secondes
  color = '#ff9f43';
  damage = 1;
  // Pour transofmer les projectiles du boss en ennemis
  transformTimer = 2;
  fromBoss = false;

  constructor(x: number, y: number, vx: number, vy: number) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy;
  }

  get dead() { return this.life <= 0; }

  update(dt: number) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    if (this.fromBoss) this.transformTimer -= dt;
  }

  hits(t: Target) {
    return Math.hypot(this.x - t.x, this.y - t.y) < this.r + t.r;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

export class EatingProjectile extends Projectile {
  speed: number;
  dirX: number;
  dirY: number;
  maxGrowthRadius = 35;
  redirected = false;

  constructor(x: number, y: number, vx: number, vy: number) {
    super(x, y, vx, vy);

    this.speed = Math.hypot(vx, vy);
    this.dirX = vx / this.speed;
    this.dirY = vy / this.speed;

    this.r = 12;
    this.color = '#6c5ce7';
    this.life = 8;
  }

  update(dt: number) {
    this.x += this.dirX * this.speed * dt;
    this.y += this.dirY * this.speed * dt;
    this.life -= dt;
  }

  grow() {
    //limit groth and speed
    this.r = Math.min(this.r + 5, 80);
    this.speed = Math.min(this.speed + 25, 1000);
  }

  redirect(player: Target) {
  const dx = player.x - this.x;
  const dy = player.y - this.y;
  const dist = Math.hypot(dx, dy) || 1;

  this.dirX = dx / dist;
  this.dirY = dy / dist;
  this.redirected = true;
}

  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#feca57';
    ctx.stroke();
  }
}

// ---------- Classe de base ----------
export abstract class Enemy {
  x: number; y: number; r: number; speed: number;
  hp = 1;
  hurtTimer = 0;
  get dead() { return this.hp <= 0; }

  hit(damage = 1){
    if(this.hurtTimer > 0) return false;
    this.hp -= damage;
    this.hurtTimer = 0.5; 
    return true;
  }

  constructor(x: number, y: number, r: number, speed: number) {
    this.x = x; this.y = y; this.r = r; this.speed = speed;
    
}

  abstract update(dt: number, player: Target, projectiles: Projectile[], mul: number): void;
  abstract draw(ctx: CanvasRenderingContext2D): void;

  touches(t: Target) {
    return Math.hypot(this.x - t.x, this.y - t.y) < this.r + t.r;
  }

  protected moveToward(t: Target, speed: number, dt: number) {
    const dx = t.x - this.x;
    const dy = t.y - this.y;
    const d = Math.hypot(dx, dy) || 1;
    this.x += (dx / d) * speed * dt;
    this.y += (dy / d) * speed * dt;
  }
}

// ---------- 1. Cercle : fonce sur le joueur ----------
export class Grunt extends Enemy {
  constructor(x: number, y: number) {
    super(x, y, 14, 120 + Math.random() * 60);
  }

  update(dt: number, player: Target, _p: Projectile[], mul: number) {
    this.moveToward(player, this.speed * mul, dt);
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = '#e94560';
    ctx.fill();
  }
}

// ---------- 2. Triangle : s'arrête à distance et tire ----------
export class Shooter extends Enemy {
  angle = 0;
  cooldown = 1;
  hp = 2;

  constructor(x: number, y: number) {
    super(x, y, 18, 110);
  }

  update(dt: number, player: Target, projectiles: Projectile[], mul: number) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);
    this.angle = Math.atan2(dy, dx); // pointe vers le joueur

    if (dist > 350) this.moveToward(player, this.speed * mul, dt);

    this.cooldown -= dt;
    if (this.cooldown <= 0 && dist < 600) {
      const v = 350;
      projectiles.push(new Projectile(this.x, this.y, Math.cos(this.angle) * v, Math.sin(this.angle) * v));
      this.cooldown = 1.5;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.beginPath();
    ctx.moveTo(this.r, 0);
    ctx.lineTo(-this.r * 0.7, this.r * 0.9);
    ctx.lineTo(-this.r * 0.7, -this.r * 0.9);
    ctx.closePath();
    ctx.fillStyle = '#a55eea';
    ctx.fill();
    ctx.restore();
  }
}

// ---------- 3. Carré : s'approche, puis fonce en tournant ----------
export class Charger extends Enemy {
  angle = 0;
  charging = 0;     // temps restant de la charge
  cooldown = 0;     // pause avant la prochaine charge
  dirX = 0;
  dirY = 0;
  hp = 3;

  constructor(x: number, y: number) {
    super(x, y, 16, 100);
  }

  update(dt: number, player: Target, _p: Projectile[], mul: number) {
    if (this.charging > 0) {
      this.charging -= dt;
      this.angle += 18 * dt; // rotation rapide
      this.x += this.dirX * 550 * mul * dt;
      this.y += this.dirY * 550 * mul * dt;
      if (this.charging <= 0) this.cooldown = 1.2;
      return;
    }

    this.cooldown -= dt;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    this.angle += 2 * dt; // tourne doucement en approchant
    this.moveToward(player, this.speed * mul, dt);

    // Assez proche : verrouille la direction et charge
    if (dist < 280 && this.cooldown <= 0) {
      this.dirX = dx / dist;
      this.dirY = dy / dist;
      this.charging = 0.7;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.fillStyle = this.charging > 0 ? '#ff6b6b' : '#feca57';
    ctx.fillRect(-this.r, -this.r, this.r * 2, this.r * 2);
    ctx.restore();
  }
}

// ---------- Création d'un ennemi selon le niveau ----------
type EnemyKind = new (x: number, y: number) => Enemy;

export function createEnemy(level: number, player: Target, screenW: number, screenH: number): Enemy {
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.max(screenW, screenH) / 2 + 50;
  const x = clamp(player.x + Math.cos(angle) * dist, 0, WORLD);
  const y = clamp(player.y + Math.sin(angle) * dist, 0, WORLD);

  const kinds: EnemyKind[] = [Grunt, Grunt]; // le cercle est deux fois plus fréquent
  if (level >= SHOOTER_LEVEL && !(enemies.find((e): e is RedBoss => e instanceof RedBoss))) kinds.push(Shooter);
  if (level >= CHARGER_LEVEL && !(enemies.find((e): e is ShooterBoss => e instanceof ShooterBoss))) kinds.push(Charger);

  const Kind = kinds[Math.floor(Math.random() * kinds.length)];
  return new Kind(x, y);
}

export const BOSS_LEVEL = 5;

export class RedBoss extends Enemy {

  hp = 10;
  maxHP = 20;
  unit: number;
  angle = 0;
  cooldown = 2;
  hurtTimer = 0;
  projectileCooldown = 4;

  constructor(x: number, y: number, unit: number) {
    super(x, y, unit * 5, 110);
    this.unit = unit;
  }

  get dead() { return this.hp <= 0; }

  private resize() { this.r = this.unit * this.hp; }

  // Fonction quand le boss mange ses ennemies et regain du HP
  eat() {
    this.hp = Math.min(this.maxHP, this.hp + 1);
    this.resize();
  }

  // Return true si coup est compté
  hit(damage = 1){
    if(this.hurtTimer > 0) return false;
    this.hp -= damage;
    this.hurtTimer = 1;
    this.resize();
    return true;
  }

  update(dt: number, player: Target, projectiles: Projectile[], mul: number) {

  const dx = player.x - this.x;
  const dy = player.y - this.y;
  const dist = Math.hypot(dx, dy);

  this.angle = Math.atan2(dy, dx);

  if (dist > this.r + 150) {
    this.moveToward(player, this.speed * mul, dt);
  }

  this.cooldown -= dt;

  if (this.cooldown <= 0 && this.hp > 10) {
    const speed = 350;
    const projectile = new Projectile(
      this.x + Math.cos(this.angle) * this.r,
      this.y + Math.sin(this.angle) * this.r,
      Math.cos(this.angle) * speed,
      Math.sin(this.angle) * speed
    );

    projectile.color = '#e94560';
    projectile.r = this.unit;
    projectile.life = 4;

    projectiles.push(projectile);
    projectile.fromBoss = true;
    projectile.transformTimer = 2;

    this.hp -= 2;
    this.resize();

    this.cooldown = 4;
  }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = this.hurtTimer > 0 && Math.floor(this.hurtTimer * 10) % 2 === 0 ? '#ff8f8f' : '#e94560';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ff9f43';
    ctx.stroke();

    ctx.fillStyle = 'white';
    ctx.font = `bold ${this.r * 0.6}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(this.hp), this.x, this.y);
    ctx.textBaseline = 'alphabetic';
  }
}

export class ShooterBoss extends Enemy {
  angle = 0;
  cooldown = 1;
  hp = 15;

  constructor(x: number, y: number) {
    super(x, y, 45, 85);
  }

  update(dt: number, player: Target, projectiles: Projectile[], mul: number) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);

    this.angle = Math.atan2(dy, dx);

    if (dist > 450) {
      this.moveToward(player, this.speed * mul, dt);
    }

    this.cooldown -= dt;

    if (this.cooldown <= 0 && dist < 900) {
      const speed = 400;

      projectiles.push(
        new EatingProjectile(
          this.x + Math.cos(this.angle) * this.r,
          this.y + Math.sin(this.angle) * this.r,
          Math.cos(this.angle) * speed,
          Math.sin(this.angle) * speed
        )
      );

      this.cooldown = 3;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.beginPath();
    ctx.moveTo(this.r, 0);
    ctx.lineTo(-this.r * 0.7, this.r * 0.9);
    ctx.lineTo(-this.r * 0.7, -this.r * 0.9);
    ctx.closePath();

    ctx.fillStyle = this.hurtTimer > 0 ? '#ff8f8f' : '#6c5ce7';
    ctx.fill();

    ctx.lineWidth = 5;
    ctx.strokeStyle = '#feca57';
    ctx.stroke();

    ctx.restore();

    ctx.fillStyle = 'white';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(this.hp), this.x, this.y);
  }
}




type BossFactory = (x: number, y: number, unit: number) => Enemy;

export function createBoss(
  player: Target,
  screenW: number,
  screenH: number,
  factory: BossFactory
): Enemy {
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.max(screenW, screenH) / 2 + 250;

  const x = clamp(player.x + Math.cos(angle) * dist, 0, WORLD);
  const y = clamp(player.y + Math.sin(angle) * dist, 0, WORLD);

  return factory(x, y, player.r);
}