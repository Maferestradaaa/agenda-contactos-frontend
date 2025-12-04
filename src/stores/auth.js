// src/stores/auth.js
import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

export const useAuthStore = defineStore("auth", () => {
  const router = useRouter();

  const token = ref(localStorage.getItem("token") || "");
  const user = ref(JSON.parse(localStorage.getItem("user") || "null"));

  const isAuthenticated = computed(() => !!token.value);

  const setAuth = (newToken, newUser) => {
    token.value = newToken;
    user.value = newUser;
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  const clearAuth = () => {
    token.value = "";
    user.value = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const login = async (username, password) => {
    try {
      const { data } = await api.post("/auth/login.php", {
        username,
        password,
      });

      if (!data.ok) {
        return { success: false, message: data.message || "Error al iniciar sesión" };
      }

      setAuth(data.token, data.user);
      router.push("/agenda");
      return { success: true };
    } catch (error) {
      let msg = "Error de conexión";
      if (error.response?.data?.message) {
        msg = error.response.data.message;
      }
      return { success: false, message: msg };
    }
  };

  const register = async (username, password) => {
    try {
      const { data } = await api.post("/registrar.php", {
        username,
        password,
      });

      if (!data.ok) {
        return { success: false, message: data.message || "Error al registrar usuario" };
      }

      return { success: true };
    } catch (error) {
      let msg = "Error de conexión";
      if (error.response?.data?.message) {
        msg = error.response.data.message;
      }
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    clearAuth();
    router.push("/login");
  };

  return {
    token,
    user,
    isAuthenticated,
    login,
    register,
    logout,
  };
});
