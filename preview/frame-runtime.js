import Vue from 'vue';
import BootstrapVue from 'bootstrap-vue';
import Mustache from 'mustache';
import 'bootstrap-css';
import 'bootstrap-vue-css';
import 'font-awesome-css';
import '@plg/style.css';
import VueComponentPreview from '@plg/components/screen-builder/freeEditor/VueComponentPreview.vue';
import { ensureScreenComponentRegistry } from '@plg/componentsDesigner/customComponents';
import UploadTranscript from '@plg/screens/UploadTranscript/uploadTranscript.vue';
import CompactUploadTranscript from '../transcripts/screens/01-upload-transcript/versions/resumen-compacto/CompactUploadTranscript.vue';
import CollegeTranscript from '@plg/projects/collegev2.0/transcript/CollegeTranscript.vue';
import SelectTranscriptCollege from '@plg/projects/collegev2.0/selectTranscriptCollege/SelectTranscriptCollege.vue';
import CoursesSelectionCollege from '@plg/projects/collegev2.0/coursesSelectionCollege/CoursesSelectionCollege.vue';
import CollegeCourseEvaluation from '@plg/projects/collegev2.0/courseEvaluationCollege/CollegeCourseEvaluation.vue';
import StudentCourseReviewCollege from '@plg/projects/collegev2.0/studentCourseReviewCollege/StudentCourseReviewCollege.vue';
import CollegeDepartmentCourseReview from '@plg/projects/collegev2.0/departmentCourseReviewCollege/CollegeDepartmentCourseReview.vue';
import CollegeTcoCourseReview from '@plg/projects/collegev2.0/tcoCourseReviewCollege/CollegeTcoCourseReview.vue';
import CollegeSubmitReviewedCourses from '@plg/projects/collegev2.0/submitReviewedCoursesCollege/CollegeSubmitReviewedCourses.vue';
import { handlerWithVariant, preselectStudentHandler, requireUploadHandler } from './variants.js';
import { walkItems } from './export.mjs';

const components = {
  UploadTranscript, CompactUploadTranscript, CollegeTranscript, SelectTranscriptCollege, CoursesSelectionCollege, CollegeCourseEvaluation,
  StudentCourseReviewCollege, CollegeDepartmentCourseReview, CollegeTcoCourseReview, CollegeSubmitReviewedCourses,
};

Vue.use(BootstrapVue);
for (const [name, component] of Object.entries(components)) Vue.component(name, component);

function ensureDefaults(data, pages) {
  for (const { component, config = {} } of pages.flatMap((page) => walkItems(page.items))) {
    if (!config.name || Object.hasOwn(data, config.name)) continue;
    if (component === 'FormCheckbox') Vue.set(data, config.name, Boolean(config.initiallyChecked));
    if (component === 'FormInput' && config.defaultValue?.mode === 'basic') {
      Vue.set(data, config.name, config.defaultValue.value);
    }
  }
}

function visible(expression, data) {
  if (!expression || expression === 'true') return true;
  if (expression === 'false') return false;
  if (/^\w+(\.\w+)*$/.test(expression)) {
    return Boolean(expression.split('.').reduce((value, key) => value?.[key], data));
  }
  return null;
}

