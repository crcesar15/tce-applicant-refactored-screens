import { cases, revision } from '../transcripts/fixtures/scenarios.js';
import { anotherStudent, caseContext, course, institution, student, transcripts } from './fixture-data.js';

function next(screenId, title, data) {
  return { screenId, title, data };
}

const queue = (pending_courses = [], evaluated_courses = []) => ({ pending_courses, evaluated_courses });
const rows = (list) => Array.isArray(list) ? list.filter((row) => row && typeof row === 'object') : [];
const queued = (bag) => [...rows(bag?.pending_courses), ...rows(bag?.evaluated_courses)];
const finalReview = (data, pending, evaluated) => next(270, 'Abrir revisión final', {
  ...data, ...queue(pending, evaluated), APP_status: 'Final Review', flagPending: pending.length > 0,
});
const selection = (data) => next(267, 'Abrir Courses Selection', { ...data, status: 'Draft' });

function routeReviews(data, courses) {
  const student = [];
  const tco = [];
  const department = new Map();
  const pending = [];
  const evaluated = [];
  for (const entry of courses) {
    switch (entry.evaluation_inbox) {
      case 'STUDENT':
      case 'STUDENT_DEPARTMENT':
        student.push(entry);
        break;
      case 'DEPARTMENT': {
        const id = entry.articulation?.department_id || entry.department_id || 7;
        if (!department.has(id)) department.set(id, []);
        department.get(id).push(entry);
        break;
      }
      case 'TCO':
        tco.push(entry);
        break;
      default:
        if (entry.articulation?.type || entry.match === 'Auto') evaluated.push(entry);
        else pending.push({ ...entry, evaluation_inbox: 'PENDING' });
    }
  }
  const byDepto = [...department].map(([id, entries]) => ({
    department_id: id, department_name: entries[0].articulation?.department_name || `Department ${id}`,
    ...queue(entries),
  }));
  const routed = { ...data, ...queue(pending, evaluated), byStudent: queue(student), byTco: queue(tco), byDepto };
  const options = [];
  if (student.length) options.push(next(272, 'Abrir Student Review', routed));
  byDepto.forEach((group, index) => options.push(next(271, `Department Review · ${group.department_name}`, {
    ...group, _request: data._request, _parent: routed, previewDepartmentIndex: index,
  })));
  if (tco.length) options.push(next(274, 'Abrir TCO Review', routed));
  return options.length ? options : [finalReview(routed, pending, evaluated)];
}

function mergeReviews(data, departmentResult) {
  const byDepto = rows(data.byDepto).flatMap((group, index) => (
    index === departmentResult?.previewDepartmentIndex ? queued(departmentResult) : queued(group)
  ));
  if (departmentResult && data.byDepto?.[departmentResult.previewDepartmentIndex] == null) byDepto.push(...queued(departmentResult));
  return [...queued(data), ...queued(data.byStudent), ...queued(data.byTco), ...byDepto];
}

