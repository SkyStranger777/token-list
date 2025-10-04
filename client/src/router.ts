import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import { useAuthStore } from './stores/auth';

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('./views/Home.vue') },
  { path: '/login', name: 'login', component: () => import('./views/Login.vue') },
  { path: '/auth/callback', name: 'auth-callback', component: () => import('./views/AuthCallback.vue') },
  { path: '/observations', name: 'observations', component: () => import('./views/Observations.vue'), meta: { requiresAuth: true, roles: ['observer','admin','teacher'] } },
  { path: '/admin', name: 'admin', component: () => import('./views/Admin.vue'), meta: { requiresAuth: true, roles: ['admin'] } },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth) {
    if (!auth.isAuthenticated) return next({ name: 'login' });
    const allowedRoles = (to.meta.roles as string[] | undefined) ?? [];
    if (allowedRoles.length && !allowedRoles.includes(auth.user?.role ?? '')) {
      return next({ name: 'home' });
    }
  }
  next();
});
