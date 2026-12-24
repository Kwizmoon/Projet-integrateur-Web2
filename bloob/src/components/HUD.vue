<script setup lang="ts">

import { computed } from 'vue';
import { hud } from '../game/hud';

const xpPct = computed(() => Math.min(100, (hud.xp / hud.xpNeeded) * 100));
const hpPct = computed(() => Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100)));

</script>

<template>
    <div v-if="hud.state !== 'menu'" class="hud">
        <p>Level: {{ hud.level }}</p>
        <div class="xp"><div class="xp-fill" :style="{ width: xpPct + '%' }"></div></div>
        <div class="hp"><div class="hp-fill" :class="{ low: hpPct < 30 }" :style="{ width: hpPct + '%' }"></div><span>{{ hud.hp }}/{{ hud.maxHp }}</span></div>
    </div>

    <p v-if="hud.state !== 'menu'" class="timer">{{ hud.time.toFixed(1) }}s</p>
    <p v-if="hud.state !== 'menu'" class="kills">Kills: {{ hud.kills }}</p>

    <template v-if="hud.state === 'gameover'">
        <h1 id="gameOver">Game Over</h1>
        <p id="restart">Press Space to restart</p>
    </template>
</template>

<style scoped>
.hud { position: fixed; top: 16px; left: 20px; color: white; font: 22px 'Pixelify', monospace; pointer-events: none; }
.hud p { margin: 0 0 6px; text-shadow: 2px 2px 0 #000; font: 22px 'Pixelify Sans', monospace;}
.xp { width: 220px; height: 12px; margin-bottom: 10px; background: #25254a; border-radius: 6px; overflow: hidden; }
.xp-fill { height: 100%; background: #f5d442; transition: width 0.15s; }
.kills {
  position: fixed;
  top: 20px;
  right: 20px;
  margin: 0;
  color: white;
  font: 22px 'Pixelify Sans', monospace;
  text-shadow: 2px 2px 0 #000;
  pointer-events: none;
}

.hp {
  position: relative;
  width: 220px; height: 18px;
  margin-bottom: 6px;
  background: #25254a;
  border-radius: 6px;
  overflow: hidden;
}
.hp-fill {
  height: 100%;
  background: #2ecc71;
  transition: width 0.15s;
}
.hp-fill.low { background: #e74c3c; }
.hp span {
  position: absolute; inset: 0;
  display: grid; place-items: center;
  font-size: 14px;
  text-shadow: 1px 1px 0 #000;
}

.timer {
  position: fixed;
  top: 16px; left: 50%;
  transform: translateX(-50%);
  margin: 0;
  color: white;
  font: 32px 'Pixelify Sans', monospace;
  text-shadow: 2px 2px 0 #000;
  pointer-events: none;
}
</style>