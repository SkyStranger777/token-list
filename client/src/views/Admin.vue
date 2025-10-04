<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

const users = ref<any[]>([]);
const newDomainEmail = ref('');
const error = ref<string | null>(null);

async function loadUsers() {
  try {
    const { data } = await axios.get(`${API_URL}/admin/users`, { headers: auth.authHeader });
    users.value = data;
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Failed to load users';
  }
}

async function addUser() {
  try {
    await axios.post(`${API_URL}/admin/users`, { email: newDomainEmail.value }, { headers: auth.authHeader });
    newDomainEmail.value = '';
    await loadUsers();
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Failed to add user';
  }
}

onMounted(loadUsers);
</script>

<template>
  <div>
    <div v-if="error" class="alert alert-danger">{{ error }}</div>

    <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Allowlist Domain Users</h5>
        <div class="input-group">
          <input v-model="newDomainEmail" type="email" class="form-control" placeholder="user@yourdomain.com" />
          <button class="btn btn-primary" @click="addUser">Add</button>
        </div>
      </div>
    </div>

    <table class="table table-hover">
      <thead>
        <tr>
          <th>Email</th>
          <th>Role</th>
          <th>Active</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="u in users" :key="u.id">
          <td>{{ u.email }}</td>
          <td>{{ u.role }}</td>
          <td>{{ u.is_active ? 'Yes' : 'No' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
