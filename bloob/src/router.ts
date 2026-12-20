import { createRouter, createWebHistory } from 'vue-router';
import { getUser } from './api.ts';
import LoginView from './views/LoginView.vue';
import PlayView from './views/PlayView.vue';
import RegisterView from './views/RegisterView.vue';
import RegistrationSuccessView from './views/RegistrationSuccessView.vue';



const router = createRouter({
  history: createWebHistory(),
  routes: [ // ajouter tous les paths
    { path: '/login', component: LoginView },
    { path: '/play', component: PlayView },
    { path: '/register', component: RegisterView },
    { path: '/account-created', component: RegistrationSuccessView },
  ], 
});

router.beforeEach(async (to) => {
  if (to.path !== '/play') return;
  const user = await getUser();
//  if (!user) return '/login';
})

export default router;