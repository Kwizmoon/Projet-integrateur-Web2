<script setup lang="ts">
import { onMounted } from 'vue';
import HUD from './HUD.vue';
import UpgradeMenu from './UpgradeMenu.vue';
import SettingsView from './SettingsView.vue';

onMounted(() => {
  import('../game'); 
});
</script>

<template>
  <canvas id="game"></canvas>
  <HUD />
  <SettingsView />
  <UpgradeMenu />
  <h1 id="title">Bloob</h1>
  <button id="start">Start</button>
</template>