# Pruebas · 255

[Ficha de pantalla](main.md) · [Componentes](components.md)

Abre **255 · College Transcript → Pantalla exportada**. Inspecciona los cambios por campo y el último submit en **Cambios**; API y navegación en **Registro**. Fixtures: [`transcripts/fixtures/scenarios.js`](../../fixtures/scenarios.js).

| Escenario | Entrada y acción | Salida esperada |
| --- | --- | --- |
| `review` · Revisión por institución | Caso `4101`, Example College, transferible, `CS 101` con 3 créditos. Cambia el Subject existente y pulsa **Re Process**. Para el borrador, reinicia y pulsa **Save & Finish Later**. | Se muestran ambos casos de institución. Cambiar el código invalida Match y habilita Re Process; su submit contiene `RevPath: "Re Process"` y el código editado. El borrador registra `PUT /drafts/9001` y navegación. |
| `season` · Temporada opcional | Curso `CS 101`, `ar_year: "2024"`. Elige **Fall** para esa fila. Da de alta `CS 222` con **Winter** y `CS 333` sin Season; en ambos usa título, Term `2024`, Credits `9` y Grade `A`. Pulsa **Re Process**. | En `courses[]`, las temporadas quedan `fall`, `winter` y vacía o ausente; los tres conservan `ar_year: "2024"`. El alta acepta 9 créditos cuando los campos requeridos están presentes. |
| `match-validation` · Aviso por rango | `CS 101` con 9 créditos y máximo 6. Pasa el cursor por **Manual** en Match; intenta un alta completa con 9 créditos. | Match muestra **Credits (In Progress) must be 1 to 6**. Add Course acepta el alta; el aviso no valida el envío. |
| `match-override` · Máximo local 3 | `CS 101` con 4 créditos. Pasa el cursor por Match con y sin **Aplicar override del escenario**, reiniciando entre pruebas. | Con override se ve **Credits must be between 1 and 3**; sin override desaparece el aviso porque el máximo de origen es 6. No cambia la regla de alta. |
| `standalone` · Save | Caso `4101`, solicitud `6101`, flag standalone activado. Pulsa **Save**. | `PUT /package-plg/requests/6101` en Registro y navegación simulada. No es el mismo camino que el borrador. |

La receta Season fue confirmada por el usuario en la UI de ProcessMaker; sus pruebas locales no confirman persistencia real ni consumo en Applicant.
