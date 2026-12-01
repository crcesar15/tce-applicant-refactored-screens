import { caseContext, course, institution, student } from '../../preview/fixture-data.js';

const routed = { ...course, selected: true };
const completed = {
  ...routed,
  evaluation_inbox: 'EVALUATED_DIRECT',
  articulation: { type: 'direct', is_transferable: false, save_type: null },
};
const courseSelection = {
  ...caseContext,
  college_institutions: [{
    institution_id: institution.id,
    institution_name: institution.name,
    institution_code: institution.institution_code,
    courses: [{ ...course, match: 'Auto' }],
  }],
};
const evaluation = { ...caseContext, pending_courses: [routed], evaluated_courses: [] };
const studentReview = {
  ...caseContext,
  byStudent: { pending_courses: [{ ...routed, evaluation_inbox: 'STUDENT' }], evaluated_courses: [] },
};
const missingTerm = { ...studentReview, byStudent: { pending_courses: [{ ...routed, ar_year: null }], evaluated_courses: [] } };
const departmentReview = {
  _request: caseContext._request,
  _parent: { student },
  department_id: 7,
  department_name: 'Computer Science',
  pending_courses: [{ ...routed, evaluation_inbox: 'DEPARTMENT' }],
  evaluated_courses: [],
};
const autoSelectWithMissingCompanion = {
  ...routed,
  match: 'AutoSelect',
  count_rules: 1,
  potential_equivalence: {
    external: [],
    internal: [],
    selected_rule_id: null,
    rules: [{
      rule_id: 1,
      compound_id: 1,
      label: 'Rule 1',
      external: [
        { uuid: course.uuid, ar_subject: course.ar_subject, ar_title: course.ar_title, ar_credits: '3.00', status: 'Enabled', found: true },
        { uuid: '6b18500e-efdd-49b3-a23c-d5f6c774f099', ar_subject: 'MISSING 101', ar_title: 'Missing companion', ar_credits: '3.00', status: 'NotFound', found: false },
      ],
      internal: [{ course_id: 301, subject: 'CSCI 310', title: 'Database Design', credits: '3.00' }],
    }],
  },
};