export function mount({ screen, mode, state, variant, pdfUrl, notify, logNavigate }) {
  const compactUpload = screen.id === 252 && variant === 'resumen-compacto';
  if (mode === 'screen') ensureScreenComponentRegistry();
  if (mode === 'screen') ensureDefaults(state.data, screen.pages);

  function emitSubmit() {
    notify('submit', state.data);
  }

  function nativeControl(h, item) {
    const { uuid, component, config = {} } = item;
    const { name, label, conditionalHide } = config;
    const show = visible(conditionalHide, state.data);
    if (show === null) return h('p', { class: 'local-notice' }, `Regla de visibilidad no interpretada: ${conditionalHide}`);
    if (!show) return null;
    const key = uuid;
    switch (component) {
      case 'VueComponentRenderTemplate': {
        let { contentVue, handlerVue } = config;
        if (compactUpload && uuid === screen.controlUuid) {
          contentVue = "<CompactUploadTranscript v-model='data' />";
        } else if (compactUpload && uuid === '0539abd4-f9c1-453c-9cf4-7123e87ddba6') {
          const showList = 'v-if="showHighSchool || showMilitary"';
          const listIntro = ' Transcripts from the following are accepted:';
          contentVue = contentVue
            .replace('\n<li>Colleges</li>', '')
            .replace(listIntro, `<span ${showList}>${listIntro}</span>`)
            .replace('<ul ', `<ul ${showList} `);
        } else if (variant === 'require-upload' && uuid === '57e03e01-9409-4729-a4f1-e8c3393bb156') {
          handlerVue = requireUploadHandler;
        } else if (variant && uuid === screen.controlUuid) {
          handlerVue = variant === 'preselect-student' ? preselectStudentHandler(handlerVue) : handlerWithVariant(handlerVue);
        }
        return h(VueComponentPreview, {
          key,
          attrs: { 'transient-data': state.data },
          props: {
            ...config,
            contentVue,
            handlerVue,
          },
          on: { submit: emitSubmit },
        });
      }
      case 'FormMultiColumn': {
        const columns = item.items || [];
        const style = {
          gridTemplateColumns: columns.map((_, index) => `${Math.max(1, Number(config.options?.[index]?.content) || 1)}fr`).join(' '),
        };
        return h('div', { key, class: 'local-columns', style }, columns.map((controls, index) => (
          h('div', { key: index }, (Array.isArray(controls) ? controls : [controls]).map((control) => nativeControl(h, control)))
        )));
      }
      case 'FormHtmlViewer':
        return h('div', { key, domProps: { innerHTML: Mustache.render(config.content || '', state.data) } });
      case 'Viewer': {
        const upload = state.originalUpload;
        const preview = upload?.isImage
          ? h('img', { attrs: { src: upload.url, alt: 'Imagen local cargada' } })
          : h('iframe', { attrs: { src: upload?.url || pdfUrl, title: 'PDF local cargado' } });
        return h('section', { key, class: 'local-file' }, [
          h('span', { class: 'local-notice' }, `Visor local · ${label || name}`), state.data[name] ? preview : h('span', 'Sin archivo'),
        ]);
      }
      case 'FormCheckbox':
      case 'FormInput': {
        const checkbox = component === 'FormCheckbox';
        return h('label', { key, class: 'form-group' }, [
          label || name,
          h('input', {
            attrs: { type: checkbox ? 'checkbox' : 'text', name, readonly: config.readonly, disabled: config.disabled },
            domProps: checkbox ? { checked: state.data[name] } : { value: state.data[name] ?? '' },
            on: { [checkbox ? 'change' : 'input']: (event) => Vue.set(state.data, name, checkbox ? event.target.checked : event.target.value) },
          }),
        ]);
      }
      case 'FormButton':
        return h('button', { key, attrs: { type: 'button' }, on: { click: emitSubmit } }, label || 'Submit');
      default:
        return h('p', { key, class: 'local-notice' }, `Control no soportado: ${component} (${uuid}).`);
    }
  }

  function renderDirect(h) {
    const value = state.data;
    const props = { value, submit: emitSubmit, navigate: logNavigate, configuration: window.configurePreview };
    const on = { input: (nextValue) => Object.entries(nextValue).forEach(([field, entry]) => Vue.set(value, field, entry)) };
    const attrs = {};
    if (screen.component === 'SelectTranscriptCollege') {
      attrs.data = value;
      props.caseNumber = value.case_number || value._request?.case_number;
      props.preselectedStudent = value.student || value.selectedStudent || null;
      if (screen.id === 266) {
        const query = new URLSearchParams(location.search);
        props.hideSearchPanel = true;
        props.caseNumber = query.get('caseNumber') || query.get('case_number');
        props.preselectedStudent = {
          student_id: query.get('studentId') || query.get('student_id'),
          student_id_sis: query.get('studentSis'),
          name: query.get('studentName') || query.get('student_name'),
          date_of_birth: query.get('dateOfBirth'),
        };
      }
      on['student-selected'] = (student) => Vue.set(value, 'selectedStudent', student);
      on['selection-changed'] = (transcripts) => Vue.set(value, 'selectedTranscripts', transcripts);
      on.submit = (transcripts) => {
        Vue.set(value, 'selectedTranscripts', transcripts);
        emitSubmit();
      };
      on.cancel = () => notify('log', { type: 'Evento', message: 'cancel' });
    }
    return h(compactUpload ? CompactUploadTranscript : components[screen.component], { props, attrs, on });
  }

  new Vue({
    data: () => ({ state, taskdraft: { id: window._current_task_id } }),
    watch: {
      'state.data': {
        deep: true,
        immediate: true,
        handler: (value) => notify('data', value),
      },
    },
    render(h) {
      return h('div', { class: 'local-screen tab-content', attrs: { id: 'tabContent' } }, [
        ...state.alerts.map((alert) => h('div', { class: ['alert', `alert-${alert.tone || 'warning'}`], attrs: { role: 'alert' } }, alert.message)),
        h('div', { class: ['local-content tab-pane active', { 'local-upload': screen.id === 252 }], attrs: { id: 'tab-form', 'data-cy': 'screen-renderer' } }, mode === 'screen'
          ? screen.pages.flatMap(({ items }) => items.map((item) => nativeControl(h, item)))
          : [renderDirect(h)]),
      ]);
    },
  }).$mount('#frame-root');
}
