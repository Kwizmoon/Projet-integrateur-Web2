<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { login } from '../api.ts';

const router = useRouter();
const username = ref('');
const password = ref('');
const error = ref('');

async function submit() {
    const response = await login(username.value, password.value);
    const body = await response.json();
    if (body.error) {
        error.value = body.error.message;
        return;
    }

    localStorage.setItem('token', body.data.token);
    router.push('/'); // page apres login, main page?
}

function goToRegister() {
    router.push('/'); // page de register
}

</script>

<template>
    
    <form class="auth" @submit.prevent="submit">
        <input type="text" v-model="username" placeholder="Username" />
        <input type="text" v-model="password" placeholder="Password" />
        <p class="error"> {{ error }}</p>
        <button type="submit">Sign in</button>
    </form>
    
</template>

