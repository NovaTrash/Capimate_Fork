<template>
  <div id="app">
    <header class="app-header">
      <div class="header-content">
        <div class="item-media">
          <img
            src="./components/icons/capimate_logo.png"
            alt="logo"
            class="app-logo"
          />
        </div>
        <h1><span class="title-highlight">Capimate</span></h1>
      </div>
      <button v-if="authStore.isLoggedIn" @click="logout">Logout</button>
    </header>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import './assets/global.css';
import { useAuthStore } from './store/auth';

const authStore = useAuthStore();

const logout = () => {
  localStorage.removeItem('accessToken');
  window.location.href = '/';
};
</script>
