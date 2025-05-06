import { mount } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Register from '../../src/components/Register.vue';
import { createMemoryHistory, createRouter } from 'vue-router';

describe('Register.vue', () => {
  let router: ReturnType<typeof createRouter>;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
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
      json: () => Promise.resolve({ accessToken: 'testtoken' }),
    });
    global.fetch = fetchMock;
  });

  it('zeigt Fehlermeldung wenn Passwort zu kurz ist', async () => {
    const wrapper = mount(Register, {
      global: {
        plugins: [router],
      },
    });

    await wrapper.get('input[placeholder="E-Mail"]').setValue('test@example.com');
    await wrapper.get('input[placeholder="Name"]').setValue('Test');
    await wrapper.get('input[placeholder="Vorname"]').setValue('User');
    await wrapper.get('input[placeholder="Passwort"]').setValue('123'); // zu kurz
    await wrapper.get('input[placeholder="Passwort bestaetigen"]').setValue('123');
    await wrapper.get('input[type="date"]').setValue('2000-01-01');
    await wrapper.get('#acceptTOS').setValue(true);

    await wrapper.get('button').trigger('click');

    expect(wrapper.text()).toContain('❌ Passwort muss mindestens 6 Zeichen lang sein!');
  });

  it('zeigt Fehlermeldung wenn Passwörter nicht übereinstimmen', async () => {
    const wrapper = mount(Register, {
      global: {
        plugins: [router],
      },
    });

    await wrapper.get('input[placeholder="Passwort"]').setValue('123456');
    await wrapper.get('input[placeholder="Passwort bestaetigen"]').setValue('abcdef');
    await wrapper.get('#acceptTOS').setValue(true);

    await wrapper.get('button').trigger('click');

    expect(wrapper.text()).toContain('❌ Passwörter stimmen nicht überein!');
  });

  it('zeigt Fehlermeldung wenn AGB nicht akzeptiert wurden', async () => {
    const wrapper = mount(Register, {
      global: {
        plugins: [router],
      },
    });

    await wrapper.get('input[placeholder="Passwort"]').setValue('123456');
    await wrapper.get('input[placeholder="Passwort bestaetigen"]').setValue('123456');

    await wrapper.get('button').trigger('click');

    expect(wrapper.text()).toContain('❌ Bitte akzeptiere die AGB!');
  });

  it('zeigt Erfolgsmeldung bei erfolgreicher Registrierung', async () => {
    const wrapper = mount(Register, {
      global: {
        plugins: [router],
      },
    });

    await wrapper.get('input[placeholder="E-Mail"]').setValue('test@example.com');
    await wrapper.get('input[placeholder="Name"]').setValue('Test');
    await wrapper.get('input[placeholder="Vorname"]').setValue('User');
    await wrapper.get('input[placeholder="Passwort"]').setValue('123456');
    await wrapper.get('input[placeholder="Passwort bestaetigen"]').setValue('123456');
    await wrapper.get('input[type="date"]').setValue('2000-01-01');
    await wrapper.get('#acceptTOS').setValue(true);

    await wrapper.get('button').trigger('click');

    // Warten auf async Vorgang
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(wrapper.text()).toContain('✅ Registrierung erfolgreich!');
  });
});
