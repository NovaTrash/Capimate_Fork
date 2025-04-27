<template>
  <div id="app">
    <header class="app-header">
      <div class="header-content">
        <div class="item-media">
          <img src="./components/icons/capimate_logo.png" alt="logo" class="app-logo" />
        </div>
          <h1>
            <span class="title-highlight" @click="routingToDashboard" @mouseenter="changeMouseOver">
              Capimate
            </span>
          </h1>
      </div>
      <button v-if="authStore.isLoggedIn" @click="logout">Logout</button>
    </header>
    <main class="main-content">
      <Sidemenu :isOpen="isSidebarOpen" @toggle="toggleSidebar" />
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import './assets/global.css';
import { useAuthStore } from './store/auth';
import Sidemenu from './components/Sidemenu.vue';
import { ref } from 'vue';

const authStore = useAuthStore();

const routingToDashboard = () => {
  window.location.href = '/dashboard';
};

const changeMouseOver = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  target.style.cursor = 'pointer';
};

const logout = () => {
  localStorage.removeItem('accessToken');
  window.location.href = '/';
};

const isSidebarOpen = ref(false);
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};
</script>
