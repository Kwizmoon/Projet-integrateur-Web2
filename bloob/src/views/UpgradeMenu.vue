<script setup lang="ts">
import { hud, actions } from '../hud'; // même chemin que dans HUD.vue
</script>

<template>
  <div v-if="hud.state === 'upgrade'" class="overlay">
    <h2>Level {{ hud.level }}: pick an upgrade</h2>
    <button v-for="(c, i) in hud.choices" :key="c.id" class="card" @click="actions.pick(i)">
      <span class="num">{{ i + 1 }}</span>
      {{ c.name }}
    </button>
  </div>
</template>

<style scoped>
.overlay { position: fixed; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; background: rgba(0, 0, 0, 0.75); color: white; font-family: sans-serif; }
h2 { margin: 0 0 8px; font-size: 32px; }
.card { display: flex; align-items: center; gap: 20px; width: min(420px, 90vw); height: 64px; padding: 0 20px; font-size: 20px; color: white; background: #25254a; border: 2px solid #4ecdc4; border-radius: 14px; cursor: pointer; }
.card:hover { background: #31316a; }
.num { font-weight: bold; font-size: 24px; color: #4ecdc4; }
</style>