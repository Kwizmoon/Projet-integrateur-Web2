<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { register } from '../api.ts';

const router = useRouter();
const username = ref('');
const password = ref('');
const error = ref('');
const usernameError = ref('');
const passwordError = ref('');

async function submit() {
    const response = await register(username.value, password.value);
    const body = await response.json();
    if (body.error) {
        error.value = body.error.message;
        usernameError.value = body.error.errors.username;
        passwordError.value = body.error.errors.password;
        return;
    }
    router.push('/account-created'); 
}

function goToLogin() {
    router.push('/login');
}



</script>

<template>
    
    <form class="auth" @submit.prevent="submit">
        <h1>Register</h1>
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

        <button type="button" class="link-btn" @click="goToLogin">Back to login</button>

    </form>

</template>

