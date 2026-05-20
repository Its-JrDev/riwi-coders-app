const container = document.getElementById('toast-container');

export function showToast(message, type = 'info') {
  if (!container) return;

  const colors = {
    success: 'border-l-success text-success',
    error: 'border-l-danger text-danger',
    info: 'border-l-info text-zinc-100',
    warning: 'border-l-warning text-warning',
  };

  const toast = document.createElement('div');
  toast.className = `fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg border border-border bg-bg-secondary border-l-4 shadow-lg text-sm font-medium transition-all duration-300 translate-y-2 opacity-0 ${colors[type] || colors.info}`;
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
