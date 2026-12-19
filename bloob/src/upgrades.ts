export interface PlayerStats { speed: number; hp: number; maxHp: number; r: number; shots: number}
export interface Upgrade {
  id: string; name: string; desc: string; icon: string;
  apply: (p: PlayerStats) => void;
}

export const UPGRADES: Upgrade[] = [
  { id: 'speed', name: 'Swift Steps', icon: '👟', desc: 'Increase movement speed by +15%',
    apply: (p) => { p.speed *= 1.15; } },
  { id: 'hp', name: 'Vital Surge', icon: '❤️', desc: 'Heal to full HP',
  apply: (p) => { p.hp = p.maxHp; } },
  { id: 'big', name: 'Growth Spurt', icon: '🟢', desc: 'Increase your body size by +10% and max HP by +10',
  apply: (p) => {if(p.r < 60) {p.r = Math.min(60, p.r * 1.1); p.maxHp += 10; }} },
  { id: 'shoot', name: 'Auto Shot', icon: '🎯', desc: 'Shoot random nearby enemies (+1 shot each time)',
    apply: (p) => { p.shots += 1; } },
];

export function pick3(): Upgrade[] {
    const pool = [...UPGRADES];
    const out: Upgrade[] = [];
    while(out.length < 3 && pool.length > 0){
        out.push(pool.splice(Math.floor(Math.random() * pool.length), 1) [0])
    }
    return out;
}