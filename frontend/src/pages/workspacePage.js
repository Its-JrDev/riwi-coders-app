import { authStore } from '../store/authStore.js';
import { api } from '../utils/api.js';
import { navigate } from '../router.js';
import { icons } from '../utils/icons.js';
import { showToast } from '../utils/toast.js';

export function mountWorkspace(container, params) {
  if (!authStore.isLogged()) {
    navigate('login');
    return;
  }

  const user = authStore.getUser();
  const courseId = params.courseId;
  const lessonId = params.lessonId;

  if (!courseId || !lessonId) {
    navigate('coder');
    return;
  }

  container.innerHTML = `
    <div class="py-6">
      <button id="workspace-back" class="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-6">
        ${icons.chevronRight}
        <span>Back to backlog</span>
      </button>

      <div id="workspace-content">
        <div class="flex items-center justify-center py-16">
          <div class="w-6 h-6 border-2 border-info border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('workspace-back')?.addEventListener('click', () => navigate(`backlog?id=${courseId}`));

  let mounted = true;
  const content = document.getElementById('workspace-content');

  const load = async () => {
    if (!mounted) return;
    try {
      const course = await api.getCourse(courseId, user.id);
      if (!mounted) return;

      let lesson = null;
      let moduleName = '';
      for (const m of (course.modules || [])) {
        const found = (m.lessons || []).find(l => l.id === lessonId);
        if (found) { lesson = found; moduleName = m.name; break; }
      }
      if (!lesson) { content.innerHTML = '<p class="text-sm text-danger text-center py-16">Lesson not found.</p>'; return; }

      const completedLessons = new Set(
        (course.progress || []).filter(p => p.completed).map(p => p.lessonId)
      );
      const isCompleted = completedLessons.has(lesson.id);
      const submission = (course.submissions || []).find(s => s.lessonId === lesson.id) || null;

      renderWorkspace(lesson, moduleName, isCompleted, submission);
    } catch {
      if (!mounted) return;
      content.innerHTML = '<p class="text-sm text-danger text-center py-16">Failed to load workspace.</p>';
    }
  };

  const renderWorkspace = (lesson, moduleName, isCompleted, submission) => {
    const isAssignment = lesson.type === 'assignment';
    const canSubmit = isAssignment;

    content.innerHTML = `
      <div class="flex gap-6">
        <div class="flex-[3] min-w-0">
          <div class="bg-bg-secondary border border-border rounded-xl overflow-hidden">
            <div class="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <p class="text-xs text-zinc-500">${moduleName}</p>
                <h2 class="text-lg font-semibold text-zinc-100 mt-0.5">${lesson.title}</h2>
              </div>
              <button id="report-blocker" class="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-danger/30 text-danger text-xs font-medium hover:bg-danger/10 transition-all">
                ${icons.alertOctagon}
                Report Blocker
              </button>
            </div>

            <div class="px-6 py-5 text-sm text-zinc-300 leading-relaxed">
              ${renderContent(lesson)}
            </div>

            ${!isAssignment ? `
              <div class="px-6 py-4 border-t border-border flex items-center justify-between">
                <span class="text-xs text-zinc-500">${lesson.type === 'video' ? 'Watched' : 'Read'}</span>
                <button id="toggle-progress" class="px-4 py-2 rounded-lg text-sm font-medium transition-all ${isCompleted ? 'border border-border text-zinc-400 hover:bg-bg-card' : 'bg-info text-white hover:brightness-110'}">
                  ${isCompleted ? '✓ Completed' : 'Mark as completed'}
                </button>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="flex-[2] min-w-0 flex flex-col gap-4">
          ${canSubmit ? `
            <div class="bg-bg-secondary border border-border rounded-xl p-5">
              <h3 class="text-sm font-semibold text-zinc-300 mb-4">Submit Work</h3>
              <div class="flex flex-col gap-3">
                <div>
                  <label class="text-xs text-zinc-500 mb-1 block">Repository URL</label>
                  <input id="submission-url" type="url" class="w-full px-3 py-2 rounded-lg bg-bg-primary border border-border text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-info transition-colors font-mono" placeholder="https://github.com/username/repo" value="${submission?.content || ''}" />
                </div>
                <div>
                  <label class="text-xs text-zinc-500 mb-1 block">Branch</label>
                  <input id="submission-branch" type="text" class="w-full px-3 py-2 rounded-lg bg-bg-primary border border-border text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-info transition-colors font-mono" placeholder="main" value="${submission?.branch || 'main'}" />
                </div>
                <button id="submit-assignment" class="px-4 py-2 rounded-lg bg-info text-white text-sm font-medium hover:brightness-110 transition-all ${submission ? '' : ''}">
                  ${submission ? 'Update submission' : 'Submit'}
                </button>
                ${submission ? `
                  <div class="flex items-center gap-2 text-xs text-success">
                    <span class="w-1.5 h-1.5 rounded-full bg-success"></span>
                    Submitted ${new Date(submission.submittedAt).toLocaleDateString()}
                  </div>
                ` : ''}
              </div>
            </div>
          ` : ''}

          ${submission?.grade != null ? `
            <div class="bg-bg-secondary border border-border rounded-xl p-5">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm font-semibold text-zinc-300">Grade</h3>
                <span class="px-3 py-1 rounded-full bg-info/10 text-info text-sm font-medium">${submission.grade}/100</span>
              </div>
              ${submission.feedback ? `<p class="text-sm text-zinc-400">${submission.feedback}</p>` : ''}
            </div>
          ` : ''}

          <div class="bg-bg-secondary border border-border rounded-xl overflow-hidden">
            <div class="px-5 py-4 border-b border-border">
              <h3 class="text-sm font-semibold text-zinc-300">Review</h3>
            </div>
            <div class="px-5 py-3 max-h-80 overflow-y-auto scrollbar-thin">
              ${renderComments(submission)}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('report-blocker')?.addEventListener('click', () => {
      showToast('Blocker reported. Your team lead has been notified.', 'warning');
    });

    const toggleBtn = document.getElementById('toggle-progress');
    toggleBtn?.addEventListener('click', async () => {
      try {
        await api.toggleProgress(user.id, lesson.id, !isCompleted);
        showToast(!isCompleted ? 'Completed' : 'Unmarked', 'success');
        await load();
      } catch { showToast('Failed to update progress', 'error'); }
    });

    const submitBtn = document.getElementById('submit-assignment');
    submitBtn?.addEventListener('click', async () => {
      const url = document.getElementById('submission-url')?.value.trim();
      if (!url) { showToast('Please enter a URL', 'error'); return; }
      if (!/^https?:\/\/.+/.test(url)) { showToast('Please enter a valid URL (https://...)', 'error'); return; }
      const branch = document.getElementById('submission-branch')?.value.trim() || 'main';
      try {
        await api.submitAssignment(user.id, lesson.id, url, branch);
        showToast('Submitted successfully', 'success');
        await load();
      } catch { showToast('Failed to submit', 'error'); }
    });
  };

  const renderContent = (lesson) => {
    if (lesson.type === 'video') {
      return `<div class="aspect-video rounded-lg overflow-hidden bg-black -mx-2 -mt-2 mb-4">
        <iframe src="${lesson.content}" class="w-full h-full" frameborder="0" allowfullscreen></iframe>
      </div>`;
    }
    const codeBlockRe = /```(\w*)\n([\s\S]*?)```/g;
    let html = lesson.content || '';
    const codeBlocks = [];
    let match;
    while ((match = codeBlockRe.exec(html)) !== null) {
      const lang = match[1] || '';
      const code = match[2].replace(/</g, '&lt;').replace(/>/g, '&gt;');
      codeBlocks.push({ full: match[0], replacement: `<pre class="bg-bg-primary border border-border rounded-lg p-4 my-3 overflow-x-auto"><code class="text-sm font-mono text-zinc-200 leading-relaxed">${code}</code></pre>` });
    }
    for (const cb of codeBlocks) {
      html = html.replace(cb.full, cb.replacement);
    }
    html = html.replace(/\n\n/g, '</p><p class="mb-3">');
    html = html.replace(/\n/g, '<br />');
    return `<p class="mb-3">${html}</p>`;
  };

  const renderComments = (submission) => {
    if (!submission?.comments?.length) {
      return '<p class="text-sm text-zinc-500 text-center py-6">No review comments yet.</p>';
    }
    return submission.comments.map(c => {
      const isLead = c.role === 'team-lead';
      return `
        <div class="flex gap-3 py-3 ${isLead ? '' : 'flex-row-reverse'}">
          <div class="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold flex-shrink-0 ${isLead ? 'bg-info/20 text-info' : 'bg-bg-elevated text-zinc-400'}">
            ${c.author.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div class="flex-1 min-w-0 ${isLead ? '' : 'text-right'}">
            <div class="flex items-center gap-2 ${isLead ? '' : 'justify-end'} mb-1">
              <span class="text-xs font-medium text-zinc-300">${c.author}</span>
              <span class="text-[11px] text-zinc-600">${new Date(c.createdAt).toLocaleDateString()}</span>
            </div>
            <p class="text-sm text-zinc-400 bg-bg-card rounded-lg px-3 py-2 inline-block max-w-[85%] text-left">${c.text}</p>
          </div>
        </div>
      `;
    }).join('');
  };

  load();
  return () => { mounted = false; };
}
