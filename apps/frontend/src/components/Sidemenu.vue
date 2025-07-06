<template>
  <div class="sidebar-container" v-cloak>
    <button v-if="showMenuButton" data-testid="menu_button" class="menu-button" @click="$emit('toggle')">☰</button>

    <div v-if="isOpen" class="sidebar-overlay" @click="$emit('toggle')"></div>

    <aside :class="['sidebar', { open: isOpen }]">
      <button class="close-button" @click="$emit('toggle')">✖</button>
      <nav class="nav-list">
        <ul>
          <li v-for="link in links" :key="link.to">
            <router-link :to="link.to" @click="$emit('toggle')">{{ link.label }}</router-link>
          </li>
        </ul>
      </nav>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const showMenuButton = computed(() => route.name !== 'Register' && route.name !== 'Login');

defineProps<{
  isOpen: boolean;
}>();

defineEmits(['toggle']);

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/transactions', label: 'Transaktionen' },
  { to: '/saving_goals', label: 'Sparziel' },
  { to: '/budgets', label: 'Budget' },
];
</script>

<style scoped>
.sidebar-container {
  position: relative;
}

.menu-button {
  align-self: flex-end;
  flex-grow: 1;
  top: 1rem;
  left: 1rem;
  color: white;
  border: none;
  font-size: 1.5rem;
  border-radius: 6px;
  padding: 0.4rem 0.8rem;
  cursor: pointer;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.sidebar-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.4);
  z-index: 1000;
}

.sidebar {
  position: fixed;
  top: 0;
  left: -3000px;
  min-width: 15%;
  width: fit-content;
  height: 100%;
  background-color: #ffffff;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
  transition: left 0.3s ease;
  z-index: 1002;
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.sidebar.open {
  left: 0;
}

.close-button {
  align-self: flex-end;
  background: none;
  border: none;
  font-size: 1.4rem;
  cursor: pointer;
  color: #999;
  transition: color 0.2s;
}

.close-button:hover {
  color: #000;
}

.nav-list {
  width: 100%;
  margin-top: 1.5rem;
}

.nav-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-list ul li {
  margin: 1rem 0;
}

.nav-list ul li a,
.nav-list ul li router-link {
  text-decoration: none;
  color: #333;
  font-size: 1.1rem;
  transition: color 0.2s;
}

.router-link-active {
  color: var(--capimate-light-green);
  font-weight: bold;
}

[v-cloak] {
  display: none;
}
</style>
