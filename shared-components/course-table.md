# Tabla y alta de cursos

## AddNewRowTranscript

- **Puedes modificar:** columnas, tipos de campo, layout, mensajes y regla de alta mediante `columnsNewRow`, `validationHandlerAddCourse` y `errorsHandlerAddCourse`, cuando el host pasa esa configuración. El formulario emite `addNewRow`; el host decide qué persiste.
- **Validación:** el formulario aplica el callback que recibe. En 255 el callback estándar comprueba presencia de los campos del curso y `addCourse` conserva campos extra. En 267 también requiere institución y usa las reglas activas de selección; `useCollegeCourses.addCourse` decide qué campos se copian.

**Ejemplo en 255: añadir una nota obligatoria sin reemplazar las validaciones existentes.** Incorpora estos cambios al callback `configuration` del Handler Vue, conservando el resto de la configuración exportada.

```js
function configuration(defaults) {
  const hasNote = (row) => Boolean(String(row.verification_note ?? '').trim());

  return {
    ...defaults,
    columnsNewRow: (columns) => [
      ...defaults.columnsNewRow(columns),
      {
        name: 'verification_note',
        placeholder: 'Nota de revisión',
        validate: true,
        errorMessage: 'Escribe una nota de revisión.',
        span: 4,
      },
    ],
    validationHandlerAddCourse: (row) => defaults.validationHandlerAddCourse(row) && hasNote(row),
    errorsHandlerAddCourse: (row) => ({
      ...defaults.errorsHandlerAddCourse(row),
      verification_note: !hasNote(row),
    }),
  };
}
```

Con los demás campos completos, una nota de solo espacios bloquea **Add Course**. Una nota válida permite el alta y el `addCourse` estándar de 255 la conserva. En 267 hay que revisar también el mapeo de alta antes de esperar esa salida.

## CellMatch

- **Puedes modificar:** `validationRules` o la celda que se coloca en la columna Match mediante `configuration.columns`.
- **Validación:** presenta el primer fallo de las reglas que recibe. La celda por sí sola no bloquea el alta ni el envío. En 255 las reglas de Match son distintas de las del alta; en 267 el host usa las reglas de selección también para bloquear filas y Continue.

**Ejemplo en 255: advertir cuando los créditos quedan fuera de 1–3.** Combina este callback con la configuración del control.

```js
function configuration(defaults) {
  return {
    ...defaults,
    validationRules: (data) => ({
      ...defaults.validationRules(data),
      ar_credits: [{
        type: 'between',
        min: 1,
        max: 3,
        message: 'Los créditos deben estar entre {min} y {max}.',
      }],
    }),
  };
}
```

Una fila válida con 4 créditos muestra el aviso en **Match**. Si el requisito es bloquear también el alta en 255, aplica la misma regla en `validationHandlerAddCourse` y muestra el mensaje desde `errorsHandlerAddCourse`.

## TModalAlert

- **Puedes modificar:** título, mensaje, botones y eventos `confirm`/`cancel` al integrar el diálogo directamente. En las pantallas que lo usan, el host decide qué curso se está borrando.
- **Validación:** pide confirmación de la acción; no valida los campos del curso.

**Ejemplo: cambiar textos y comprobar que la fila todavía existe al confirmar.** El padre abre `deleteOpen` al seleccionar una fila y conserva su `row_id` en `pendingDeleteId`.

```vue
<TModalAlert
  v-model="deleteOpen"
  title="Quitar curso"
  message="El curso se quitará de esta lista."
  confirm-text="Quitar"
  cancel-text="Conservar"
  :show-cancel="true"
  @confirm="removePendingCourse"
  @cancel="pendingDeleteId = null"
/>
```

```js
function removePendingCourse() {
  const id = this.pendingDeleteId;
  this.pendingDeleteId = null;
  if (id == null || !this.courses.some((course) => course.row_id === id)) return;
  this.courses = this.courses.filter((course) => course.row_id !== id);
}
```

