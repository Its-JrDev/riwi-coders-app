import { authStore } from '../store/authStore.js';
import { api } from '../utils/api.js';
import { showToast } from '../components/toast.js';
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
    <div class="course-page">
      <header class="course-page__header">
        <button id="backBtn" class="course-page__back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
          Volver
        </button>
        <button id="logoutBtnCourse" class="dashboard-header__logout">Cerrar sesión</button>
      </header>

      <div id="courseContent" class="course-content">
        <div class="course-content__loading">Cargando curso...</div>
      </div>
    </div>
  `;

  const backBtn = container.querySelector('#backBtn');
  backBtn.addEventListener('click', () => navigate('coder'));

  const logoutBtn = container.querySelector('#logoutBtnCourse');
  logoutBtn.addEventListener('click', () => {
    authStore.logout();
    navigate('login');
  });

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
      content.innerHTML = '<p class="course-content__error">Error al cargar el curso.</p>';
    }
  };

  const toggleProgress = async (lessonId, completed) => {
    try {
      await api.toggleProgress(user.id, lessonId, completed);
      showToast(completed ? 'Completado' : 'Progreso actualizado', 'success');
      await loadCourse();
    } catch {
      showToast('Error al actualizar progreso', 'error');
    }
  };

  const submitAssignment = async (lessonId, contentText) => {
    try {
      await api.submitAssignment(user.id, lessonId, contentText);
      showToast('Entrega enviada', 'success');
      await loadCourse();
    } catch {
      showToast('Error al enviar entrega', 'error');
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

    const courseTypeIcon = (type) => {
      if (type === 'video') return '🎬';
      if (type === 'reading') return '📖';
      if (type === 'assignment') return '📝';
      return '📄';
    };

    const modulesHTML = [...modules]
      .sort((a, b) => a.order - b.order)
      .map(
        (mod, idx) => `
          <div class="course-module">
            <div class="course-module__header ${idx === 0 ? 'course-module__header--open' : ''}">
              <span class="course-module__icon">${idx === 0 ? '▼' : '▶'}</span>
              <h3 class="course-module__title">${mod.name}</h3>
              <span class="course-module__count">${mod.lessons?.length || 0} lecciones</span>
            </div>
            <div class="course-module__body ${idx === 0 ? 'course-module__body--open' : ''}">
              ${(mod.lessons || [])
                .map((lesson) => {
                  const isCompleted = completedLessons.has(lesson.id);
                  const sub = submissionsMap[lesson.id];
                  const hasGrade = sub?.grade != null;
                  return `
                    <div class="lesson-item ${isCompleted ? 'lesson-item--completed' : ''}" data-lesson-id="${lesson.id}">
                      <span class="lesson-item__icon">${courseTypeIcon(lesson.type)}</span>
                      <div class="lesson-item__info">
                        <span class="lesson-item__title">${lesson.title}</span>
                        <span class="lesson-item__meta">${lesson.type} · ${lesson.duration}</span>
                      </div>
                      <div class="lesson-item__status">
                        ${isCompleted ? '<span class="lesson-item__badge lesson-item__badge--done">✓</span>' : ''}
                        ${hasGrade ? `<span class="lesson-item__badge lesson-item__badge--grade">${sub.grade}</span>` : ''}
                        ${sub && !hasGrade ? '<span class="lesson-item__badge lesson-item__badge--pending">⏳</span>' : ''}
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
      )
      .join('');

    const gradesHTML = (course.submissions || [])
      .filter((s) => s.grade != null)
      .map((s) => {
        let lessonTitle = '';
        for (const m of modules) {
          const l = (m.lessons || []).find((l) => l.id === s.lessonId);
          if (l) { lessonTitle = l.title; break; }
        }
        return `
          <tr>
            <td class="dashboard-table__cell">${lessonTitle}</td>
            <td class="dashboard-table__cell"><span class="dashboard-table__status dashboard-table__status--active">${s.grade}/100</span></td>
            <td class="dashboard-table__cell">${s.feedback || '-'}</td>
          </tr>
        `;
      })
      .join('');

    content.innerHTML = `
      <div class="course-hero" style="border-left-color: ${course.color}">
        <div>
          <h1 class="course-hero__title">${course.name}</h1>
          <p class="course-hero__instructor">Instructor: ${course.instructor}</p>
          <p class="course-hero__desc">${course.description}</p>
        </div>
      </div>

      <div class="course-progress">
        <div class="course-progress__info">
          <span class="course-progress__text">${completedCount} de ${totalLessons} lecciones completadas</span>
          <span class="course-progress__pct">${progressPct}%</span>
        </div>
        <div class="course-progress__bar">
          <div class="course-progress__fill" style="width: ${progressPct}%"></div>
        </div>
      </div>

      <h2 class="course-section__title">Contenido del curso</h2>
      <div class="course-modules">
        ${modulesHTML}
      </div>

      ${gradesHTML ? `
        <h2 class="course-section__title">Calificaciones</h2>
        <div class="dashboard-card">
          <div class="dashboard-table">
            <table class="dashboard-table__element">
              <thead class="dashboard-table__head">
                <tr>
                  <th class="dashboard-table__header-cell">Lección</th>
                  <th class="dashboard-table__header-cell">Nota</th>
                  <th class="dashboard-table__header-cell">Feedback</th>
                </tr>
              </thead>
              <tbody>${gradesHTML}</tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;

    const moduleHeaders = content.querySelectorAll('.course-module__header');
    moduleHeaders.forEach((header) => {
      header.addEventListener('click', () => {
        const body = header.nextElementSibling;
        const icon = header.querySelector('.course-module__icon');
        const isOpen = body.classList.contains('course-module__body--open');
        body.classList.toggle('course-module__body--open');
        header.classList.toggle('course-module__header--open');
        icon.textContent = isOpen ? '▶' : '▼';
      });
    });

    const lessonItems = content.querySelectorAll('.lesson-item');
    lessonItems.forEach((item) => {
      item.addEventListener('click', () => {
        const lessonId = item.dataset.lessonId;
        let lesson = null;
        let modIdx = -1;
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
