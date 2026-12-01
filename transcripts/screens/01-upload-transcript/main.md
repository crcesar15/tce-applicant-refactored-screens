# 252 · Upload Transcript V21

[Componentes, extensión y validaciones](components.md) · [Escenarios del visualizador](tests.md)

- Pantalla `a03d1793-640a-4ce6-b612-ddbfa79f9ed2`.
- Control `5a75569e-fefa-44e3-839d-cd2e43d08414` (`UploadTranscript`); acciones `57e03e01-9409-4729-a4f1-e8c3393bb156`; visor `558d9161-0c0c-492d-842f-8a04ee3a32c1`.
- PLG: `resources/js/screens/UploadTranscript/uploadTranscript.vue`.

**Contrato.** Lee y escribe el objeto de pantalla por `v-model`. Lee el ID de solicitud del meta `request-id` y las banderas de configuración para las opciones de documento. La subida usa `POST requests/{id}/files`; el ID de respuesta se guarda en `file_upload`. La selección actualiza `documentTypeLabel`, `documentType` y `seeModel`. `show_preview` controla el visor. Cancel usa `urlTranscripWithoutHost`; Continue entrega el objeto al flujo de extracción.

**Validaciones y extensión.** El uploader limita los tipos y tamaños conforme a su configuración (PDF/PNG/JPG en este escenario); un archivo inválido se rechaza antes de la API. Un error de subida informa y limpia `file_upload`. El pie es otro control: Continue se atenúa según el estado y su handler solo retorna si `documentTypeLabel === '' && seeModel === null`; puede emitir sin `file_upload`. Para exigir archivo antes de avanzar, ajustar condición y handler del pie y conservar la validación de archivos en servidor. Controlar opciones desde las banderas y el contenido del export. Cambiar el uploader compartido requeriría verificar las demás pantallas que lo registran.

**Casos en Chromium.** `upload`: PDF + College → dos casos simulados. `upload-error`: respuesta 422 → aviso, sin ID. `upload-abort`: cancelación → se limpia el archivo sin alerta. `upload-no-file`: el handler emite y la simulación registra el dato faltante. `upload-require-file`: el override del pie avisa e impide emitir submit. Sin prueba de OCR ni de validación de servidor de ProcessMaker.
