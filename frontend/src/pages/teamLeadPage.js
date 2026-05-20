import { authStore } from '../store/authStore.js';
import { api } from '../utils/api.js';
import { showToast } from '../components/toast.js';
import { navigate } from '../router.js';

export function mountDashboard(container) {
  if (!authStore.isLogged()) {
    navigate('login');
    return;
  }

  const user = authStore.getUser();

  container.innerHTML = `
    <div class="dashboard-page">
      <div class="dashboard-layout">
        <aside id="sidebar" class="dashboard-sidebar">
          <div class="dashboard-sidebar__header">
            <div></div>
            <button id="sidebarToggle" class="dashboard-sidebar__toggle" title="Toggle sidebar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
            </button>
          </div>
          <div class="dashboard-sidebar__profile">
            <div class="dashboard-sidebar__avatar"></div>
            <p class="dashboard-sidebar__role">Team Leader</p>
            <h2 id="userNameSidebar" class="dashboard-sidebar__name">${user.name}</h2>
          </div>
          <nav class="dashboard-sidebar__nav">
            <a href="#" class="dashboard-sidebar__link dashboard-sidebar__link--active">Coders</a>
          </nav>
        </aside>

        <main id="mainContent" class="dashboard-main">
          <header class="dashboard-header">
            <div>
              <p class="dashboard-header__greeting">Welcome back,</p>
              <h1 id="userNameHeader" class="dashboard-header__title">${user.name}</h1>
            </div>
            <div class="dashboard-header__actions">
              <button id="logoutBtn" class="dashboard-header__logout">Logout</button>
            </div>
          </header>

          <section class="dashboard-card">
            <div class="dashboard-card__header">
              <p class="dashboard-card__subtitle">Your last session is active.</p>
              <h2 class="dashboard-card__title">Coders</h2>
            </div>
          </section>

          <section class="dashboard-card">
            <div class="dashboard-card__header">
              <h3 class="dashboard-card__title">Coders list</h3>
              <p class="dashboard-card__subtitle">Loaded from the backend API.</p>
            </div>

            <div class="dashboard-table">
              <table class="dashboard-table__element">
                <thead class="dashboard-table__head">
                  <tr>
                    <th class="dashboard-table__header-cell">ID</th>
                    <th class="dashboard-table__header-cell">Name</th>
                    <th class="dashboard-table__header-cell">Email</th>
                    <th class="dashboard-table__header-cell">Age</th>
                    <th class="dashboard-table__header-cell">Status</th>
                    <th class="dashboard-table__header-cell">Actions</th>
                  </tr>
                </thead>
                <tbody id="codersTableBody"></tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>

    <div id="editOverlay" class="modal-overlay">
      <div class="modal">
        <h3 class="modal__title">Edit Coder</h3>
        <form id="editForm" class="modal__form">
          <input type="hidden" id="editCoderId">
          <div class="modal__group">
            <label class="modal__label" for="editName">Name</label>
            <input class="modal__input" type="text" id="editName" required>
          </div>
          <div class="modal__group">
            <label class="modal__label" for="editEmail">Email</label>
            <input class="modal__input" type="email" id="editEmail" required>
          </div>
          <div class="modal__group">
            <label class="modal__label" for="editAge">Age</label>
            <input class="modal__input" type="number" id="editAge">
          </div>
          <div class="modal__group">
            <label class="modal__label" for="editStatus">Status</label>
            <select class="modal__input modal__input--select" id="editStatus">
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <div class="modal__actions">
            <button type="button" id="editCancel" class="modal__btn modal__btn--cancel">Cancel</button>
            <button type="submit" class="modal__btn modal__btn--save">Save</button>
          </div>
        </form>
      </div>
    </div>

    <div id="confirmOverlay" class="modal-overlay">
      <div class="modal-confirm">
        <span class="modal-confirm__icon">🗑️</span>
        <p class="modal-confirm__text" id="confirmText">Are you sure you want to delete <strong id="confirmName"></strong>?</p>
        <div class="modal-confirm__actions">
          <button id="confirmCancel" class="modal__btn modal__btn--cancel">Cancel</button>
          <button id="confirmDelete" class="modal__btn modal__btn--delete-confirm">Delete</button>
        </div>
      </div>
    </div>
  `;

  const getById = (id) => container.querySelector(`#${id}`);

  const logoutBtn = getById('logoutBtn');
  const codersTableBody = getById('codersTableBody');
  const sidebar = getById('sidebar');
  const mainContent = getById('mainContent');
  const sidebarToggle = getById('sidebarToggle');
  const editOverlay = getById('editOverlay');
  const editForm = getById('editForm');
  const editCoderId = getById('editCoderId');
  const editName = getById('editName');
  const editEmail = getById('editEmail');
  const editAge = getById('editAge');
  const editStatus = getById('editStatus');
  const editCancel = getById('editCancel');
  const confirmOverlay = getById('confirmOverlay');
  const confirmName = getById('confirmName');
  const confirmCancel = getById('confirmCancel');
  const confirmDelete = getById('confirmDelete');

  let deleteTargetId = null;

  logoutBtn.addEventListener('click', () => {
    authStore.logout();
    navigate('login');
  });

  sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('dashboard-sidebar--hidden');
    mainContent.classList.toggle('dashboard-main--expanded');
  });

  function openEditModal(coder) {
    editCoderId.value = coder.id;
    editName.value = coder.name;
    editEmail.value = coder.email;
    editAge.value = coder.age ?? '';
    editStatus.value = coder.status ? 'true' : 'false';
    editOverlay.classList.add('modal-overlay--open');
  }

  function closeEditModal() {
    editOverlay.classList.remove('modal-overlay--open');
  }

  function openConfirmModal(name, id) {
    deleteTargetId = id;
    confirmName.textContent = name;
    confirmOverlay.classList.add('modal-overlay--open');
  }

  function closeConfirmModal() {
    confirmOverlay.classList.remove('modal-overlay--open');
    deleteTargetId = null;
  }

  editCancel.addEventListener('click', closeEditModal);
  editOverlay.addEventListener('click', (e) => {
    if (e.target === editOverlay) closeEditModal();
  });

  confirmCancel.addEventListener('click', closeConfirmModal);
  confirmOverlay.addEventListener('click', (e) => {
    if (e.target === confirmOverlay) closeConfirmModal();
  });

  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = editCoderId.value;
    const body = {
      name: editName.value,
      email: editEmail.value,
      age: editAge.value ? Number(editAge.value) : null,
      status: editStatus.value === 'true',
    };
    try {
      await api.updateCoder(id, body);
      closeEditModal();
      showToast('Coder updated successfully.', 'success');
      loadCoders();
    } catch {
      showToast('Failed to update coder.', 'error');
    }
  });

  confirmDelete.addEventListener('click', async () => {
    if (!deleteTargetId) return;
    try {
      await api.deleteCoder(deleteTargetId);
      closeConfirmModal();
      showToast('Coder deleted successfully.', 'success');
      loadCoders();
    } catch {
      showToast('Failed to delete coder.', 'error');
    }
  });

  const renderCoders = (coders) => {
    if (!codersTableBody) return;
    if (!Array.isArray(coders) || coders.length === 0) {
      codersTableBody.innerHTML = `
        <tr>
          <td colspan="6" class="dashboard-table__empty">No coders available.</td>
        </tr>
      `;
      return;
    }

    codersTableBody.innerHTML = coders
      .map(
        (coder) => `
          <tr class="dashboard-table__row">
            <td class="dashboard-table__cell">${coder.id}</td>
            <td class="dashboard-table__cell">${coder.name}</td>
            <td class="dashboard-table__cell">${coder.email}</td>
            <td class="dashboard-table__cell">${coder.age ?? '-'}</td>
            <td class="dashboard-table__cell">
              <span class="dashboard-table__status ${coder.status ? 'dashboard-table__status--active' : 'dashboard-table__status--inactive'}">
                ${coder.status ? 'Active' : 'Inactive'}
              </span>
            </td>
            <td class="dashboard-table__cell dashboard-table__actions">
              <button class="dashboard-table__icon-btn dashboard-table__icon-btn--edit" data-coder='${encodeURIComponent(JSON.stringify(coder))}' title="Edit">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                </svg>
              </button>
              <button class="dashboard-table__icon-btn dashboard-table__icon-btn--delete" data-id="${coder.id}" data-name="${coder.name}" title="Delete">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                </svg>
              </button>
            </td>
          </tr>
        `
      )
      .join('');
  };

  codersTableBody.addEventListener('click', (e) => {
    const btn = e.target.closest('.dashboard-table__icon-btn');
    if (!btn) return;

    if (btn.classList.contains('dashboard-table__icon-btn--edit')) {
      const coder = JSON.parse(decodeURIComponent(btn.dataset.coder));
      openEditModal(coder);
    }

    if (btn.classList.contains('dashboard-table__icon-btn--delete')) {
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      openConfirmModal(name, id);
    }
  });

  const loadCoders = async () => {
    try {
      const coders = await api.getCoders();
      renderCoders(coders);
    } catch {
      codersTableBody.innerHTML = `
        <tr>
          <td colspan="6" class="dashboard-table__error">Failed to load coders from the backend.</td>
        </tr>
      `;
    }
  };

  loadCoders();
}

export function unmountDashboard() {
}
