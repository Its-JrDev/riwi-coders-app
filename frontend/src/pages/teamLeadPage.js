import { authStore } from '../store/authStore.js';
import { api } from '../utils/api.js';
import { icons } from '../utils/icons.js';
import { showToast } from '../utils/toast.js';
import { navigate } from '../router.js';

let summaryCache = null;

export function mountDashboard(container) {
  if (!authStore.isLogged()) {
    navigate('login');
    return;
  }

  const user = authStore.getUser();

  container.innerHTML = `
    <div class="py-8">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-semibold text-zinc-100">Analytics</h1>
          <p class="text-sm text-zinc-500 mt-1">Welcome back, ${user.name}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-bg-secondary border border-border rounded-xl p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Team Velocity</h2>
            <span class="text-xs text-zinc-500">Last 4 weeks</span>
          </div>
          <div id="velocity-chart" class="flex items-center justify-center py-8">
            <div class="w-5 h-5 border-2 border-info border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>

        <div class="bg-bg-secondary border border-border rounded-xl p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Review Queue</h2>
            <span id="review-count" class="px-2 py-0.5 rounded-full bg-bg-elevated text-xs text-zinc-400">0</span>
          </div>
          <div id="review-queue" class="flex items-center justify-center py-8">
            <div class="w-5 h-5 border-2 border-info border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>

        <div class="bg-bg-secondary border border-border rounded-xl p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Active Blockers</h2>
            <span id="blocker-count" class="px-2 py-0.5 rounded-full bg-bg-elevated text-xs text-zinc-400">0</span>
          </div>
          <div id="blockers-queue" class="flex items-center justify-center py-8">
            <p class="text-xs text-zinc-500">No blockers reported</p>
          </div>
        </div>
      </div>

      <div class="bg-bg-secondary border border-border rounded-xl overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 class="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Coders</h2>
          <button id="add-coder-btn" class="px-3 py-1.5 rounded-lg bg-info text-white text-xs font-medium hover:brightness-110 transition-all">+ Add Coder</button>
        </div>
        <div id="coders-table" class="overflow-x-auto">
          <div class="flex items-center justify-center py-8">
            <div class="w-5 h-5 border-2 border-info border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  const velocityChart = document.getElementById('velocity-chart');
  const reviewQueue = document.getElementById('review-queue');
  const blockersQueue = document.getElementById('blockers-queue');
  const codersTable = document.getElementById('coders-table');
  const reviewCount = document.getElementById('review-count');
  const blockerCount = document.getElementById('blocker-count');

  const load = async () => {
    try {
      const data = await api.getAnalytics();
      summaryCache = data;
      renderVelocity(data);
      renderReviews(data);
      renderBlockers(data);
      renderCoders(data);
    } catch {
      velocityChart.innerHTML = '<p class="text-xs text-danger">Failed to load</p>';
      reviewQueue.innerHTML = '<p class="text-xs text-danger">Failed to load</p>';
      codersTable.innerHTML = '<p class="text-xs text-danger py-8 text-center">Failed to load coders</p>';
    }
  };

  const renderVelocity = (data) => {
    const weeks = {};
    const now = new Date();
    for (let i = 0; i < 4; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - d.getDay() - i * 7);
      const key = `${d.getFullYear()}-W${String(Math.ceil((d.getDate() + 1 + new Date(d.getFullYear(), 0, 1).getDay()) / 7)).padStart(2, '0')}`;
      weeks[key] = 0;
    }

    for (const p of (data.progress || [])) {
      if (!p.completedAt || !p.completed) continue;
      const d = new Date(p.completedAt);
      const key = `${d.getFullYear()}-W${String(Math.ceil((d.getDate() + 1 + new Date(d.getFullYear(), 0, 1).getDay()) / 7)).padStart(2, '0')}`;
      if (weeks[key] !== undefined) weeks[key]++;
    }

    const entries = Object.entries(weeks);
    const maxVal = Math.max(...entries.map(([, v]) => v), 1);

    velocityChart.innerHTML = `
      <div class="flex items-end gap-3 h-32 w-full">
        ${entries.map(([week, count]) => {
          const h = Math.max((count / maxVal) * 100, 4);
          return `
            <div class="flex-1 flex flex-col items-center gap-1.5">
              <span class="text-[11px] font-medium text-zinc-400">${count}</span>
              <div class="w-full bg-info/20 rounded-sm overflow-hidden" style="height: 100px">
                <div class="w-full bg-info rounded-sm transition-all" style="height: ${h}%"></div>
              </div>
              <span class="text-[10px] text-zinc-600">${week.slice(-2)}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  };

  const renderReviews = (data) => {
    const pending = (data.submissions || []).filter(s => s.grade == null);
    reviewCount.textContent = pending.length;

    if (!pending.length) {
      reviewQueue.innerHTML = '<p class="text-xs text-zinc-500 text-center py-4">No pending reviews</p>';
      return;
    }

    reviewQueue.innerHTML = `<div class="space-y-2">${pending.slice(0, 5).map(s => {
      const coder = (data.coders || []).find(c => c.id === s.coderId);
      return `
        <div class="flex items-center gap-2 text-sm">
          <span class="w-1.5 h-1.5 rounded-full bg-warning flex-shrink-0"></span>
          <span class="text-zinc-300 truncate">${coder?.name || 'Unknown'}</span>
          <span class="text-zinc-500 truncate flex-1">${s.lessonTitle || s.lessonId}</span>
          <span class="text-[11px] text-zinc-600 flex-shrink-0">${new Date(s.submittedAt).toLocaleDateString()}</span>
        </div>
      `;
    }).join('')}</div>`;
  };

  const renderBlockers = (data) => {
    blockerCount.textContent = '0';
    blockersQueue.innerHTML = '<p class="text-xs text-zinc-500 text-center py-4">No blockers reported</p>';
  };

  const renderCoders = (data) => {
    const coders = data.coders || [];
    if (!coders.length) {
      codersTable.innerHTML = '<p class="text-xs text-zinc-500 text-center py-8">No coders found</p>';
      return;
    }

    codersTable.innerHTML = `
      <table class="w-full">
        <thead>
          <tr class="border-b border-border bg-bg-card">
            <th class="py-3 px-4 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Name</th>
            <th class="py-3 px-4 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Email</th>
            <th class="py-3 px-4 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Age</th>
            <th class="py-3 px-4 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status</th>
            <th class="py-3 px-4 text-right text-xs font-semibold text-zinc-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${coders.map(c => `
            <tr class="border-b border-border last:border-0 hover:bg-bg-card/50 transition-colors">
              <td class="py-3 px-4 text-sm text-zinc-300">${c.name}</td>
              <td class="py-3 px-4 text-sm text-zinc-500">${c.email}</td>
              <td class="py-3 px-4 text-sm text-zinc-500">${c.age}</td>
              <td class="py-3 px-4">
                <span class="inline-flex items-center gap-1.5 text-xs ${c.status ? 'text-success' : 'text-danger'}">
                  <span class="w-1.5 h-1.5 rounded-full ${c.status ? 'bg-success' : 'bg-danger'}"></span>
                  ${c.status ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td class="py-3 px-4 text-right">
                <button class="edit-coder px-2 py-1 rounded text-xs text-zinc-400 hover:text-zinc-100 hover:bg-bg-card transition-colors" data-id="${c.id}">${icons.fileText} Edit</button>
                <button class="delete-coder px-2 py-1 rounded text-xs text-danger hover:bg-danger/10 transition-colors" data-id="${c.id}">${icons.alertOctagon} Delete</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    codersTable.querySelectorAll('.edit-coder').forEach(btn => {
      btn.addEventListener('click', () => editCoder(btn.dataset.id, data));
    });
    codersTable.querySelectorAll('.delete-coder').forEach(btn => {
      btn.addEventListener('click', () => deleteCoder(btn.dataset.id));
    });
  };

  const editCoder = async (id, data) => {
    const coder = data.coders.find(c => c.id === id);
    if (!coder) return;

    const name = prompt('Name:', coder.name);
    if (!name) return;
    const email = prompt('Email:', coder.email);
    if (!email) return;
    const age = prompt('Age:', String(coder.age));
    if (!age) return;
    const status = confirm('Click OK for Active, Cancel for Inactive');

    try {
      await api.updateCoder(id, { name, email, age: parseInt(age), status });
      showToast('Coder updated', 'success');
      load();
    } catch {
      showToast('Failed to update coder', 'error');
    }
  };

  const deleteCoder = async (id) => {
    if (!confirm('Delete this coder?')) return;
    try {
      await api.deleteCoder(id);
      showToast('Coder deleted', 'success');
      load();
    } catch {
      showToast('Failed to delete coder', 'error');
    }
  };

  document.getElementById('add-coder-btn')?.addEventListener('click', () => {
    showToast('Add coder feature coming soon', 'info');
  });

  load();
}

export function unmountDashboard() {
}
