# 267 · Courses Selection

[Componentes, extensión y validaciones](components.md) · [Escenarios del visualizador](tests.md)

- Pantalla `a2c2acd2-d3f3-4f50-92f7-0640afdddfe6`; control `cb051083-2a8f-4821-82d4-a1a2f1fefb63`.
- PLG: `resources/js/projects/collegev2.0/coursesSelectionCollege/` (`CoursesSelectionCollege.vue`, `config/defaultConfiguration.js`, `composables/useCollegeCourses.js`).

**Contrato.** Consume `student` y `college_institutions[].courses[]` tras Join Transcripts. Cambia `selected`, conserva selecciones inicializadas, invalida Match al editar código y escribe `status` (`Ready`, `Reprocess`, `Save and Finish Later`, `Cancel`), según la acción. Borrador por `PUT drafts/{taskId}`. El script posterior toma los cursos seleccionados y decide el siguiente paso.

**Validaciones y extensión.** Carga reglas de antigüedad, créditos y grados desde `course-validation-rules`; también considera `transfer_validation`. Si falla la carga, Continue queda bloqueado. Una fila inválida no se puede seleccionar y si pasa a inválida se desmarca. Add Course requiere institución y los campos del curso; valida contra las reglas cargadas. Continue exige selección válida y no estar en estado de reproceso. Indicadores de Match y reglas disponibles informan; Evaluación decide si puede aplicar una regla. Ajustar `validationApiUrl`/`validationRulesLoader`, `validationRules`, columnas y callbacks de alta. Un campo adicional visible no se persiste en el alta estándar si `useCollegeCourses.addCourse` no lo copia. Season no se implementó aquí.

**Casos.** `selection`: Auto, 3 créditos → seleccionado. `credits-invalid`: 9, máximo 6 → no seleccionable y Continue bloqueado. `credits-override`: 4, máximo local 3 → bloqueo; desactivar override vuelve a permitir. `rules-error`: aviso de API y bloqueo. Verificación de reglas en memoria y escenarios locales separados del procesamiento BPMN real.
