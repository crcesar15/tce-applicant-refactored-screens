# Pruebas · 274

[Ficha de pantalla](main.md) · [Componentes](components.md)

Abre **274 · TCO Review → Pantalla exportada**. Inspecciona la cola `byTco` en **Cambios → Último submit**, no las colas de la raíz. Fixtures: [`applicant/fixtures/scenarios.js`](../../fixtures/scenarios.js).

| Escenario | Entrada y acción | Salida esperada |
| --- | --- | --- |
| `tco-review` · Resolver un curso de `byTco` | `CS 101` manual con inbox `TCO` en `byTco.pending_courses`. Abre el detalle y elige **Direct**. Prueba **Transfer** sin vínculos; luego **No Transfer**, guarda y confirma. | No se puede guardar sin decisión ni con Transfer incompleto. No Transfer mueve el curso a `byTco.evaluated_courses` con `articulation.is_transferable: false`; Confirm emite submit. |
| `tco-no-reviewer` · Override de opciones | Misma cola, override `disable-reviewer`. Abre el detalle y compara con el override desactivado. | Other Reviewer queda deshabilitado con el override, Direct permanece disponible y la configuración sigue leyendo `byTco`. |
