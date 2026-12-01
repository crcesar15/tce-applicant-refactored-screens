# TCE: inventario y previsualizador

- Mantener `exported_screens.txt` como referencia original. Identificar pantallas y controles por UUID.
- Las fichas documentan entradas, salidas, componentes, validaciones, puntos de extensión y evidencia de prueba. No confundir un aviso en pantalla con un bloqueo de flujo ni con una validación en servidor.
- Para personalizar, empezar por la pantalla y los puntos de extensión existentes. Si no alcanzan, evaluar un wrapper o componente específico que preserve el contrato del flujo. Modificar el componente estándar de `package-plg` es la última opción, no una prohibición. Justificar el alcance y verificar a los demás consumidores antes de proponerlo.
- El previsualizador reutiliza PLG como dependencia de solo lectura. Usar datos sintéticos y llamadas simuladas, sin enviar archivos ni cambios a ProcessMaker.
