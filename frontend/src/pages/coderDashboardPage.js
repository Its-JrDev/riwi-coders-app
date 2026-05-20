import { authStore } from '../store/authStore.js';
import { api } from '../utils/api.js';
import { navigate } from '../router.js';
import { createCourseCard } from '../components/courseCard.js';

export function mountCoderDashboard(container) {
  if (!authStore.isLogged()) {
    navigate('login');
    return;
  }

  const user = authStore.getUser();

  container.innerHTML = `
    <div class="classroom-page">
      <header class="classroom-header">
        <div>
          <h1 class="classroom-header__title">Mis Cursos</h1>
          <p class="classroom-header__subtitle">Bienvenido, ${user.name}</p>
        </div>
        <button id="logoutBtnCoder" class="dashboard-header__logout">Cerrar sesión</button>
      </header>

      <div id="courseGrid" class="classroom-grid">
        <div class="classroom-grid__loading">Cargando cursos...</div>
      </div>
    </div>
  `;

  const logoutBtn = container.querySelector('#logoutBtnCoder');
  logoutBtn.addEventListener('click', () => {
    authStore.logout();
    navigate('login');
  });

  const grid = container.querySelector('#courseGrid');

  const loadCourses = async () => {
    try {
      const courses = await api.getCoderCourses(user.id);
      grid.innerHTML = '';

      if (!courses.length) {
        grid.innerHTML = '<p class="classroom-grid__empty">No estás inscrito en ningún curso.</p>';
        return;
      }

      courses.forEach((course) => {
        const card = createCourseCard(course);
        grid.appendChild(card);
      });
    } catch {
      grid.innerHTML = '<p class="classroom-grid__error">Error al cargar los cursos.</p>';
    }
  };

  loadCourses();
}

export function unmountCoderDashboard() {
}
