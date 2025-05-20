import { mount } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRouter, createMemoryHistory } from 'vue-router';
import { createPinia } from 'pinia';
import Login from '../../src/components/Pages/Login.vue';

describe('Login.vue', () => {
  let router: ReturnType<typeof createRouter>;
  let fetchMock: ReturnType<typeof vi.fn>;
  let pinia: ReturnType<typeof createPinia>;

  beforeEach(() => {
    pinia = createPinia();

    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/dashboard',
          name: 'Dashboard',
          component: { template: '<div>Dashboard</div>' },
        },
        {
          path: '/',
          name: 'Home',
          component: { template: '<div>Home</div>' },
        },
      ],
    });

    fetchMock = vi.fn().mockResolvedValue({
      json: () => Promise.resolve({ accessToken: 'testtoken', refreshToken: 'testrefreshtoken' }),
    });

    global.fetch = fetchMock;
  });

  it('zeigt Fehlermeldung bei falschen Login-Daten', async () => {
    fetchMock.mockResolvedValueOnce({
      json: () => Promise.resolve({ message: 'Invalid credentials' }),
    });

    const wrapper = mount(Login, {
      global: {
        plugins: [pinia, router],
      },
    });

    await wrapper.get('input[placeholder="E-Mail"]').setValue('test@example.com');
    await wrapper.get('input[placeholder="Passwort"]').setValue('falschespasswort');

    await wrapper.get('button').trigger('click');

    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('❌ Invalid credentials');
  });

  it('zeigt Erfolgsmeldung bei erfolgreichem Login', async () => {
    const wrapper = mount(Login, {
      global: {
        plugins: [pinia, router],
      },
    });

    await wrapper.get('input[placeholder="E-Mail"]').setValue('test@example.com');
    await wrapper.get('input[placeholder="Passwort"]').setValue('korrektespasswort');

    await wrapper.get('button').trigger('click');

    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('✅ Login erfolgreich!');
  });

  it('zeigt eine Fehlermeldung wenn die Anfrage fehlschlägt', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Serverfehler'));

    const wrapper = mount(Login, {
      global: {
        plugins: [pinia, router],
      },
    });

    await wrapper.get('input[placeholder="E-Mail"]').setValue('test@example.com');
    await wrapper.get('input[placeholder="Passwort"]').setValue('korrektespasswort');

    await wrapper.get('button').trigger('click');

    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('❌ Etwas ist schiefgelaufen!');
  });

  it('leitet den Nutzer weiter zum Dashboard nach erfolgreichem Login', async () => {
    const pushMock = vi.fn();
    router.push = pushMock;

    const wrapper = mount(Login, {
      global: {
        plugins: [pinia, router],
      },
    });

    await wrapper.get('input[placeholder="E-Mail"]').setValue('test@example.com');
    await wrapper.get('input[placeholder="Passwort"]').setValue('korrektespasswort');

    await wrapper.get('button').trigger('click');

    await wrapper.vm.$nextTick();

    expect(pushMock).toHaveBeenCalledWith('/dashboard');
  });
});
