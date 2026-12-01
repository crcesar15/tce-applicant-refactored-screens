# Componentes compartidos

- [Selección de transcripciones](transcript-selection.md): búsquedas, encabezado y tabla de 266 y 273.
- [Tabla y alta de cursos](course-table.md): controles utilizados en 255 y 267, con la diferencia entre avisar y bloquear.
- [Evaluación y revisión](course-review.md): componentes del motor de 269, 271, 274 y 270, y adjuntos e historial que también usa 272.

Las fichas `components.md` de cada pantalla indican qué configuración expone el host. Las props de un hijo interno solo se pueden pasar si el host las reenvía o si se integra el hijo directamente.

Cada sección incluye un ejemplo de extensión y validación. Los fragmentos Vue se usan en el `<template>` de un componente padre que registra los hijos y declara los datos indicados. Registra las funciones en `methods` o `computed`, según se indique (por ejemplo, `methods: { submitSelection }`). Integra los ejemplos de **Handler Vue** en la configuración que ya tiene el control de Screen Builder. Donde el componente solo presenta datos, el ejemplo muestra la comprobación en el padre o una verificación de la UI.
