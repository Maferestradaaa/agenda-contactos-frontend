import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";

import Login from "../views/Login.vue";
import Register from "../views/Register.vue";
import Agenda from "../views/Agenda.vue";
import Perfil from "../views/Perfil.vue";

const routes = [
  { path: "/", name: "Inicio", redirect: "/login" },
  { path: "/login", name: "Login", component: Login },
  { path: "/registro", name: "Registro", component: Register },
  { path: "/agenda", name: "Agenda", component: Agenda, meta: { requiresAuth: true } },
  { path: "/agenda/crear", name: "CrearContacto", component: Agenda, meta: { requiresAuth: true } },
  { path: "/agenda/:id", name: "EditarContacto", component: Agenda, meta: { requiresAuth: true } },
  { path: "/perfil", name: "Perfil", component: Perfil, meta: { requiresAuth: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Proteger rutas
router.beforeEach((to, from, next) => {
  const auth = useAuthStore();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next("/login");
  } else if ((to.path === "/login" || to.path === "/registro") && auth.isAuthenticated) {
    next("/agenda");
  } else {
    next();
  }
});

export default router;
