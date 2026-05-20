import { createModal, closeModal } from './modal.js';
import { icons } from '../utils/icons.js';

const TYPE_ICONS = {
  video: icons.play,
  reading: icons.fileText,
  assignment: icons.terminal,
};

export function openLessonModal(lesson, coderId, isCompleted, submission, onToggle, onSubmit) {
  const icon = TYPE_ICONS[lesson.type] || icons.fileText;

  const gradeInfo = submission?.grade != null
    ? `<div class="px-6 py-4 border-t border-border bg-bg-card">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 rounded-full bg-info/10 text-info text-sm font-medium">${submission.grade}/100</span>
          ${submission.feedback ? `<span class="text-xs text-zinc-500">— ${submission.feedback}</span>` : ''}
        </div>
      </div>`
    : '';

  let contentHTML = '';

  if (lesson.type === 'video') {
    contentHTML = `<div class="px-6 py-4">
      <div class="aspect-video rounded-lg overflow-hidden bg-black">
        <iframe src="${lesson.content}" class="w-full h-full" frameborder="0" allowfullscreen></iframe>
      </div>
    </div>`;
  } else {
    contentHTML = `<div class="px-6 py-4 text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap font-mono">${lesson.content}</div>`;
  }

  const overlay = createModal(`
    <div class="flex items-center gap-3 px-6 pt-5 pb-3 border-b border-border">
      <span class="text-info w-5 h-5 flex items-center justify-center">${icon}</span>
      <div class="flex-1 min-w-0">
        <h3 class="text-base font-semibold text-zinc-100 truncate">${lesson.title}</h3>
        <span class="text-xs text-zinc-500">${lesson.duration}</span>
      </div>
    </div>

    ${contentHTML}

    ${lesson.type === 'assignment' ? `
      <div class="px-6 py-4 border-t border-border">
        <h4 class="text-sm font-semibold text-zinc-300 mb-3">Submission</h4>
        ${submission ? '<div class="flex items-center gap-2 mb-3 text-xs text-success"><span class="w-1.5 h-1.5 rounded-full bg-success"></span>Submitted</div>' : ''}
        <textarea id="submitContent" class="w-full px-3 py-2 rounded-lg bg-bg-primary border border-border text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-info transition-colors resize-none font-mono" rows="4" placeholder="Paste your submission link or text...">${submission?.content || ''}</textarea>
        <button id="submitBtn" class="mt-3 px-4 py-2 rounded-lg bg-info text-white text-sm font-medium hover:brightness-110 transition-all">${submission ? 'Update submission' : 'Submit'}</button>
      </div>
      ${gradeInfo}
    ` : ''}

    ${lesson.type !== 'assignment' ? `
      <div class="px-6 py-4 border-t border-border flex justify-end">
        <button id="toggleProgressBtn" class="px-4 py-2 rounded-lg text-sm font-medium transition-all ${isCompleted ? 'border border-border text-zinc-400 hover:bg-bg-card' : 'bg-info text-white hover:brightness-110'}">
          ${isCompleted ? '✓ Completed' : 'Mark as completed'}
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
