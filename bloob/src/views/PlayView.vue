<script setup lang="ts">
import { onMounted } from 'vue';
import HUD from './HUD.vue';

onMounted(() => {
  import('../game'); 
});
</script>

<template>
  <canvas id="game"></canvas>
  <HUD />
  <h1 id="title">Bloob</h1>
  <button id="start">Start</button>
</template>