export interface PlayerStats { speed: number; hp: number; maxHp: number; r: number; }
export interface Upgrade { id: string; name: string; apply: (p: PlayerStats) => void }

export const UPGRADES: Upgrade[] = [
  { id: 'speed', name: '15% speed', apply: (p) => { p.speed *= 1.15; } },
  { id: 'hp', name: '+10 max HP and heal fully', apply: (p) => { p.maxHp += 10; p.hp = p.maxHp; } },
  { id: 'big', name: 'Bigger body (+10%)', apply: (p) => { p.r *= 1.1; } },
  
];

export function pick3(): Upgrade[] {
    const pool = [...UPGRADES];
    const out: Upgrade[] = [];
    while(out.length < 3 && pool.length > 0){
        out.push(pool.splice(Math.floor(Math.random() * pool.length), 1) [0])
    }
    return out;
}