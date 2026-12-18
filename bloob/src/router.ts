import { createRouter, createWebHistory } from 'vue-router';
import LoginView from './views/LoginView.vue';
import PlayView from './views/PlayView.vue';

export default createRouter({
  history: createWebHistory(),
  routes: [ // ajouter tous les paths
    { path: '/login', component: LoginView },
    { path: '/play', component: PlayView },
  ], 
});