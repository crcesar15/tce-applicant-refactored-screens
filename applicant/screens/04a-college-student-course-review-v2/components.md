# Componentes · 272

[Ficha de pantalla](main.md) · [Escenarios del visualizador](tests.md)

## VueComponentRenderTemplate

Control `8b6e3e8a-7f5e-4c8e-9f1f-4fcb6e8fb9b4`.

- **Puedes modificar:** props en `contentVue`, valores de `configuration` en `handlerVue`, y conexión al submit de pantalla.
- **Validación:** el control no cambia qué campos exige la revisión; pasa la configuración al componente.

## StudentCourseReviewCollege

- **Puedes modificar:** `configuration.editableFields` para habilitar campos existentes y `uploadSyllabus` para sustituir la subida. Conserva el contrato `byStudent` al adaptar guardado, reversión o submit.
- **Validación:** el padre comprueba descripción, comentario y permiso de edición al guardar. Confirm exige nombre, ID, correo presente, al menos un curso evaluado y ningún pendiente. No valida formato de correo.

## StudentCourseDetail

- **Puedes modificar:** `course`, `comments`, `editableFields`, `readonly`, archivos y errores en una integración propia. Emite `save`, `revert`, `update-field` y eventos de comentarios y adjuntos.
- **Validación:** Save exige que `ar_subject`, `ar_title`, `ar_year`, `ar_credits`, `ar_grade`, `ar_description` y el comentario no estén vacíos al quitar espacios. `period_raw` no sustituye a `ar_year`. Aquí no se comprueban rango de créditos ni nota mínima.

## StudentCourseInformation

- **Puedes modificar:** entradas habilitadas mediante `editableFields` y `readonly`; por defecto solo se edita `ar_description`. El evento `update-field` permite adaptar la escritura en el padre.
- **Validación:** controla qué se puede editar. Habilitar o deshabilitar un campo no cambia la regla de presencia de `StudentCourseDetail`.

## CollegeSyllabusList

- **Puedes modificar:** [visibilidad, etiquetas y eventos de archivos](../../../shared-components/course-review.md#collegesyllabuslist). El detalle admite `canDeleteSyllabusFile` para adaptar el borrado.
- **Validación:** filtra acciones y archivos por rol; la API Web Entry comprueba tipo, tamaño y propiedad.

## CommentsLogTable

- **Puedes modificar:** [entradas del historial](../../../shared-components/course-review.md#commentslogtable); el detalle filtra las visibles para el estudiante antes de pasarlas.
- **Validación:** solo lectura. El detalle y el padre comprueban el comentario nuevo.