export function simulateFlow(screenId, data) {
  if (data.APP_status === 'Canceled' || data.status === 'Cancel') return { message: 'Se registró la cancelación simulada.' };
  switch (screenId) {
    case 252:
      if (!data.file_upload || data.seeModel !== '0') {
        return { message: 'El handler emitió submit, pero el escenario de extracción requiere un PDF cargado y tipo College.', blocked: true };
      }
      return {
        message: 'Extracción simulada: dos casos por institución.',
        detail: { multipleRequestsCreated: cases },
        next: cases.map((entry, index) => next(255, `${entry.caseNumber} · ${entry.institutionName}`, revision(index))),
      };
    case 255:
      if (data.RevPath === 'Re Process') {
        const updated = { ...data, RevPath: '', screenValidChanges: null };
        return { message: 'Se registró el reproceso simulado.', next: [next(255, 'Abrir revisión después del reproceso', updated)] };
      }
      if (data.RevPath === 'Start TCE') {
        return {
          message: 'Se registró la entrada a Applicant.',
          next: [next(273, 'Abrir Select Transcripts', {
            _request: caseContext._request,
            student: data.student,
            case_number: data._request?.case_number,
          })],
        };
      }
      return { message: 'Se registró la salida de la revisión.' };
    case 266:
    case 273: {
      const ids = new Set(rows(data.selectedTranscripts).map((entry) => String(entry.id)));
      const selected = transcripts.filter((entry) => ids.has(String(entry.id)) && entry.transferability);
      if (!selected.length) return { message: 'Join Transcripts simulado: falta un ID sintético transferible.', blocked: true };
      const selectedStudent = data.student || data.selectedStudent || {};
      const knownStudent = [student, anotherStudent].find((entry) => entry.student_id_sis === selectedStudent.student_id_sis);
      const college_institutions = selected.map((entry) => ({
        transcript_id: entry.id, institution_id: institution.id, institution_name: institution.name,
        institution_code: institution.institution_code,
        file: { id: 501, name: entry.file_name, url: entry.file_upload_link },
        courses: [{ ...course, match: 'AutoSelect' }],
      }));
      return {
        message: 'Join Transcripts simulado: se cargaron los cursos de los IDs transferibles seleccionados.',
        next: [selection({ ...caseContext, ...data, student: { ...knownStudent, ...selectedStudent }, college_institutions })],
      };
    }
    case 267: {
      if (data.status === 'Reprocess') {
        return { message: 'Execute Data Actions simulado: se vuelve a abrir la selección.', next: [next(267, 'Abrir Courses Selection', { ...data, isReprocess: false })] };
      }
      if (data.status !== 'Ready') return { message: 'Se registró la acción del caso.' };
      const selected = rows(data.college_institutions).flatMap((group) => rows(group.courses)
        .filter((entry) => entry.selected !== false));
      const evaluated = selected.filter((entry) => entry.match === 'Auto' && entry.articulation && entry.transfer_validation?.valid !== false);
      const pending = selected.filter((entry) => !evaluated.includes(entry)).map((entry) => ({ ...entry, evaluation_inbox: 'PENDING' }));
      return {
        message: 'Execute Data Actions simulado: se repartieron los cursos seleccionados según su articulación actual.',
        next: [pending.length ? next(269, 'Abrir Courses Evaluation', {
          ...data, ...queue(pending, evaluated), byStudent: queue(), byTco: queue(), byDepto: [],
        }) : finalReview(data, [], evaluated)],
      };
    }
    case 269:
    case 274:
    case 271: {
      if (data.status === 'ReturnToCoursesSelection') return { message: 'Se registró el retorno.', next: [selection(data)] };
      const parent = screenId === 271 ? (data._parent || {}) : data;
      const courses = mergeReviews(parent, screenId === 271 ? data : undefined);
      return { message: 'Courses Actions simulado: destino según el inbox de la decisión.', next: routeReviews(parent, courses) };
    }
    case 272: {
      const completed = queued(data.byStudent).map((entry) => ({
        ...entry,
        require_additional_information_from_student: false,
        articulation: entry.articulation?.type === 'direct' ? { ...entry.articulation, type: null } : entry.articulation,
        evaluation_inbox: entry.articulation?.type === 'department' ? 'DEPARTMENT' : 'TCO',
      }));
      const normalized = { ...data, byStudent: queue([], completed) };
      return { message: 'Student Actions simulado: la revisión vuelve al revisor.', next: routeReviews(normalized, mergeReviews(normalized)) };
    }
    case 270: {
      if (data.status === 'ReturnToCoursesSelection') return { message: 'Se registró el retorno.', next: [selection(data)] };
      const uuids = rows(data.evaluated_courses).map((entry) => String(entry.uuid ?? '').trim()).filter(Boolean);
      const duplicates = [...new Set(uuids.filter((uuid, index) => uuids.indexOf(uuid) !== index))];
      return duplicates.length
        ? { message: 'Final Actions simulado bloqueó la persistencia por UUID duplicado.', detail: { hasDuplicates: true, APP_status: 'Final Review', duplicates }, blocked: true }
        : { message: 'Final Actions simulado: Completed.', detail: { hasDuplicates: false, APP_status: 'Completed' } };
    }
    default:
      return { message: 'Submit registrado.' };
  }
}
