# 270 · Submit Reviewed Courses

[Componentes, extensión y validaciones](components.md) · [Escenarios del visualizador](tests.md)

- Pantalla `a2c2acd3-6af2-442f-ac7a-bdfe9dbcef7f`; control `4aa9a57d-6bd3-4b1c-949a-21d1f808c37d`.
- PLG: `resources/js/projects/collegev2.0/submitReviewedCoursesCollege/CollegeSubmitReviewedCourses.vue` + [motor compartido](../../college-course-evaluation.md). Backend: `src/Projects/CollegeV2/Application/UseCases/FinalActions.php`.

**Contrato.** Lee y sincroniza colas de raíz, `APP_status`, `APP_Percent`, `flagPending` y la ruta. Puede retornar a selección con `status: 'ReturnToCoursesSelection'`. Confirm entrega el caso a Final Actions. Las entradas `Uses` de `SyllabusList`, `CourseSelector` y `NumericStepper` no son tags directos del `contentVue`; no sustituyen de por sí los hijos importados por el motor.

**Validaciones y extensión.** Solo permite editar el inbox `PENDING`, no ofrece borrador ni envío al estudiante; Confirm exige al menos un curso y toda la cola pendiente vacía. Final Actions detecta UUID repetidos en `evaluated_courses`: conserva `Final Review` y no llama al persister. Un mismo `ar_subject` con UUID distintos no se considera duplicado. Cambiar configuración del wrapper ajusta UI, no sustituye esta validación de servidor.

**Casos.** `final-pending`: bloqueo de botón. `final-review`: submit y finalización simulada. `final-duplicate`: botón habilitado y bloqueo posterior; sustituir el segundo UUID permite finalización. Final Actions PHP se ejecutó en memoria con persister simulado; persistencia de ProcessMaker pendiente de probar.
