# 271 · Department Review

[Componentes, extensión y validaciones](components.md) · [Escenarios del visualizador](tests.md)

- Pantalla `a2c2acd3-9af9-426b-8b54-39ca876fe834`; control `06557c5b-60e4-47c5-bf02-4c7ea359ce25`.
- PLG: `resources/js/projects/collegev2.0/departmentCourseReviewCollege/CollegeDepartmentCourseReview.vue` + [motor compartido](../../college-course-evaluation.md).

**Contrato.** Cada iteración BPMN de `byDepto[]` usa colas en la raíz de la tarea, con respaldo `_parent.student`. Reinicia decisiones previas de ruta al abrir pendientes; al guardar `department` o `tco` los mueve a evaluados de la iteración. El BPMN reúne las salidas.

**Validaciones y extensión.** No ofrece envío al estudiante. Return to TCO pide motivo no vacío, una regla bloqueante de guardado. Other Reviewer requiere nivel/grupo admitidos y validación de servidor. Confirm cuenta toda la cola. Configurar acciones/indicadores/opciones desde el wrapper. El export omite props de chat y toma `true`; el YAML de referencia pasa `false` explícito.

**Casos.** `department-review`: motivo vacío bloquea, texto válido permite guardar y enviar. `department-no-chat`: override de chat/fuentes; el resto del contrato permanece igual. Predicados comprobados en memoria y configuración revisada en el export; sin ejecución de iteraciones en ProcessMaker.
