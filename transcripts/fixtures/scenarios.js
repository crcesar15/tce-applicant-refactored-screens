import { course, gradeRules, institution, pdfPath, student } from '../../preview/fixture-data.js';

export const cases = [
  { institutionName: 'Example College', caseNumber: 4101, requestId: 6101 },
  { institutionName: 'Sample University', caseNumber: 4102, requestId: 6102 },
];

const emptyUpload = {
  _request: { id: 6100, case_number: 4100 },
  file_upload: null,
  documentType: '',
  documentTypeLabel: '',
  seeModel: null,
  show_preview: false,
  showMilitary: false,
  showHighSchool: false,
  urlTranscripWithoutHost: '/package-plg/config/transcripts-dashboard/redirect',
};
const typeWithoutFile = { ...emptyUpload, documentTypeLabel: '0', seeModel: '0' };

export function revision(caseIndex = 0, changes = {}) {
  const current = cases[caseIndex];
  return {
    _request: { id: current.requestId, case_number: current.caseNumber },
    student,
    institution: { ...institution, id: institution.id + caseIndex, name: current.institutionName },
    courses: [{ ...course, institution_name: current.institutionName }],
    transferability: 'Transferable',
    fileUrl: pdfPath,
    finalResponse: [{ Institution: current.institutionName }],
    requestVar: {
      yearValidation_Data: 10,
      minCreditValid_Data: 1,
      maxCreditValid_Data: 6,
    },
    dataValidate: gradeRules,
    multipleRequestsCreated: cases,
    urlTranscripWithoutHost: '/package-plg/config/transcripts-dashboard/redirect',
    ...changes,
  };
}

export const transcriptScenarios = {
  252: [
    { id: 'upload', title: 'Subida correcta', data: emptyUpload, guide: 'Usa el PDF sintético, elige College y pulsa Continue para generar dos casos simulados.' },
    {
      id: 'review', title: 'Comparar · resumen-compacto', data: emptyUpload, variant: 'resumen-compacto',
      guide: 'Adjunta el PDF sintético para ver Official / Unofficial a la izquierda del tipo. En Entrada, desactiva el override y aplica para comparar con el mismo PDF.',
    },
    { id: 'upload-error', title: 'Subida rechazada por API', data: emptyUpload, mocks: { uploadError: true }, guide: 'Sube el PDF sintético y comprueba el aviso y que file_upload se limpia.' },
    { id: 'upload-abort', title: 'Subida cancelada', data: emptyUpload, mocks: { uploadAbort: true }, guide: 'Adjunta el PDF sintético. La cancelación limpia el archivo y aparece en el registro sin alerta de rechazo.' },
    { id: 'upload-no-file', title: 'Tipo sin archivo', data: typeWithoutFile, guide: 'Pulsa Continue. El handler actual envía datos sin archivo; el flujo simulado señala el faltante.' },
    { id: 'upload-require-file', title: 'Override · exigir archivo en Continue', data: typeWithoutFile, variant: 'require-upload', guide: 'En modo Pantalla exportada, el pie muestra un aviso sin emitir submit. Desactiva el override para comparar.' },
  ],
  255: [
    { id: 'review', title: 'Revisión por institución', data: revision(), guide: 'Edita el código de un curso y pulsa Re Process. Prueba también el borrador y el aviso con dos casos.' },
    { id: 'season', title: 'Season · tabla y Add Course', data: revision(), variant: 'season', guide: 'Edita Season en una fila y agrega un curso con y sin Season. Term no debe cambiar.' },
    { id: 'match-validation', title: '9 créditos · aviso en Match', data: revision(0, { courses: [{ ...course, ar_credits: '9' }] }), guide: 'El máximo es 6. Match advierte, pero Add Course acepta un curso completo con esos créditos.' },
    { id: 'match-override', title: 'Sobrescribir Match · máximo 3', data: revision(0, { courses: [{ ...course, ar_credits: '4' }] }), variant: 'credits-max-3', guide: '4 créditos pasan el rango de origen (1–6) y fallan la regla local de Match. El alta no usa esa regla.' },
    { id: 'standalone', title: 'Standalone · Save', data: revision(), mocks: { standalone: true }, guide: 'Save llama a la API simulada de actualización y registra el destino.' },
  ],
};
