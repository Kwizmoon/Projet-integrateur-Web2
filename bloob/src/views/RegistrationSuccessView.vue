<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();

function goToLogin() {
    router.push('/login');
}
</script>

<template>
    <div class="account-created">
        <h1 id="title">Account created</h1>
        <p>Enjoy the bloob!</p>
        <img src="/img/bolb_blob.png" alt="Happy bloob">
        <button type="button" @click="goToLogin">Back to login</button>
    </div>
</template>

<style scoped>
.account-created {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(1.5rem, 4vh, 3rem);
    padding: clamp(2rem, 6vw, 5rem);
    box-sizing: border-box;
    text-align: center;
    background: #243245;
    font-family: 'Pixelify Sans', sans-serif;
}

.account-created #title {
    position: static;
    width: auto;
    margin: 0;
    font: bold clamp(48px, 10vw, 140px) 'Pixelify Sans', sans-serif;
    color: #4ecdc4;
    text-shadow: 0 8px 0 #1f6f69;
    line-height: 1;
}

.account-created p {
    margin: 0;
    font-size: clamp(24px, 4vw, 56px);
    color: #e2e8f0;
}

.account-created button {
    padding: clamp(18px, 3vh, 32px) clamp(44px, 8vw, 110px);
    font: bold clamp(22px, 3.2vw, 44px) 'Pixelify Sans', sans-serif;
    color: #1a1a2e;
    background: #4ecdc4;
    border: 0;
    border-radius: 999px;
    cursor: pointer;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
    transition: 0.2s;
}

.account-created button:hover {
    filter: brightness(1.15);
    transform: scale(1.03);
}

.account-created button:active {
    transform: scale(0.97);
}
</style>