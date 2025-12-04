<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="bg-white p-8 rounded-2xl shadow-md w-full max-w-lg">
      <h2 class="text-2xl font-bold mb-4 text-gray-800">Mi perfil</h2>

      <div v-if="user">
        <p class="mb-2"><strong>ID:</strong> {{ user.id }}</p>
        <p class="mb-2">
          <strong>Usuario:</strong> {{ user.nombre_de_usuario }}
        </p>
        <p class="mb-4">
          <strong>Fecha de registro:</strong> {{ user.fecha_registro }}
        </p>
      </div>

      <div v-else class="mb-4 text-gray-500">
        No hay información de usuario cargada.
      </div>

      <button
        class="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
        @click="logout"
      >
        Cerrar sesión
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { useAuthStore } from "../stores/auth";
import api from "../services/api";

const auth = useAuthStore();
const user = computed(() => auth.user);

const logout = () => {
  auth.logout();
};

onMounted(async () => {
  if (!auth.isAuthenticated) return;

  try {
    const { data } = await api.get("/perfil.php");
    if (data.ok && data.user) {
      auth.user = data.user;
    }
  } catch (error) {
    console.error("Error al cargar perfil:", error);
  }
});
</script>
