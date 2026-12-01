# Evaluación y revisión de cursos

El [contrato de `CollegeCourseEvaluation`](../applicant/college-course-evaluation.md) documenta las reglas de articulación y envío. Aquí se detallan las opciones del motor y sus componentes internos.

## CollegeCourseEvaluation

- **Puedes modificar:** opciones de articulación, inboxes editables, grupos, indicadores y visibilidad de acciones mediante `configuration(defaults)`.
- **Validación:** el motor conserva `canSave` y `canConfirm`. No hay callback público para reemplazar esas reglas.

**Ejemplo: ocultar el envío al estudiante y las fuentes del chat en una pantalla de evaluación.** Pasa el callback desde `handlerVue` y enlázalo en `contentVue`.

```vue
<CollegeCourseEvaluation v-model="data" :configuration="configuration" :submit="submit" />
```

```js
function configuration(defaults) {
  return {
    ...defaults,
    showSendToStudent: false,
    showCatalogChatSources: false,
  };
}
```

Verifica el guard de **Save Course** con el escenario `evaluation` de 269. `frame` es el locator de la vista previa en Playwright.

```js
await frame.getByRole('button', { name: /CS 101 Introduction/ }).click();
await frame.getByRole('button', { name: /^Direct / }).click();
const save = frame.getByRole('button', { name: 'Save Course', exact: true });
await expect(save).toBeDisabled();
await frame.getByText('No Transfer', { exact: true }).click();
await expect(save).toBeEnabled();
```

## ReviewerDestinationPicker

- **Puedes modificar:** nivel inicial con `autoSelectDefaultReviewLevel` desde el motor. Al integrar el picker directamente, puedes pasar `service` y `readonly` y manejar `input`, `groups` y `ready`.
- **Validación:** requiere nivel y grupo permitidos, cargados y listos. Antes de guardar, `POST .../review-flow/validate-selection` revalida el destino y un 422 impide guardar. La regla del motivo de Return to TCO vive en el motor.

**Ejemplo: exigir una elección explícita en un wrapper y validar el destino antes de emitirlo.** Inicializa `departmentId` en `null`, `reviewerReady` en `false` y `reviewerError` en `''`.

```vue
<div>
  <ReviewerDestinationPicker
    ref="reviewer"
    v-model="departmentId"
    :auto-select-default-level="false"
    @ready="reviewerReady = $event"
  />
  <p v-if="reviewerError" role="alert">{{ reviewerError }}</p>
  <button type="button" :disabled="!reviewerReady" @click="confirmReviewer">
    Confirmar destino
  </button>
</div>
```

```js
async function confirmReviewer() {
  if (!this.reviewerReady) return;
  this.reviewerError = '';
  try {
    await this.$refs.reviewer.validate();
    this.$emit('reviewer-confirmed', this.departmentId);
  } catch (error) {
    this.reviewerError = error.response?.data?.message || error.message;
  }
}
```

Prueba sin grupo, con grupo válido y con respuesta 422: solo el segundo caso emite `reviewer-confirmed`.

## CollegeSyllabusList

- **Puedes modificar:** etiquetas, columna de propietario, `allowUpload`, `allowDelete`, `canDeleteFile` y eventos `upload`, `download`, `delete`. El host controla cómo se persisten y filtran los adjuntos.
- **Validación:** controla las acciones visibles según el rol y el estado de edición; la API verifica IDs, tipo, tamaño y permisos. La lista no sustituye esa validación.

**Ejemplo: cambiar la etiqueta y exigir PDF de hasta 2 MiB antes de enviar al host.** También pasa `readonly` y `files` desde el padre.

```vue
<div>
  <CollegeSyllabusList
    :files="files"
    :disabled="readonly"
    :allow-delete="false"
    upload-label-prefix="Syllabus en PDF."
    upload-label-link="Adjuntar"
    @upload="acceptSyllabus"
  />
  <p v-if="fileError" role="alert">{{ fileError }}</p>
</div>
```

```js
function acceptSyllabus(file) {
  if (this.readonly) return;
  if (!file || file.type !== 'application/pdf' || file.size > 2 * 1024 * 1024) {
    this.fileError = 'Adjunta un PDF de hasta 2 MiB.';
    return;
  }
  this.fileError = '';
  this.$emit('upload-syllabus', file);
}
```

El guard del ejemplo es más restrictivo que la API estándar. `file.type` es una comprobación de cliente; la API debe validar el archivo y sus permisos.

## CourseSelector

- **Puedes modificar:** `options`, `selectionMode`, `readonly`, elementos no removibles y eventos `toggle`, `open`, `search` cuando se integra el selector. El motor construye opciones internas y externas.
- **Validación:** limita la interacción a las opciones y condiciones configuradas. Las comprobaciones de vínculos obligatorios y disponibilidad de externos corresponden al motor.

**Ejemplo: limitar la selección a un curso interno y exigir que siga en las opciones.** `internalCourses` contiene objetos con `id` y `label`; `selectedInternal` empieza como `[]`.

```vue
<div>
  <CourseSelector
    :value="selectedInternal"
    :options="internalCourses"
    selection-mode="single"
    placeholder="Busca un curso interno"
    @toggle="selectInternal"
  />
  <button type="button" :disabled="!canLinkInternal()" @click="linkInternal">
    Vincular curso
  </button>
</div>
```

