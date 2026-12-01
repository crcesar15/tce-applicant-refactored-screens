import { anotherStudent, institution, makePdf, pdfPath, remoteRules, student, transcripts } from './fixture-data.js';

const reviewLevels = [
  { level_id: 'tco', display_label: 'TCO', sort_order: 0, active: true, group_ids: [] },
  { level_id: 'department', display_label: 'Department', sort_order: 1, active: true, group_ids: [7, 8] },
];
const reviewGroups = [
  { id: 7, name: 'Computer Science', label: 'Computer Science' },
  { id: 8, name: 'Transfer Office', label: 'Transfer Office' },
];

export function serializable(value) {
  if (value instanceof FormData) return Object.fromEntries([...value].map(([key, item]) => [key, serializable(item)]));
  if (value instanceof Blob) return { name: value.name, type: value.type, size: value.size };
  if (value === undefined) return null;
  return JSON.parse(JSON.stringify(value, (_key, item) => {
    if (item instanceof Blob) return { name: item.name, type: item.type, size: item.size };
    return item;
  }));
}

export function createMock(settings, notify) {
  const syllabus = new Map();
  let fileId = 220;
  const pdf = makePdf();
  const ok = (body = {}) => ({ status: 200, body });
  const error = (status, message) => ({ status, body: { message, error: message } });
  const logNavigate = (url) => notify('log', { type: 'Navegación', message: String(url) });

  function answer(method, url, payload) {
    const { pathname: path, searchParams: query } = url;
    if (url.origin !== location.origin) return error(501, 'Destino externo: no hay simulación configurada.');
    if (method === 'GET') {
      if (path === pdfPath) return ok(pdf);
      if (path.endsWith('/high-school-feature') || path.endsWith('/military-feature') || path.endsWith('/prospect-client')) {
        return ok({ enabled: false });
      }
      if (path.endsWith('/transcript-standalone-feature')) return ok({ enabled: Boolean(settings.standalone) });
      if (path.endsWith('/students') || path.endsWith('/students/search')) {
        if (settings.searchError) return error(503, 'Student search is unavailable (simulación).');
        const filters = JSON.parse(query.get('filters') || '[]');
        const data = [student, anotherStudent].filter((candidate) => filters.every((filter) => {
          const value = filter.subject?.value === 'name' ? `${candidate.name} ${candidate.lastname}` : candidate[filter.subject?.value];
          return String(value ?? '').toLowerCase().includes(String(filter.value ?? '').toLowerCase());
        }) && `${candidate.name} ${candidate.lastname}`.toLowerCase().includes((query.get('filter') || '').toLowerCase()));
        return ok({ data, meta: { total: data.length } });
      }
      if (path.endsWith('/college-v2/transcripts')) {
        const filters = JSON.parse(query.get('filters') || '[]');
        const sis = query.get('student_id_sis') || filters.find((filter) => filter.subject?.value === 'student_id_sis')?.value;
        const caseNumber = query.get('caseNumber');
        const data = transcripts.filter((row) => row.student_id_sis === sis).map((row) => ({
          ...row, selected: row.transferability === true && String(row.case_number) === caseNumber,
        }));
        return ok({ data, meta: { total: data.length } });
      }
      if (path.endsWith('/institutions')) return ok({ data: [institution, { id: 18, external_institution_id: 18, name: 'Sample University' }] });
      if (path.endsWith('/course-validation-rules')) {
        return settings.rulesError ? error(503, 'No se pudieron cargar las reglas (simulación).') : ok({ data: remoteRules });
      }
      if (path.endsWith('/review-flow-config')) return ok({ data: { revision: 1, review_levels: reviewLevels } });
      if (path.endsWith('/lookups/departments')) return ok({ data: query.get('review_level_id') === 'department' ? reviewGroups : [] });
      if (path.endsWith('/internal-courses')) {
        return ok({ data: [{ id: 301, course_id: 301, subject: 'CSCI 310', title: 'Database Design', credits: '3.00' }] });
      }
      if (path.endsWith('/internal-institution')) return ok({ data: { name: 'Example university catalog' } });
      if (/\/course-files\/\d+\/download$/.test(path)) {
        const id = Number(path.split('/').at(-2));
        const attachment = [...syllabus.values()].find((entry) => entry.data.id === id && entry.webEntry === path.includes('/webentry/'));
        return attachment ? ok(attachment.file) : error(404, 'No se encontró el archivo simulado.');
      }
    }
    if (method === 'POST') {
      if (/\/requests\/\d+\/files$/.test(path)) {
        if (settings.uploadAbort) return error(499, 'Subida cancelada (simulación).');
        return settings.uploadError ? error(422, 'Archivo rechazado por la API simulada.') : ok({ fileUploadId: 501 });
      }
      if (path.endsWith('/review-flow/validate-selection')) {
        const group = reviewGroups.find(({ id }) => String(id) === String(payload?.department_id));
        if (settings.reviewerReject || !group || payload?.review_level_id !== 'department') {
          return error(422, 'El grupo no está permitido para el nivel seleccionado (simulación).');
        }
        return ok({ data: group });
      }
      if (/\/courses\/[^/]+\/files$/.test(path)) {
        const file = payload instanceof FormData ? payload.get('file') : null;
        const ownerType = payload instanceof FormData ? payload.get('owner_type') : null;
        const webEntry = path.includes('/webentry/');
        if (!(Number(payload?.get?.('request_id')) > 0) || !ownerType) return error(422, 'Se requiere solicitud y tipo de propietario.');
        if (webEntry && ownerType !== 'Student') return error(403, 'Web Entry sólo admite archivos del estudiante.');
        if (!(file instanceof Blob) || file.size > 2 * 1024 * 1024 || !['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif'].includes(file.type)) {
          return error(422, 'El syllabus simulado debe ser PDF, JPG, PNG, HEIC o HEIF y no superar 2 MiB.');
        }
        const key = `${payload.get('request_id')}/${path}/${ownerType}`;
        const id = syllabus.get(key)?.data.id || ++fileId;
        const upload = { id, name: file.name, fileName: file.name, fileSize: file.size, mimeType: file.type, ownerType };
        upload.downloadUrl = path.replace(/\/courses\/[^/]+\/files$/, `/course-files/${id}/download`);
        syllabus.set(key, { data: upload, file, webEntry });
        return ok({ data: upload });
      }
      if (path.endsWith('/ai-course-matches')) return ok({ status: 'success', matches: [] });
      if (path.endsWith('/catalog-query')) {
        return ok(new Blob([
          'data: {"type":"answer","delta":"Respuesta del catálogo simulado."}\n\n',
          'data: {"type":"done"}\n\n',
        ], { type: 'text/event-stream' }));
      }
    }
    if (method === 'PUT' && /\/(?:drafts|requests)\/\d+$/.test(path)) return ok({ data: { saved: true } });
    if (method === 'DELETE' && /\/course-files\/\d+$/.test(path)) {
      const id = Number(path.split('/').pop());
      const entry = [...syllabus.entries()].find(([, attachment]) => attachment.data.id === id);
      if (!entry || entry[1].webEntry !== path.includes('/webentry/')) return error(404, 'No se encontró el archivo simulado.');
      syllabus.delete(entry[0]);
      return ok({ data: { deleted: true } });
    }
    return error(501, `Sin respuesta configurada para ${method} ${path}.`);
  }

  function request(method, input, payload, { params } = {}) {
    const url = new URL(input, `${location.origin}/`);
    for (const [key, value] of Object.entries(params || {})) {
      if (value != null) url.searchParams.set(key, String(value));
    }
    let response;
    try {
      response = answer(method, url, payload);
    } catch (cause) {
      response = error(400, cause.message);
    }
    notify('log', {
      type: 'API',
      message: `${method} ${url.pathname}${url.search}`,
      status: response.status,
      detail: { solicitud: serializable(payload), respuesta: serializable(response.body) },
    });
    return response;
  }

  async function axios(method, input, payload, config) {
    if (config?.signal?.aborted) throw new DOMException('Subida cancelada', 'AbortError');
    const { body: data, status } = request(method, input, payload, config);
    if (status === 499) throw new DOMException(data.message, 'AbortError');
    if (status >= 400) throw Object.assign(new Error(data.message), { response: { data, status } });
    return { data, status };
  }

  return {
    logNavigate,
    apiClient: {
      get: (url, config) => axios('GET', url, undefined, config),
      post: (url, body, config) => axios('POST', url, body, config),
      put: (url, body, config) => axios('PUT', url, body, config),
      delete: (url, config) => axios('DELETE', url, undefined, config),
      request: (config) => axios(config.method.toUpperCase(), config.url, config.data, config),
      defaults: { headers: { common: { 'X-CSRF-TOKEN': 'preview' } } },
    },
    async fetch(input, init = {}) {
      if (init.signal?.aborted) throw new DOMException('Petición cancelada', 'AbortError');
      const method = String(init.method || input?.method || 'GET').toUpperCase();
      let payload = init.body;
      if (typeof payload === 'string') {
        try { payload = JSON.parse(payload); } catch { /* Keep non-JSON payload for the log. */ }
      }
      const { body, status } = request(method, input?.url || input, payload);
      return body instanceof Blob
        ? new Response(body, { status })
        : Response.json(body, { status });
    },
    pdf,
  };
}
