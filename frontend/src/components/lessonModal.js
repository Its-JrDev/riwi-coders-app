import { createModal, closeModal } from './modal.js';

const TYPE_ICONS = {
  video: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
  reading: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  assignment: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
};

export function openLessonModal(lesson, coderId, isCompleted, submission, onToggle, onSubmit) {
  const icon = TYPE_ICONS[lesson.type] || '';

  const gradeInfo = submission?.grade != null
    ? `<div class="lesson-modal__grade">
        <span class="lesson-modal__grade-badge">Calificación: ${submission.grade}/100</span>
        ${submission.feedback ? `<p class="lesson-modal__feedback">${submission.feedback}</p>` : ''}
      </div>`
    : '';

  let contentHTML = '';

  if (lesson.type === 'video') {
    contentHTML = `<div class="lesson-modal__video">
      <iframe src="${lesson.content}" frameborder="0" allowfullscreen></iframe>
    </div>`;
  } else {
    contentHTML = `<div class="lesson-modal__text"><p>${lesson.content}</p></div>`;
  }

  const overlay = createModal(`
    <div class="lesson-modal__header">
      <span class="lesson-modal__type-icon">${icon}</span>
      <div>
        <h3 class="lesson-modal__title">${lesson.title}</h3>
        <span class="lesson-modal__duration">${lesson.duration}</span>
      </div>
    </div>

    ${contentHTML}

    ${lesson.type === 'assignment' ? `
      <div class="lesson-modal__submit">
        <h4>Entrega</h4>
        ${submission ? '<p class="lesson-modal__submitted">✓ Entregado</p>' : ''}
        <textarea id="submitContent" class="lesson-modal__textarea" placeholder="Pega el enlace o texto de tu entrega...">${submission?.content || ''}</textarea>
        <button id="submitBtn" class="lesson-modal__btn lesson-modal__btn--primary">${submission ? 'Actualizar entrega' : 'Entregar'}</button>
      </div>
      ${gradeInfo}
    ` : ''}

    ${lesson.type !== 'assignment' ? `
      <div class="lesson-modal__actions">
        <button id="toggleProgressBtn" class="lesson-modal__btn ${isCompleted ? 'lesson-modal__btn--outline' : 'lesson-modal__btn--primary'}">
          ${isCompleted ? '✓ Completado' : 'Marcar como completado'}
        </button>
      </div>
    ` : ''}
  `);

  const toggleBtn = overlay.querySelector('#toggleProgressBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', async () => {
      const newState = !isCompleted;
      await onToggle(lesson.id, newState);
      closeModal(overlay);
    });
  }

  const submitBtn = overlay.querySelector('#submitBtn');
  if (submitBtn) {
    submitBtn.addEventListener('click', async () => {
      const content = overlay.querySelector('#submitContent').value.trim();
      if (!content) return;
      await onSubmit(lesson.id, content);
      closeModal(overlay);
    });
  }

  return overlay;
}
