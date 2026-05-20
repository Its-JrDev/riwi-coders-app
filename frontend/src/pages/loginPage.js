import { api } from '../utils/api.js';
import { authStore } from '../store/authStore.js';
import { showToast } from '../utils/toast.js';
import { navigate } from '../router.js';
import { mountShell } from '../components/Shell.js';

export function mountLogin(container) {
  container.innerHTML = `
    <div class="min-h-screen bg-bg-primary flex items-center justify-center p-6">
      <div class="w-full max-w-sm">
        <div class="text-center mb-8">
          <div class="w-12 h-12 mx-auto mb-4 rounded-xl bg-bg-secondary border border-border flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
          </div>
          <h1 class="text-xl font-semibold text-zinc-100">Riwi Coders</h1>
          <p class="text-sm text-zinc-500 mt-1">Sign in to your account</p>
        </div>

        <div class="bg-bg-secondary border border-border rounded-xl p-6">
          <div class="flex rounded-lg border border-border overflow-hidden mb-6">
            <button class="login-tab flex-1 py-2 text-sm font-medium transition-colors bg-info text-white" data-role="lead">Team Lead</button>
            <button class="login-tab flex-1 py-2 text-sm font-medium transition-colors text-zinc-400 hover:text-zinc-100" data-role="coder">Coder</button>
          </div>

          <form id="loginForm" class="flex flex-col gap-4">
            <div class="flex flex-col gap-1.5">
              <label for="userEmail" class="text-sm font-medium text-zinc-400">Email</label>
              <input type="email" id="userEmail" class="px-3 py-2 rounded-lg bg-bg-primary border border-border text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-info transition-colors" placeholder="you@example.com" required />
            </div>

            <div class="flex flex-col gap-1.5">
              <label for="userPassword" class="text-sm font-medium text-zinc-400">Password</label>
              <input type="password" id="userPassword" class="px-3 py-2 rounded-lg bg-bg-primary border border-border text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-info transition-colors" placeholder="Enter your password" required />
            </div>

            <button type="submit" class="mt-2 w-full py-2.5 rounded-lg bg-info text-white text-sm font-semibold hover:brightness-110 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">Log in</button>
          </form>
        </div>
      </div>
    </div>
  `;

  let selectedRole = 'lead';

  const tabs = container.querySelectorAll('.login-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('bg-info', 'text-white');
        t.classList.add('text-zinc-400');
      });
      tab.classList.add('bg-info', 'text-white');
      tab.classList.remove('text-zinc-400');
      selectedRole = tab.dataset.role;
    });
  });

  const form = container.querySelector('#loginForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = container.querySelector('#userEmail').value;
    const password = container.querySelector('#userPassword').value;
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Signing in...';

    try {
      const user = await api.login(email, password, selectedRole);
      authStore.setUser(user);
      mountShell();

      if (selectedRole === 'coder') {
        navigate('coder');
      } else {
        navigate('dashboard');
      }
    } catch (err) {
      showToast(err.message || 'Invalid email or password.', 'error');
      btn.disabled = false;
      btn.textContent = 'Log in';
    }
  });
}
