# Pruebas · 270

[Ficha de pantalla](main.md) · [Componentes](components.md)

Abre **270 · Submit Reviewed Courses → Pantalla exportada**. Compara **Cambios → Último submit** con la simulación de Final Actions en **Registro**. Fixtures: [`applicant/fixtures/scenarios.js`](../../fixtures/scenarios.js).

| Escenario | Entrada y acción | Salida esperada |
| --- | --- | --- |
| `final-review` · Confirmación válida | Colas de raíz: cero pendientes y `CS 101` evaluado con Direct/No Transfer. Pulsa **Confirm & Send**. | Se emite submit. Final Actions simulado registra `hasDuplicates: false` y `APP_status: "Completed"`. |
| `final-pending` · Curso pendiente | `CS 101` en `pending_courses` con inbox `PENDING`, sin evaluados. Intenta confirmar o resuelve el curso primero. | Confirm está deshabilitado mientras quede pendiente. El curso `PENDING` sí puede editarse y guardarse en el detalle. |
| `final-duplicate` · Rechazo posterior | Sin pendientes, dos evaluados con el mismo UUID y títulos distintos. Confirma. Luego reinicia con un UUID distinto en el segundo curso y repite. | La UI permite enviar en ambos casos. Con duplicado, Final Actions simulado bloquea y devuelve `hasDuplicates: true` y `APP_status: "Final Review"`; al dar UUID distintos registra `"Completed"`. |
| `final-hide-return` · Override de retorno | Mismo caso válido, con `showReturnToCoursesSelection: false`. Abre el resumen. | No aparece **Return to Courses Selection**. Confirm sigue habilitado porque la cola pendiente está vacía. |

La comprobación de UUID es posterior al submit. El visualizador no ejecuta `FinalActions.php` ni guarda en ProcessMaker; el caso PHP se verificó previamente en memoria con un persister simulado.
