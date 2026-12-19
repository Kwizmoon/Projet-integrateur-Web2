import { reactive } from 'vue';

export const hud = reactive({
  hp: 0, maxHp: 0, time: 0, level: 1,
  xp: 0, xpNeeded: 5, state: 'menu' as string,
});