# Motor compartido: CollegeCourseEvaluation

PLG: `resources/js/projects/collegev2.0/courseEvaluationCollege/CollegeCourseEvaluation.vue`, con `ReviewerDestinationPicker`, `CollegeSyllabusList`, `CourseSelector`, `NumericStepper` y `CatalogChatPanel`. Consumidores del export: 269, 271, 274, 270. Cada wrapper cambia la cola, sus indicadores, acciones y reglas de edición por defecto.

[Ejemplos de extensión y validación del motor y sus hijos](../shared-components/course-review.md).

## Contrato y extensión

Consume estudiante, `pending_courses`/`evaluated_courses` por UUID (raíz o `queueKey`), `potential_equivalence` y asignaciones de evaluación. Save Course actualiza articulación, `evaluation_inbox`, comentarios/cambios y las colas; el motor sincroniza los datos de pantalla y escribe `flagPending`, `APP_Percent` y el estado aplicable. Enviar invoca `submit`; guardar borrador usa la API de tareas. Los destinos finales corresponden al BPMN.

`configuration` expone `articulationTypeOptions` (incluido `disabled`), `editablePendingInboxes`, `courseGroups`, `overviewIndicators`, títulos, visibilidad de acciones y destino de borrador. `showCatalogChat` y `showCatalogChatSources` admiten props/configuración. Ocultar chat no desactiva sugerencias IA al abrir un curso elegible. No hay callback exportado para sustituir `canSave`/`canConfirm` ni slot para ordenar el detalle. Para cambiar reglas internas, evaluar un componente específico antes de modificar el motor estándar; probar los cuatro consumidores si se cambia el motor.

## Validaciones

- **Direct / No Transfer:** guarda sin cursos internos. **Direct / Transfer:** requiere complejidad, vínculos internos y `save_type` (equivalencia o sustitución); en combinaciones requiere externos disponibles. El envío al estudiante es una ruta especial donde se ofrece.
- **Automatch:** requiere regla elegida, cursos externos disponibles en las colas y créditos internos válidos. Los créditos internos admiten 0–10 con hasta dos decimales. Enviar al estudiante oculta Automatch y cambia una decisión automática activa a Direct.
- **Other Reviewer:** exige selección preparada de nivel/grupo; al guardar hace `POST .../review-flow/validate-selection`. El servidor valida IDs y pertenencia, y un rechazo impide guardar. Motivo opcional aquí; **Return to TCO** en Departamento requiere texto no vacío antes de guardar.
- **Confirm & Send:** al menos un curso y cero pendientes según el contador de cada wrapper. El UI puede permitir confirmar con cursos derivados si su contador solo considera decisiones locales.
- **Syllabus:** lista y acciones dependen del rol; controlar duplicación/reemplazo por curso y dueño. Los controllers validan permiso, IDs, tipo y tamaño; no inferir autorización de un botón visible. Simular subida, descarga, borrado y sus fallos.

## Evidencia y simulación

Se ejecutaron en memoria los predicados de guardado, límites de crédito, contadores y rechazo de revisor. Los fixtures del navegador usan endpoints locales simulados para catálogo interno, sugerencias, chat, revisores, adjuntos y borradores. Consultar las fichas para las diferencias; no se ejecutó la persistencia real de ProcessMaker.
