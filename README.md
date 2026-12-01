# TCE · Inventario y previsualizador local

El inventario cubre las diez pantallas de [`exported_screens.txt`](exported_screens.txt). Cada pantalla tiene su propia carpeta con prefijo de etapa: `main.md` conserva la ficha y los UUID, `components.md` detalla extensiones y validaciones por componente, y `tests.md` documenta las entradas, acciones y salidas esperadas del previsualizador.

- [Transcripts](transcripts/README.md): 252 y 255.
- [Applicant](applicant/README.md): entradas 266/273, selección 267, evaluación 269, revisiones 272/271/274 y envío 270.
- [Componentes compartidos](shared-components/README.md): puntos de extensión y reglas de los componentes que usan varias pantallas.
- [Personalización y recetas](CUSTOMIZATION.md): puntos de extensión, `Uses`, pruebas y alcance de cambios compartidos.

## Abrir el previsualizador

Requiere Node.js 20+, Chromium reciente y una copia local de `package-plg` con sus dependencias Node disponibles. Verificado con PLG **2.1.3 · `e68f8e0f3`**.

### Configurar `package-plg`

Si la copia está en la ruta predeterminada (`/var/www/html/processmaker/packages/package-plg`), no hace falta configurar nada. Si está en otra ubicación, define `PLG_PATH` con la ruta a la carpeta que contiene `package.json` y `resources/js`. Si la raíz de ProcessMaker que aporta dependencias compartidas también es distinta de `/var/www/html/processmaker`, define `PM_PATH`:

```bash
export PLG_PATH="/ruta/a/processmaker/packages/package-plg"
# Opcional: si la raíz de ProcessMaker está en otra ruta.
export PM_PATH="/ruta/a/processmaker"
```

Estas variables se usan al arrancar el laboratorio y al ejecutar `npm run test:browser` desde la misma terminal. Si trabajas con un agente, indícale `PLG_PATH` para que pueda consultar el código de los componentes. El laboratorio usa esta copia en modo de solo lectura; no necesita reconstruirla. Sin una copia accesible, puedes consultar el inventario y ejecutar `npm test`, pero no abrir la vista previa ni correr las pruebas de navegador.

### Iniciar el laboratorio

```bash
npm run dev
```

Abrir [http://127.0.0.1:5173](http://127.0.0.1:5173). Se puede cambiar el puerto con `PORT`. El laboratorio muestra la versión y revisión de PLG que realmente está usando.

- Elegir pantalla, escenario y modo. **Pantalla exportada** ejecuta `contentVue` y `handlerVue` del export con el renderizador de PLG. **Componente** monta el Vue directamente: el encabezado, el pie o los handlers externos de la pantalla no se reproducen en ese modo.
- En **Entrada**, editar JSON o parámetros de URL, y aplicar para reiniciar. En los escenarios con override se puede activar o desactivar con los mismos datos. **Adjuntar PDF sintético** usa el primer campo de subida habilitado en la vista, o se puede descargar el PDF y subirlo manualmente.
- **Cambios** compara la entrada y el estado actual, registra cada actualización y conserva el último payload de submit. **Registro** muestra llamadas simuladas, alertas, navegación, submit y resultado local del flujo. En **Ficha** se pueden consultar el contrato, los componentes y los escenarios de prueba.
- Tras un submit que tenga transición simulada, elegir el siguiente paso bajo la vista. Por ejemplo: subir PDF en 252, elegir College, continuar y abrir uno de los dos casos en 255.

## Flujo de trabajo para cambiar una pantalla

El agente prepara una versión local para que la revises con datos sintéticos. Una vez que la apruebas, genera una guía que indica qué cambiar y dónde en ProcessMaker. Los ejemplos usan **255 · College Transcript**; puedes sustituir la pantalla, la versión y el escenario por los de tu caso.

1. **Definir el cambio.** Describe el resultado, adjunta una maqueta si la tienes y di qué debe seguir funcionando.

   > Quiero un resumen más compacto en 255 · College Transcript para dar más espacio a la tabla. Mantén Re Process y Save & Finish Later. Identifica los controles por UUID y dime qué cambiarías y con qué escenario lo comprobarías.

2. **Generar y revisar la versión.** Guarda la propuesta en `versions/<nombre>/` dentro de la carpeta de la pantalla. Compara con el original usando los mismos datos, parámetros y respuestas simuladas.

   > Genera la versión `resumen-compacto` y dime cómo abrirla en el laboratorio. Compárala con el original en el escenario `review`. Comprueba el último submit de Re Process y la llamada simulada de Save & Finish Later.

3. **Traducir el modelo aprobado a instrucciones.** Pide `implementation.md` junto al código de la versión, con el destino y el orden de cada cambio.

   > Apruebo `resumen-compacto`. Genera `implementation.md`: indica el UUID de cada control, la propiedad exacta que debo editar en Designer y el fragmento que debo agregar o reemplazar. Si hay cambios fuera de la pantalla, indica dónde se aplican.

4. **Verificar y entregar.** Separa lo comprobado localmente de lo que queda por probar en ProcessMaker.

   > Ejecuta `npm test` y `npm run test:browser`. Resume qué comprobaste en el laboratorio y qué debo verificar en Designer o en el flujo. No publiques cambios en ProcessMaker.

El visualizador actual ejecuta el original y los overrides de escenarios; todavía no carga directamente versiones desde `versions/`. Consulta [la guía de personalización](CUSTOMIZATION.md#del-pedido-de-cambio-a-la-guía-de-implementación) para el detalle del flujo y del contenido de `implementation.md`.

## Verificación y alcance

```bash
npm test
npm run test:browser
npm run build
```

La prueba de navegador usa Playwright de la instalación local de PLG y su Chromium. Verifica las diez pantallas en ambos modos y los escenarios de subida, Season, reglas de créditos, revisión y envío final, comprobando que no se hacen solicitudes de red a ProcessMaker. `TEST_BUILD=1 npm run test:browser` prueba el bundle generado por el laboratorio. Para servir ese bundle, `npm run preview`.

El laboratorio usa los componentes originales de PLG como dependencia de solo lectura. Para controles nativos del export incluye adaptadores de los tipos utilizados y etiqueta su visor local. El entorno simula las APIs, almacenamiento, extracción y transiciones; los pasos de ejemplo no ejecutan BPMN, OCR, temporizadores, asignación ni persistencia real. Las rutas de API desconocidas devuelven 501 en el registro. Cargar únicamente exports de confianza: su `handlerVue` es código ejecutable. Season en 255 fue confirmado por el usuario en ProcessMaker; las pruebas automatizadas de este repositorio son locales.
