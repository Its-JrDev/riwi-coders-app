export function createModal(contentHTML) {
  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/60';

  const modal = document.createElement('div');
  modal.className = 'bg-bg-secondary border border-border rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[85vh] overflow-y-auto scrollbar-thin';
  modal.innerHTML = contentHTML;
  overlay.appendChild(modal);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal(overlay);
  });

  document.body.appendChild(overlay);
  return overlay;
}

export function closeModal(overlay) {
  overlay.remove();
}
