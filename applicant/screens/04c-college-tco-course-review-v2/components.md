# Componentes · 274

[Ficha de pantalla](main.md) · [Escenarios del visualizador](tests.md) · [Motor compartido](../../college-course-evaluation.md)

## VueComponentRenderTemplate

Control `62e95c34-2da1-4549-a12e-48c51ec60c4d`.

- **Puedes modificar:** props y conexión de `submit` en `contentVue`; `configuration(defaults)` en `handlerVue`.
- **Validación:** delega los bloqueos de guardado y envío al wrapper y al motor.

## CollegeTcoCourseReview

- **Puedes modificar:** `queueKey` (`byTco` por defecto), acciones, grupos, indicadores y chat mediante `configuration(defaults)`. Coordina cualquier cambio de cola con el flujo.
- **Validación:** reinicia las decisiones de enrutamiento pendientes al cargar. Por defecto no ofrece enviar al estudiante. Confirm exige al menos un curso y ninguna decisión local pendiente.

## CollegeCourseEvaluation

- **Puedes modificar:** [configuración del motor](../../college-course-evaluation.md#contrato-y-extensión), incluida `articulationTypeOptions` y su `disabled`. `canSave` no tiene callback público.
- **Validación:** Direct/No Transfer no requiere vínculos. Transfer exige complejidad, vínculos, créditos válidos y tipo de guardado. Automatch exige regla y externos disponibles.

## ReviewerDestinationPicker

- **Puedes modificar:** nivel inicial y, en una integración directa, [servicio de grupos](../../../shared-components/course-review.md#reviewerdestinationpicker). El wrapper puede deshabilitar Other Reviewer.
- **Validación:** exige un grupo de un nivel permitido y lo revalida por API al guardar.

## CollegeSyllabusList

- **Puedes modificar:** [etiquetas, acciones y callbacks](../../../shared-components/course-review.md#collegesyllabuslist) en una integración propia.
- **Validación:** la UI limita acciones por rol; la API verifica tipo, tamaño y permiso.

## CourseSelector

- **Puedes modificar:** [opciones, modo, solo lectura y eventos](../../../shared-components/course-review.md#courseselector) dentro del motor.
- **Validación:** el motor comprueba vínculos obligatorios y disponibilidad de externos.

## NumericStepper

- **Puedes modificar:** [formato y estado editable](../../../shared-components/course-review.md#numericstepper) dentro del motor.
- **Validación:** el motor exige créditos internos de `0–10` con hasta dos decimales.

## CatalogChatPanel

- **Puedes modificar:** [visibilidad del chat y sus fuentes](../../../shared-components/course-review.md#catalogchatpanel) desde la pantalla.
- **Validación:** pregunta no vacía y un envío a la vez; no interviene en Save o Confirm.

## ChangeLogTable

- **Puedes modificar:** [datos del historial de cambios](../../../shared-components/course-review.md#changelogtable).
- **Validación:** muestra cambios, sin validar la decisión.

## CommentsLogTable

- **Puedes modificar:** `showCommentsLog` y las [entradas del historial](../../../shared-components/course-review.md#commentslogtable); el wrapper TCO muestra comentarios por defecto.
- **Validación:** la tabla es de solo lectura.

## StudentDidNotReviewIndicator

- **Puedes modificar:** [estado de revisión que recibe](../../../shared-components/course-review.md#studentdidnotreviewindicator).
- **Validación:** solo informa; no bloquea la decisión.
