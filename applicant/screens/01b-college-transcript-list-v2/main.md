# 273 · Select Transcripts

[Componentes, extensión y validaciones](components.md) · [Escenarios del visualizador](tests.md)

- Pantalla `a2c2acd3-f627-4cc4-ac94-c84bad36fd3d`; control `88761a3c-2a82-44f5-89da-20ee98a9aaf6`.
- PLG: `resources/js/projects/collegev2.0/selectTranscriptCollege/SelectTranscriptCollege.vue`; comparte componente con 266.

**Contrato.** Lee `student` o `selectedStudent`, y `case_number` o `_request.case_number`. Con `useApi` busca estudiantes y lista transcripciones por SIS. Maneja `student-selected`, `selection-changed`, `submit` y `cancel`. Al continuar escribe `student`, `selectedStudent`, `selectedTranscripts[]` (filas con `id`), los campos `APP_*` de estudiante, `APP_type: 'College'` y `Path: 'Continue'`. Join Transcripts extrae los IDs y carga las instituciones.

**Validaciones y extensión.** El selector requiere criterio para buscar, informa fallos de API y requiere selección para continuar. Las transcripciones no transferibles no se pueden marcar. El handler del export repite la comprobación de estudiante y lista no vacía, muestra aviso y no llama a `submit()` si falla. `preselectedStudent`, `caseNumber`, `hideSearchPanel`, `useApi` y los eventos permiten cambiar el arranque y el mapeo. Para validar autorización o IDs del caso, mantener la regla en el lookup/flujo; cambiar solo el handler no cambia esos controles.

**Casos.** `search`: Ana → elegir estudiante → el caso 4102 no se preselecciona; ID 101 habilita Continue. `search-error`: API no disponible y reintento. `preselected-student`: con el renderer local, el `data()` del handler exportado se ejecuta antes de que `this.data` esté disponible y no toma el estudiante inicial. El override lee `student`/`selectedStudent` al evaluar la prop computada y sí abre con la fila 101 seleccionada. Diferencia verificada en Chromium, pendiente de reproducir en ProcessMaker.
