import { renderContributionGraph } from './contributionGraph.js';

export function renderCourseCard(course, submissionDates = []) {
  const progress = course.progress || 0;
  const color = course.color || '#6366f1';
  const instructorInitials = course.instructor?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'TL';

  return `
    <div class="course-card group cursor-pointer bg-bg-secondary border border-border rounded-xl overflow-hidden hover:border-zinc-600 transition-all">
      <div class="h-28 relative flex items-end p-4 overflow-hidden" style="background: linear-gradient(135deg, ${color}44 0%, ${color}22 100%)">
        <div class="absolute inset-0 opacity-15" style="background-image: radial-gradient(circle at 25% 25%, ${color} 1px, transparent 1px), radial-gradient(circle at 75% 75%, ${color} 1px, transparent 1px); background-size: 24px 24px;"></div>
        <h3 class="relative text-sm font-semibold text-white drop-shadow-sm">${course.name}</h3>
      </div>
      <div class="p-4">
        <div class="flex items-center gap-2 mb-3">
          <div class="w-6 h-6 rounded-full bg-bg-elevated flex items-center justify-center text-[11px] font-semibold text-zinc-400 flex-shrink-0">${instructorInitials}</div>
          <span class="text-sm text-zinc-400">${course.instructor}</span>
        </div>

        <div class="flex items-end justify-between">
          <div class="flex-1 mr-3">
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs text-zinc-500">Progress</span>
              <span class="text-xs font-medium text-zinc-400">${Math.round(progress)}%</span>
            </div>
            <div class="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500" style="width: ${progress}%; background-color: ${color}"></div>
            </div>
          </div>
          ${renderContributionGraph(submissionDates)}
        </div>
      </div>
    </div>
  `;
}
