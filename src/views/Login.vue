<template>
  <div class="login-container">
    <div class="card">
      <h1>Iniciar sesión</h1>

      <form @submit.prevent="handleLogin">
        <input
          v-model="username"
          type="text"
          placeholder="Usuario"
          required
        />

        <input
          v-model="password"
          type="password"
          placeholder="Contraseña"
          required
        />

        <button type="submit">Entrar</button>

        <p class="error" v-if="errorMessage">{{ errorMessage }}</p>

        <p class="register-link">
          ¿No tienes cuenta?
          <router-link to="/registro">
            Regístrate aquí
          </router-link>
        </p>
      </form>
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

const handleLogin = async () => {
  const result = await auth.login(username.value, password.value);

  if (!result.success) {
    errorMessage.value = result.message || "Usuario o contraseña incorrectos";
  } else {
    errorMessage.value = "";
    router.push("/agenda");
  }
};
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea, #764ba2);
  font-family: "Poppins", sans-serif;
}

.card {
  background: white;
  padding: 40px 35px;
  border-radius: 15px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
  width: 90%;
  max-width: 400px;
  text-align: center;
}

h1 {
  margin-bottom: 25px;
  color: #333;
  font-size: 2rem;
}

form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

input {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #ddd;
  font-size: 1rem;
  outline: none;
  transition: all 0.2s ease;
}

input:focus {
  border-color: #764ba2;
  box-shadow: 0 0 0 2px rgba(118, 75, 162, 0.2);
}

button {
  padding: 12px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  color: white;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  font-weight: bold;
  transition: transform 0.1s ease, box-shadow 0.2s ease, background 0.2s ease;
}

button:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.18);
}

.register-link {
  margin-top: 10px;
  font-size: 0.9rem;
}

.register-link a {
  color: #764ba2;
  font-weight: bold;
}

.error {
  color: #e53e3e;
  font-size: 0.9rem;
}
</style>
