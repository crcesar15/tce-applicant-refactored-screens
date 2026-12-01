# 255 · College Transcript

[Componentes, extensión y validaciones](components.md) · [Escenarios del visualizador](tests.md)

- Pantalla `a1f963fd-d828-4ba6-9fd0-c566996a9a75`.
- Control `6194c0b3-2ec2-49b5-9269-eda3ca8a10a7`; aviso de separación `65627808-8441-451c-941c-fca0eea7717c`.
- PLG: `resources/js/projects/collegev2.0/transcript/` (`CollegeTranscript.vue`, `config/configuration.js`, `config/columns.js`, `components/CellMatch.vue`).

**Contrato.** Entrada mapeada: `student`, `institution`, `courses[]`, `transferability`, `fileUrl`, `finalResponse`, `requestVar`, `dataValidate`. El aviso consume `multipleRequestsCreated`. El componente edita y entrega las estructuras mapeadas; `college-legacy-transcript.php` reconvierte para el flujo. `RevPath` representa Re Process o Start TCE. Save & Finish Later usa `PUT drafts/{taskId}`; el modo standalone usa `slotFooter`/`dataSlotFooter` y su API de actualización. El export extiende `transcript-general-info` y configura el buscador de estudiante.

**Validaciones y extensión.**

- `columns` cambia celdas y `cellValidate`; la señal de celda es visual. `CellMatch` usa `validationRules(data)` (código, título, antigüedad de año, créditos, nota) y muestra el primer fallo; no es un veto de Add Course ni de submit. El origen del rango es `requestVar` y de las notas, `dataValidate`.
- `columnsNewRow` define el formulario; `validationHandlerAddCourse` y `errorsHandlerAddCourse` gobiernan el alta. Por defecto exige código, título, año, créditos y nota presentes, sin repetir el rango de Match. `addCourse` conserva campos adicionales. `courseChangedCriteria` invalida Match al cambiar el código; el estado de revisión/transferibilidad gobierna Re Process y Start TCE.
- `getData`/`setData`, el slot y los handlers del pie permiten adaptar el caso, el encabezado y las salidas sin editar PLG. Si se quita un campo de la UI, revisar las reglas de alta y los scripts de mapeo que todavía lo consumen. Los efectos del flujo quedan fuera de la validación visual.

**Casos.** `season`: `columns` + `columnsNewRow` escriben `courses[].season`; `winter`, `fall`, `summer` son opcionales y conservan `ar_year`. Confirmado por el usuario en ProcessMaker. `match-validation`: 9 con máximo 6 advierte; un alta completa puede usar 9. `match-override`: 4 con máximo local 3 advierte; sin el override pasa. `review`: cambiar código y reprocesar. `standalone`: API y navegación simuladas. Los demás resultados del caso en servidor no se han verificado en ProcessMaker.
