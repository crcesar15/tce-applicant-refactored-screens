# Pruebas · 272

[Ficha de pantalla](main.md) · [Componentes](components.md)

Abre **272 · Student Review → Pantalla exportada**. Revisa las colas `byStudent` en **Cambios** y los adjuntos simulados en **Registro**. Fixtures: [`applicant/fixtures/scenarios.js`](../../fixtures/scenarios.js).

| Escenario | Entrada y acción | Salida esperada |
| --- | --- | --- |
| `student-review` · Descripción y comentario | `byStudent.pending_courses` contiene `CS 101`, con el año y demás campos básicos. Completa **Description** y **Additional comments**; opcionalmente adjunta un PDF. Pulsa **Save Course** y luego **Confirm & Send**. | Save mueve el curso a `byStudent.evaluated_courses` con `student_reviewed: true` y el comentario. Si adjuntas PDF, se registra la subida Web Entry simulada. Confirm emite submit cuando no quedan pendientes. |
| `student-missing-term` · Falta Term | `ar_year: null`, `period_raw: "Fall 2024"`. Completa descripción y comentario. | Term sigue vacío y no editable, Save queda deshabilitado y el curso sigue pendiente. |
| `student-edit-term` · Override de Term | Misma entrada sin `ar_year`. Activa el override, escribe Term `2024`, descripción y comentario, y guarda. | Term se habilita, Save deja de bloquearse y `ar_year: "2024"` queda en el curso evaluado. |
| `student-missing-email` · Falta correo | `student.email: ""`, curso evaluado y sin pendientes. Abre el resumen. | Confirm & Send queda deshabilitado pese a tener el curso resuelto. No hay submit. |

El visualizador no ejecuta el temporizador del BPMN ni permisos reales de Web Entry.
