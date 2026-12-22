<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { login } from '../api.ts';

const router = useRouter();
const username = ref('');
const password = ref('');
const error = ref('');
const usernameError = ref('');
const passwordError = ref('');

async function submit() {
    const response = await login(username.value, password.value);
    const body = await response.json();
    if (body.error) {
        error.value = body.error.message;
        usernameError.value = body.error.errors?.username ?? '';
        passwordError.value = body.error.errors?.password ?? '';
        return;
    }

    localStorage.setItem('token', body.token);
    router.push('/play'); // page apres login, main page?
}

function goToRegister() {
    router.push('/register'); // page de register
}

function goToPlay() {
    router.push('/play');
}

</script>

<template>
    
    <form class="auth" @submit.prevent="submit">
        <h1>Login</h1>
        <label>
            Username
            <input id="username"type="text" v-model="username" placeholder="Username" />
            <span class="input-error">{{ usernameError }}</span>
        </label>
        <label>
            Password
            <input id="password"type="password" v-model="password" placeholder="Password" />
            <span class="input-error">{{ passwordError }}</span>
        </label>
        <p class="error"> {{ error }}</p>
        <button type="submit">Sign in</button>

        <button type="button" class="link-btn" @click="goToRegister">Create account</button>

        <button type="button" class="guest-btn" @click="goToPlay">Play as guest</button>
    </form>

</template>


