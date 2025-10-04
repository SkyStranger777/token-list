<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
import { useAuthStore } from './stores/auth';
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-light bg-light">
    <div class="container-fluid">
      <RouterLink class="navbar-brand" to="/">Observation App</RouterLink>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav me-auto">
          <li class="nav-item"><RouterLink class="nav-link" to="/observations">Observations</RouterLink></li>
          <li class="nav-item" v-if="auth.user?.role === 'admin'"><RouterLink class="nav-link" to="/admin">Admin</RouterLink></li>
        </ul>
        <ul class="navbar-nav">
          <li v-if="!auth.isAuthenticated" class="nav-item"><RouterLink class="nav-link" to="/login">Login</RouterLink></li>
          <li v-else class="nav-item dropdown">
            <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
              {{ auth.user?.email }}
            </a>
            <ul class="dropdown-menu dropdown-menu-end">
              <li><a class="dropdown-item" href="#" @click.prevent="auth.logout()">Logout</a></li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  </nav>
  <main class="container py-3">
    <RouterView />
  </main>
</template>

<script lang="ts">
export default {
  setup() {
    const auth = useAuthStore();
    return { auth };
  }
}
</script>
