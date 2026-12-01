import Vue, * as vue from 'vue';
import { createMock, serializable } from './mock-pm.js';
import { makePdf } from './fixture-data.js';
import { configure } from './variants.js';
import './frame.css';

function notify(type, value) {
  window.parent.postMessage({ source: 'tce-frame', type, value: serializable(value) }, location.origin);
}

let started = false;
let mounted = false;
window.addEventListener('message', async (event) => {
  if (event.origin !== location.origin || event.source !== window.parent || event.data?.source !== 'tce-lab') return;
  if (event.data.action === 'attach-pdf' && mounted) {
    const input = document.querySelector('input[type=file]:not([disabled])');
    if (!input) {
      notify('log', { type: 'Archivo', message: 'Abre una vista con un campo de subida habilitado.' });
      return;
    }
    const transfer = new DataTransfer();
    transfer.items.add(new File([makePdf()], 'transcript-sintetico.pdf', { type: 'application/pdf' }));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }
  if (started || !event.data.screen) return;
  started = true;
  if (!window.navigation) {
    const message = 'Se requiere un navegador con Navigation API (por ejemplo Chromium reciente) para interceptar redirecciones.';
    document.querySelector('#frame-root').textContent = message;
    notify('failed', { type: 'Render', message });
    return;
  }
  const { screen, mode, data, settings, variant } = event.data;
  const mock = createMock(settings || {}, notify);
  window.Vue = Vue;
  window.vue = vue;
  window.ProcessMaker = {
    apiClient: mock.apiClient,
    EventBus: new Vue(),
    user: { id: 1, fullname: 'Usuario de prueba', email: 'preview@example.com' },
    isSelfService: false,
    alert: (message, tone) => notify('alert', { type: 'Alerta', message, tone }),
  };
  Vue.prototype.$t = (label) => label;
  Vue.config.errorHandler = (error, _vm, info) => notify('alert', { type: 'Vue', message: error.message, detail: info, tone: 'danger' });
  Vue.config.warnHandler = (message) => {
    if (message.includes('Unknown custom element')) notify('log', { type: 'Control no resuelto', message });
  };
  window.fetch = mock.fetch;
  window.open = (url) => { mock.logNavigate(url); return null; };
  window.configurePreview = (defaults) => configure(variant, defaults);
  document.querySelector('meta[name="request-id"]').content = String(data._request?.id || '');
  window._current_task_id = data._task?.id || 9001;
  window.navigation.addEventListener('navigate', (navigation) => {
    if (navigation.downloadRequest != null || navigation.destination.url === location.href) return;
    if (navigation.cancelable) navigation.preventDefault();
    mock.logNavigate(navigation.destination.url);
  });
  document.addEventListener('click', (click) => {
    const link = click.target.closest?.('a[href]:not([download])');
    if (!link || link.href.startsWith('blob:')) return;
    click.preventDefault();
    mock.logNavigate(link.href);
  }, true);
  document.addEventListener('securitypolicyviolation', (violation) => {
    if (violation.effectiveDirective === 'connect-src' && !violation.blockedURI.startsWith('ws:')) {
      notify('log', { type: 'Solicitud bloqueada', message: violation.blockedURI });
    }
  });

  const pdfUrl = URL.createObjectURL(mock.pdf);
  const state = Vue.observable({ data, alerts: [], originalUpload: null });
  document.addEventListener('change', (change) => {
    if (screen.id !== 252 || !change.target.matches('input[type=file]')) return;
    const file = change.target.files[0];
    if (!file) return;
    if (state.originalUpload) URL.revokeObjectURL(state.originalUpload.url);
    state.originalUpload = { url: URL.createObjectURL(file), isImage: file.type.startsWith('image/') };
  }, true);
  window.ProcessMaker.alert = (message, tone) => {
    state.alerts = [{ message, tone }];
    notify('alert', { type: 'Alerta', message, tone });
  };
  window.addEventListener('pagehide', () => {
    URL.revokeObjectURL(pdfUrl);
    if (state.originalUpload) URL.revokeObjectURL(state.originalUpload.url);
  }, { once: true });
  try {
    const { mount } = await import('./frame-runtime.js');
    mount({ screen, mode, state, variant, pdfUrl, notify, logNavigate: mock.logNavigate });
    mounted = true;
    notify('mounted', { renderer: 'Runtime Vue y componentes originales de PLG' });
  } catch (error) {
    document.querySelector('#frame-root').textContent = error.message;
    notify('failed', { type: 'Render', message: error.message });
  }
});

window.addEventListener('error', (event) => {
  if (event.error) notify('alert', { type: 'Runtime', message: event.error.message });
});
window.addEventListener('unhandledrejection', (event) => {
  notify('alert', { type: 'Runtime', message: event.reason?.message || String(event.reason) });
});
notify('ready', null);
