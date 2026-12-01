# 269 · Courses Evaluation

[Componentes, extensión y validaciones](components.md) · [Escenarios del visualizador](tests.md)

- Pantalla `a2c2acd3-3cd9-4fe5-9daa-bae6a2b3572b`; control `0935315e-eb99-4739-bb0d-07a505562503`.
- PLG: [`CollegeCourseEvaluation`](../../college-course-evaluation.md), utilizado directamente.

**Contrato.** Lee `student` y colas de raíz. Save Course actualiza curso y decisión; la sincronización precede a `submit`. Ofrece envío al estudiante, borrador y retorno a selección. El flujo puede sacar cursos hacia otras revisiones o hacia Final.

**Validaciones y extensión.** Aplica las reglas del motor para Direct, Automatch, revisor y syllabus. Confirm cuenta decisiones locales y puede admitir cursos derivados. El export pasa `configuration`; se pueden filtrar las opciones o cambiar inboxes editables. Un override visual no reemplaza el POST de asignación ni los predicados de guardado.

**Casos.** `evaluation`: Direct sin decisión bloquea Save, No Transfer habilita. `automatch-missing`: regla con externo ausente bloquea guardar. `reviewer-reject`: destino elegido, Save habilitado, API 422 y curso pendiente. Override reproducible: deshabilitar una opción por `articulationTypeOptions`. Lógica verificada en memoria; revisor simulado.
