import { reactive } from 'vue';

export const hud = reactive({
  hp: 0, maxHp: 0, time: 0, level: 1,
  xp: 0, xpNeeded: 5, state: 'menu' as string, paused: false,
  choices: [] as { id: string; name: string; desc: string; icon: string }[],
});

export const actions = { pick: (_index: number) => {} };