```js
function selectInternal(option) {
  const previous = this.selectedInternal[0];
  const available = this.internalCourses.find((course) => course.id === option?.id);
  this.selectedInternal = available && previous?.id !== available.id ? [available] : [];
}

function canLinkInternal() {
  const selected = this.selectedInternal[0];
  return Boolean(selected && this.internalCourses.some((course) => course.id === selected.id));
}

function linkInternal() {
  if (this.canLinkInternal()) this.$emit('link-course', this.selectedInternal[0]);
}
```

## NumericStepper

- **Puedes modificar:** formato, configuración de decimales, mínimo y estado deshabilitado si integras el control.
- **Validación:** procesa la entrada numérica. El motor aplica el rango bloqueante de créditos internos de `0–10` con hasta dos decimales.

**Ejemplo: configurar pasos decimales y validar el texto sin redondear.** Valida `input` al escribir o usar los botones. Al salir del campo, `blur` entrega el texto original después del valor formateado: vuelve a comprobarlo para que el redondeo no acepte un valor inválido. Declara `creditDraft`, `validatedCredit` y `creditError` en el padre; para guardar usa `validatedCredit`, no el texto.

```vue
<div>
  <NumericStepper
    :value="creditDraft"
    :min="0"
    :step="0.25"
    :decimal-places="2"
    input-label="Créditos internos"
    @input="validateCredit"
    @blur="validateCredit"
  />
  <p v-if="creditError" role="alert">{{ creditError }}</p>
</div>
```

```js
function validateCredit(raw) {
  const value = String(raw ?? '').trim();
  const valid = /^\d+(?:\.\d{1,2})?$/.test(value) && Number(value) <= 10;
  this.creditDraft = value;
  this.validatedCredit = valid ? Number(value) : null;
  this.creditError = valid ? '' : 'Usa de 0 a 10 créditos, con hasta dos decimales.';
}
```

`0` y `10.00` son válidos; `10.01`, `2.125` y el texto vacío no dejan un crédito validado.

## CatalogChatPanel

- **Puedes modificar:** visibilidad y fuentes desde el host con `showCatalogChat` y `showCatalogChatSources`. Al integrar el panel directamente, acepta `catalogs`, `title` y `ask`.
- **Validación:** requiere pregunta no vacía y que no haya otro envío en curso. No interviene en Save Course ni en Confirm. Ocultar el chat tampoco desactiva las sugerencias de cursos.

**Ejemplo: cambiar el título y sustituir la consulta por una respuesta de prueba.** Declara `chatOpen` y `catalogs` en el padre.

```vue
<CatalogChatPanel
  title="Consultar catálogos"
  :open="chatOpen"
  :catalogs="catalogs"
  :show-sources="false"
  :ask="askPreview"
  @toggle="chatOpen = !chatOpen"
/>
```

```js
function askPreview({ question, signal, onEvent }) {
  if (signal.aborted) return;
  if (!question.trim()) throw new Error('La pregunta no puede estar vacía.');
  onEvent({ type: 'answer', delta: 'Respuesta del catálogo simulado.' });
  onEvent({ type: 'done' });
}
```

Con una pregunta de espacios, Send queda deshabilitado. Con `¿Qué cubre CS 101?` aparece la respuesta sin hacer una llamada real.

## ChangeLogTable

- **Puedes modificar:** entradas del historial entregadas por el host o su presentación en una integración propia.
- **Validación:** muestra cambios; no valida ni modifica los campos.

**Ejemplo: mostrar solo cambios de término, sin modificar la bitácora original.** Pasa a la propiedad computada `termChanges` las entradas que ya recibe el host (`changeEntries`).

```vue
<ChangeLogTable :entries="termChanges" />
```

```js
function termChanges() {
  if (!Array.isArray(this.changeEntries)) return [];
  return this.changeEntries.filter((entry) => entry?.field === 'ar_year');
}
```

Con entradas `ar_year` y `ar_grade` solo aparece el cambio de término. Sin lista válida se muestra el estado vacío; esto no modifica la validación de Term.

## CommentsLogTable

- **Puedes modificar:** entradas del historial y su visibilidad. El motor usa `showCommentsLog`; la pantalla de estudiante filtra los comentarios antes de pasarlos.
- **Validación:** es de solo lectura. El campo de comentario nuevo se valida en el formulario que lo guarda.

**Ejemplo: mostrar comentarios del estudiante usando el filtro de PLG.** En una integración con el código fuente de PLG, usa este import y una propiedad computada. El servidor debe seguir limitando qué historial entrega.

```vue
<CommentsLogTable v-if="showHistory" :entries="visibleComments" />
```

```js
import { filterCommentsLogForStudent } from '@/projects/collegev2.0/shared/utils/courseComments';

function visibleComments() {
  return filterCommentsLogForStudent(this.course?.comments_log)
    .filter((entry) => String(entry.comment ?? '').trim());
}
```

Una lista sin comentarios visibles muestra el estado vacío. Para exigir un comentario nuevo antes de guardar, la condición pertenece al formulario; la tabla solo filtra lo mostrado.

## StudentDidNotReviewIndicator

- **Puedes modificar:** datos de estado entregados por el host; la presentación está dentro del motor.
- **Validación:** señala falta de revisión del estudiante sin bloquear las acciones del curso.

**Ejemplo: mostrar el indicador solo con un UUID válido para la UI y con falta de respuesta marcada.** `selectedUuid` es el curso que está abierto en el padre.

```vue
<StudentDidNotReviewIndicator
  v-if="typeof course.uuid === 'string' && course.uuid && course.student_response_not_received === true"
  :course-uuid="course.uuid"
  :selected="course.uuid === selectedUuid"
/>
```

Un UUID ausente o `student_response_not_received: false` oculta el indicador. Con la bandera booleana `true` aparece, sin afectar el envío.
