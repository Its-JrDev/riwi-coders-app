const routes = {};

export function registerRoute(name, mount, unmount) {
  routes[name] = { mount, unmount };
}

export function navigate(hash) {
  window.location.hash = hash;
}

function getRoute() {
  const hash = window.location.hash.slice(1) || 'login';
  const [name, ...rest] = hash.split('?');
  const params = Object.fromEntries(new URLSearchParams(rest.join('?')));
  return { name, params, hash };
}

let currentRoute = null;
let currentCleanup = null;
let renderTarget = null;

export function setRenderTarget(el) {
  renderTarget = el;
}

function getRenderTarget() {
  return renderTarget || document.getElementById('app');
}

export function initRouter() {
  const render = () => {
    const { name, params } = getRoute();
    const route = routes[name];

    if (!route) {
      window.location.hash = '#login';
      return;
    }

    if (currentCleanup) {
      currentCleanup();
      currentCleanup = null;
    }

    if (currentRoute) {
      const prev = routes[currentRoute];
      if (prev && prev.unmount) {
        prev.unmount();
      }
    }

    const target = getRenderTarget();
    target.innerHTML = '';

    const cleanup = route.mount(target, params);
    currentCleanup = typeof cleanup === 'function' ? cleanup : null;
    currentRoute = name;
  };

  window.addEventListener('hashchange', render);
  render();
}
