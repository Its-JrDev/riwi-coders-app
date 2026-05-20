import { initRouter, registerRoute } from './router.js';
import { mountLogin } from './pages/loginPage.js';
import { mountDashboard, unmountDashboard } from './pages/teamLeadPage.js';
import { mountCoderDashboard, unmountCoderDashboard } from './pages/coderDashboardPage.js';
import { mountCoderCourse } from './pages/coderCoursePage.js';

registerRoute('login', mountLogin);
registerRoute('dashboard', mountDashboard, unmountDashboard);
registerRoute('coder', mountCoderDashboard, unmountCoderDashboard);
registerRoute('course', mountCoderCourse);

initRouter();
