import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { parseScreens, walkItems } from '../preview/export.mjs';
import { caseContext, course, transcripts } from '../preview/fixture-data.js';
import { simulateFlow } from '../preview/flows.js';

test('el export conserva las diez pantallas, ambas variantes TSV y controles con UUID', async () => {
  const screens = parseScreens(await readFile(new URL('../exported_screens.txt', import.meta.url), 'utf8'));
  assert.deepEqual(screens.map(({ id }) => id), [274, 273, 272, 271, 270, 269, 267, 266, 255, 252]);
  const upload = screens.find(({ id }) => id === 252);
  assert.match(upload.title, /Upload Transcript V21/);
  assert.ok(walkItems(upload.pages[0].items).some(({ uuid }) => uuid === '5a75569e-fefa-44e3-839d-cd2e43d08414'));
  assert.equal(screens.find(({ id }) => id === 255).title, 'college-transcript');
});

test('la extracción simulada separa dos casos, sólo después de cargar y elegir College', () => {
  assert.equal(simulateFlow(252, { seeModel: '0' }).blocked, true);
  const { next } = simulateFlow(252, { seeModel: '0', file_upload: 501 });
  assert.deepEqual(next.map(({ screenId, data }) => [screenId, data._request.case_number]), [[255, 4101], [255, 4102]]);
});

test('Join Transcripts usa las filas del submit y conserva los cursos editados en la transición a Evaluación', () => {
  assert.equal(simulateFlow(273, { selectedTranscripts: [transcripts[1]] }).blocked, true);
  const [selection] = simulateFlow(266, { selectedTranscripts: [transcripts[0]] }).next;
  assert.equal(selection.data.college_institutions[0].transcript_id, 101);
  selection.data.status = 'Ready';
  const edited = selection.data.college_institutions[0].courses[0];
  edited.selected = true;
  edited.ar_title = 'Título editado';
  const [evaluation] = simulateFlow(267, selection.data).next;
  assert.equal(evaluation.screenId, 269);
  assert.equal(evaluation.data.pending_courses[0].ar_title, 'Título editado');

  edited.match = 'Auto';
  edited.articulation = { type: 'auto' };
  const [final] = simulateFlow(267, selection.data).next;
  assert.equal(final.screenId, 270);
  assert.equal(final.data.evaluated_courses[0].uuid, edited.uuid);
});

test('las revisiones locales conservan el curso al devolverlo de Departamento a TCO', () => {
  const [department] = simulateFlow(269, {
    ...caseContext,
    pending_courses: [{ ...course, evaluation_inbox: 'DEPARTMENT', articulation: { type: 'department', department_id: 7 } }],
  }).next;
  assert.equal(department.screenId, 271);
  assert.equal(department.data.pending_courses[0].uuid, course.uuid);
  const [tco] = simulateFlow(271, {
    ...department.data, pending_courses: [], evaluated_courses: [{
      ...department.data.pending_courses[0], evaluation_inbox: 'TCO', articulation: { type: 'tco', reassignment_reason: 'Review' },
    }],
  }).next;
  assert.equal(tco.screenId, 274);
  assert.equal(tco.data.byTco.pending_courses[0].articulation.reassignment_reason, 'Review');
});

test('Final Actions simulado distingue UUID duplicado del código de curso repetido', () => {
  const blocked = simulateFlow(270, { evaluated_courses: [course, { ...course, ar_subject: 'CS 999' }] });
  assert.equal(blocked.blocked, true);
  assert.equal(blocked.detail.APP_status, 'Final Review');
  const result = simulateFlow(270, { evaluated_courses: [course, { ...course, uuid: 'otro-uuid' }] });
  assert.equal(result.detail.APP_status, 'Completed');
});
