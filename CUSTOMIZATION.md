# Personalizar pantallas TCE

Identificar la pantalla y el control por UUID en la ficha. Leer primero `contentVue` y `handlerVue` del export: la acción visible puede pertenecer a otro control (el pie de 252), a un slot (255) o al componente (267).

## Del pedido de cambio a la guía de implementación

1. **Definir el cambio.** Indicar la pantalla, qué se quiere ver o hacer, qué comportamiento debe conservarse y con qué escenario se revisará. Si ya hay una maqueta, usarla como referencia visual. El agente ubica los controles por UUID en `exported_screens.txt`, consulta `main.md`, `components.md` y `tests.md` de la pantalla, y revisa el código de PLG vía `PLG_PATH` si necesita confirmar cómo funciona una extensión.
2. **Preparar y revisar una versión local.** Guardar la propuesta en `versions/<nombre>/` dentro de la carpeta de la pantalla. Comparar el original y la propuesta con el mismo escenario: mismos datos sintéticos, parámetros de URL y respuestas simuladas. Revisar la vista, los cambios en los datos, el último `submit` y el registro cuando correspondan. Esa comparación es la base de la aprobación.
3. **Convertir el modelo aprobado en instrucciones.** Comparar la versión aprobada con el export de referencia. Junto al código de la versión, entregar `implementation.md` con los cambios en orden y su destino: control en Designer, `Uses`, componente personalizado o paso del proceso, según corresponda. Si algo solo existe en el laboratorio, identificarlo como tal y señalar qué falta para llevarlo a ProcessMaker.
4. **Verificar y entregar.** Ejecutar `npm test` y `npm run test:browser`. Indicar qué se verificó localmente y qué queda por comprobar en Designer, Live Preview o el flujo. El laboratorio conserva el export original, usa `package-plg` de solo lectura y no escribe en ProcessMaker.

### Qué debe decir `implementation.md`

- **Referencia:** nombre y UUID de la pantalla, commit del export, versión aprobada y escenario de revisión.
- **Por cada cambio:** UUID y nombre del control, o identificador del componente o paso si el destino está fuera de la pantalla. Indicar la propiedad o símbolo exacto (`contentVue`, `handlerVue`, `configuration(defaults)`, `Uses`, etc.), qué se reemplaza o agrega y el fragmento final o el archivo concreto que se debe aplicar. Si hay una dependencia, indicar dónde registrarla y en qué orden.
- **Contrato y comprobación:** indicar qué campos, eventos y acciones se conservan o cambian. Para cada prueba, anotar escenario, acción y resultado esperado; distinguir el aviso en pantalla, la emisión de `submit`, el resultado simulado y la validación real pendiente.

**Ejemplo:** si se aprueba exigir un archivo antes de **Continue** en 252, el destino es el control del pie `57e03e01-9409-4729-a4f1-e8c3393bb156`. La guía señalaría dos cambios: ajustar el estado del botón en `contentVue` y comprobar `file_upload` y la selección de College en `handlerVue → continueButton()` antes de emitir `submit()`. La comprobación local incluye el caso sin archivo (sin `submit`) y el caso válido (envío y dos opciones de continuación simuladas).

La carpeta por versión y su selección independiente del escenario son el flujo propuesto. El visualizador actual ejecuta el original y los overrides descritos abajo; todavía no carga versiones desde `versions/`.

## Puntos de extensión del runtime

1. **Pantalla:** usar bindings, props, eventos, slots, CSS acotado al control y reglas de visibilidad para cambios locales. Revisar qué espera el siguiente script antes de quitar un campo o acción.
2. **Componente:** `configuration(defaults)` permite combinar los defaults con callbacks propios. Conservar la forma del objeto, el `v-model`, los nombres de campos y `submit()` cuando el flujo los consume. Revisar reglas por separado si la misma acción afecta tabla, alta y salida.
3. **Uses:** PLG lee `config.components`; el catálogo oficial está en `resources/js/designer/public-screen-components.json`. Cada entrada tiene un nombre usado por el tag y una clave oficial `@/...` o personalizada `custom://...`. Si hay override, `VueComponentPreview` pasa su clave al resolver manteniendo el nombre del tag.
4. **Hijos y fallback:** `resources/js/componentsDesigner/customComponents.js` conecta los hijos que el registro declara para el padre y que aparecen en los Uses de la pantalla. Agregar por nombre un hijo importado localmente no basta. La versión local registra asimismo los componentes principales globalmente para exports sin Uses, como 255, 266, 267 y 273. Para probar `custom://` se puede registrar una definición de fixture en memoria con `ProcessMakerCustomComponents.register`; este laboratorio no carga definiciones de una instancia.
5. **Wrapper o componente específico:** usarlo si la pantalla necesita lógica que no se expone, manteniendo props, eventos y payload. Modificar el estándar de PLG es la última opción; justificar el alcance y probar sus otros consumidores. Por ejemplo, cambiar `canSave` en el motor afecta a 269, 271, 274 y 270.

