import { icons } from '../utils/icons.js';
import { authStore } from '../store/authStore.js';
import { navigate, setRenderTarget } from '../router.js';
import { api } from '../utils/api.js';

let shellContent = null;
let isMounted = false;
let dropdownItems = [];
let highlightedIndex = -1;
let coursesCache = [];

function headerHTML() {
  const user = authStore.getUser();
  const initials = user?.name ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '??';
  const isCoder = user?.role === 'coder';
  const dashboardTarget = isCoder ? 'coder' : 'dashboard';

  const fallback = isCoder ? 'coder' : 'dashboard';
  const navLinks = [
    { id: 'nav-dashboard', label: 'Dashboard', action: dashboardTarget, icon: icons.layoutDashboard },
    { id: 'nav-backlog', label: 'Backlog', action: fallback, icon: icons.kanban },
    { id: 'nav-standup', label: 'Standup', action: fallback, icon: icons.bookOpen },
    { id: 'nav-roster', label: 'Roster', action: fallback, icon: icons.users },
  ];

  return `
    <header class="h-14 bg-bg-secondary border-b border-border flex items-center px-4 gap-3 flex-shrink-0">
      <button id="shell-logo" class="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-bg-card transition-colors flex-shrink-0" title="Riwi Coders">
        ${icons.logo}
      </button>

      <nav class="hidden md:flex items-center gap-1">
        ${navLinks.map(link => `
          <button id="${link.id}" class="nav-btn px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-100 hover:bg-bg-card transition-colors">${link.label}</button>
        `).join('')}
      </nav>

      <div class="flex-1"></div>

      <div id="search-wrapper" class="relative max-w-xs w-full">
        <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-primary border border-border text-sm text-zinc-500 cursor-text transition-colors focus-within:border-info">
          ${icons.search}
          <input id="nav-search" type="text" placeholder="Search or navigate..." class="flex-1 bg-transparent border-none outline-none text-sm text-zinc-100 placeholder-zinc-500 font-sans min-w-0" autocomplete="off" />
          <kbd class="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-border text-[11px] text-zinc-600 font-mono flex-shrink-0">${icons.command}K</kbd>
        </div>
        <div id="search-dropdown" class="absolute top-full left-0 right-0 mt-1 bg-bg-secondary border border-border rounded-xl shadow-2xl overflow-hidden hidden z-50"></div>
      </div>

      <div class="relative flex-shrink-0" id="user-menu-wrapper">
        <button id="shell-user" class="w-8 h-8 flex items-center justify-center rounded-full bg-bg-elevated text-xs font-semibold text-zinc-300 hover:bg-info hover:text-white transition-colors" title="${user?.name || 'User'}">
          ${initials}
        </button>
        <div id="user-dropdown" class="absolute right-0 top-full mt-1.5 w-48 bg-bg-secondary border border-border rounded-xl shadow-2xl overflow-hidden hidden z-50">
          <div class="px-4 py-3 border-b border-border">
            <p class="text-sm font-medium text-zinc-100 truncate">${user?.name || 'User'}</p>
            <p class="text-xs text-zinc-500 truncate">${user?.email || ''}</p>
          </div>
          <button id="user-menu-logout" class="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-400 hover:text-zinc-100 hover:bg-bg-card transition-colors text-left">
            <span class="w-4 flex items-center justify-center">${icons.logOut}</span>
            <span>Log out</span>
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderDropdown(filter = '') {
  const q = filter.toLowerCase().trim();
  const dropdown = document.getElementById('search-dropdown');
  if (!dropdown) return;

  const views = [
    { label: 'Dashboard', action: 'coder', icon: icons.layoutDashboard },
      { label: 'Backlog', action: coursesCache[0] ? `backlog?id=${coursesCache[0].id}` : 'coder', icon: icons.kanban },
      { label: 'Standup', action: coursesCache[0] ? `backlog?id=${coursesCache[0].id}` : 'coder', icon: icons.bookOpen },
      { label: 'Roster', action: 'coder', icon: icons.users },
  ];

  const user = authStore.getUser();
  if (user?.role === 'lead') {
    views[0].action = 'dashboard';
  }

  const filteredViews = views.filter(v => !q || v.label.toLowerCase().includes(q));
  const filteredCourses = coursesCache.filter(c => !q || c.name.toLowerCase().includes(q));

  dropdownItems = [];

  let html = '';
  if (filteredViews.length) {
    html += '<div class="px-4 pt-3 pb-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Views</div>';
    filteredViews.forEach(v => {
      const idx = dropdownItems.length;
      dropdownItems.push({ action: v.action, label: v.label });
      html += `<button class="cmd-item w-full flex items-center gap-3 px-4 py-2 text-sm text-left transition-colors" data-index="${idx}">
        <span class="text-zinc-500 w-4 flex items-center justify-center">${v.icon}</span>
        <span class="text-zinc-300">${v.label}</span>
      </button>`;
    });
  }

  if (filteredCourses.length) {
    html += '<div class="px-4 pt-2 pb-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider border-t border-border mt-1">Courses</div>';
    filteredCourses.forEach(c => {
      const idx = dropdownItems.length;
      dropdownItems.push({ action: `backlog?id=${c.id}`, label: c.name });
      html += `<button class="cmd-item w-full flex items-center gap-3 px-4 py-2 text-sm text-left transition-colors" data-index="${idx}">
        <span class="text-zinc-500 w-4 flex items-center justify-center">${icons.bookOpen}</span>
        <span class="text-zinc-300">${c.name}</span>
      </button>`;
    });
  }

  if (!filteredViews.length && !filteredCourses.length) {
    html = '<div class="px-4 py-6 text-sm text-zinc-500 text-center">No results found.</div>';
  }

  dropdown.innerHTML = html;
  highlightedIndex = -1;

  dropdown.querySelectorAll('.cmd-item').forEach(item => {
    item.addEventListener('click', () => {
      const idx = parseInt(item.dataset.index);
      executeItem(idx);
    });
    item.addEventListener('mouseenter', () => {
      setHighlighted(parseInt(item.dataset.index));
    });
  });

  dropdown.classList.remove('hidden');
}

function setHighlighted(idx) {
  dropdownItems.forEach((_, i) => {
    const el = document.querySelector(`.cmd-item[data-index="${i}"]`);
    if (el) {
      el.classList.toggle('bg-bg-card', i === idx);
      el.classList.toggle('text-zinc-100', i === idx);
    }
  });
  highlightedIndex = idx;
}

function executeItem(idx) {
  const item = dropdownItems[idx];
  if (!item) return;
  closeDropdown();
  if (item.action === 'log-out') {
    authStore.logout();
    unmountShell();
    navigate('login');
  } else {
    navigate(item.action);
  }
}

function closeDropdown() {
  const dropdown = document.getElementById('search-dropdown');
  const input = document.getElementById('nav-search');
  if (dropdown) dropdown.classList.add('hidden');
  if (input) input.value = '';
  highlightedIndex = -1;
}

function handleSearchKeydown(e) {
  const dropdown = document.getElementById('search-dropdown');
  if (!dropdown) return;

  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      if (!dropdown.classList.contains('hidden')) {
        const next = highlightedIndex < dropdownItems.length - 1 ? highlightedIndex + 1 : 0;
        setHighlighted(next);
      }
      break;
    case 'ArrowUp':
      e.preventDefault();
      if (!dropdown.classList.contains('hidden')) {
        const prev = highlightedIndex > 0 ? highlightedIndex - 1 : dropdownItems.length - 1;
        setHighlighted(prev);
      }
      break;
    case 'Enter':
      e.preventDefault();
      if (!dropdown.classList.contains('hidden') && highlightedIndex >= 0) {
        executeItem(highlightedIndex);
      }
      break;
    case 'Escape':
      e.preventDefault();
      closeDropdown();
      document.getElementById('nav-search')?.blur();
      break;
  }
}

function highlightActiveNav() {
  const hash = window.location.hash.slice(1) || 'coder';
  const map = {
    coder: 'nav-dashboard',
    dashboard: 'nav-dashboard',
    backlog: 'nav-backlog',
    course: 'nav-backlog',
    standup: 'nav-standup',
    roster: 'nav-roster',
  };
  const activeId = map[hash] || map.coder;
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('text-zinc-100', 'bg-bg-card');
    btn.classList.add('text-zinc-400');
  });
  const active = document.getElementById(activeId);
  if (active) {
    active.classList.remove('text-zinc-400');
    active.classList.add('text-zinc-100', 'bg-bg-card');
  }
}

export function mountShell() {
  if (isMounted) return shellContent;

  coursesCache = [];
  const user = authStore.getUser();
  if (user?.role === 'coder' && user?.id) {
    api.getCoderCourses(user.id)
      .then(courses => { coursesCache = courses || []; })
      .catch(() => { coursesCache = []; });
  }

  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="flex flex-col min-h-screen">
      ${headerHTML()}
      <main id="shell-content" class="flex-1 bg-bg-primary px-8 overflow-y-auto"></main>
    </div>
  `;

  shellContent = document.getElementById('shell-content');
  setRenderTarget(shellContent);
  isMounted = true;

  document.getElementById('shell-logo')?.addEventListener('click', () => navigate('coder'));

  document.getElementById('nav-dashboard')?.addEventListener('click', () => {
    const user = authStore.getUser();
    navigate(user?.role === 'coder' ? 'coder' : 'dashboard');
  });
  document.getElementById('nav-backlog')?.addEventListener('click', () => {
    const first = coursesCache[0];
    navigate(first ? `backlog?id=${first.id}` : 'coder');
  });
  document.getElementById('nav-standup')?.addEventListener('click', () => {
    const first = coursesCache[0];
    navigate(first ? `backlog?id=${first.id}` : 'coder');
  });
  document.getElementById('nav-roster')?.addEventListener('click', () => navigate('coder'));

  const userBtn = document.getElementById('shell-user');
  const userDropdown = document.getElementById('user-dropdown');
  const userMenuWrapper = document.getElementById('user-menu-wrapper');

  userBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !userDropdown.classList.contains('hidden');
    document.querySelectorAll('.user-menu-open').forEach(el => el.classList.add('hidden'));
    userDropdown.classList.toggle('hidden');
    userDropdown.classList.toggle('user-menu-open');
  });

  document.getElementById('user-menu-logout')?.addEventListener('click', () => {
    authStore.logout();
    unmountShell();
    navigate('login');
  });

  const searchInput = document.getElementById('nav-search');
  const searchWrapper = document.getElementById('search-wrapper');

  searchInput?.addEventListener('focus', () => {
    renderDropdown(searchInput.value);
  });

  searchInput?.addEventListener('input', (e) => {
    renderDropdown(e.target.value);
  });

  searchInput?.addEventListener('keydown', handleSearchKeydown);

  document.addEventListener('click', (e) => {
    if (searchWrapper && !searchWrapper.contains(e.target)) {
      closeDropdown();
    }
    if (userMenuWrapper && !userMenuWrapper.contains(e.target)) {
      userDropdown.classList.add('hidden');
      userDropdown.classList.remove('user-menu-open');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      userDropdown.classList.add('hidden');
      userDropdown.classList.remove('user-menu-open');
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      searchInput?.focus();
    }
  });

  highlightActiveNav();
  window.addEventListener('hashchange', highlightActiveNav);

  return shellContent;
}

export function unmountShell() {
  if (!isMounted) return;
  setRenderTarget(null);
  shellContent = null;
  isMounted = false;
  coursesCache = [];
}
