import type { Target } from "./enemies";

export type PotionKind = 'heal' | 'speed' | 'power' | 'attack_speed';

export const COLORS : Record<PotionKind, string> = {
    heal: '#2ecc71',
    speed: '#3498db',
    power: '#e74c3c',
    attack_speed: '#803057'
};

const WORLD = 4000;

export class Potion {
    x: number; y: number; kind: PotionKind;
    r= 14;

    constructor(x: number, y: number, kind: PotionKind){
        this.x = x; this.y = y; this.kind = kind;
    }

    touches(t: Target){
        return Math.hypot(this.x - t.x, this.y - t.y) < this.r + t.r;
    }

    draw(ctx: CanvasRenderingContext2D){
        ctx.fillStyle = 'white';
        ctx.fillRect(this.x - 4, this.y - this.r - 6, 8, 10); // Goulot de potion
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = COLORS[this.kind];
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'white';
        ctx.stroke();
    }
}

export const POTION_INFO: Record<PotionKind, string> = {
    heal: '+10 HP',
    speed: '+10% speed',
    power: '+5 damage',
    attack_speed: 'double attack speed'
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function randomPotion(around?: Target): Potion {
  const kinds: PotionKind[] = ['heal', 'speed', 'power', 'attack_speed'];
  const kind = kinds[Math.floor(Math.random() * kinds.length)];

  if (!around) {
    return new Potion(100 + Math.random() * (WORLD - 200), 100 + Math.random() * (WORLD - 200), kind);
  }

  const angle = Math.random() * Math.PI * 2;
  const dist = 250 + Math.random() * 650; // entre 250 et 900 px du joueur
  return new Potion(
    clamp(around.x + Math.cos(angle) * dist, 100, WORLD - 100),
    clamp(around.y + Math.sin(angle) * dist, 100, WORLD - 100),
    kind,
  );
}