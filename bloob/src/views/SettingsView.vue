<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { hud, actions } from '../hud';
import { UPGRADES } from '../upgrades';
import { getUser, logout, api } from '../api.ts';

const user = ref<{ id: number; username: string; role: 'player' | 'admin' } | null>(null);
const open = ref(false);
const message = ref('');
const players = ref<any[]>([]);

onMounted(async () => {
  user.value = (await getUser()) ?? null;
});

watch(open, (isOpen) => { hud.paused = isOpen; });

async function openSettings() {
  open.value = true;
  message.value = '';
  if (user.value?.role === 'admin') {
    const all = await api('/stats');
    players.value = all.players ?? [];
  }
}

function restart() {
  actions.restart();
  open.value = false;
}

function grant(id: string, name: string) {
  actions.grant(id);
  message.value = `Applied: ${name}`;
}

function signOut() {
  logout();
  window.location.href = '/login'; 
}


</script>

<template>
  <button v-if="hud.state !== 'upgrade'" class="settings-btn" @click="openSettings">⚙️</button>

  <div v-if="open" class="panel-backdrop">
    <div class="panel">
      <h2>Settings</h2>
      <p>Signed in as {{ user?.username }} ({{ user?.role }})</p>

      <!-- everyone -->
      <h3></h3>
      <template v-if="hud.state !== 'menu'">
        <!-- 
        <p>Time: {{ hud.time.toFixed(1) }}s</p>
        <p>Level: {{ hud.level }}</p>
        <p>Enemies killed: {{ hud.kills }}</p>
        <p>HP: {{ hud.hp }}/{{ hud.maxHp }}</p>
        -->      
        <button @click="restart">Restart run</button>
      </template>
      <p v-else></p>

      <h3>Volume</h3>
      <div class="row">
        <input type="range" min="0" max="1" step="0.05" v-model.number="hud.volume" />
      </div>

      <!-- admin only -->
      <template v-if="user?.role === 'admin'">
        <h3>Give an upgrade</h3>
        <div v-for="u in UPGRADES" :key="u.id" class="row">
          <span>{{ u.icon }} {{ u.name }}</span>
          <button @click="grant(u.id, u.name)">Apply</button>
        </div>
        <!--
        <h3>All players (admin)</h3>
        <div v-for="p in players" :key="p.username" class="row">
          <span>{{ p.username }}</span>
          <span>{{ p.bestSeconds }}s, level {{ p.bestLevel }}, {{ p.totalKills }} kills</span>
        </div>
        -->

      </template>

      <p>{{ message }}</p>
      <div class="row">
        <button @click="open = false">Close</button>
        <button @click="signOut">Sign out</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
    

.panel button {
  padding: 8px 16px;
  font: 16px, sans-serif;
  color: #1a1a2e;
  background: #4ecdc4;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
  transition: 0.2s;
}
.settings-btn:hover,
.panel button:hover { filter: brightness(1.15); }

.settings-btn {
    border: none;
    background: none;
    font-size: xx-large ;
    position: fixed;
    bottom: 12px;
    right: 12px;
    z-index: 5;
}

.panel-backdrop {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
}

.panel {
  width: 480px;
  max-width: 92vw;
  max-height: 80vh;
  overflow-y: auto;
  padding: 24px 28px;
  color: white;
  background: #243245;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  font-family: 'Pixelify Sans', sans-serif;
}
.panel h2 { margin: 0 0 4px; }
.panel h3 { margin: 20px 0 8px; font-size: 16px; color: #4ecdc4; }
.panel p { margin: 4px 0; }

.panel button { margin-top: 6px; }

.panel .row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
}
.panel .row span { flex: 1; }
.panel .row button { margin: 0; }

.panel input[type='range'] {
  flex: 1;
  accent-color: #4ecdc4;
}

</style>