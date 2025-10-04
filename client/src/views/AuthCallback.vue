<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

onMounted(() => {
  const token = (route.query.token as string) || '';
  if (token) {
    // We do not have user info here; in a real app the server could encode it or provide a /me endpoint
    // For simplicity, store token and redirect to home; user will be loaded from local storage or via a /me call
    // Here, we keep simple and require email/password login for user object, or extend backend to return user in redirect
    localStorage.setItem('token', token);
    // A better approach: after redirect, call /me to get the user, but for now, redirect to login where user can refresh state
  }
  router.replace('/');
});
</script>

<template>
  <div class="text-center p-5">
    <div class="spinner-border" role="status"></div>
    <p>Completing sign-in...</p>
  </div>
</template>
