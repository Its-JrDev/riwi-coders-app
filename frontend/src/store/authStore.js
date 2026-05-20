const STORAGE_KEY = 'loggedUser';

export const authStore = {
  getUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  setUser(user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  },

  logout() {
    localStorage.removeItem(STORAGE_KEY);
  },

  isLogged() {
    return !!this.getUser();
  },

  isCoder() {
    const user = this.getUser();
    return user && !user.id?.startsWith('tl-');
  },

  isLead() {
    const user = this.getUser();
    return user && user.id?.startsWith('tl-');
  },
};
