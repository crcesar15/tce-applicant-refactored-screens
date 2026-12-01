# Componentes · 271

[Ficha de pantalla](main.md) · [Escenarios del visualizador](tests.md) · [Motor compartido](../../college-course-evaluation.md)

## VueComponentRenderTemplate

Control `06557c5b-60e4-47c5-bf02-4c7ea359ce25`.

- **Puedes modificar:** `contentVue` para pasar props y `handlerVue` para suministrar `configuration(defaults)` y conectar el submit de la iteración.
- **Validación:** la pantalla delega las reglas de guardado y envío al wrapper y al motor.

## CollegeDepartmentCourseReview

- **Puedes modificar:** `configuration`, chat y `navigate`; ajusta acciones, inboxes editables, grupos e indicadores de la iteración actual.
- **Validación:** el wrapper estándar no ofrece envío al estudiante. Confirm cuenta toda la cola pendiente y exige al menos un curso. Las decisiones `department` y `tco` pasan a evaluados de la iteración para permitir el envío.

## CollegeCourseEvaluation

- **Puedes modificar:** [opciones y comportamiento configurables](../../college-course-evaluation.md#contrato-y-extensión) a través del wrapper. No hay callback público para sustituir las validaciones internas.
- **Validación:** Return to TCO exige motivo no vacío. Direct/Transfer y Automatch verifican vínculos, reglas y créditos internos según la decisión.

## ReviewerDestinationPicker

- **Puedes modificar:** `autoSelectDefaultReviewLevel`; [servicio y eventos](../../../shared-components/course-review.md#reviewerdestinationpicker) si integras el picker directamente.
- **Validación:** Other Reviewer requiere nivel y grupo permitidos, confirmados por la API. El motivo de Return to TCO se comprueba en el motor.

## CollegeSyllabusList

- **Puedes modificar:** [etiquetas, acciones y permisos visuales](../../../shared-components/course-review.md#collegesyllabuslist).
- **Validación:** las acciones dependen del rol; la API comprueba tipo, tamaño y permisos.

## CourseSelector

- **Puedes modificar:** [opciones, modo de selección y búsqueda](../../../shared-components/course-review.md#courseselector) en una integración del motor.
- **Validación:** los vínculos requeridos los verifica el motor.

## NumericStepper

- **Puedes modificar:** [formato, mínimo y edición](../../../shared-components/course-review.md#numericstepper) en una integración del motor.
- **Validación:** el motor bloquea créditos internos fuera de `0–10` o con más de dos decimales.

## CatalogChatPanel

- **Puedes modificar:** `showCatalogChat` y `showCatalogChatSources`; el export usa `true` por defecto y el YAML de referencia los desactiva. Consulta las [opciones del panel](../../../shared-components/course-review.md#catalogchatpanel).
- **Validación:** requiere pregunta no vacía y un solo envío activo. No valida el curso.

## ChangeLogTable

- **Puedes modificar:** [datos y presentación del historial de cambios](../../../shared-components/course-review.md#changelogtable).
- **Validación:** solo lectura; no bloquea el envío.

## CommentsLogTable

- **Puedes modificar:** `showCommentsLog` y las [entradas mostradas](../../../shared-components/course-review.md#commentslogtable).
- **Validación:** no valida campos nuevos.

## StudentDidNotReviewIndicator

- **Puedes modificar:** [estado mostrado por el indicador](../../../shared-components/course-review.md#studentdidnotreviewindicator).
- **Validación:** solo informa que falta revisión del estudiante.
