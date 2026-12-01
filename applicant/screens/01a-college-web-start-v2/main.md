# 266 · Web Start

[Componentes, extensión y validaciones](components.md) · [Escenarios del visualizador](tests.md)

- Pantalla `a2c2acd2-a463-4c37-8217-37342721ad0e`; control `7f4ea5ca-89ac-4e7b-a879-90ee4addcfbb`.
- PLG: `resources/js/projects/collegev2.0/selectTranscriptCollege/SelectTranscriptCollege.vue`; comparte componente con 273.

**Contrato.** `handlerVue` deriva del URL `studentId`/`student_id`, `studentSis`, `studentName`/`student_name`, `dateOfBirth`, `caseNumber`/`case_number` y `originRequest`/`origin_request`. Pasa `preselectedStudent`, `caseNumber` y `hideSearchPanel`. Consume `student-selected`, `selection-changed`, `submit` y `cancel`; al continuar escribe `selectedStudent`, `selectedTranscripts[]` (filas con `id`), `origin_request` y `case_number`. Join Transcripts extrae y resuelve los IDs.

**Validaciones y extensión.** SIS ausente implica que no hay transcripciones consultables para el estudiante; el selector bloquea Continue sin transcripciones seleccionadas y respeta `transferability` al marcar o preseleccionar. `caseNumber` es una sugerencia de preselección, no autorización. Cambiar aliases, búsqueda visible y composición de datos desde props/handler; mantener la resolución y los controles en servidor del lookup. Si se cambia qué transcripciones pasan, revisar también el filtro API y Join Transcripts.

**Casos.** `web-start`: SIS y caso 4101 → ID 101 preseleccionado y submit. `without-sis`: selección vacía y botón bloqueado. Override reproducible: editar el caso a 4102 para comparar la preselección no transferible. API simulada local; configuración y contrato revisados en código.
