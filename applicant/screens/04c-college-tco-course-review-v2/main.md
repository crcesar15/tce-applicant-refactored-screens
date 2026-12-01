# 274 · TCO Review

[Componentes, extensión y validaciones](components.md) · [Escenarios del visualizador](tests.md)

- Pantalla `a2c2acd4-8603-44cf-a4b1-5e877c7f8893`; control `62e95c34-2da1-4549-a12e-48c51ec60c4d`.
- PLG: `resources/js/projects/collegev2.0/tcoCourseReviewCollege/CollegeTcoCourseReview.vue` + [motor compartido](../../college-course-evaluation.md).

**Contrato.** Usa `byTco.pending_courses` y `byTco.evaluated_courses`, borra la decisión de enrutamiento de pendientes al cargar, identifica `evaluatedBy: 'tco'`, conserva historial y permite borrador. El flujo recibe el caso con la cola modificada.

**Validaciones y extensión.** Sin envío al estudiante. Direct sin transferir permite guardar sin vínculos; al transferir necesita los vínculos y créditos válidos. Other Reviewer vuelve a validar en la API. Confirm cuenta decisiones locales. Configuración del wrapper expone acciones, indicadores y grupos; cambiar `queueKey` exige que el flujo consuma la misma estructura.

**Casos.** `tco-review`: Direct sin decisión bloquea Save; No Transfer mueve el curso a `byTco.evaluated_courses`. El escenario permite repetir la validación con una articulación Transfer sin vínculos. Override reproducible: cambiar la configuración de opciones/indicadores. Predicados comprobados en memoria, sin prueba en ProcessMaker.
