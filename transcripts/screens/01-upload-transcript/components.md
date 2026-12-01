# Componentes · 252

[Ficha de pantalla](main.md) · [Escenarios del visualizador](tests.md)

## VueComponentRenderTemplate de carga

Control `5a75569e-fefa-44e3-839d-cd2e43d08414`.

- **Puedes modificar:** el binding de `UploadTranscript` en `contentVue`. El export lo enlaza al objeto de pantalla con `v-model`.
- **Validación:** el control delega el tipo y tamaño de archivo al uploader. El pie es un control independiente.

## UploadTranscript

- **Puedes modificar:** datos del caso mediante `v-model`, tipos disponibles mediante las banderas de configuración y el límite de tamaño mediante `upload_max_filesize_label`.
- **Validación:** comprueba tipo y tamaño antes de enviar los fragmentos. El escenario estándar admite PDF, PNG y JPG. Un rechazo muestra alerta y limpia `file_upload`; una cancelación lo limpia sin alerta de rechazo.

## SelectList

Selector interno de `UploadTranscript`.

- **Puedes modificar:** las opciones a través de la configuración del uploader. Si sustituyes el selector en una integración propia, conserva las actualizaciones de `documentType`, `documentTypeLabel` y `seeModel`. El export no expone un slot para reemplazarlo.
- **Validación:** restringe la elección a las opciones visibles. Elegir un tipo no valida que haya archivo.

## VueComponentRenderTemplate de instrucciones

Control `0539abd4-f9c1-453c-9cf4-7123e87ddba6`.

- **Puedes modificar:** texto y diseño en `contentVue`; condiciones que leen `showMilitary` y `showHighSchool` en `handlerVue`.
- **Validación:** es informativo y no comprueba campos de envío.

## VueComponentRenderTemplate del pie

Control `57e03e01-9409-4729-a4f1-e8c3393bb156`.

- **Puedes modificar:** en `contentVue`, apariencia y estado del botón Continue; en `handlerVue`, `continueButton()` y el destino de Cancel. Para exigir archivo, cambia la condición visible y la del handler.
- **Validación:** el estilo atenuado no deshabilita Continue. El handler exportado solo retorna si `documentTypeLabel === '' && seeModel === null`; puede emitir `submit` sin `file_upload`.

## Viewer

Control `558d9161-0c0c-492d-842f-8a04ee3a32c1`.

- **Puedes modificar:** vínculo con `file_upload` y condición `show_preview`. El visualizador usa un visor local identificado.
- **Validación:** mostrar u ocultar el visor no valida la carga ni su formato.

## FormMultiColumn

Controles `1de93589-5066-49fe-bfa1-6d75937c6795` y `60a18754-7cbb-4154-a9d9-980e2903dfb4`.

- **Puedes modificar:** orden y distribución de los controles en el export.
- **Validación:** no valida campos.

## FormCheckbox

Controles ocultos: `showMilitary` (`bb3a0bb3-accd-4dae-8256-9cdccc415dd7`), `showHighSchool` (`a51fead6-8277-436f-bc79-0cce20b29298`) y `show_preview` (`ba18fabb-cbe5-4ee4-b6b3-a6c6adaf400e`).

- **Puedes modificar:** valores iniciales y visibilidad. Conserva los nombres que usan las instrucciones y el visor.
- **Validación:** son banderas de estado; no bloquean Continue.

## FormInput

Controles ocultos: `documentTypeLabel` (`a85aa1d5-fc00-44e6-a2b0-78896f1b8742`) y `seeModel` (`0f000a41-d3d2-4d9c-a4de-22621924074d`).

- **Puedes modificar:** sus valores a través de la selección de documento. Si cambias el mapeo, mantén ambos sincronizados con lo que espera el pie.
- **Validación:** el pie lee ambos; los controles ocultos no verifican si el archivo corresponde al tipo elegido.

## FormButton

Control oculto `47a38580-445b-437f-80e0-35167cd825ca`.

- **Puedes modificar:** la configuración del control nativo en el export. Para personalizar el Continue visible, cambia el pie.
- **Validación:** no aplica la validación del Continue visible.

La API de subida y la extracción son etapas separadas de los controles. El laboratorio simula sus resultados.
