# Pruebas · 269

[Ficha de pantalla](main.md) · [Componentes](components.md)

Abre **269 · Courses Evaluation → Pantalla exportada** y selecciona `CS 101` en la lista para ver el detalle. Revisa el curso en **Cambios** y distingue **Save Course** de **Confirm & Send**. Fixtures: [`applicant/fixtures/scenarios.js`](../../fixtures/scenarios.js).

| Escenario | Entrada y acción | Salida esperada |
| --- | --- | --- |
| `evaluation` · Direct sin transferencia | `CS 101` manual en `pending_courses`, con articulación vacía. Elige **Direct**, luego **No Transfer**, guarda y pulsa **Confirm & Send**. | Save está deshabilitado hasta elegir No Transfer. El curso pasa a `evaluated_courses` con `articulation.type: "direct"` e `is_transferable: false`. Confirm emite submit y ofrece abrir la revisión final. |
| `automatch-missing` · Externo faltante | Curso AutoSelect con una regla ligada a `MISSING 101`, ausente de las colas. Abre la regla en el detalle. | Regla **Unavailable**, externo **Non-existing**, Save deshabilitado y curso aún pendiente. |
| `reviewer-reject` · Rechazo de asignación | Curso manual pendiente con `reviewerReject`. Elige **Other Reviewer**, nivel **Department** y grupo **Computer Science**; pulsa **Save Course**. | `POST .../review-flow/validate-selection` responde 422. Aparece alerta y el curso queda pendiente, aunque el botón haya permitido intentar guardar. |
| `evaluation-no-reviewer` · Override de opciones | Curso manual pendiente, override `disable-reviewer`. Abre el detalle y compara con el override desactivado. | Other Reviewer está deshabilitado con el override; Direct sigue disponible. Al quitar el override se puede elegir Other Reviewer. |
