# TCE · Inventario y previsualizador local

El inventario cubre las diez pantallas de [`exported_screens.txt`](exported_screens.txt). Cada pantalla tiene su propia carpeta con prefijo de etapa: `main.md` conserva la ficha y los UUID, `components.md` detalla extensiones y validaciones por componente, y `tests.md` documenta las entradas, acciones y salidas esperadas del previsualizador.

- [Transcripts](transcripts/README.md): 252 y 255.
- [Applicant](applicant/README.md): entradas 266/273, selección 267, evaluación 269, revisiones 272/271/274 y envío 270.
- [Componentes compartidos](shared-components/README.md): puntos de extensión y reglas de los componentes que usan varias pantallas.
- [Personalización y recetas](CUSTOMIZATION.md): puntos de extensión, `Uses`, pruebas y alcance de cambios compartidos.

## Abrir el previsualizador

Requiere Node.js 20+, Chromium reciente, y una instalación local de `package-plg` de ProcessMaker con sus dependencias Node. Verificado con PLG **2.1.3 · `e68f8e0f3`**. Por defecto se usa `/var/www/html/processmaker/packages/package-plg`; si la instalación es distinta, definir `PLG_PATH` y, si corresponde, `PM_PATH`. No hay que instalar ni reconstruir PLG para arrancar este laboratorio.

```bash
npm run dev
```

Abrir [http://127.0.0.1:5173](http://127.0.0.1:5173). Se puede cambiar el puerto con `PORT`. El laboratorio muestra la versión y revisión de PLG que realmente está usando.

- Elegir pantalla, escenario y modo. **Pantalla exportada** ejecuta `contentVue` y `handlerVue` del export con el renderizador de PLG. **Componente** monta el Vue directamente: el encabezado, el pie o los handlers externos de la pantalla no se reproducen en ese modo.
- En **Entrada**, editar JSON o parámetros de URL, y aplicar para reiniciar. En los escenarios con override se puede activar o desactivar con los mismos datos. **Adjuntar PDF sintético** usa el primer campo de subida habilitado en la vista, o se puede descargar el PDF y subirlo manualmente.
- **Cambios** compara la entrada y el estado actual, registra cada actualización y conserva el último payload de submit. **Registro** muestra llamadas simuladas, alertas, navegación, submit y resultado local del flujo. En **Ficha** se pueden consultar el contrato, los componentes y los escenarios de prueba.
- Tras un submit que tenga transición simulada, elegir el siguiente paso bajo la vista. Por ejemplo: subir PDF en 252, elegir College, continuar y abrir uno de los dos casos en 255.

## Verificación y alcance

```bash
npm test
npm run test:browser
npm run build
```

La prueba de navegador usa Playwright de la instalación local de PLG y su Chromium. Verifica las diez pantallas en ambos modos y los escenarios de subida, Season, reglas de créditos, revisión y envío final, comprobando que no se hacen solicitudes de red a ProcessMaker. `TEST_BUILD=1 npm run test:browser` prueba el bundle generado por el laboratorio. Para servir ese bundle, `npm run preview`.

El laboratorio usa los componentes originales de PLG como dependencia de solo lectura. Para controles nativos del export incluye adaptadores de los tipos utilizados y etiqueta su visor local. El entorno simula las APIs, almacenamiento, extracción y transiciones; los pasos de ejemplo no ejecutan BPMN, OCR, temporizadores, asignación ni persistencia real. Las rutas de API desconocidas devuelven 501 en el registro. Cargar únicamente exports de confianza: su `handlerVue` es código ejecutable. Season en 255 fue confirmado por el usuario en ProcessMaker; las pruebas automatizadas de este repositorio son locales.
