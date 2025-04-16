<template>
  <div id="app">
    <header class="app-header">
      <div class="header-content">
        <div class="item-media">
          <img src="./components/icons/capimate_logo.png" alt="logo" class="app-logo"/>
        </div>
        <h1><span class="title-highlight">Capimate</span></h1>
      </div>
    </header>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import './assets/global.css';
</script>
