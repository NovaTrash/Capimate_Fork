import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  const isLoggedIn = ref<boolean>(!!localStorage.getItem('accessToken'));

  const login = (token: string) => {
    localStorage.setItem('accessToken', token);
    isLoggedIn.value = true;
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    isLoggedIn.value = false;
  };

  return { isLoggedIn, login, logout };
});