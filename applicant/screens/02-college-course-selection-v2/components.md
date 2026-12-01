# Componentes · 267

[Ficha de pantalla](main.md) · [Escenarios del visualizador](tests.md)

## VueComponentRenderTemplate

Control `cb051083-2a8f-4821-82d4-a1a2f1fefb63`.

- **Puedes modificar:** `contentVue` y el `handlerVue` que entrega `configuration(defaults)` y conecta `submit`.
- **Validación:** las reglas de campo y el bloqueo de Continue los aplica `CoursesSelectionCollege`.

## CoursesSelectionCollege

- **Puedes modificar:** `validationApiUrl`, `validationRulesLoader`, `validationRules`, columnas y `courseChangedCriteria` mediante `configuration(defaults)`.
- **Validación:** comprueba presencia, antigüedad de Term, créditos, nota y `transfer_validation`. Una fila inválida no se selecciona o se desmarca; si no cargan las reglas, Continue se bloquea.

## TableNestedGroup

- **Puedes modificar:** celdas mediante `configuration.columns`. El host agrupa por institución y recibe cambios.
- **Validación:** muestra `getFieldValidationMeta` en las celdas configuradas y comunica la edición para reevaluar la fila.

## CellSwitch

- **Puedes modificar:** la columna de selección individual mediante `columns`.
- **Validación:** el host impide activar el switch en una fila inválida.

## TriSwitch

- **Puedes modificar:** la interacción de selección por institución si adaptas el host; el evento llama a `selectInstitution`.
- **Validación:** el grupo puede quedar parcialmente seleccionado. La acción masiva respeta el bloqueo de cada fila.

## CourseCreditsCell

- **Puedes modificar:** el editor desde `columns` o el rango desde `validationRules`.
- **Validación:** presenta el resultado de las reglas activas para `ar_credits`; la lógica de selección aplica el bloqueo.

## CellMatch

- **Puedes modificar:** [reglas o presentación de Match](../../../shared-components/course-table.md#cellmatch) desde la configuración.
- **Validación:** la celda avisa; `rowPassesValidation` bloquea la selección. La disponibilidad de reglas de equivalencia se resuelve al evaluar.

## CourseSelectionInfoCell

- **Puedes modificar:** la columna `count_rules` o su presentación de detalle.
- **Validación:** informa cantidad y disponibilidad; no decide si la regla se puede aplicar.

## AddNewRowTranscript

Montado como `AddNewCourse`.

- **Puedes modificar:** [campos, mensajes y regla de alta](../../../shared-components/course-table.md#addnewrowtranscript) con `columnsNewRow`, `validationHandlerAddCourse` y `errorsHandlerAddCourse`.
- **Validación:** exige institución y campos válidos según las reglas activas. Un campo nuevo solo se guarda si `useCollegeCourses.addCourse` lo copia.

## CellActions

- **Puedes modificar:** la acción de fila con `columns`.
- **Validación:** no ejecuta reglas académicas; el borrado abre un diálogo de confirmación.

## TModalAlert

- **Puedes modificar:** [mensaje y acción confirmada](../../../shared-components/course-table.md#tmodalalert) si adaptas el host.
- **Validación:** requiere confirmación para borrar; no valida el alta.

## GroupButtons

- **Puedes modificar:** estados `enabled-re-process` y `enabled-continue`, y acciones del pie, desde una integración propia del host. El export no expone un reemplazo por prop.
- **Validación:** Continue exige selección válida y ausencia de reproceso pendiente. Save & Finish Later guarda borrador por separado.

## GroupInformation

- **Puedes modificar:** [datos y presentación](../../../shared-components/course-table.md#groupinformation) del bloque informativo si adaptas el host.
- **Validación:** no valida la selección.

## PdfViewer

- **Puedes modificar:** [URL del PDF](../../../shared-components/course-table.md#pdfviewer) mediante el archivo de la institución seleccionada.
- **Validación:** visualizar el PDF no habilita Continue.

## ImageViewer

- **Puedes modificar:** la fuente de la imagen mediante el archivo de la institución o el visor si adaptas el host.
- **Validación:** la vista de imagen no valida los cursos.

## ResizablePanel

- **Puedes modificar:** [composición y distribución de paneles](../../../shared-components/course-table.md#resizablepanel) si adaptas el contenedor.
- **Validación:** solo controla el layout.

## DividerPanel

- **Puedes modificar:** [posición y redimensionamiento](../../../shared-components/course-table.md#dividerpanel) si adaptas el contenedor.
- **Validación:** no valida datos.
