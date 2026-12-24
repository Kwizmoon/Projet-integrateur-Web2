<script setup lang="ts">
import { hud, actions } from '../game/hud'; // même chemin que dans HUD.vue
</script>

<template>
  <div v-if="hud.state === 'upgrade'" class="overlay">
    <h2>Choose your upgrade:</h2>

    <div class="row">
      <button v-for="(c, i) in hud.choices" :key="c.id" class="card" @click="actions.pick(i)">
        <span class="name">{{ c.name }}</span>
        <span class="icon">{{ c.icon }}</span>
        <span class="desc">{{ c.desc }}</span>
        <span class="key">{{ i + 1 }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed; inset: 0; z-index: 10;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 36px;
  background: rgba(20, 20, 30, 0.85);
  font-family: 'Pixelify Sans', monospace;
  color: white;
}
h2 { margin: 0; font-size: 36px; letter-spacing: 1px; }

.row { display: flex; gap: 32px; flex-wrap: wrap; justify-content: center; padding: 0 16px; }

.card {
  position: relative;
  display: flex; flex-direction: column; align-items: center; justify-content: space-between;
  width: 200px; height: 280px; padding: 14px 12px 18px;
  font-family: inherit; color: white;
  background: #2f4a78;
  border: 8px solid #1c2145;
  border-radius: 6px;
  cursor: pointer;
  transition: transform 0.12s, background 0.12s, border-color 0.12s;
}
.card:hover, .card:focus-visible {
  background: #6b9be0;
  border-color: #454b8a;
  transform: translateY(-8px);
  outline: none;
}

.name {
  width: 100%; padding: 6px 4px;
  font-size: 15px; font-weight: 700; text-align: center;
  background: #12142a; border-radius: 3px;
}
.icon { font-size: 64px; line-height: 1; image-rendering: pixelated; }
.desc { font-size: 14px; line-height: 1.3; text-align: center; }

.key {
  position: absolute; top: -8px; left: -8px;
  width: 24px; height: 24px; display: grid; place-items: center;
  font-size: 14px; background: #4ecdc4; color: #12142a; border-radius: 4px;
}
</style>