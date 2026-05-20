import { api } from '../utils/api.js';
import { authStore } from '../store/authStore.js';
import { showToast } from '../components/toast.js';
import { navigate } from '../router.js';

export function mountLogin(container) {
  container.innerHTML = `
    <section class="login-page">
      <div class="login-card">
        <h2 class="login-card__title">Sign In</h2>

        <div class="login-card__tabs">
          <button class="login-tab login-tab--active" data-role="lead">Team Lead</button>
          <button class="login-tab" data-role="coder">Coder</button>
        </div>

        <form id="loginForm" class="login-form">
          <div class="login-form__group">
            <label for="userEmail" class="login-form__label">Email Address</label>
            <input type="email" id="userEmail" class="login-form__input" required />
          </div>

          <div class="login-form__group">
            <label for="userPassword" class="login-form__label">Password</label>
            <input type="password" id="userPassword" class="login-form__input" required />
          </div>

          <button type="submit" class="login-form__button">Log in</button>
        </form>
      </div>
    </section>
  `;

  let selectedRole = 'lead';

  const tabs = container.querySelectorAll('.login-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('login-tab--active'));
      tab.classList.add('login-tab--active');
      selectedRole = tab.dataset.role;
    });
  });

  const form = container.querySelector('#loginForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = container.querySelector('#userEmail').value;
    const password = container.querySelector('#userPassword').value;

    try {
      const user = await api.login(email, password, selectedRole);
      authStore.setUser(user);

      if (selectedRole === 'coder') {
        navigate('coder');
      } else {
        navigate('dashboard');
      }
    } catch (err) {
      showToast(err.message || 'Invalid email or password.', 'error');
    }
  });
}
