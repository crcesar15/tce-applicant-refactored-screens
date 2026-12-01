# Pruebas · 267

[Ficha de pantalla](main.md) · [Componentes](components.md)

Abre **267 · Courses Selection → Pantalla exportada**. Observa el switch de fila, **Cambios** y **Registro**. Fixtures: [`applicant/fixtures/scenarios.js`](../../fixtures/scenarios.js).

| Escenario | Entrada y acción | Salida esperada |
| --- | --- | --- |
| `selection` · Selección válida y alta | Example College, `CS 101` Auto con 3 créditos y reglas remotas de 1–6. Pulsa **Continue**. Para probar alta, reinicia, abre **Add Course** e introduce institución, `CS 202`, título, Term `Fall 2024`, Grade `A` y Credits `9`; después cambia a `4`. | `CS 101` se selecciona por defecto y Continue emite `status: "Ready"` con el curso seleccionado. En el alta, 9 bloquea y 4 permite agregar el curso. |
| `credits-invalid` · Fuera de rango | `CS 101` Auto con 9 créditos, máximo remoto 6. Intenta seleccionar la fila. | Se muestra el error de créditos; `selected` permanece en `false` y Continue está deshabilitado. |
| `credits-override` · Límite 3 | `CS 101` Auto con 4 créditos. Activa/desactiva **Aplicar override del escenario** y aplica los mismos datos. | Máximo local 3: curso desmarcado y Continue bloqueado. Sin override rige el máximo remoto 6 y Continue se habilita. |
| `rules-error` · Fallo de API | Curso con 3 créditos y API de reglas en error. Abre el escenario. | `GET .../course-validation-rules` responde 503, aparece el error y Continue queda deshabilitado. No hay submit. |

El visualizador simula Execute Data Actions; el cálculo y enrutamiento del BPMN real quedan fuera de esta prueba.
