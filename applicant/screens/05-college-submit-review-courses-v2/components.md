# Componentes · 270

[Ficha de pantalla](main.md) · [Escenarios del visualizador](tests.md) · [Motor compartido](../../college-course-evaluation.md)

## VueComponentRenderTemplate

Control `4aa9a57d-6bd3-4b1c-949a-21d1f808c37d`.

- **Puedes modificar:** props, callback de submit y `configuration(defaults)`. Revisa `Uses` antes de intentar sustituir hijos: `CourseSelector` y `NumericStepper` también están declarados allí, pero el motor los importa localmente.
- **Validación:** el control no añade reglas de envío ni reemplaza los hijos por el solo hecho de declarar sus nombres.

## CollegeSubmitReviewedCourses

- **Puedes modificar:** `configuration(defaults)`, props de chat y callback de `submit`. Para ocultar Return to Courses Selection usa `showReturnToCoursesSelection`. El wrapper sincroniza las colas internamente y no expone un callback para reemplazar ese mapeo.
- **Validación:** solo permite editar el inbox `PENDING` en la configuración estándar. Confirm exige al menos un curso y toda la cola pendiente vacía. La UI no comprueba UUID duplicados.

## CollegeCourseEvaluation

- **Puedes modificar:** [opciones, indicadores e inboxes editables](../../college-course-evaluation.md#contrato-y-extensión) desde el wrapper.
- **Validación:** conserva las reglas de Direct/Transfer, Automatch y créditos internos. La configuración final limita Other Reviewer y Automatch según el inbox y Match.

## ReviewerDestinationPicker

- **Puedes modificar:** [nivel inicial y servicio](../../../shared-components/course-review.md#reviewerdestinationpicker) si integras el selector.
- **Validación:** cuando se habilita Other Reviewer en un curso editable, exige nivel, grupo y confirmación de la API.

## CollegeSyllabusList

- **Puedes modificar:** [etiquetas, permisos visuales y eventos](../../../shared-components/course-review.md#collegesyllabuslist) en una integración propia.
- **Validación:** controla la visibilidad de acciones; la API comprueba tipo, tamaño y permisos.

## CourseSelector

- **Puedes modificar:** [opciones, modo de selección y búsqueda](../../../shared-components/course-review.md#courseselector) dentro del motor.
- **Validación:** el motor comprueba vínculos y disponibilidad de externos.

## NumericStepper

- **Puedes modificar:** [formato y estado editable](../../../shared-components/course-review.md#numericstepper) dentro del motor.
- **Validación:** el rango de créditos internos `0–10` y los dos decimales se aplican en el motor.

## CatalogChatPanel

- **Puedes modificar:** [flags de chat y fuentes](../../../shared-components/course-review.md#catalogchatpanel) desde el wrapper.
- **Validación:** solo comprueba si se puede enviar la pregunta. No modifica Confirm.

## ChangeLogTable

- **Puedes modificar:** [entradas del historial de cambios](../../../shared-components/course-review.md#changelogtable).
- **Validación:** solo lectura; no valida el envío.

## CommentsLogTable

- **Puedes modificar:** `showCommentsLog` y las [entradas visibles](../../../shared-components/course-review.md#commentslogtable).
- **Validación:** muestra historial, sin validar nuevos comentarios.

## StudentDidNotReviewIndicator

- **Puedes modificar:** [estado de revisión mostrado](../../../shared-components/course-review.md#studentdidnotreviewindicator).
- **Validación:** es informativo.

## SyllabusList

Variante militar declarada en `Uses`.

- **Puedes modificar:** la declaración en la pantalla si decides usar ese componente explícitamente. Para modificar los adjuntos actuales, el motor monta `CollegeSyllabusList`.
- **Validación:** la declaración no agrega ni sustituye validaciones de adjuntos.

Fuera de la UI, `FinalActions.php` bloquea la persistencia si se repite un UUID en `evaluated_courses`. Cambiar el wrapper no modifica esa validación.
