# 272 · Student Review

[Componentes, extensión y validaciones](components.md) · [Escenarios del visualizador](tests.md)

- Pantalla `a2c2acd3-cafe-4540-83bb-44d1bd90de6e`; control `8b6e3e8a-7f5e-4c8e-9f1f-4fcb6e8fb9b4`.
- PLG: `resources/js/projects/collegev2.0/studentCourseReviewCollege/` (`StudentCourseReviewCollege`, `StudentCourseDetail`, `api/index.js`).

**Contrato.** Lee `student` o respaldo `APP_*` y `byStudent.pending_courses`/`evaluated_courses`. Save Course mueve el curso a evaluados y marca `student_reviewed`, junto con comentario y cambios. Revert lo devuelve a pendientes. Student Actions procesa el resultado y la rama BPMN tiene temporizador.

**Validaciones y extensión.** Solo `ar_description` es editable por defecto. `StudentCourseDetail` bloquea Save si falta código, título, año, créditos, nota, descripción o comentario; el handler padre repite descripción/comentario y solo lectura. `period_raw` no sustituye `ar_year`. Confirm exige nombre, ID, correo presente, al menos un evaluado y ninguno pendiente; no valida formato de correo. `editableFields` habilita inputs existentes sin cambiar requisitos; corregir o mapear `ar_year` antes de entrar. `uploadSyllabus` permite sustituir la subida; descarga/borrado usan la API Web Entry. La API valida tipo/tamaño y propiedad; la interfaz filtra por rol.

**Casos.** `student-review`: descripción/comentario, syllabus simulado → Save y Confirm. `student-missing-term`: completar el detalle no habilita Save si falta `ar_year`; `student-edit-term` permite escribir `2024` y cumplir el requisito. Estos escenarios están probados en Chromium. `student-missing-email`: Confirm bloqueado, verificado en memoria. Sin prueba del temporizador real.
