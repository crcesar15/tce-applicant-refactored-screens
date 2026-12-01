# Componentes · 273

[Ficha de pantalla](main.md) · [Escenarios del visualizador](tests.md)

## VueComponentRenderTemplate

Control `88761a3c-2a82-44f5-89da-20ee98a9aaf6`.

- **Puedes modificar:** `handlerVue` para componer `preselectedStudent`, `caseNumber` y el payload `APP_*`. La variante local lee el estudiante al evaluar la prop computada.
- **Validación:** antes de `submit` requiere estudiante y al menos una fila. El lookup y el flujo conservan las comprobaciones de servidor.

## SelectTranscriptCollege

- **Puedes modificar:** [props de arranque, API y eventos](../../../shared-components/transcript-selection.md#selecttranscriptcollege). Esta pantalla pasa `preselectedStudent`, `caseNumber` y `useApi` desde el export.
- **Validación:** lista por SIS, impide marcar filas no transferibles y muestra los fallos de búsqueda o carga. El número de caso no fuerza una selección.

## CollegeStudentSearch

- **Puedes modificar:** [modo, criterios y manejo de resultados](../../../shared-components/transcript-selection.md#collegestudentsearch) si adaptas el panel; el host puede mostrarlo u ocultarlo.
- **Validación:** Search exige nombre, apellido o texto de ID según el modo. La búsqueda resuelve la existencia del estudiante.

## StudentCard

- **Puedes modificar:** [datos y presentación](../../../shared-components/transcript-selection.md#studentcard) mediante una integración propia del panel.
- **Validación:** presenta y permite elegir un resultado; no valida al estudiante.

## CollegeTranscriptHeader

- **Puedes modificar:** [estudiante mostrado, estado y eventos](../../../shared-components/transcript-selection.md#collegetranscriptheader) a través del selector.
- **Validación:** Continue se deshabilita sin selección. El handler de pantalla repite la comprobación al enviar.

## TableSelectable

- **Puedes modificar:** [columnas y eventos de selección o preview](../../../shared-components/transcript-selection.md#tableselectable) al adaptar el selector.
- **Validación:** aplica el predicado que impide marcar una fila no transferible.

## CellTransferability

- **Puedes modificar:** [columna `transferability`](../../../shared-components/transcript-selection.md#celltransferability) dentro del selector.
- **Validación:** solo muestra el estado; el bloqueo vive en el selector.

## CellTypeBadge

- **Puedes modificar:** [columna `type`](../../../shared-components/transcript-selection.md#celltypebadge) dentro del selector.
- **Validación:** solo muestra el tipo.