export const applicantScenarios = {
  266: [
    { id: 'web-start', title: 'URL con SIS y número de caso', data: {}, query: { studentId: '42', studentSis: 'SIS-001', studentName: 'Ana Ejemplo', caseNumber: '4101' }, guide: 'La 101 debe estar preseleccionada. Continue registra la lista y abre Courses Selection.' },
    { id: 'without-sis', title: 'URL sin SIS', data: {}, query: { studentId: '42', studentName: 'Ana Ejemplo' }, guide: 'El selector recibe un estudiante sin SIS y no encuentra transcripciones.' },
    { id: 'non-transferable-case', title: 'URL apunta a un caso no transferible', data: {}, query: { studentSis: 'SIS-001', studentName: 'Ana Ejemplo', caseNumber: '4102' }, guide: 'Compare con 4101: el caso no transferible no se preselecciona.' },
  ],
  273: [
    { id: 'search', title: 'Buscar y seleccionar', data: { _request: { ...caseContext._request, case_number: 4102 } }, guide: 'Busca Ana. La fila 102 no se puede marcar ni preseleccionar; marca 101 para habilitar Continue.' },
    { id: 'search-error', title: 'Error de búsqueda', data: { _request: caseContext._request }, mocks: { searchError: true }, guide: 'Busca Ana y comprueba que se muestra el error de la API. Retry repite la llamada simulada.' },
    { id: 'preselected-student', title: 'Override · estudiante preseleccionado', data: { ...caseContext, case_number: 4101 }, variant: 'preselect-student', guide: 'El override lee student en la prop computada y marca la 101. Desactívalo para comparar el arranque del handler exportado.' },
  ],
  267: [
    { id: 'selection', title: '3 créditos · selección válida', data: courseSelection, guide: 'El curso Auto de 3 créditos se selecciona. Cambia a 9 para ver cómo se desmarca; también prueba Add Course inválido.' },
    { id: 'credits-invalid', title: '9 créditos · fuera de rango', data: { ...courseSelection, college_institutions: [{ ...courseSelection.college_institutions[0], courses: [{ ...course, match: 'Auto', ar_credits: '9' }] }] }, guide: 'Con máximo 6, la fila no se selecciona y Continue queda deshabilitado.' },
    { id: 'credits-override', title: 'Sobrescribir el máximo a 3', data: { ...courseSelection, college_institutions: [{ ...courseSelection.college_institutions[0], courses: [{ ...course, match: 'Auto', ar_credits: '4' }] }] }, variant: 'credits-max-3', guide: 'Con el override local, un curso de 4 créditos queda fuera de rango aunque la API permita hasta 6.' },
    { id: 'rules-error', title: 'Fallo de la API de reglas', data: courseSelection, mocks: { rulesError: true }, guide: 'Continue permanece deshabilitado y aparece el error al cargar las reglas.' },
  ],
  269: [
    { id: 'evaluation', title: 'Direct · No Transfer', data: evaluation, guide: 'Abre CS 101. Direct sin decisión bloquea Save Course; al elegir No Transfer se habilita.' },
    { id: 'automatch-missing', title: 'Automatch · externo faltante', data: { ...evaluation, pending_courses: [autoSelectWithMissingCompanion] }, guide: 'La regla tiene un curso externo que no está disponible en las colas: Automatch no se puede guardar.' },
    { id: 'reviewer-reject', title: 'Other Reviewer · rechazo de API', data: evaluation, mocks: { reviewerReject: true }, guide: 'Elige Other Reviewer, nivel Department y grupo Computer Science. Save Course llama a la API y muestra el rechazo.' },
    { id: 'evaluation-no-reviewer', title: 'Override · deshabilitar Other Reviewer', data: evaluation, variant: 'disable-reviewer', guide: 'Other Reviewer aparece deshabilitado. Direct sigue disponible.' },
  ],
  272: [
    { id: 'student-review', title: 'Descripción y comentario', data: studentReview, guide: 'Completa descripción y comentario, guarda el curso y envía la revisión.' },
    { id: 'student-missing-term', title: 'Term sin ar_year', data: missingTerm, guide: 'Aun con period_raw, llenar descripción y comentario no habilita Save Course.' },
    { id: 'student-missing-email', title: 'Correo de estudiante ausente', data: { ...studentReview, student: { ...student, email: '' }, byStudent: { pending_courses: [], evaluated_courses: [completed] } }, guide: 'Confirm & Send queda deshabilitado aunque todos los cursos estén revisados.' },
    { id: 'student-edit-term', title: 'Override · habilitar Term', data: missingTerm, variant: 'edit-term', guide: 'Term se puede editar. Introduce 2024, descripción y comentario para cumplir la misma validación.' },
  ],
  271: [
    { id: 'department-review', title: 'Return to TCO · motivo requerido', data: departmentReview, guide: 'Elige Return to TCO y escribe un motivo para habilitar Save Course. Confirm & Send queda disponible cuando se vacía la cola.' },
    { id: 'department-no-chat', title: 'Personalización · ocultar chat', data: departmentReview, variant: 'no-chat', guide: 'La configuración local oculta chat y fuentes sin cambiar las opciones de revisión.' },
  ],
  274: [
    { id: 'tco-review', title: 'Cola byTco', data: { ...caseContext, byTco: { pending_courses: [{ ...routed, evaluation_inbox: 'TCO' }], evaluated_courses: [] } }, guide: 'Guarda con Direct → No Transfer y verifica que el curso cambie de cola dentro de byTco.' },
    { id: 'tco-no-reviewer', title: 'Override · deshabilitar Other Reviewer', data: { ...caseContext, byTco: { pending_courses: [{ ...routed, evaluation_inbox: 'TCO' }], evaluated_courses: [] } }, variant: 'disable-reviewer', guide: 'El TCO mantiene la decisión Direct pero no puede asignar a otro revisor desde este detalle.' },
  ],
  270: [
    { id: 'final-review', title: 'Envío final válido', data: { ...caseContext, pending_courses: [], evaluated_courses: [completed] }, guide: 'Confirm & Send registra un submit y una finalización simulada.' },
    { id: 'final-pending', title: 'Pendiente bloquea el envío', data: { ...caseContext, pending_courses: [routed], evaluated_courses: [] }, guide: 'No se puede confirmar hasta resolver el pendiente.' },
    { id: 'final-duplicate', title: 'UUID duplicado después de enviar', data: { ...caseContext, pending_courses: [], evaluated_courses: [completed, { ...completed, ar_title: 'Duplicate course' }] }, guide: 'La pantalla permite enviar. Final Actions simulado detecta el UUID repetido y registra que no se persistió.' },
    { id: 'final-hide-return', title: 'Override · ocultar Return to Courses Selection', data: { ...caseContext, pending_courses: [], evaluated_courses: [completed] }, variant: 'hide-return', guide: 'Se oculta la acción de retorno sin cambiar las validaciones de envío.' },
  ],
};
