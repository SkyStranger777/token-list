<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref<string | null>(null);

async function doLogin() {
  error.value = null; loading.value = true;
  try {
    await auth.login(email.value, password.value);
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Login failed';
  } finally {
    loading.value = false;
  }
}

async function doRegister() {
  error.value = null; loading.value = true;
  try {
    await auth.register(email.value, password.value);
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Register failed';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-md-6">
      <div class="card">
        <div class="card-body">
          <h5 class="card-title">Login</h5>
          <div v-if="error" class="alert alert-danger">{{ error }}</div>
          <div class="mb-3">
            <label class="form-label">Email</label>
            <input v-model="email" type="email" class="form-control" />
          </div>
          <div class="mb-3">
            <label class="form-label">Password</label>
            <input v-model="password" type="password" class="form-control" />
          </div>
          <button :disabled="loading" class="btn btn-primary me-2" @click="doLogin">Login</button>
          <button :disabled="loading" class="btn btn-outline-secondary" @click="doRegister">Register</button>
          <hr />
          <a class="btn btn-danger" :href="auth.googleLoginUrl()">Sign in with Google</a>
        </div>
      </div>
    </div>
  </div>
</template>
