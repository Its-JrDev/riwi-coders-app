import { authStore } from '../store/authStore.js';
import { api } from '../utils/api.js';
import { navigate } from '../router.js';
import { icons } from '../utils/icons.js';

const STATUS_CONFIG = {
  draft: { label: 'Draft', class: 'bg-zinc-700 text-zinc-400' },
  open: { label: 'Open for Review', class: 'bg-info/10 text-info' },
  changes_requested: { label: 'Changes Requested', class: 'bg-warning/10 text-warning' },
  merged: { label: 'Merged', class: 'bg-success/10 text-success' },
};

const PRIORITY_CONFIG = {
  low: { label: 'Low', class: 'text-zinc-500' },
  medium: { label: 'Medium', class: 'text-zinc-300' },
  high: { label: 'High', class: 'text-warning' },
  critical: { label: 'Critical', class: 'text-danger' },
};

export function mountBacklog(container, params) {
  if (!authStore.isLogged()) {
    navigate('login');
    return;
  }

  const user = authStore.getUser();
  const courseId = params.id;

  if (!courseId) {
    navigate('coder');
    return;
  }

  container.innerHTML = `
    <div class="py-8 max-w-4xl">
      <button id="backBtn" class="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-6">
        ${icons.chevronRight}
        <span>Back to dashboard</span>
      </button>

      <div id="backlogContent">
        <div class="flex items-center justify-center py-16">
          <div class="w-6 h-6 border-2 border-info border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('backBtn')?.addEventListener('click', () => navigate('coder'));

  let mounted = true;
  const content = document.getElementById('backlogContent');

  const loadCourse = async () => {
    if (!mounted) return;
    try {
      const course = await api.getCourse(courseId, user.id);
      if (!mounted) return;
      renderBacklog(course);
    } catch {
      if (!mounted) return;
      content.innerHTML = '<p class="text-sm text-danger text-center py-16">Failed to load backlog.</p>';
    }
  };

  const renderBacklog = (course) => {
    const completedLessons = new Set(
      (course.progress || []).filter((p) => p.completed).map((p) => p.lessonId)
    );

    const modules = course.modules || [];
    const totalLessons = modules.reduce((s, m) => s + (m.lessons?.length || 0), 0);
    const completedCount = completedLessons.size;
    const progressPct = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;

    const submissionsMap = {};
    (course.submissions || []).forEach((s) => {
      submissionsMap[s.lessonId] = s;
    });

    const sprintsHTML = [...modules]
      .sort((a, b) => a.order - b.order)
      .map((mod, idx) => {
        const taskRows = (mod.lessons || []).map((lesson) => {
          const isCompleted = completedLessons.has(lesson.id);
          const sub = submissionsMap[lesson.id];
          const statusCfg = STATUS_CONFIG[lesson.status] || STATUS_CONFIG.draft;
          const priorityCfg = PRIORITY_CONFIG[lesson.priority] || PRIORITY_CONFIG.medium;
          const dueDate = lesson.dueDate
            ? `<span class="text-xs text-zinc-600">${new Date(lesson.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>`
            : '';

          return `
            <div class="task-row flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-bg-card transition-colors rounded-lg border-b border-border last:border-0" data-lesson-id="${lesson.id}">
              <span class="${priorityCfg.class} text-[11px] font-semibold w-14 flex-shrink-0">${priorityCfg.label}</span>
              <span class="flex-1 text-sm ${isCompleted ? 'text-zinc-500 line-through' : 'text-zinc-200'} truncate">${lesson.title}</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-medium ${statusCfg.class}">${statusCfg.label}</span>
              ${dueDate}
              ${isCompleted ? `<span class="text-success">${icons.check}</span>` : ''}
              ${sub && !sub.grade ? `<span class="w-2 h-2 rounded-full bg-warning flex-shrink-0"></span>` : ''}
            </div>
          `;
        }).join('');

        return `
          <div class="sprint border border-border rounded-lg overflow-hidden">
            <div class="sprint-header flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-bg-card transition-colors">
              <span class="sprint-arrow text-zinc-500 w-3 flex items-center justify-center transition-transform text-xs ${idx === 0 ? 'rotate-90' : ''}">${icons.chevronRight}</span>
              <h3 class="text-sm font-semibold text-zinc-200 flex-1">${mod.name}</h3>
              <span class="text-xs text-zinc-500">${mod.lessons?.length || 0} tasks</span>
            </div>
            <div class="sprint-body ${idx === 0 ? '' : 'hidden'}">
              <div class="px-2 pb-2">${taskRows}</div>
            </div>
          </div>
        `;
      }).join('');

    content.innerHTML = `
      <div class="mb-6">
        <div class="flex items-center gap-3 mb-3">
          <h1 class="text-xl font-semibold text-zinc-100">${course.name}</h1>
          <span class="px-2 py-0.5 rounded-full bg-bg-elevated text-xs text-zinc-400">Backlog</span>
        </div>

        <div class="flex items-center justify-between mb-2">
          <span class="text-xs text-zinc-500">${completedCount} of ${totalLessons} tasks completed</span>
          <span class="text-xs font-medium text-zinc-400">${progressPct}%</span>
        </div>
        <div class="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
          <div class="h-full rounded-full bg-info transition-all duration-500" style="width: ${progressPct}%"></div>
        </div>
      </div>

      <div class="space-y-2">
        ${sprintsHTML}
      </div>
    `;

    // Sprint accordion toggles
    content.querySelectorAll('.sprint-header').forEach((header) => {
      header.addEventListener('click', () => {
        const body = header.nextElementSibling;
        const arrow = header.querySelector('.sprint-arrow');
        body.classList.toggle('hidden');
        arrow.classList.toggle('rotate-90');
      });
    });

    // Task row clicks → workspace view
    content.querySelectorAll('.task-row').forEach((row) => {
      row.addEventListener('click', () => {
        const lessonId = row.dataset.lessonId;
        navigate(`workspace?courseId=${courseId}&lessonId=${lessonId}`);
      });
    });
  };

  loadCourse();

  return () => { mounted = false; };
}
