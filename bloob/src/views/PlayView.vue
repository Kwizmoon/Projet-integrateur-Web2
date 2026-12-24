<script setup lang="ts">
import { onMounted } from 'vue';
import HUD from '../components/HUD.vue';
import UpgradeMenu from '../components/UpgradeMenu.vue';
import SettingsView from '../components/SettingsView.vue';
import { hud } from '../game/hud.ts';

const startSound = new Audio('/start.mp3');
startSound.preload = 'auto';

function startClick(){
  const son = startSound.cloneNode() as HTMLAudioElement;
  son.volume = Math.min(1, 0.6 * hud.volume);
  son.currentTime = 0.15;
  son.play().catch((e) => console.log(e));
}


onMounted(() => {
  import('../game/game.ts'); 
});
</script>

<template>
  <canvas id="game"></canvas>
  <HUD />
  <SettingsView />
  <UpgradeMenu />
  <h1 id="title">Bloob</h1>
  <button id="start" @pointerdown="startClick">Start</button>
</template>