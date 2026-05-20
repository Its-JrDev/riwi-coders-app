import { authStore } from '../store/authStore.js';
import { api } from '../utils/api.js';
import { showToast } from '../utils/toast.js';
import { icons } from '../utils/icons.js';
import { openLessonModal } from '../components/lessonModal.js';
import { navigate } from '../router.js';

export function mountCoderCourse(container, params) {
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

      <div id="courseContent">
        <div class="flex items-center justify-center py-16">
          <div class="w-6 h-6 border-2 border-info border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    </div>
  `;

  const backBtn = container.querySelector('#backBtn');
  backBtn.addEventListener('click', () => navigate('coder'));

  let mounted = true;
  const content = container.querySelector('#courseContent');

  const loadCourse = async () => {
    if (!mounted) return;
    try {
      const course = await api.getCourse(courseId, user.id);
      if (!mounted) return;
      renderCourse(course);
    } catch {
      if (!mounted) return;
      content.innerHTML = '<p class="text-sm text-danger text-center py-16">Failed to load course.</p>';
    }
  };

  const toggleProgress = async (lessonId, completed) => {
    try {
      await api.toggleProgress(user.id, lessonId, completed);
      showToast(completed ? 'Completed' : 'Progress updated', 'success');
      await loadCourse();
    } catch {
      showToast('Failed to update progress', 'error');
    }
  };

  const submitAssignment = async (lessonId, contentText) => {
    try {
      await api.submitAssignment(user.id, lessonId, contentText);
      showToast('Submission sent', 'success');
      await loadCourse();
    } catch {
      showToast('Failed to submit', 'error');
    }
  };

  const renderCourse = (course) => {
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

    const modulesHTML = [...modules]
      .sort((a, b) => a.order - b.order)
      .map((mod, idx) => {
        const lessonItems = (mod.lessons || []).map((lesson) => {
          const isCompleted = completedLessons.has(lesson.id);
          const sub = submissionsMap[lesson.id];
          const hasGrade = sub?.grade != null;
          const typeIcon = lesson.type === 'video' ? icons.play
            : lesson.type === 'reading' ? icons.fileText
            : icons.terminal;

          return `
            <div class="lesson-item flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-bg-card transition-colors rounded-lg ${isCompleted ? 'opacity-80' : ''}" data-lesson-id="${lesson.id}">
              <span class="w-4 h-4 flex items-center justify-center text-zinc-500 flex-shrink-0">${typeIcon}</span>
              <div class="flex-1 min-w-0">
                <p class="text-sm text-zinc-300 truncate ${isCompleted ? 'line-through text-zinc-500' : ''}">${lesson.title}</p>
                <p class="text-xs text-zinc-600">${lesson.type} · ${lesson.duration}</p>
              </div>
              <div class="flex items-center gap-2 flex-shrink-0">
                ${isCompleted ? '<span class="w-5 h-5 rounded-full bg-success/20 flex items-center justify-center"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span>' : ''}
                ${hasGrade ? `<span class="px-2 py-0.5 rounded-full bg-info/10 text-info text-xs font-medium">${sub.grade}</span>` : ''}
                ${sub && !hasGrade ? '<span class="w-2 h-2 rounded-full bg-warning"></span>' : ''}
              </div>
            </div>
          `;
        }).join('');

        return `
          <div class="course-module border border-border rounded-lg overflow-hidden">
            <div class="course-module__header flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-bg-card transition-colors ${idx === 0 ? '' : ''}" data-module="${mod.id}">
              <span class="module-arrow text-zinc-500 w-3 flex items-center justify-center transition-transform text-xs ${idx === 0 ? 'rotate-90' : ''}">${icons.chevronRight}</span>
              <h3 class="text-sm font-medium text-zinc-200 flex-1">${mod.name}</h3>
              <span class="text-xs text-zinc-500">${mod.lessons?.length || 0} lessons</span>
            </div>
            <div class="module-body ${idx === 0 ? '' : 'hidden'}">
              <div class="px-2 pb-2 space-y-0.5">${lessonItems}</div>
            </div>
          </div>
        `;
      }).join('');

    const gradesRows = (course.submissions || [])
      .filter((s) => s.grade != null)
      .map((s) => {
        let lessonTitle = '';
        for (const m of modules) {
          const l = (m.lessons || []).find((l) => l.id === s.lessonId);
          if (l) { lessonTitle = l.title; break; }
        }
        return `
          <tr class="border-b border-border last:border-0">
            <td class="py-3 px-4 text-sm text-zinc-300">${lessonTitle}</td>
            <td class="py-3 px-4"><span class="px-2 py-0.5 rounded-full bg-info/10 text-info text-xs font-medium">${s.grade}/100</span></td>
            <td class="py-3 px-4 text-sm text-zinc-500">${s.feedback || '—'}</td>
          </tr>
        `;
      }).join('');

    content.innerHTML = `
      <div class="mb-8 pl-4 border-l-4 rounded-sm" style="border-color: ${course.color}">
        <h1 class="text-2xl font-semibold text-zinc-100">${course.name}</h1>
        <p class="text-sm text-zinc-500 mt-1">${course.instructor}</p>
        <p class="text-sm text-zinc-400 mt-2 max-w-2xl">${course.description}</p>
      </div>

      <div class="mb-8">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs text-zinc-500">${completedCount} of ${totalLessons} lessons completed</span>
          <span class="text-xs font-medium text-zinc-400">${progressPct}%</span>
        </div>
        <div class="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
          <div class="h-full rounded-full bg-info transition-all duration-500" style="width: ${progressPct}%"></div>
        </div>
      </div>

      <h2 class="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Course Content</h2>
      <div class="space-y-2">
        ${modulesHTML}
      </div>

      ${gradesRows ? `
        <h2 class="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 mt-10">Grades</h2>
        <div class="border border-border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead>
              <tr class="bg-bg-card">
                <th class="py-3 px-4 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Lesson</th>
                <th class="py-3 px-4 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Grade</th>
                <th class="py-3 px-4 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Feedback</th>
              </tr>
            </thead>
            <tbody>${gradesRows}</tbody>
          </table>
        </div>
      ` : ''}
    `;

    // Module accordion toggles
    content.querySelectorAll('.course-module__header').forEach((header) => {
      header.addEventListener('click', () => {
        const body = header.nextElementSibling;
        const arrow = header.querySelector('.module-arrow');
        body.classList.toggle('hidden');
        arrow.classList.toggle('rotate-90');
      });
    });

    // Lesson clicks
    content.querySelectorAll('.lesson-item').forEach((item) => {
      item.addEventListener('click', () => {
        const lessonId = item.dataset.lessonId;
        let lesson = null;
        for (const m of modules) {
          for (const l of (m.lessons || [])) {
            if (l.id === lessonId) { lesson = l; break; }
          }
          if (lesson) break;
        }
        if (!lesson) return;

        const isCompleted = completedLessons.has(lesson.id);
        const submission = submissionsMap[lesson.id] || null;

        openLessonModal(
          lesson,
          user.id,
          isCompleted,
          submission,
          toggleProgress,
          submitAssignment
        );
      });
    });
  };

  loadCourse();

  return () => { mounted = false; };
}