El laboratorio usa `VueComponentPreview` y `RenderTemplate` de PLG. Esta revisión comprueba su resolución local; para un override `custom://`, revisar por separado su registro en Live Preview y su disponibilidad cuando la tarea se publica. La prueba local no demuestra esa publicación.

## Recetas ejecutables

Los overrides están en [`preview/variants.js`](preview/variants.js), y los datos iniciales y resultados esperados en [`transcripts/fixtures/scenarios.js`](transcripts/fixtures/scenarios.js) y [`applicant/fixtures/scenarios.js`](applicant/fixtures/scenarios.js). Para reutilizar un escenario: elegirlo, cambiar datos y comparar con el override desactivado. Para incorporar otro, añadir un fixture a la lista de su pantalla; si requiere API, extender las respuestas de [`preview/mock-pm.js`](preview/mock-pm.js) y verificar el registro.

### 252: exigir archivo en Continue

`upload-no-file` muestra que el handler actual puede emitir submit con tipo pero sin ID de archivo. `upload-require-file` prueba el override del pie: valida `file_upload` y College antes de llamar a `submit`. El uploader y las comprobaciones del servidor son independientes. Revisar también la apariencia del botón si se adopta el cambio, pues la condición visual vive en `contentVue`.

### 255: Season opcional y dos capas de validación

La variante `season` añade una columna después de Term en `columns`, y un select opcional en `columnsNewRow` para el mismo campo `season`. La celda emite `change`; el `addCourse` de 255 conserva los campos adicionales. Se comparan los tres cursos del payload: fila editada, alta con Season y alta sin Season; `ar_year` sigue intacto. Confirmado por el usuario en ProcessMaker para la pantalla 255 y probado en Chromium. No confirma persistencia ni consumo en Applicant.

`match-override` cambia sólo `validationRules(data).ar_credits`, dejando intactos `cellValidate` y las reglas de `validationHandlerAddCourse`/`errorsHandlerAddCourse`. Con cuatro créditos, el override de máximo 3 advierte y el estándar de máximo 6 no. Si el cliente pide rechazar también el alta, combinar un handler de alta y sus mensajes con la misma regla.

### 266/273: variar la entrada al selector

En 266 cambiar `caseNumber` a 4102 conserva el SIS pero no preselecciona la transcripción no transferible. En 273 probar `preselected-student` con y sin el override del handler: en el renderer local, la selección inicial no se lee dentro de `data()`, pero se puede derivar de `this.data` en la prop computada. El contrato de salida son filas en `selectedTranscripts[]`; Join Transcripts toma su `id`.

### 267: cambiar el rango que bloquea

`credits-override` combina el callback `validationRules` con las reglas remotas. Comparar el curso de cuatro créditos con el override activado y desactivado. A diferencia de 255, estas reglas llegan al alta, a la selección y a Continue. No cambiar la presentación de la columna como sustituto de la regla de selección.

### 269/271/272/274/270: ajustar lo que ofrece cada revisión

- `evaluation-no-reviewer` y `tco-no-reviewer`: deshabilitan Other Reviewer con `articulationTypeOptions`, manteniendo Direct. Para modificar las reglas de aprobación del grupo se necesita el servidor.
- `student-edit-term`: añade `ar_year` a `editableFields`; el estudiante puede cumplir el requisito llenando Term, descripción y comentario. El requisito de `ar_year` sigue vigente.
- `department-no-chat`: desactiva `showCatalogChat` y `showCatalogChatSources` en el wrapper de 271. El handler exportado usa sus defaults y el YAML de referencia desactiva el chat explícitamente.
- `final-hide-return`: oculta la acción Return to Courses Selection en el wrapper de 270. El escenario de UUID duplicado ilustra una regla de `FinalActions` que no cambia al modificar la UI.

Para cada personalización, repetir el caso válido, el inválido y el mismo dato con/sin override. Registrar evidencia de UI, payload y respuesta de API/flujo por separado. Mantener en la ficha lo que se comprobó por código, por ejecución local o en ProcessMaker.
