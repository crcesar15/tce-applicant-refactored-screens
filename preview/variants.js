const seasonOptions = [
  { value: 'winter', label: 'Winter' },
  { value: 'fall', label: 'Fall' },
  { value: 'summer', label: 'Summer' },
];

const SeasonCell = {
  props: { value: String, row: Object },
  data: () => ({ seasonOptions }),
  computed: {
    selectedSeason: {
      get() { return this.value || ''; },
      set(value) { this.$emit('change', value); },
    },
  },
  template: `
    <select v-model="selectedSeason" class="form-control form-control-sm"
      :aria-label="row.ar_subject ? 'Season for ' + row.ar_subject : 'Season'">
      <option disabled value="">Select season</option>
      <option v-for="option in seasonOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>`,
};

function insertAfterTerm(items, field, season) {
  const position = items.findIndex((item) => item[field] === 'ar_year');
  const index = position < 0 ? items.length : position + 1;
  return [...items.slice(0, index), season, ...items.slice(index)];
}

export function configure(variant, defaults) {
  if (variant === 'season') {
    return {
      ...defaults,
      columns(columns) {
        return insertAfterTerm(defaults.columns(columns), 'key', { key: 'season', label: 'Season', width: 120, component: SeasonCell });
      },
      columnsNewRow(fields) {
        return insertAfterTerm(defaults.columnsNewRow(fields), 'name', {
          name: 'season', type: 'select', label: 'Season', placeholder: 'Select season',
          options: seasonOptions, validate: false, span: 4, spanMd: 4, spanSm: 4,
        });
      },
    };
  }
  if (variant === 'credits-max-3') {
    return {
      ...defaults,
      validationRules(data) {
        return {
          ...defaults.validationRules(data),
          ar_credits: [
            { type: 'isNotEmpty', message: 'Credits is required' },
            { type: 'between', min: 1, max: 3, message: 'Credits must be between {min} and {max}.' },
          ],
        };
      },
    };
  }
  if (variant === 'no-chat') return { ...defaults, showCatalogChat: false, showCatalogChatSources: false };
  if (variant === 'edit-term') return { ...defaults, editableFields: [...(defaults.editableFields || ['ar_description']), 'ar_year'] };
  if (variant === 'hide-return') return { ...defaults, showReturnToCoursesSelection: false };
  if (variant === 'disable-reviewer') {
    const options = defaults.articulationTypeOptions || [
      { value: 'direct', label: 'Direct', description: 'The TCO sets the articulation.' },
      { value: 'department', label: 'Other Reviewer', description: 'Select a reviewer level and group to define the articulation.' },
      { value: 'auto', label: 'Automatch', description: 'The system defines the articulation automatically.' },
    ];
    return {
      ...defaults,
      articulationTypeOptions: options.map((option) => (
        option.value === 'department' ? { ...option, disabled: true } : option
      )),
    };
  }
  return defaults;
}

export function handlerWithVariant(handler) {
  return `
    const options = (function () { ${handler} })();
    return {
      ...options,
      data() {
        const initial = typeof options.data === 'function' ? options.data.call(this) : {};
        return {
          ...initial,
          configuration(defaults) {
            const resolved = typeof initial.configuration === 'function' ? initial.configuration(defaults) : defaults;
            return window.configurePreview(resolved);
          },
        };
      },
    };
  `;
}

export const requireUploadHandler = `
  return {
    methods: {
      cancelButton() {
        window.location = this.data.urlTranscripWithoutHost;
      },
      continueButton() {
        if (!this.data.file_upload || this.data.seeModel !== '0') {
          window.ProcessMaker.alert('Carga un archivo y elige College antes de continuar.', 'warning');
          return;
        }
        this.submit();
      },
    },
  };
`;

export function preselectStudentHandler(handler) {
  return `
    const options = (function () { ${handler} })();
    return {
      ...options,
      computed: {
        ...options.computed,
        preselectedStudent() {
          return this.selectedStudent || this.data.student || this.data.selectedStudent || null;
        },
      },
    };
  `;
}
