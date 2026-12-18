<script setup lang="ts">
import { onMounted } from 'vue';

onMounted(() => {
  import('../game'); 
});
</script>

<template>
  <canvas id="game"></canvas>
</template>