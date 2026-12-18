import { createRouter, createWebHistory } from 'vue-router';
import LoginView from './views/LoginView.vue';

export default createRouter({
  history: createWebHistory(),
  routes: [{ path: '/login', component: LoginView }],
});