import { defineStore } from "pinia";
import api from "../services/api";
import { computed, ref } from "vue";

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  is_active?: boolean;
  username?: string;
  avatar_url?: string | null;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginPayload {
  token?: string;
  access_token?: string;
  user?: User;
}

interface LoginResponse extends LoginPayload {
  data?: LoginPayload;
}

function readStoredUser(): User | null {
  const raw = localStorage.getItem("user");
  if (!raw || raw === "undefined") return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

export const useAuthStore = defineStore("auth", () => {
  const token = ref(localStorage.getItem("token") || "");
  const user = ref<User | null>(readStoredUser());
  const isAuthenticated = computed(() => !!token.value);

  async function login(req: LoginRequest) {
    const response = await api.post<LoginResponse | string>("/login", req);
    let payload: LoginResponse;

    try {
      payload =
        typeof response.data === "string"
          ? (JSON.parse(response.data.trim()) as LoginResponse)
          : response.data;
    } catch {
      throw new Error("Invalid login response from server.");
    }

    // Support both top-level and Laravel { data: ... } envelope responses.
    const data = payload?.data ?? payload;
    const authToken = data?.token ?? data?.access_token;

    if (!authToken || !data?.user) {
      throw new Error("Invalid login response from server.");
    }

    token.value = authToken;
    user.value = data.user;

    localStorage.setItem("token", token.value);
    localStorage.setItem("user", JSON.stringify(user.value));

    return data;
  }

  async function logout() {
    try {
      await api.post(
        "/logout",
        {},
        {
          headers: {
            Authorization: `Bearer ${token.value}`,
          },
        },
      );
    } finally {
      token.value = "";
      user.value = null;

      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  }

  // Clear local credentials when the API rejects an expired or invalid token.
  // Unlike logout(), this does not send another request using that token.
  function clearSession() {
    token.value = "";
    user.value = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  function syncUser(updatedUser: User) {
    user.value = updatedUser;
    localStorage.setItem("user", JSON.stringify(updatedUser));
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    logout,
    clearSession,
    syncUser,
  };
});
