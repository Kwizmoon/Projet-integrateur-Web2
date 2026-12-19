<script setup lang="ts">
import { onMounted } from 'vue';

onMounted(() => {
  import('../game'); 
});
</script>

<template>
  <canvas id="game"></canvas>
  <h1 id="title">Bloob</h1>
  <button id="start">Start</button>
</template>