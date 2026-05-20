import { initRouter, registerRoute } from './router.js';
import { mountLogin } from './pages/loginPage.js';
import { mountDashboard, unmountDashboard } from './pages/teamLeadPage.js';
import { mountCoderDashboard, unmountCoderDashboard } from './pages/coderDashboardPage.js';
import { mountCoderCourse } from './pages/coderCoursePage.js';
import { mountBacklog } from './pages/backlogPage.js';
import { mountWorkspace } from './pages/workspacePage.js';
import { authStore } from './store/authStore.js';
import { mountShell } from './components/Shell.js';

registerRoute('login', mountLogin);
registerRoute('dashboard', mountDashboard, unmountDashboard);
registerRoute('coder', mountCoderDashboard, unmountCoderDashboard);
registerRoute('course', mountCoderCourse);
registerRoute('backlog', mountBacklog);
registerRoute('workspace', mountWorkspace);

if (authStore.isLogged()) {
  mountShell();
  const hash = window.location.hash.slice(1) || '';
  if (!hash || hash === 'login') {
    const user = authStore.getUser();
    window.location.hash = user?.role === 'coder' ? '#coder' : '#dashboard';
  }
}

initRouter();
