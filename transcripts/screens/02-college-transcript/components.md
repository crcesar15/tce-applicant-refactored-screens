# Componentes · 255

[Ficha de pantalla](main.md) · [Escenarios del visualizador](tests.md)

## VueComponentRenderTemplate

Control `6194c0b3-2ec2-49b5-9269-eda3ca8a10a7`.

- **Puedes modificar:** bindings en `contentVue` y la función `configuration(defaults)` en `handlerVue`; el export usa el slot `transcript-general-info`.
- **Validación:** aplica las reglas que implementan el host y sus hijos; el control no añade un bloqueo propio para Match.

## CollegeTranscript

- **Puedes modificar:** mapeo `getData`/`setData`, criterio `courseChangedCriteria` y slots `header`, `student`, `institution`, `transcript-general-info`, `courses`, `courses-footer`, `buttons-footer`, `footer` y `panel-right`.
- **Validación:** coordina el estado de transferencia/reproceso. Por defecto, cambiar `ar_subject` invalida Match; una advertencia de Match no bloquea toda la pantalla.

## FormHtmlViewer

Control `65627808-8441-451c-941c-fca0eea7717c`.

- **Puedes modificar:** texto y presentación de `multipleRequestsCreated`.
- **Validación:** informa qué casos se crearon; no valida ni crea casos.

## StudentCollege

- **Puedes modificar:** slot `student`, slots de detalle, `studentApiUrl` y manejo de `input`/`input-search` en una integración propia.
- **Validación:** gestiona selección y datos del estudiante. No aplica las reglas académicas de los cursos.

## InstitutionCollege

- **Puedes modificar:** slot `institution`, `institutionApiUrl` y selección comunicada por `input`.
- **Validación:** el padre y el flujo deciden el estado de transferencia/revisión.

## GroupInformation

- **Puedes modificar:** el bloque completo con `transcript-general-info` o su contenido predeterminado con `transcript-general-group-content`.
- **Validación:** [muestra información](../../../shared-components/course-table.md#groupinformation) sin validar cursos.

## TableComposable

- **Puedes modificar:** `configuration.columns`, tipos de celda, `valueFormatter` y `cellValidate`. Para una columna editable personalizada como Season, emite `change`.
- **Validación:** las celdas estándar comprueban presencia de `ar_subject`, `ar_title`, `ar_year`, `ar_credits` y `ar_grade`. La señal de `cellValidate` es visual.

## CellMatch

- **Puedes modificar:** `configuration.validationRules(data)` o sustituir la celda en `columns`.
- **Validación:** muestra el primer fallo de código, título, antigüedad, créditos o nota. Los rangos vienen de `requestVar` y las notas de `dataValidate`. [No bloquea el alta ni el submit](../../../shared-components/course-table.md#cellmatch).

## CellScore

- **Puedes modificar:** columna `ar_total_score` y su `valueFormatter`.
- **Validación:** muestra confianza redondeada o `-`; no decide si el curso es válido.

## CellActions

- **Puedes modificar:** acción de fila mediante `columns`; el borrado estándar abre confirmación.
- **Validación:** no comprueba créditos, notas ni Match.

## TModalAlert

- **Puedes modificar:** [texto y acciones del diálogo](../../../shared-components/course-table.md#tmodalalert) si sustituyes el bloque de cursos.
- **Validación:** el borrado requiere confirmación.

## AddNewRowTranscript

Montado como `AddNewCourse`.

- **Puedes modificar:** [campos, mensajes y regla de alta](../../../shared-components/course-table.md#addnewrowtranscript) con `columnsNewRow`, `validationHandlerAddCourse` y `errorsHandlerAddCourse`; personaliza el objeto guardado con `addCourse`.
- **Validación:** exige código, título, año, créditos y nota presentes. No aplica el rango de Match. Season es opcional en la variante local.

## FooterCollege

- **Puedes modificar:** botones mediante `buttons-footer` y sus acciones mediante `onSaveAndFinishLater`, `onReprocess` y `onStartTCE`.
- **Validación:** Re Process exige estado `reprocess`; Start TCE exige `transferable`. Los avisos de Match no gobiernan esos botones.

## DownloadResponse

Pie utilizado en modo standalone.

- **Puedes modificar:** `slotFooter`, `dataSlotFooter` y destino después de guardar.
- **Validación:** indica que no puede guardar si falta ID de solicitud. Los rechazos de actualización vienen de la API.

## PdfViewer

- **Puedes modificar:** el documento con `fileUrl` o el [visor](../../../shared-components/course-table.md#pdfviewer) completo con `panel-right`.
- **Validación:** sin URL se muestra el estado vacío; no valida el caso.

## ResizablePanel

- **Puedes modificar:** [composición de los paneles](../../../shared-components/course-table.md#resizablepanel) si sustituyes el contenedor; `panel-right` permite cambiar solo su contenido derecho.
- **Validación:** solo controla la distribución.

## DividerPanel

- **Puedes modificar:** [ubicación y conexión del separador](../../../shared-components/course-table.md#dividerpanel) si adaptas el contenedor.
- **Validación:** no valida datos.
