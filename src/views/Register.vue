<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-400 to-indigo-600">
    <div class="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md">
      <h2 class="text-3xl font-bold text-center mb-8 text-gray-800">Crear cuenta</h2>

      <form @submit.prevent="registerUser">
        <div class="mb-4">
          <label class="block text-gray-700 font-semibold mb-1">Usuario</label>
          <input
            v-model="username"
            type="text"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            placeholder="Ingresa tu usuario"
            required
          />
        </div>

        <div class="mb-6">
          <label class="block text-gray-700 font-semibold mb-1">Contraseña</label>
          <input
            v-model="password"
            type="password"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            placeholder="Ingresa tu contraseña"
            required
          />
        </div>

        <button
          class="w-full bg-indigo-500 text-white py-2 rounded-lg hover:bg-indigo-600 transition font-semibold"
        >
          Registrarse
        </button>

        <p v-if="errorMessage" class="text-center text-red-500 mt-4">
          {{ errorMessage }}
        </p>
        <p v-if="successMessage" class="text-center text-green-600 mt-4">
          {{ successMessage }}
        </p>
      </form>

      <p class="text-center text-gray-600 mt-6">
        ¿Ya tienes cuenta?
        <router-link to="/login" class="text-indigo-600 font-semibold hover:underline">
          Iniciar sesión
        </router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();

const username = ref("");
const password = ref("");
const errorMessage = ref("");
const successMessage = ref("");

const registerUser = async () => {
  errorMessage.value = "";
  successMessage.value = "";

  const result = await auth.register(username.value, password.value);

  if (!result.success) {
    errorMessage.value = result.message || "No se pudo registrar el usuario";
  } else {
    successMessage.value = "Usuario registrado correctamente. Ahora puedes iniciar sesión.";
    setTimeout(() => {
      router.push("/login");
    }, 1000);
  }
};
</script>
