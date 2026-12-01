# Selección de transcripciones

Fuente: `resources/js/projects/collegev2.0/selectTranscriptCollege/` y los componentes de tabla y tarjetas de `resources/js/projects/shared/ui/`.

## SelectTranscriptCollege

- **Puedes modificar:** `preselectedStudent`, `caseNumber`, `hideSearchPanel`, `useApi`, `apiPrefix`, `transcriptsData` y `navigate`. Usa `student-selected`, `selection-changed`, `submit` y `cancel` para adaptar el flujo sin cambiar el componente. Los criterios automáticos se envían por `autoSearchFirstName`, `autoSearchLastName` y `autoSearchType`.
- **Validación:** filtra por SIS y solo deja marcar filas con `transferability === true`. Respeta esta regla incluso cuando el número de caso coincide. `caseNumber` es una sugerencia de selección, no una comprobación de permisos.

**Ejemplo: entrada directa y comprobación antes de emitir un submit del wrapper.** `student` es el objeto inicial con `student_id_sis`.

```vue
<SelectTranscriptCollege
  :preselected-student="student"
  :case-number="4101"
  :hide-search-panel="true"
  @submit="submitSelection"
/>
```

```js
function submitSelection(rows) {
  const valid = this.student?.student_id_sis && Array.isArray(rows) &&
    rows.length > 0 && rows.every((row) => row?.id != null && row.transferability === true);
  if (!valid) {
    this.error = 'Selecciona al menos una transcripción transferible.';
    return;
  }
  this.error = '';
  this.$emit('submit', rows);
}
```

## CollegeStudentSearch

- **Puedes modificar:** modo por nombre o ID, criterios iniciales, resultados y estado seleccionado mediante las props y eventos del panel. El host controla si se muestra con `hideSearchPanel`.
- **Validación:** Search se habilita si hay nombre o apellido después de quitar espacios; en modo ID exige texto en el campo de ID. La búsqueda resuelve existencia y coincidencias.

**Ejemplo: conectar la búsqueda por nombre o ID y repetir la regla al recibir `search`.** El guard también cubre pulsar Enter. El padre declara `firstName` y `lastName` como cadenas, inicializa `searchType` y recibe resultados en `students`.

```vue
<CollegeStudentSearch
  :search-type.sync="searchType"
  :first-name.sync="firstName"
  :last-name.sync="lastName"
  :students="students"
  :has-searched="hasSearched"
  @search="searchWithCriteria"
  @select-student="selectedStudent = $event"
/>
```

```js
function searchWithCriteria() {
  const first = this.firstName.trim();
  const last = this.lastName.trim();
  if (!first && (this.searchType === 'id' || !last)) return;
  this.$emit('search', { type: this.searchType, first, last });
}
```

## StudentCard

- **Puedes modificar:** los datos que el panel pasa a cada tarjeta. Si necesitas cambiar el contenido o la acción de la tarjeta, evalúa un wrapper del panel: no hay un slot de tarjeta expuesto en `SelectTranscriptCollege`.
- **Validación:** muestra un resultado y permite seleccionarlo. No verifica los datos ni la transferibilidad del estudiante.

**Ejemplo: resaltar la selección y descartar filas incompletas en el padre.** `student` es un resultado y `selectedStudentId` es estado del padre.

```vue
<StudentCard
  v-if="student && student.student_id != null && student.student_id_sis"
  :student="student"
  :selected="student.student_id === selectedStudentId"
  @select="selectedStudentId = $event.student_id"
/>
```

Una fila sin SIS queda fuera de este listado de ejemplo. El lookup debe seguir comprobando qué transcripciones pertenecen al estudiante.

## CollegeTranscriptHeader

- **Puedes modificar:** estudiante mostrado y estado `hasSelection`. El padre maneja `continue` y `cancel`.
- **Validación:** deshabilita Continue si no hay selección. No valida parámetros de URL ni autorización.

**Ejemplo: derivar Continue de las filas seleccionadas que puede enviar el padre.** `selectedRows` empieza como `[]`.

```vue
<CollegeTranscriptHeader
  :student="student"
  :has-selection="selectedRows.some(row => row.transferability === true)"
  @continue="submitSelection(selectedRows.filter(row => row.transferability === true))"
  @cancel="$emit('cancel')"
/>
```

El `submitSelection` del padre puede ser el del ejemplo de `SelectTranscriptCollege`: comprueba de nuevo la lista aunque el botón ya esté deshabilitado cuando está vacía.

## TableSelectable

- **Puedes modificar:** al usar la tabla directamente, `columns`, `value`, `disableRowIf` y manejo de los eventos de selección y preview. En el selector estándar, las columnas y el predicado se definen internamente.
- **Validación:** aplica `disableRowIf` por fila; la regla de transferibilidad se origina en el selector. No valida el acceso al archivo.

**Ejemplo: agregar búsqueda y selección por nombre de archivo.** `rows` y `selectedRows` son listas del padre. Con una fila `transferability: false`, marcar todas solo debe seleccionar las demás.

```vue
<TableSelectable
  v-model="rows"
  :columns="[{ key: 'file_name', label: 'Archivo', sortable: true }]"
  :disable-row-if="row => row.transferability !== true"
  :searchable="true"
  search-placeholder="Buscar por archivo"
  @selection-changed="selectedRows = $event"
/>
```

## CellTransferability

- **Puedes modificar:** presentación de la columna `transferability` en una tabla que exponga sus columnas.
- **Validación:** muestra el valor; no es la pieza que deshabilita la fila.

**Ejemplo: mostrar un estado explícito si faltan datos.** El padre pasa la fila y conserva el `disableRowIf` de la tabla para el bloqueo efectivo.

```vue
<div>
  <CellTransferability
    v-if="typeof row.transferability === 'boolean'"
    :row="row"
    :column="{ key: 'transferability', label: 'Transferible' }"
  />
  <span v-else>Transferibilidad sin verificar</span>
</div>
```

Con `false` se muestra el estado no transferible; con un valor ausente o `"true"` como texto se muestra el aviso de datos sin verificar.

## CellTypeBadge

- **Puedes modificar:** presentación de la columna `type` en una tabla que exponga sus columnas.
- **Validación:** muestra el tipo del documento; no decide si es transferible.

**Ejemplo: adaptar el evento de preview.** La comprobación de tipo y archivo es del padre. `open-preview` debe conectarse a un visor que respete los permisos.

```vue
<div>
  <CellTypeBadge
    v-if="typeof row.type === 'string' && row.type.trim() && row.file_upload_link"
    :row="row"
    :column="{ key: 'type', label: 'Tipo de documento' }"
    @preview="$emit('open-preview', $event)"
  />
  <span v-else>Documento sin vista previa</span>
</div>
```
