# Componentes · 266

[Ficha de pantalla](main.md) · [Escenarios del visualizador](tests.md)

## VueComponentRenderTemplate

Control `7f4ea5ca-89ac-4e7b-a879-90ee4addcfbb`.

- **Puedes modificar:** aliases de URL en `handlerVue`, composición del estudiante inicial y manejo de `student-selected`, `selection-changed`, `submit` y `cancel`.
- **Validación:** el número de caso sugiere una preselección; el lookup y Join Transcripts resuelven los IDs fuera de este control.

## SelectTranscriptCollege

- **Puedes modificar:** `preselectedStudent` y `caseNumber` derivados de la URL, además de [`hideSearchPanel`, `useApi`, `apiPrefix` y otras props](../../../shared-components/transcript-selection.md#selecttranscriptcollege).
- **Validación:** sin SIS no hay filas para seleccionar. Solo se pueden marcar o preseleccionar filas transferibles.

## CollegeTranscriptHeader

- **Puedes modificar:** [estudiante, estado y acciones](../../../shared-components/transcript-selection.md#collegetranscriptheader) a través del selector. La pantalla maneja la salida del padre.
- **Validación:** Continue se deshabilita si no hay filas seleccionadas; no valida el formato de la URL.

## TableSelectable

- **Puedes modificar:** [columnas, predicado de fila y eventos](../../../shared-components/transcript-selection.md#tableselectable) si adaptas el selector o integras la tabla en un wrapper.
- **Validación:** aplica el predicado por fila; los permisos del archivo corresponden al lookup.

## CellTransferability

- **Puedes modificar:** [presentación de `transferability`](../../../shared-components/transcript-selection.md#celltransferability) en las columnas del selector, si adaptas el host.
- **Validación:** muestra el estado; el bloqueo de selección vive en `disableRowIf`.

## CellTypeBadge

- **Puedes modificar:** [presentación de `type`](../../../shared-components/transcript-selection.md#celltypebadge) en las columnas del selector.
- **Validación:** no determina si la fila es transferible.

## CollegeStudentSearch

- **Puedes modificar:** `hideSearchPanel` para mostrar la [búsqueda por nombre o ID](../../../shared-components/transcript-selection.md#collegestudentsearch). El export la oculta.
- **Validación:** si se muestra, Search requiere texto no vacío según el modo. La entrada estándar de 266 es la URL.
