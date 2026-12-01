# Pruebas · 271

[Ficha de pantalla](main.md) · [Componentes](components.md)

Abre **271 · Department Review → Pantalla exportada**. Comprueba el estado de la iteración en **Cambios** y la ruta simulada en **Registro**. Fixtures: [`applicant/fixtures/scenarios.js`](../../fixtures/scenarios.js).

| Escenario | Entrada y acción | Salida esperada |
| --- | --- | --- |
| `department-review` · Devolver a TCO | Departamento `7 · Computer Science`, `CS 101` en la cola pendiente de la iteración. Elige **Return to TCO**, deja **Reason** vacío y luego escribe `Revisar en TCO`. Guarda y confirma. | Save queda bloqueado sin motivo. Con texto, el curso pasa a `evaluated_courses` de la iteración con decisión `tco` y el motivo; Confirm emite submit y la simulación ofrece **Abrir TCO Review**. |
| `department-no-chat` · Override de chat | Misma cola, con el override que desactiva chat y fuentes. Compara con **Aplicar override del escenario** desmarcado. | Con el override aplicado no aparece **Ask catalogs**. Sin override el chat vuelve; no cambian el requisito de motivo ni la condición de Confirm. |
