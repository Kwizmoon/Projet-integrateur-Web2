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
        <button type="button" @click="goToLogin">Back to login</button>
    </div>

</template>