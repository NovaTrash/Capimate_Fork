import './assets/main.css';

import { createApp } from 'vue';
import App from './App.vue';
import router from './router/index.js';
import { createPinia } from 'pinia';
import i18n from './services/i18n.js';

const app = createApp(App);

app.use(router);
app.use(i18n);
app.use(createPinia());
app.mount('#app');
