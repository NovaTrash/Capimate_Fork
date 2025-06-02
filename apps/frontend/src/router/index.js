import { createRouter, createWebHistory } from 'vue-router';
import Login from '../components/Pages/Login.vue';
import Register from '../components/Pages/Register.vue';
import Dashboard from '../components/Pages/Dashboard.vue';
import TransactionsPage from '@/components/Pages/TransactionsPage.vue';
import SavingGoalsPage from '@/components/Pages/SavingGoalsPage.vue';
import BudgetsPage from '@/components/Pages/BudgetsPage.vue';

const routes = [
  { path: '/', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register },
  { path: '/dashboard', name: 'Dashboard', component: Dashboard },
  { path: '/transactions', name: 'Transactions', component: TransactionsPage },
  { path: '/saving_goals', name: 'SavingGoals', component: SavingGoalsPage },
  { path: '/budgets', name: 'Budgets', component: BudgetsPage },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const publicPages = ['/', '/register'];
  const authRequired = !publicPages.includes(to.path);
  const token = localStorage.getItem('accessToken');

  if (authRequired && !token) {
    next('/');

    return;
  }

  next();
});

export default router;
