import Vue from 'vue';
import { processes, screens } from './catalog.js';
import { makePdf } from './fixture-data.js';
import { simulateFlow } from './flows.js';
import './lab.css';

function format(value) {
  return JSON.stringify(value, null, 2);
}

function differences(before, after, path = '') {
  if (JSON.stringify(before) === JSON.stringify(after)) return [];
  const object = (value) => value && typeof value === 'object';
  if (object(before) && object(after) && Array.isArray(before) === Array.isArray(after)) {
    return [...new Set([...Object.keys(before), ...Object.keys(after)])].flatMap((key) => (
      differences(before[key], after[key], `${path}/${key.replaceAll('~', '~0').replaceAll('/', '~1')}`)
    ));
  }
  return [{ path: path || '/', before, after }];
}

const initial = new URLSearchParams(location.search);
const emptyFrame = new URL('frame.html', document.baseURI);
const pdf = URL.createObjectURL(makePdf());
window.addEventListener('pagehide', () => URL.revokeObjectURL(pdf), { once: true });

new Vue({
  el: '#app',
  data: () => ({
    processes, screens, version: __PLG_VERSION__, screenId: Number(initial.get('screen')) || 252,
    scenarioId: initial.get('scenario'), mode: initial.get('mode') === 'component' ? 'component' : 'screen',
    tab: 'fixture', docSection: 'main', json: '', query: '', useVariant: true, before: {}, after: {}, submitted: null,
    events: [], snapshots: [], routes: [], error: '', frameKey: 0, frameSrc: '', renderStatus: '', framePayload: null, pdf,
  }),
  computed: {
    screen() { return this.screens.find(({ id }) => id === this.screenId) || this.screens[0]; },
    scenario() { return this.screen.scenarios.find(({ id }) => id === this.scenarioId) || this.screen.scenarios[0]; },
    changes() { return differences(this.before, this.after); },
  },
  created() {
    window.addEventListener('message', this.receive);
    this.loadScenario();
  },
  beforeDestroy() {
    window.removeEventListener('message', this.receive);
  },
  methods: {
    format,
    selectScreen(id, data) {
      this.screenId = id;
      this.scenarioId = null;
      this.loadScenario(data);
    },
    loadScenario(data) {
      this.screenId = this.screen.id;
      this.scenarioId = this.scenario.id;
      this.json = format(data ?? this.scenario.data);
      this.query = new URLSearchParams(this.scenario.query || {}).toString();
      this.useVariant = true;
      this.run();
    },
    run() {
      let data;
      try {
        data = JSON.parse(this.json);
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Se esperaba un objeto JSON.');
      } catch (error) {
        this.error = error.message;
        return;
      }
      this.error = '';
      this.events = [];
      this.snapshots = [];
      this.routes = [];
      this.submitted = null;
      this.before = data;
      this.after = data;
      this.renderStatus = 'Cargando vista…';
      // Keep this payload plain: Vue observers and browser nodes do not belong in postMessage.
      const screen = JSON.parse(format(this.screen));
      this.framePayload = {
        screen, mode: this.mode, data, settings: this.scenario.mocks || {},
        variant: this.useVariant ? this.scenario.variant : undefined,
      };
      const uri = new URL(emptyFrame);
      uri.search = new URLSearchParams(this.query);
      this.frameSrc = uri.href;
      this.frameKey += 1;
      const params = new URLSearchParams({ screen: this.screenId, scenario: this.scenarioId, mode: this.mode });
      history.replaceState(null, '', `?${params}`);
    },
    attachPdf() {
      this.$refs.frame?.contentWindow.postMessage({ source: 'tce-lab', action: 'attach-pdf' }, location.origin);
    },
    updateData(value) {
      const changes = differences(this.after, value);
      if (changes.length) this.snapshots.push(changes);
      this.after = value;
    },
    receive(event) {
      if (event.origin !== location.origin || event.source !== this.$refs.frame?.contentWindow || event.data?.source !== 'tce-frame') return;
      const { type, value } = event.data;
      if (type === 'ready') {
        event.source.postMessage({ source: 'tce-lab', ...this.framePayload }, location.origin);
        return;
      }
      if (type === 'mounted') this.renderStatus = value.renderer;
      if (type === 'failed') this.renderStatus = `Error de render: ${value.message}`;
      if (type === 'data') this.updateData(value);
      if (['log', 'alert', 'failed'].includes(type)) this.events.push(value);
      if (type === 'submit') {
        this.submitted = value;
        this.updateData(value);
        this.events.push({ type: 'Submit', message: 'Datos entregados por la pantalla o componente.', detail: value });
        const outcome = simulateFlow(this.screenId, value);
        this.events.push({
          type: outcome.blocked ? 'Flujo bloqueado' : 'Flujo simulado', message: outcome.message, detail: outcome.detail,
        });
        this.routes = outcome.next || [];
      }
    },
  },
  template: `
    <main class="lab">
      <header class="lab-header">
        <div><p class="eyebrow">TCE · ENTORNO LOCAL</p><h1>Laboratorio de pantallas</h1></div>
        <span class="environment">Datos sintéticos · PLG {{ version.version }} {{ version.revision || '' }}</span>
      </header>
      <div class="workspace">
        <nav aria-label="Pantallas" class="catalog">
          <section v-for="process in processes" :key="process.title">
            <h2>{{ process.title }}</h2>
            <button v-for="entry in process.screens" :key="entry.uuid" type="button"
              :aria-current="entry.id === screen.id ? 'page' : null" @click="selectScreen(entry.id)">
              <span>{{ entry.id }}</span>{{ entry.label }}
            </button>
          </section>
        </nav>
        <div class="work">
          <section class="screen-heading" aria-label="Pantalla seleccionada">
            <div><p class="eyebrow">{{ screen.slug }}</p><h2>{{ screen.label }}</h2></div>
            <div class="mode" aria-label="Modo">
              <button type="button" :aria-pressed="mode === 'screen'" @click="mode = 'screen'; run()">Pantalla exportada</button>
              <button type="button" :aria-pressed="mode === 'component'" @click="mode = 'component'; run()">Componente</button>
            </div>
          </section>
          <div class="scenario"><label for="scenario">Escenario</label>
            <select id="scenario" v-model="scenarioId" @change="loadScenario()">
              <option v-for="item in screen.scenarios" :key="item.id" :value="item.id">{{ item.title }}</option>
            </select>
            <p>{{ scenario.guide }}</p>
          </div>
          <section class="viewport" aria-label="Vista previa">
            <p class="render-status" role="status">{{ renderStatus }}</p>
            <iframe v-if="frameSrc" :key="frameKey" ref="frame" :src="frameSrc"
              title="Vista previa TCE" sandbox="allow-scripts allow-same-origin allow-downloads"></iframe>
          </section>
          <section v-if="routes.length" class="routes" aria-label="Siguiente paso simulado">
            <strong>Siguiente paso simulado</strong>
            <button v-for="route in routes" :key="route.title" type="button" @click="selectScreen(route.screenId, route.data)">{{ route.title }} →</button>
          </section>
        </div>
        <aside class="inspector" aria-label="Inspector">
          <div class="tabs">
            <button v-for="item in [['fixture','Entrada'], ['diff','Cambios'], ['events','Registro'], ['doc','Ficha']]"
              :key="item[0]" type="button" :aria-pressed="tab === item[0]" @click="tab = item[0]">{{ item[1] }}<template v-if="item[0] === 'events'"> ({{ events.length }})</template></button>
          </div>
          <form v-if="tab === 'fixture'" class="panel" @submit.prevent="run">
            <label for="input-json">Datos iniciales (JSON)</label>
            <textarea id="input-json" v-model="json" spellcheck="false" rows="13"></textarea>
            <label for="query">Parámetros de URL</label>
            <input id="query" v-model="query" placeholder="studentSis=SIS-001">
            <label v-if="scenario.variant"><input type="checkbox" v-model="useVariant"> Aplicar override del escenario</label>
            <p v-if="error" class="error" role="alert">{{ error }}</p>
            <div class="actions"><button type="submit" class="primary">Aplicar y reiniciar</button><button type="button" @click="loadScenario()">Restablecer</button></div>
            <div class="actions"><button type="button" @click="attachPdf">Adjuntar PDF sintético</button></div>
            <a :href="pdf" download="transcript-sintetico.pdf">Descargar PDF sintético</a>
          </form>
          <div v-else-if="tab === 'diff'" class="panel">
            <p>{{ changes.length }} cambios desde el inicio.</p>
            <details v-for="change in changes" :key="change.path">
              <summary><code>{{ change.path }}</code></summary>
              <p>Antes</p><pre>{{ change.before === undefined ? 'Ausente' : format(change.before) }}</pre>
              <p>Después</p><pre>{{ change.after === undefined ? 'Ausente' : format(change.after) }}</pre>
            </details>
            <details><summary>JSON inicial</summary><pre>{{ format(before) }}</pre></details>
            <details><summary>JSON actual</summary><pre>{{ format(after) }}</pre></details>
            <details v-if="submitted"><summary>Último submit</summary><pre>{{ format(submitted) }}</pre></details>
            <details v-if="snapshots.length">
              <summary>Cambios por actualización ({{ snapshots.length }})</summary>
              <details v-for="(snapshot, index) in snapshots" :key="index">
                <summary>Actualización {{ index + 1 }} · {{ snapshot.length }} cambios</summary>
                <pre>{{ format(snapshot) }}</pre>
              </details>
            </details>
          </div>
          <div v-else-if="tab === 'events'" class="panel">
            <p v-if="!events.length">Todavía no hubo llamadas ni acciones.</p>
            <details v-for="(event, index) in events" :key="index" :open="event.type !== 'API' && event.type !== 'Submit'">
              <summary><strong>{{ event.type }}{{ event.status ? ' · ' + event.status : '' }}</strong> {{ event.message }}</summary>
              <pre v-if="event.detail">{{ format(event.detail) }}</pre>
            </details>
          </div>
          <div v-else class="panel">
            <p><strong>UUID de pantalla</strong><br><code>{{ screen.uuid }}</code></p>
            <p><strong>UUID de control principal</strong><br><code>{{ screen.controlUuid }}</code></p>
            <label for="doc-section">Documento</label>
            <select id="doc-section" v-model="docSection">
              <option value="main">Ficha de pantalla</option>
              <option value="components">Componentes</option>
              <option value="tests">Escenarios de prueba</option>
            </select>
            <pre v-if="screen.docs[docSection]" class="doc">{{ screen.docs[docSection] }}</pre>
            <p v-else>Falta el documento {{ docSection }}.md para esta pantalla.</p>
          </div>
        </aside>
      </div>
    </main>`,
});
