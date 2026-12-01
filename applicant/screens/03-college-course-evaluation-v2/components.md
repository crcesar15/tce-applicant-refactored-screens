# Componentes · 269

[Ficha de pantalla](main.md) · [Escenarios del visualizador](tests.md) · [Motor compartido](../../college-course-evaluation.md)

## VueComponentRenderTemplate

Control `0935315e-eb99-4739-bb0d-07a505562503`.

- **Puedes modificar:** props y conexión de `submit` en `contentVue`, `configuration(defaults)` en `handlerVue` y `Uses` para indicar el componente que monta el control.
- **Validación:** el motor decide si habilita Save Course y Confirm. El control exportado no añade reglas de créditos ni de asignación.

## CollegeCourseEvaluation

- **Puedes modificar:** `articulationTypeOptions`, `editablePendingInboxes`, `courseGroups`, `overviewIndicators`, chat y visibilidad de acciones mediante `configuration(defaults)`. `canSave` y `canConfirm` no tienen callbacks públicos.
- **Validación:** Direct/No Transfer no requiere vínculos. Transfer exige complejidad, equivalencia o sustitución, cursos internos y externos disponibles cuando corresponda. Automatch exige regla elegida, externos disponibles y créditos válidos. Enviar al estudiante cambia las opciones disponibles. Confirm exige al menos un curso y ninguna decisión local pendiente.

## ReviewerDestinationPicker

- **Puedes modificar:** `autoSelectDefaultReviewLevel`; en una integración directa, [servicio y eventos](../../../shared-components/course-review.md#reviewerdestinationpicker).
- **Validación:** Other Reviewer requiere nivel y grupo permitidos y validación de la API antes de guardar. Un 422 bloquea el guardado; el motivo es opcional.

## CollegeSyllabusList

- **Puedes modificar:** [etiquetas, columnas, acciones y eventos](../../../shared-components/course-review.md#collegesyllabuslist) en una integración propia.
- **Validación:** las acciones se limitan por rol; la API verifica IDs, tipo, tamaño y permisos.

## CourseSelector

- **Puedes modificar:** [opciones, selección y búsqueda](../../../shared-components/course-review.md#courseselector) en una integración del motor.
- **Validación:** el motor comprueba vínculos obligatorios y disponibilidad de externos.

## NumericStepper

- **Puedes modificar:** [formato y estado de edición](../../../shared-components/course-review.md#numericstepper) en una integración del motor.
- **Validación:** el motor bloquea Save si los créditos internos no están entre `0` y `10` o tienen más de dos decimales.

## CatalogChatPanel

- **Puedes modificar:** `showCatalogChat`, `showCatalogChatSources` y, en una integración directa, [catálogos y servicio de consulta](../../../shared-components/course-review.md#catalogchatpanel).
- **Validación:** una pregunta no vacía y un envío a la vez. No valida la articulación.

## ChangeLogTable

- **Puedes modificar:** [entradas y presentación](../../../shared-components/course-review.md#changelogtable) si adaptas el historial.
- **Validación:** solo muestra cambios.

## CommentsLogTable

- **Puedes modificar:** `showCommentsLog` y los [datos del historial](../../../shared-components/course-review.md#commentslogtable).
- **Validación:** solo muestra comentarios existentes.

## StudentDidNotReviewIndicator

- **Puedes modificar:** [estado que alimenta el indicador](../../../shared-components/course-review.md#studentdidnotreviewindicator).
- **Validación:** señala falta de respuesta sin bloquear Save ni Confirm.
