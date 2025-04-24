import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  const isLoggedIn = ref<boolean>(!!localStorage.getItem('accessToken'));

  const login = (accessToken: string, refreshToken: string) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    isLoggedIn.value = true;
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    isLoggedIn.value = false;
  };

  return { isLoggedIn, login, logout };
});
