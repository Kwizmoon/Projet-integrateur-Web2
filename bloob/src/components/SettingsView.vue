<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue';
import { hud, actions } from '../game/hud.ts';
import { UPGRADES } from '../game/upgrades.ts';
import { getUser, logout, api, deleteUser } from '../api.ts';
import { useRouter } from 'vue-router';


const router = useRouter();
const user = ref<{ id: number; username: string; role: 'player' | 'admin' } | null>(null);
const open = ref(false);
const message = ref('');
const players = ref<any[]>([]);
const confirmingDelete = ref(false);
const deletePassword = ref('');
const deleteError = ref('');
const clickSound = new Audio('/settings.mp3');
const startSound = new Audio('/start.mp3');

onMounted(async () => {
  user.value = (await getUser()) ?? null;
});

watch(open, (isOpen) => { hud.paused = isOpen; });


// ---- Sons ---- // 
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

// -----Settings----- //

async function openSettings() {
    settingClick();
    open.value = true;
    message.value = '';

    const all = await api('/stats');
    players.value = all.players ?? [];

}

// ----- Delete account with password ----- //

function confirmDelete(){
  confirmingDelete.value = true;
  deletePassword.value = '';
  deleteError.value = '';
}

function cancelDelete() {
  confirmingDelete.value = false;
  deletePassword.value = '';
  deleteError.value = '';
}

async function deleteAccount() {

  if(!deletePassword.value){
    deleteError.value = 'Enter your password.';
    return;
  }
  const res = await api('/auth/me', {
    method: 'DELETE',
    body: JSON.stringify({ password: deletePassword.value }),
  });
  if(res.error){
    deleteError.value = res.error.errors?.password ?? res.error.message;
    return;
  }
  signOut();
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
  window.location.href = '/login' // href reloads the page, better than router in this case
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
    <button class="close-btn" @click=" settingClick(); open = false" >Close</button>
    <div class="panels">
        <div class="panel">
            <h1>Settings</h1>
            <p v-if="user">Signed in as {{ user?.username }} ({{ user?.role }})</p>

            <!-- everyone -->
            <h3></h3>
            <template v-if="hud.state !== 'menu'">
                <!-- 
                <p>Time: {{ hud.time.toFixed(1) }}s</p>
                <p>Level: {{ hud.level }}</p>
                <p>Enemies killed: {{ hud.kills }}</p>
                <p>HP: {{ hud.hp }}/{{ hud.maxHp }}</p>
                -->      
                <button class="restart-btn" @click ="startClick(); restart()" style="font: 16px 'Pixelify Sans', monospace">Restart run</button>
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
                <button @click="settingClick(); signOut()" style="font: 16px 'Pixelify Sans', monospace">{{ user ? 'Sign out' : 'Login' }}</button>
            </div>

            <div class="row" v-if="user && !confirmingDelete">
              <button @click="settingClick(); confirmDelete()" style="font: 16px 'Pixelify Sans', monospace; background-color: #FF7F7F;">Delete account</button>
            </div>


        </div>

        <div v-if="open" class="panel2">
            <h1>Leaderboard</h1>
            <p v-if="!user" style="color: grey;">Login to view</p>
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

  <div v-if="confirmingDelete" class="modal-backdrop" @click.self="cancelDelete">
  <div class="modal">
    <h2>Delete your account?</h2>
    <p class="warn">This action is irreversible.</p>
    <input type="password" v-model="deletePassword" placeholder="Password" @keyup.enter="deleteAccount" />
    <p class="modal-error">{{ deleteError }}</p>
    <div class="modal-actions">
      <button class="danger" @click="settingClick(); deleteAccount()">Delete</button>
      <button @click="settingClick(); cancelDelete()">Cancel</button>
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

/* Close button */

.close-btn{
  position: fixed;
  top: 16px;
  right: 20px;
  padding: 8px 16px;
  font: 16px 'Pixelify Sans', monospace;
  color: #1a1a2e;
  background: #4ecdc4;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
  transition: 0.2s;
}
.close-btn:hover { filter: brightness(1.15); }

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

/* Panneau pour supprimer un compte */

.modal-backdrop {
  position: fixed; inset: 0; z-index: 30;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0, 0, 0, 0.7);
}
.modal {
  width: 380px; max-width: 90vw;
  padding: 28px;
  color: white; text-align: center;
  background: #243245;
  border: 2px solid #e94560;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
  font-family: 'Pixelify Sans', sans-serif;
}
.modal h2 { margin: 0 0 8px; }
.modal .warn { margin: 0 0 16px; color: #e94560; font-size: 14px; }
.modal input {
  box-sizing: border-box; width: 100%;
  padding: 10px 12px;
  font: 16px 'Pixelify Sans', sans-serif; color: white;
  background: #1e293a; border: 1px solid #2d3748; border-radius: 4px; outline: none;
}
.modal input:focus { border-color: #4ecdc4; }
.modal-error { min-height: 1.2em; margin: 8px 0; color: #e94560; font-size: 14px; }
.modal-actions { display: flex; justify-content: center; gap: 12px; }
.modal-actions button {
  padding: 8px 20px; font: 16px sans-serif;
  color: #1a1a2e; background: #4ecdc4;
  border: 0; border-radius: 4px; cursor: pointer; transition: 0.2s;
}
.modal-actions button:hover { filter: brightness(1.15); }
.modal-actions .danger { color: white; background: #e94560; }
</style>