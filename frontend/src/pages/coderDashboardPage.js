import { authStore } from '../store/authStore.js';
import { api } from '../utils/api.js';
import { navigate } from '../router.js';
import { renderCourseCard } from '../components/courseCard.js';

export function mountCoderDashboard(container) {
  if (!authStore.isLogged()) {
    navigate('login');
    return;
  }

  const user = authStore.getUser();

  container.innerHTML = `
    <div class="py-8">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-semibold text-zinc-100">My Courses</h1>
          <p class="text-sm text-zinc-500 mt-1">Welcome back, ${user.name}</p>
        </div>
      </div>

      <div class="mb-8">
        <h2 class="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Active Sprint</h2>
        <div id="sprint-overview" class="bg-bg-secondary border border-border rounded-xl p-5">
          <div class="flex items-center justify-center py-8">
            <div class="w-5 h-5 border-2 border-info border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      </div>

      <h2 class="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">My Tracks</h2>
      <div id="course-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <div class="flex items-center justify-center py-12 col-span-full">
          <div class="w-5 h-5 border-2 border-info border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    </div>
  `;

  const grid = document.getElementById('course-grid');
  const sprintEl = document.getElementById('sprint-overview');

  const load = async () => {
    try {
      const courses = await api.getCoderCourses(user.id);

      if (!courses.length) {
        grid.innerHTML = `
          <div class="flex flex-col items-center justify-center py-12 text-zinc-500 col-span-full">
            <p class="text-sm">No tracks assigned yet.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = courses.map(course =>
        renderCourseCard(course, course.submissionDates || [])
      ).join('');

      grid.querySelectorAll('.course-card').forEach((card, i) => {
        card.addEventListener('click', () => navigate(`backlog?id=${courses[i].id}`));
      });

      if (courses.length > 0) {
        const first = courses[0];
        const pct = Math.round(((first.progressCount || 0) / (first.lessonCount || 1)) * 100);

        sprintEl.innerHTML = `
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="text-sm font-semibold text-zinc-100">${first.name}</h3>
              <p class="text-xs text-zinc-500 mt-0.5">Current track</p>
            </div>
            <span class="text-xs font-medium text-zinc-400">${pct}%</span>
          </div>
          <div class="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div class="h-full rounded-full bg-info transition-all" style="width: ${pct}%"></div>
          </div>
          <div class="flex items-center gap-2 mt-3 text-xs text-zinc-500">
            <span class="text-success font-medium">${first.progressCount || 0}</span>
            <span>of</span>
            <span>${first.lessonCount || 0}</span>
            <span>lessons completed</span>
          </div>
        `;
      } else {
        sprintEl.innerHTML = `
          <div class="flex items-center justify-center py-4 text-sm text-zinc-500">
            No active sprint.
          </div>
        `;
      }
    } catch (err) {
      grid.innerHTML = `
        <div class="flex flex-col items-center justify-center py-12 col-span-full">
          <p class="text-sm text-danger">Failed to load tracks.</p>
          <button id="retry-btn" class="mt-3 px-4 py-2 rounded-lg bg-bg-card text-xs text-zinc-300 hover:bg-bg-elevated transition-colors">Retry</button>
        </div>
      `;
      document.getElementById('retry-btn')?.addEventListener('click', load);
    }
  };

  load();
}

export function unmountCoderDashboard() {
}
