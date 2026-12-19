<script setup lang="ts">

import { computed } from 'vue';
import { hud } from '../hud';

const xpPct = computed(() => Math.min(100, (hud.xp / hud.xpNeeded) * 100));

</script>

<template>
    <div v-if="hud.state !== 'menu'" class="hud">
        <p>HP: {{ hud.hp }}/{{ hud.maxHp }}</p>
        <p>Time: {{ hud.time.toFixed(1) }}s</p>
        <p>Level: {{ hud.level }}</p>
        <div class="xp"><div class="xp-fill" :style="{ width: xpPct + '%'}"></div></div>
    </div>

    <template v-if="hud.state === 'gameover'">
        <h1 id="gameOver">Game Over</h1>
        <p id="restart">Press Space to restart</p>
    </template>
</template>

<style scoped>
.hud { position: fixed; top: 16px; left: 20px; color: white; font: 22px 'Pixelify', monospace; pointer-events: none; }
.hud p { margin: 0 0 6px; text-shadow: 2px 2px 0 #000; }
.xp { width: 220px; height: 12px; background: #25254a; border-radius: 6px; overflow: hidden; }
.xp-fill { height: 100%; background: #f5d442; transition: width 0.15s; }
</style>