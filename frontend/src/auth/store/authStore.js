
export const authStore = {
  isLoged: false,
  user: null,

  // funnctions = methods
  onLogin(email, password, localUser){
    if ( email === localUser.email && password === localUser.password) {
      const { password, ...rest } = localUser;
      this.user = rest;
      this.isLoged = true;
      localStorage.setItem('user', JSON.stringify(this.user))
    }
  },

  loadData(){
    const data = JSON.parse(localStorage.getItem('user'))
    if ( data !== null ) {
      this.isLoged = true;
      this.user = data;
    }
  },

  onLogout(renderPage){
    localStorage.removeItem('user')
    this.isLoged = false;
    this.user = null;
    renderPage()
  }
}