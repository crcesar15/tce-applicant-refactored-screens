# Pruebas · 273

[Ficha de pantalla](main.md) · [Componentes](components.md)

Abre **273 · Select Transcripts → Pantalla exportada**. Revisa la fila marcada y el payload de **Cambios → Último submit**; para fallos consulta **Registro**. Fixtures: [`applicant/fixtures/scenarios.js`](../../fixtures/scenarios.js).

| Escenario | Entrada y acción | Salida esperada |
| --- | --- | --- |
| `search` · Buscar y seleccionar | Caso `4102` y sin estudiante inicial. Busca **Ana**, elige **Ana Ejemplo / SIS-001** si se muestran varios resultados y marca Example College (`101`). Pulsa **Continue**. | Sample University (`102`) no se puede marcar. El submit incluye `student`, `selectedStudent`, `selectedTranscripts[]` con `id: 101`, `APP_type: "College"` y `Path: "Continue"`. El flujo simulado ofrece 267. |
| `search-error` · API no disponible | Sin estudiante inicial, con API de búsqueda en error. Busca **Ana** y pulsa **Retry**. | La búsqueda muestra error, registra 503 y Retry repite la llamada simulada. No se emite submit. |
| `preselected-student` · Override del arranque | `student.student_id_sis: "SIS-001"` y `case_number: 4101`. Prueba con el override activado, luego desactívalo y reinicia. | Con override aparecen las filas de ese SIS, `101` queda marcada y Continue se habilita. Sin override el renderer local no lee el estudiante dentro de `data()` al arrancar; Continue queda deshabilitado hasta buscar. Pendiente de reproducir esa diferencia en ProcessMaker. |
