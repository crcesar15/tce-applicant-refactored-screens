# Pruebas · 252

[Ficha de pantalla](main.md) · [Componentes](components.md)

En el visualizador, selecciona **252 · Upload Transcript → Pantalla exportada**. Usa **Entrada → Adjuntar PDF sintético**, **Cambios → Último submit** y **Registro** según el caso. Fixtures: [`transcripts/fixtures/scenarios.js`](../../fixtures/scenarios.js).

| Escenario | Entrada y acción | Salida esperada |
| --- | --- | --- |
| `upload` · Subida correcta | Caso `4100`, solicitud `6100`, sin archivo ni tipo. Adjunta el PDF, elige **College** y pulsa **Continue**. | `POST /requests/6100/files` responde 200. El submit contiene `file_upload: 501` y `seeModel: "0"`. El flujo ofrece `4101 · Example College` y `4102 · Sample University`; al abrir uno se carga 255 con su institución. |
| `review` · Comparar `resumen-compacto` | Usa la misma entrada y el mismo PDF de `upload`. Prueba **Continue** con **College** en el original y con **Official**, **Unofficial** y sin estado en la variante. Desactiva el override y pulsa **Aplicar y reiniciar** para abrir el original. | La variante añade **Select status** a la izquierda de **Select a type** tras la carga. Solo agrega `transcriptStatus` al submit cuando se elige un estado; conserva los dos casos simulados. Al quitar el archivo, se borra su estado. |
| `upload-error` · Subida rechazada por API | Misma entrada, con rechazo simulado. Adjunta el PDF. | `POST` responde 422, aparece **Error uploading file** y `file_upload` queda vacío. No hay submit. |
| `upload-abort` · Subida cancelada | Misma entrada, con cancelación simulada. Adjunta el PDF. | `POST` registra 499, vuelve el selector de archivo y no aparece alerta de rechazo. No hay submit. |
| `upload-no-file` · Tipo sin archivo | `file_upload: null`, `documentTypeLabel: "0"`, `seeModel: "0"`. Pulsa **Continue**. | El handler exportado emite submit. El flujo simulado registra el archivo faltante y no ofrece casos de 255. |
| `upload-require-file` · Override | Misma entrada sin archivo. Prueba **Continue** con el override activado; desactívalo y aplica para comparar. | Con override hay alerta y no hay submit. Sin override se reproduce `upload-no-file`. |

En `review`, la variante quita la viñeta **Colleges** de las instrucciones. **High Schools** y **Military Institutions (JST)** aún dependen de sus banderas; si ambas están desactivadas, se ocultan también la lista y su introducción. **College** sigue disponible en el selector de tipo.

Las pruebas de navegador cubren las respuestas simuladas; no ejecutan OCR ni la validación del servidor real.
