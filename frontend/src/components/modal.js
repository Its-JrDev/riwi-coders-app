export function createModal(contentHTML) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay modal-overlay--open';

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = contentHTML;
  overlay.appendChild(modal);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal(overlay);
  });

  document.body.appendChild(overlay);
  return overlay;
}

export function closeModal(overlay) {
  overlay.classList.remove('modal-overlay--open');
  setTimeout(() => overlay.remove(), 200);
}
