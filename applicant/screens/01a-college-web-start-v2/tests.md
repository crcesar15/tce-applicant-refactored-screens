# Pruebas · 266

[Ficha de pantalla](main.md) · [Componentes](components.md)

Abre **266 · Web Start → Pantalla exportada** para probar la lectura de URL del handler. Revisa **Entrada → Parámetros de URL**, **Cambios → Último submit** y **Registro**. Fixtures: [`applicant/fixtures/scenarios.js`](../../fixtures/scenarios.js).

| Escenario | Entrada y acción | Salida esperada |
| --- | --- | --- |
| `web-start` · SIS y caso válido | JSON `{}`; `studentId=42&studentSis=SIS-001&studentName=Ana+Ejemplo&caseNumber=4101`. Pulsa **Continue**. | La fila `101` aparece preseleccionada. El submit lleva `selectedStudent.student_id_sis: "SIS-001"`, `selectedTranscripts` con la fila `101` y `case_number: "4101"`. Join Transcripts simulado ofrece abrir 267. |
| `without-sis` · SIS ausente | JSON `{}`; ID 42 y nombre Ana Ejemplo, sin `studentSis`. | No hay transcripciones seleccionables para ese estudiante; Continue queda deshabilitado y no se emite submit. |
| `non-transferable-case` · Caso no transferible | JSON `{}`; SIS `SIS-001`, `caseNumber=4102`. Compara con `4101`, sin marcar filas manualmente. | La fila `102` está deshabilitada y no se preselecciona. Continue queda deshabilitado hasta seleccionar otra fila transferible; cambiar a `4101` preselecciona `101`. |