Cancelar no cambia `courses`; confirmar sobre una fila que ya se quitó tampoco.

## ResizablePanel

- **Puedes modificar:** contenido a cada lado y composición del panel mediante sus slots en una integración directa.
- **Validación:** solo controla el layout.

**Ejemplo: definir anchos mínimos y sustituir el contenido de ambos paneles.**

```vue
<ResizablePanel
  initial-left-width="60%"
  :left-min-width="360"
  :right-min-width="240"
>
  <template #left>
    <div data-testid="courses-panel">Cursos</div>
  </template>
  <template #right>
    <div data-testid="document-panel">Documento</div>
  </template>
</ResizablePanel>
```

En una prueba Playwright, con un contenedor de al menos 601 px, prueba el arrastre hacia ambos extremos y verifica el layout. Esto no valida datos del caso.

```js
await expect(page.getByTestId('courses-panel')).toBeVisible();
await expect(page.getByTestId('document-panel')).toBeVisible();
const left = await page.getByTestId('courses-panel').boundingBox();
const right = await page.getByTestId('document-panel').boundingBox();
expect(left.width).toBeGreaterThanOrEqual(360);
expect(right.width).toBeGreaterThanOrEqual(240);
```

## DividerPanel

- **Puedes modificar:** colocación y conexión con el redimensionamiento del contenedor.
- **Validación:** no valida datos de pantalla.

**Ejemplo: colocar el separador de PLG y usar su callback para iniciar el arrastre.** Si el padre mantiene `locked: true`, ignora el inicio del arrastre; es una condición de interfaz, no de formulario.

```vue
<ResizablePanel>
  <template #left>
    <div>Cursos</div>
  </template>
  <template #divider="{ startResize }">
    <DividerPanel :mousedown="event => { if (!locked) startResize(event); }" />
  </template>
  <template #right>
    <div>Documento</div>
  </template>
</ResizablePanel>
```

Compara el arrastre con `locked: false` y `locked: true`: solo en el primer caso deben cambiar los anchos.

## GroupInformation

- **Puedes modificar:** datos, título, colapso y contenido del grupo con las props y slots disponibles en cada host.
- **Validación:** muestra información; no aplica reglas de alta ni selección.

**Ejemplo: editar un código de institución y dejar la validación al padre.** La marca `required` muestra un asterisco. Inicializa `institutionInfo` con `[{ key: 'code', label: 'Código', value: '', editable: true, required: true }]`.

```vue
<div>
  <GroupInformation v-model="institutionInfo" title="Institución" :collapse="true" />
  <button type="button" :disabled="!hasInstitutionCode()" @click="continueWithInstitution">
    Continuar
  </button>
</div>
```

```js
function hasInstitutionCode() {
  const code = this.institutionInfo.find((item) => item.key === 'code');
  return Boolean(String(code?.value ?? '').trim());
}

function continueWithInstitution() {
  if (!this.hasInstitutionCode()) return;
  this.$emit('continue', this.institutionInfo);
}
```

## PdfViewer

- **Puedes modificar:** URL del PDF y, cuando la pantalla lo ofrece, el slot que contiene el visor.
- **Validación:** muestra el documento o el host presenta el estado sin archivo. Abrir el visor no valida el contenido ni habilita el envío.

**Ejemplo: cargar solo la ruta PDF sintética aceptada por el wrapper.** `fileUrl` es el dato del caso y `pdfUrl` una propiedad computada. La clave vuelve a montar el visor si se cambia de archivo.

```vue
<div>
  <PdfViewer v-if="pdfUrl" :key="pdfUrl" :url="pdfUrl" />
  <p v-else>No hay un PDF disponible para este caso.</p>
</div>
```

```js
function pdfUrl() {
  return this.fileUrl === '/fixtures/transcript.pdf' ? this.fileUrl : null;
}
```

La comprobación anterior solo acepta el fixture del laboratorio. En una integración real, valida la referencia con el backend; el servidor debe comprobar acceso y tipo de archivo.
