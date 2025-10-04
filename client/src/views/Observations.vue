<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';
const obs = ref<any[]>([]);
const teacherId = ref('');
const notes = ref('');
const rating = ref<number | null>(null);
const error = ref<string | null>(null);

async function load() {
  try {
    const { data } = await axios.get(`${API_URL}/observations`, { headers: auth.authHeader });
    obs.value = data;
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Failed to load';
  }
}

async function createObs() {
  try {
    const { data } = await axios.post(`${API_URL}/observations`, { teacherId: teacherId.value, notes: notes.value, rating }, { headers: auth.authHeader });
    obs.value.unshift(data);
    teacherId.value=''; notes.value=''; rating.value=null;
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Failed to create';
  }
}

onMounted(load);
</script>

<template>
  <div>
    <div v-if="error" class="alert alert-danger">{{ error }}</div>

    <div v-if="auth.user?.role === 'observer' || auth.user?.role === 'admin'" class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">New Observation</h5>
        <div class="row g-2">
          <div class="col-md-4"><input v-model="teacherId" class="form-control" placeholder="Teacher User ID" /></div>
          <div class="col-md-4"><input v-model="notes" class="form-control" placeholder="Notes" /></div>
          <div class="col-md-2"><input v-model.number="rating" type="number" min="1" max="5" class="form-control" placeholder="Rating" /></div>
          <div class="col-md-2"><button class="btn btn-primary w-100" @click="createObs">Create</button></div>
        </div>
      </div>
    </div>

    <table class="table table-striped">
      <thead>
        <tr>
          <th>ID</th>
          <th>Observer</th>
          <th>Teacher</th>
          <th>Rating</th>
          <th>Observed At</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="o in obs" :key="o.id">
          <td>{{ o.id }}</td>
          <td>{{ o.observer_id }}</td>
          <td>{{ o.teacher_id }}</td>
          <td>{{ o.rating }}</td>
          <td>{{ new Date(o.observed_at).toLocaleString() }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
