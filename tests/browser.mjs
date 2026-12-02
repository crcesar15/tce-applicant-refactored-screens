import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { plgRequire, projectRoot } from '../preview/paths.mjs';

const { chromium, expect } = plgRequire('@playwright/test');
const port = process.env.TEST_PORT || '5193';
const origin = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ['preview/cli.mjs', process.env.TEST_BUILD ? 'preview' : 'dev'], {
  cwd: projectRoot, env: { ...process.env, PORT: port }, stdio: ['ignore', 'pipe', 'pipe'],
});
let serverOutput = '';
let browser;
let startupTimer;
try {
  await new Promise((resolve, reject) => {
    startupTimer = setTimeout(() => reject(new Error(`El servidor no arrancó.\n${serverOutput}`)), 30000);
    server.stdout.on('data', (chunk) => {
      serverOutput += chunk;
      if (serverOutput.includes(origin)) resolve();
    });
    server.stderr.on('data', (chunk) => { serverOutput += chunk; });
    server.once('error', reject);
    server.once('exit', (code) => reject(new Error(`Servidor terminó (${code}):\n${serverOutput}`)));
  });
  clearTimeout(startupTimer);
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1050 } });
  page.setDefaultTimeout(8000);
  const networkCalls = [];
  const pageErrors = [];
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || /^(?:\/api\/|\/requests\/|\/drafts\/|\/package-plg\/)/.test(url.pathname)) {
      networkCalls.push(url.href);
      return route.abort();
    }
    return route.continue();
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  const frame = page.frameLocator('iframe[title="Vista previa TCE"]');
  const mounted = () => expect(page.getByRole('status')).toHaveText(/Runtime Vue/, { timeout: 30000 });
  const open = async (screen, scenario, mode = 'screen') => {
    const params = new URLSearchParams({ screen, mode, ...(scenario ? { scenario } : {}) });
    await page.goto(`${origin}/?${params}`);
    await mounted();
  };
  const registry = async () => {
    await page.getByRole('button', { name: /^Registro/ }).click();
    return page.locator('.panel');
  };
  const submitData = async () => {
    await page.getByRole('button', { name: 'Cambios', exact: true }).click();
    const submit = page.locator('details').filter({ has: page.getByText('Último submit', { exact: true }) });
    await submit.locator('summary').click();
    return JSON.parse(await submit.locator('pre').innerText());
  };
  const aboutCourse = () => frame.getByRole('button', { name: /CS 101 Introduction/ }).click();
  const confirm = () => frame.getByRole('button', { name: 'Confirm & Send', exact: true });
  const save = () => frame.getByRole('button', { name: 'Save Course', exact: true });

  for (const [id, phrase] of [
    [252, "Upload Student's Transcript"], [255, 'Example College'], [266, 'Transcripts for: Ana Ejemplo'],
    [273, 'Search a Student'], [267, 'Courses Selection'], [269, 'Courses Evaluation'],
    [272, 'Student Course Review'], [271, 'Department Review'], [274, 'TCO Review'], [270, 'Confirm & Send'],
  ]) {
    for (const mode of ['screen', 'component']) {
      await open(id, null, mode);
      const target = id === 252 && mode === 'component' ? 'Drop your document here' : phrase;
      await expect(frame.locator('body')).toContainText(target);
      if (mode === 'screen') {
        await page.getByRole('button', { name: 'Ficha', exact: true }).click();
        const doc = page.locator('pre.doc');
        const docSection = page.getByLabel('Documento');
        await expect(doc).toContainText(`# ${id} ·`);
        await docSection.selectOption('components');
        await expect(doc).toContainText(`# Componentes · ${id}`);
        await docSection.selectOption('tests');
        await expect(doc).toContainText(`# Pruebas · ${id}`);
        const scenarioIds = await page.locator('#scenario option').evaluateAll((options) => options.map(({ value }) => value));
        const scenariosDoc = await doc.innerText();
        for (const scenarioId of scenarioIds) assert.ok(scenariosDoc.includes(`\`${scenarioId}\``), `${id}: falta documentar ${scenarioId}`);
      }
    }
  }
  console.log('✓ Diez pantallas en ambos modos');

  await open(252);
  await page.getByRole('button', { name: 'Adjuntar PDF sintético' }).click();
  await frame.getByText('Select a type').click();
  await frame.getByText('College', { exact: true }).click();
  await frame.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('button', { name: /4102.*Sample University/ })).toBeVisible();
  assert.equal((await submitData()).file_upload, 501);
  await page.getByRole('button', { name: /4101.*Example College/ }).click();
  await mounted();
  await expect(frame.getByRole('heading', { name: 'Example College' })).toBeVisible();

  await open(252, 'upload-error');
  await page.getByRole('button', { name: 'Adjuntar PDF sintético' }).click();
  await expect(frame.getByRole('alert')).toContainText('Error uploading file');
  await expect(await registry()).toContainText('API · 422 POST /requests/6100/files');
  await open(252, 'upload-abort');
  await page.getByRole('button', { name: 'Adjuntar PDF sintético' }).click();
  await expect(await registry()).toContainText('API · 499 POST /requests/6100/files');
  await expect(frame.getByText('Drop your document here', { exact: false })).toBeVisible();
  await expect(frame.getByRole('alert')).toHaveCount(0);
  await open(252, 'upload-no-file');
  await frame.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(await registry()).toContainText('Flujo bloqueado');
  await open(252, 'upload-require-file');
  await frame.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(frame.getByRole('alert')).toContainText('Carga un archivo');
  await expect(await registry()).not.toContainText('Submit');
  console.log('✓ Subida, rechazo de API y separación por institución');

  const attachPdf = () => page.getByRole('button', { name: 'Adjuntar PDF sintético' }).click();
  const statusSelect = frame.getByTestId('transcriptStatus');
  const typeSelect = frame.getByTestId('seeModel');
  const continueUpload = async () => {
    await typeSelect.getByText('Select a type').click();
    await typeSelect.getByText('College', { exact: true }).click();
    await frame.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page.getByRole('button', { name: /4101.*Example College/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /4102.*Sample University/ })).toBeVisible();
    return submitData();
  };

  await open(252, 'review');
  await page.getByLabel('Aplicar override del escenario').uncheck();
  await page.getByRole('button', { name: 'Aplicar y reiniciar' }).click();
  await mounted();
  await expect(frame.getByText('Colleges', { exact: true })).toBeVisible();
  await attachPdf();
  await expect(statusSelect).toHaveCount(0);
  const originalUpload = await continueUpload();
  assert.equal(originalUpload.file_upload, 501);
  assert.equal(originalUpload.documentType, '0');

  for (const status of ['Official', 'Unofficial', null]) {
    await open(252, 'review');
    await expect(frame.getByRole('heading', { name: "Upload Student's Transcript" })).toBeVisible();
    await expect(frame.getByText('Colleges', { exact: true })).toHaveCount(0);
    await expect(frame.getByText('Transcripts from the following are accepted:', { exact: false })).toHaveCount(0);
    await expect(statusSelect).toHaveCount(0);
    await attachPdf();
    await expect(statusSelect).toHaveText('Select status');
    const statusBox = await statusSelect.locator('[aria-haspopup]').boundingBox();
    const typeBox = await typeSelect.locator('[aria-haspopup]').boundingBox();
    assert.ok(statusBox.x + statusBox.width <= typeBox.x && statusBox.y === typeBox.y,
      'Select status aparece a la izquierda de Select a type');

    if (status) {
      await statusSelect.getByText('Select status').click();
      await statusSelect.getByText(status, { exact: true }).click();
    }
    assert.deepEqual(await continueUpload(), status ? { ...originalUpload, transcriptStatus: status } : originalUpload);
    if (status === 'Official') {
      await frame.getByTitle('Hide Document').click();
      await expect(frame.getByTitle('PDF local cargado')).toHaveCount(0);
      await frame.getByTitle('View Document').click();
      await expect(frame.getByTitle('PDF local cargado')).toBeVisible();
      await frame.getByTitle('Remove file').click();
      await expect(statusSelect).toHaveCount(0);
      await page.getByRole('button', { name: 'Entrada', exact: true }).click();
      await attachPdf();
      await expect(statusSelect).toHaveText('Select status');
    }
  }
  console.log('✓ Review en 252: original, Official, Unofficial y sin estado');

  await open(255, 'season');
  await frame.getByLabel('Season for CS 101').selectOption('fall');
  for (const [subject, season] of [['CS 222', 'winter'], ['CS 333', null]]) {
    if (!await frame.getByRole('textbox', { name: 'Subject', exact: true }).isVisible()) {
      await frame.getByText('Add Course', { exact: true }).click();
    }
    for (const [name, value] of [['Subject', subject], ['Title', 'Example'], ['Term', '2024'], ['Credits', '9'], ['Grade', 'A']]) {
      await frame.getByRole('textbox', { name, exact: true }).fill(value);
    }
    if (season) await frame.getByLabel('Season', { exact: true }).selectOption(season);
    await frame.getByRole('button', { name: 'Add Course', exact: true }).click();
  }
  await frame.getByRole('button', { name: 'Re Process' }).click();
  const { courses } = await submitData();
  assert.deepEqual(courses.map((entry) => [entry.ar_subject, entry.ar_year, entry.season || '', String(entry.ar_credits)]), [
    ['CS 101', '2024', 'fall', '3.00'], ['CS 222', '2024', 'winter', '9'], ['CS 333', '2024', '', '9'],
  ]);
  await open(255, 'match-validation');
  await frame.getByText('Manual', { exact: true }).hover();
  await expect(frame.getByText(/Credits \(In Progress\) must be 1 to 6/)).toBeVisible();
  await open(255, 'match-override');
  await frame.getByText('Manual', { exact: true }).hover();
  await expect(frame.getByText(/Credits must be between 1 and 3/)).toBeVisible();
  await page.getByLabel('Aplicar override del escenario').uncheck();
  await page.getByRole('button', { name: 'Aplicar y reiniciar' }).click();
  await mounted();
  await frame.getByText('Manual', { exact: true }).hover();
  await expect(frame.getByText(/Credits must be between 1 and 3/)).toHaveCount(0);
  await frame.getByRole('button', { name: 'Save & Finish Later' }).click();
  await expect(await registry()).toContainText('PUT /drafts/9001');
  await expect(page.locator('.panel')).toContainText('Navegación');
  await open(255, 'standalone');
  await frame.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(await registry()).toContainText('PUT /package-plg/requests/6101');
  console.log('✓ Season opcional, advertencia de Match, override y borrador en 255');

  await open(266, 'without-sis');
  await expect(frame.getByRole('button', { name: 'Continue' })).toBeDisabled();
  await open(266, 'non-transferable-case');
  await expect(frame.getByRole('row', { name: /Sample University/ })).toBeVisible();
  await expect(frame.getByRole('button', { name: 'Continue' })).toBeDisabled();
  await open(266);
  await frame.getByRole('button', { name: 'Continue' }).click();
  assert.equal((await submitData()).selectedTranscripts[0].id, 101);
  await page.getByRole('button', { name: /Abrir Courses Selection/ }).click();
  await mounted();
  await frame.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: /Abrir Courses Evaluation/ }).click();
  await mounted();
  await expect(frame.getByRole('button', { name: /CS 101 Introduction/ })).toBeVisible();

  await open(273);
  await frame.getByRole('textbox', { name: 'First Name' }).fill('Ana');
  await frame.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(frame.getByRole('row', { name: /Sample University/ }).getByRole('checkbox')).toBeDisabled();
  await frame.getByRole('row', { name: /Example College/ }).getByRole('checkbox').check();
  await frame.getByRole('button', { name: 'Continue' }).click();
  assert.equal((await submitData()).Path, 'Continue');
  await open(273, 'preselected-student');
  await expect(frame.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await page.getByLabel('Aplicar override del escenario').uncheck();
  await page.getByRole('button', { name: 'Aplicar y reiniciar' }).click();
  await mounted();
  await expect(frame.getByRole('button', { name: 'Continue' })).toBeDisabled();

  for (const scenario of ['credits-invalid', 'credits-override', 'rules-error']) {
    await open(267, scenario);
    await expect(frame.getByRole('button', { name: 'Continue' })).toBeDisabled();
  }
  await open(267, 'credits-override');
  await page.getByLabel('Aplicar override del escenario').uncheck();
  await page.getByRole('button', { name: 'Aplicar y reiniciar' }).click();
  await mounted();
  await expect(frame.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await open(267);
  await frame.getByText('Add Course', { exact: true }).click();
  await frame.locator('select').selectOption({ label: 'Example College' });
  for (const [name, value] of [['Subject', 'CS 202'], ['Title', 'Example'], ['Term', 'Fall 2024'], ['Credits', '9'], ['Grade', 'A']]) {
    await frame.getByPlaceholder(name, { exact: true }).fill(value);
  }
  const addCourse = frame.getByRole('button', { name: 'Add Course', exact: true });
  await expect(addCourse).toBeDisabled();
  await frame.getByPlaceholder('Credits', { exact: true }).fill('4');
  await expect(addCourse).toBeEnabled();
  await addCourse.click();
  console.log('✓ Entradas Applicant, Join Transcripts y bloqueo/override de créditos en 267');

  await open(269);
  await aboutCourse();
  await frame.getByRole('button', { name: /^Direct / }).click();
  await expect(save()).toBeDisabled();
  await frame.getByText('No Transfer', { exact: true }).click();
  await save().click();
  await confirm().click();
  await expect(page.getByRole('button', { name: /Abrir revisión final/ })).toBeVisible();
  await open(269, 'reviewer-reject');
  await aboutCourse();
  await frame.getByRole('button', { name: /^Other Reviewer/ }).click();
  await frame.getByLabel('Reviewer Group').selectOption({ label: 'Computer Science' });
  await save().click();
  await expect(await registry()).toContainText('API · 422 POST /api/1.0/package-plg/college-v2/review-flow/validate-selection');
  await open(269, 'automatch-missing');
  await aboutCourse();
  await expect(frame.getByTestId('rule-availability-badge')).toHaveText(/Unavailable/);
  await expect(save()).toBeDisabled();
  for (const [id, scenario] of [[269, 'evaluation-no-reviewer'], [274, 'tco-no-reviewer']]) {
    await open(id, scenario);
    await aboutCourse();
    await expect(frame.getByRole('button', { name: /^Other Reviewer/ })).toBeDisabled();
  }

  for (const scenario of ['student-missing-term', 'student-review']) {
    await open(272, scenario);
    await aboutCourse();
    await frame.getByRole('textbox', { name: 'Description' }).fill('Contenido sintético');
    await frame.getByRole('textbox', { name: 'Additional comments' }).fill('Comentario de prueba');
    if (scenario === 'student-missing-term') {
      await expect(save()).toBeDisabled();
    } else {
      await page.getByRole('button', { name: 'Adjuntar PDF sintético' }).click();
      await expect(frame.locator('body')).toContainText('transcript-sintetico.pdf');
      await save().click();
      await confirm().click();
      assert.equal((await submitData()).byStudent.evaluated_courses[0].student_reviewed, true);
    }
  }
  await open(272, 'student-edit-term');
  await aboutCourse();
  await frame.getByRole('textbox', { name: 'Term' }).fill('2024');
  await frame.getByRole('textbox', { name: 'Description' }).fill('Contenido sintético');
  await frame.getByRole('textbox', { name: 'Additional comments' }).fill('Comentario de prueba');
  await expect(save()).toBeEnabled();

  await open(271, 'department-no-chat');
  await expect(frame.getByRole('button', { name: 'Open catalog chatbot' })).toHaveCount(0);
  await open(271);
  await aboutCourse();
  await frame.getByRole('button', { name: /^Return to TCO/ }).click();
  await expect(save()).toBeDisabled();
  await frame.getByRole('textbox', { name: 'Reason' }).fill('Revisar en TCO');
  await save().click();
  await confirm().click();
  await page.getByRole('button', { name: /Abrir TCO Review/ }).click();
  await mounted();
  await aboutCourse();
  await frame.getByRole('button', { name: /^Direct / }).click();
  await frame.getByText('No Transfer', { exact: true }).click();
  await save().click();
  await confirm().click();
  assert.equal((await submitData()).byTco.evaluated_courses[0].articulation.is_transferable, false);
  console.log('✓ Validaciones de Evaluación, Student Review, Departamento y TCO');

  await open(270, 'final-pending');
  await expect(confirm()).toBeDisabled();
  await open(270, 'final-duplicate');
  await confirm().click();
  await expect(await registry()).toContainText('Final Actions simulado bloqueó la persistencia por UUID duplicado');
  await open(270, 'final-hide-return');
  await expect(frame.getByRole('button', { name: 'Return to Courses Selection', exact: true })).toHaveCount(0);
  await expect(confirm()).toBeEnabled();
  await open(270);
  await confirm().click();
  await expect(await registry()).toContainText('Final Actions simulado: Completed.');
  assert.deepEqual(networkCalls, []);
  assert.deepEqual(pageErrors, []);
  console.log('✓ Envío final válido, bloqueo posterior por duplicado y cero solicitudes a ProcessMaker');
} finally {
  clearTimeout(startupTimer);
  if (browser) await browser.close();
  if (server.exitCode === null && server.signalCode === null) {
    const exited = once(server, 'exit');
    server.kill();
    await exited;
  }
}
