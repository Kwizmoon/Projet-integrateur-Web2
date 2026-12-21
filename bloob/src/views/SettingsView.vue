<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue';
import { hud, actions } from '../hud';
import { UPGRADES } from '../upgrades';
import { getUser, logout, api } from '../api.ts';

const user = ref<{ id: number; username: string; role: 'player' | 'admin' } | null>(null);
const open = ref(false);
const message = ref('');
const players = ref<any[]>([]);
const clickSound = new Audio('/settings.mp3');
const startSound = new Audio('/start.mp3');

onMounted(async () => {
  user.value = (await getUser()) ?? null;
});

watch(open, (isOpen) => { hud.paused = isOpen; });

async function openSettings() {
    settingClick();
    open.value = true;
    message.value = '';

    const all = await api('/stats');
    players.value = all.players ?? [];

}

function settingClick() {
  const son = clickSound.cloneNode() as HTMLAudioElement;
  son.volume = Math.min(1, 0.6 * hud.volume);
  son.currentTime = 0.0719;
  son.play().catch((e) => console.log(e));
}

function startClick() {
  const son = startSound.cloneNode() as HTMLAudioElement;
  son.volume = Math.min(1, 0.6 * hud.volume);
  son.play().catch((e) => console.log(e));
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

const sortedPlayers = computed(() =>
  [...players.value].sort(
    (a, b) =>
      b.bestSeconds - a.bestSeconds ||
      b.bestLevel - a.bestLevel ||
      b.totalKills - a.totalKills
  )
);


</script>

<template>
  <button v-if="hud.state !== 'upgrade'" class="settings-btn" @click="openSettings">⚙️</button>

  <div v-if="open" class="panel-backdrop">
    <div class="panels">
        <div class="panel">
            <h1>Settings</h1>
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
                <button @click="startClick(); restart()">Restart run</button>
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
                <button @click=" settingClick(); open = false">Close</button>
                <button @click="settingClick(); signOut()">Sign out</button>
            </div>
        </div>

        <div v-if="open" class="panel2">
            <h1>Leaderboard</h1>
            <table class="leaderboard">
                <thead>
                <tr>
                    <th>#</th>
                    <th>Player</th>
                    <th>Best</th>
                    <th>Level</th>
                    <th>Kills</th>
                </tr>
                </thead>
                <tbody>
                <tr v-for="(p, i) in sortedPlayers" :key="p.username">
                    <td>{{ i + 1 }}</td>
                    <td>{{ p.username }}</td>
                    <td>{{ p.bestSeconds }}s</td>
                    <td>{{ p.bestLevel }}</td>
                    <td>{{ p.totalKills }}</td>
                </tr>
                <tr v-if="sortedPlayers.length === 0">
                    <td colspan="5" class="empty">No scores yet.</td>
                </tr>
                </tbody>
            </table>
            </div>
    </div>
    

  </div>

</template>

<style scoped>
.panel-backdrop {
    display: flex;
    align-items: center;
    gap: 8px;
}    

.panel button,
.panel2 button {
  padding: 8px 16px;
  font: 16px sans-serif;
  color: #1a1a2e;
  background: #4ecdc4;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
  transition: 0.2s;
}

.settings-btn:hover,
.panel button:hover,
.panel2 button:hover {
  filter: brightness(1.15);
}

.settings-btn {
  border: none;
  background: none;
  color: white;
  font-size: xx-large;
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

.panels {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: center;
  gap: 16px;
  max-width: 94vw;
}

.panel,
.panel2 {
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

.panel h1, .panel2 h1 { margin: 0 0 10px;  }
.panel h3, .panel2 h3 { margin: 20px 0 8px; font-size: 16px; color: #4ecdc4; }
.panel p, .panel2 p { margin: 4px 0; }
.panel button, .panel2 button { margin-top: 6px; }

.panel .row, .panel2 .row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
}
.panel .row span, .panel2 .row span { flex: 1; }
.panel .row button, .panel2 .row button { margin: 6px; }

.panel input[type='range'], .panel2 input[type='range'] {
  flex: 1;
  accent-color: #4ecdc4;
}

/* LEADERBOARD */
.leaderboard {
  width: 100%;
  border-collapse: collapse;
  font-size: 15px;
}

.leaderboard th,
.leaderboard td {
  padding: 8px 6px;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.leaderboard th {
  color: #4ecdc4;
  font-weight: 600;
}

.leaderboard tbody tr:hover {
  background: rgba(255, 255, 255, 0.05);
}

.leaderboard th:first-child,
.leaderboard td:first-child {
  width: 36px;
  text-align: center;
}

.leaderboard th:nth-child(n + 3),
.leaderboard td:nth-child(n + 3) {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.leaderboard .empty {
  text-align: center;
  color: #94a3b8;
  padding: 16px 6px;
}
</style>