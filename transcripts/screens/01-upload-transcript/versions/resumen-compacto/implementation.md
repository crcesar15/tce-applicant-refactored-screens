# Implementación · 252 · Upload Transcript V21 · `resumen-compacto`

- **Pantalla en Designer:** `APP - APV3 - Upload Transcript V21` · `a03d1793-640a-4ce6-b612-ddbfa79f9ed2`.
- **Referencia:** [`exported_screens.txt`](../../../../../exported_screens.txt), commit `621c42b260a9b625eb4d4baa4eee8b89999ecf864dd4eecc6122d03ddd7cee14`. Ruta de publicación comprobada en el código de `package-plg` 2.1.3 · `e68f8e0f3`.
- **Versión aprobada:** [`CompactUploadTranscript.vue`](CompactUploadTranscript.vue), comparada con el original en el [escenario local `review`](http://127.0.0.1:5173/?screen=252&scenario=review&mode=screen).

## 1. Fuera de la pantalla: publicar el componente

En **Designer → Custom Vue Components** (`/designer/custom-components`), abre el menú contextual de la raíz `collegev2.0` y elige **New Vue file**. Crea `CompactUploadTranscript.vue` y pega el [archivo aprobado completo](CompactUploadTranscript.vue). Sustituye únicamente la línea de importación del laboratorio por la que usa el alias de PLG:

```js
import UploadTranscript from '@/screens/UploadTranscript/uploadTranscript.vue';
```

Guarda el archivo, activa **Global** y pulsa **REBUILD & PUBLISH**. Espera a que termine correctamente antes de editar la pantalla. El nombre global nuevo es `CompactUploadTranscript`; solo lo usarán las pantallas que invoquen esa etiqueta. El archivo nuevo se guarda en `package-plg/resources/js/designer/overrides/projects/collegev2.0/CompactUploadTranscript.vue` y el registro se genera en `package-plg/resources/js/designer/local-components.json`. No hace falta editar esos archivos a mano ni agregar una entrada en **Uses** (`config.components`). El componente hereda la lógica de `UploadTranscript` y usa su `SelectList` interno.

## 2. En la pantalla: editar dos controles

En **Screen Builder**, selecciona cada **Vue component Editor** indicado abajo y abre **Configuration → Content Vue** (`config.contentVue`).

### Carga de archivo · `5a75569e-fefa-44e3-839d-cd2e43d08414`

Reemplaza `<UploadTranscript v-model='data' />` por:

```html
<CompactUploadTranscript v-model="data" />
```

**Handler Vue** (`config.handlerVue`) conserva `return {}`. El nuevo componente guarda `Official` o `Unofficial` en `data.transcriptStatus` cuando se elige una opción y elimina ese campo al quitar el archivo. El estado es opcional. **Select Type** sigue escribiendo `documentType`, `documentTypeLabel` y `seeModel` como antes.

### Instrucciones · `0539abd4-f9c1-453c-9cf4-7123e87ddba6`

Reemplaza el contenido completo de **Content Vue** por:

```html
<div style="font-family: 'Inter', sans-serif;">
  <h4 id="uploadTranscriptModalLabel" class="tce-text-2xl tce-font-bold tce-text-gray-900 tce-mb-4">Upload Student's Transcript</h4>
  <p class="tce-text-gray-700 tce-mb-4">Upload the student's transcript to find potential matches for a distinguished degree.<span v-if="showHighSchool || showMilitary"> Transcripts from the following are accepted:</span></p>
  <ul v-if="showHighSchool || showMilitary" class="tce-list-disc tce-list-inside tce-text-gray-700 tce-mb-6 tce-ml-2">
    <li v-show="showHighSchool">High Schools</li>
    <li v-show="showMilitary">Military Institutions (JST)</li>
  </ul>
  <p class="tce-text-gray-700">Please upload one transcript at a time, select the type, and then click <span class="tce-font-bold">Continue.</span></p>
</div>
```

**Handler Vue** conserva los valores computados `showHighSchool` y `showMilitary`. La lista y su introducción solo aparecen si alguna de esas opciones está habilitada. **College** sigue en el selector de tipo.

## 3. Comprobar antes de publicar la pantalla

- **En Live Preview:** verifica que se resuelva `CompactUploadTranscript`, que no aparezca la viñeta **Colleges** y que **High Schools** y **Military Institutions (JST)** respondan a sus banderas.
- **En una tarea de prueba con PDF sintético:** selecciona **College** y prueba **Continue** con `Official`, con `Unofficial` y sin estado. Confirma que el dato de salida conserva `file_upload` y los campos de tipo, y que `transcriptStatus` solo aparece si se elige una opción. Verifica que los dos desplegables estén juntos y sin subrayado al pasar el cursor; prueba también el visor y quitar/volver a adjuntar el archivo.
- **Alcance:** el pie (`57e03e01-9409-4729-a4f1-e8c3393bb156`) y el visor (`558d9161-0c0c-492d-842f-8a04ee3a32c1`) mantienen sus propiedades actuales. No se requieren cambios de BPMN ni de API para este alcance. El laboratorio comprobó el render y el envío simulado; la disponibilidad del componente tras publicar y la persistencia del dato se verifican en ProcessMaker.
