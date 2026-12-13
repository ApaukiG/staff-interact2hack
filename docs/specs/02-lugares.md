# 02 · Gestión de lugares desde el formulario de tarea

**Estado:** En revisión
**Rama:** `spec/02-lugares` · **PR:** pendiente
**Historias:** HU-11 (`docs/backlog/E3-tareas.md`)

## 1. Historia

**Como** administrador, **quiero** agregar lugares y cambiarles el nombre desde el formulario donde creo la tarea, **para** usar los espacios reales del evento sin salir del formulario.

Ejemplo real: el aula «Da Vinci 105» no está en la lista precargada. El administrador la agrega mientras crea «Probar el proyector del aula» y la elige enseguida, sin perder lo que ya escribió.

## 2. Reglas que cubre

| Regla | Qué dice | Cómo se cumple |
| --- | --- | --- |
| P-26 | El lugar es una lista precargada, no texto libre (Casa Blanca, Salón Azul, Da Vinci, Teatro Calderón de la Barca, Teatro Shakespeare). Debe haber una opción en la administración para crear aulas u otros lugares. | El campo «Lugar» sigue siendo una lista. El editor permite agregar lugares. |
| C-03 | El cliente pidió poder editar los lugares, no solo seleccionarlos de la lista, en el formulario de crear tarea (presentación del 2 de diciembre). | Botón «Editar lugares» junto al campo, que abre el editor dentro del mismo formulario. |
| PRD §4 | «Lista de lugares precargada y editable» (Must). | Se cumple con esta spec. |
| R31 (nueva) | El administrador puede agregar lugares y cambiarles el nombre; el cambio de nombre se ve en todas las tareas de ese lugar. | Se agrega al PRD en esta spec, con origen P-26 y C-03. Las tareas guardan el identificador del lugar, no el nombre. |
| R7, R16 | Una tarea en ejecución no se edita; una completada no se elimina. | Renombrar un lugar no edita las tareas: solo cambia el nombre que se muestra. Las tareas en ejecución o completadas muestran el nombre nuevo. |

Lo que **no** cubre esta spec: eliminar lugares (el cliente no lo pidió y falta decidir qué pasa con sus tareas) ni una pantalla de lugares aparte del formulario. Ver §8.

## 3. Criterios de aceptación

- [ ] **DADO** el formulario de tarea, **CUANDO** el administrador abre «Editar lugares», **ENTONCES** ve los lugares actuales, cada uno con su nombre editable, y un campo para agregar uno nuevo.
- [ ] **DADO** el editor abierto y el campo «Lugar» vacío, **CUANDO** agrega «Da Vinci 105», **ENTONCES** aparece en la lista del campo «Lugar», queda elegido para la tarea y lo que ya escribió en el formulario no se pierde.
- [ ] **DADO** una tarea que ya tiene lugar, **CUANDO** agrega un lugar nuevo, **ENTONCES** el lugar de la tarea no cambia y el aviso dice que puede elegirlo en la lista.
- [ ] **DADO** un lugar existente, **CUANDO** le cambia el nombre y guarda, **ENTONCES** el nombre nuevo se ve en el campo «Lugar», en el tablero y en el celular del staff para todas las tareas de ese lugar.
- [ ] **DADO** un nombre vacío o con solo espacios, **CUANDO** intenta agregarlo o guardarlo, **ENTONCES** ve «Escribe el nombre del lugar.» debajo del campo y no cambia nada.
- [ ] **DADO** un nombre que ya existe (sin distinguir mayúsculas, tildes ni espacios de más), **CUANDO** intenta agregarlo o renombrar otro lugar con él, **ENTONCES** ve «Ese lugar ya existe.» y no cambia nada.
- [ ] **DADO** el editor sin cambios pendientes, **CUANDO** el administrador hace clic en «Listo», **ENTONCES** el editor se cierra y el foco vuelve a «Editar lugares».
- [ ] **DADO** un nombre cambiado sin guardar o un «Nuevo lugar» escrito sin agregar, **CUANDO** hace clic en «Listo», **ENTONCES** ve qué cambios no se guardaron y el editor sigue abierto; un segundo «Listo» los descarta.
- [ ] **DADO** el campo «Lugar», **CUANDO** el administrador lo usa, **ENTONCES** sigue siendo una lista: nunca se escribe el lugar a mano en la tarea.

## 4. Pantallas

| Pantalla | Ruta | Wireframe |
| --- | --- | --- |
| Formulario de tarea con el editor de lugares abierto (escritorio) | `#/admin/nueva`, `#/admin/tarea/:id` | [formulario-lugares.png](02-lugares/wireframes/formulario-lugares.png) |

- Debajo del campo «Lugar» hay un botón secundario chico, «Editar lugares».
- Al abrirlo, en ese mismo lugar de la columna aparece un bloque sobre `--color-superficie` con el título «Lugares del evento» y la nota «Cambia un nombre para poder guardarlo.», que es el motivo de los «Guardar» deshabilitados. Contiene una fila por lugar (campo con el nombre y botón «Guardar», que se habilita solo si el nombre cambió), luego un campo «Nuevo lugar» con el botón «Agregar», y al final el botón «Listo». El editor va fuera del campo «Lugar», para no heredar su estado de error.
- Los errores van debajo del campo que los causa, en `--color-vencida`, enlazados con `aria-describedby` (DESIGN.md §7.2).
- Cuando se guarda o se agrega, un aviso de éxito (§7.10) lo confirma dentro del editor, en una región viva que los lectores de pantalla anuncian: «Nombre guardado.», «Lugar agregado y elegido para esta tarea.» o «Lugar agregado. Elígelo en la lista si es el de esta tarea.». Los errores se anuncian con `role="alert"`.
- Si hay cambios sin guardar al pulsar «Listo», un aviso de información los nombra.

Componentes del DESIGN.md §7 que usa: Botón (§7.1), Campo de formulario (§7.2) y Aviso de éxito (§7.10). Se agrega al DESIGN.md §7.2 la descripción del editor dentro de la variante «Lugar». Tokens nuevos: ninguno.

## 5. Archivos

| Archivo | Cambio | Para qué |
| --- | --- | --- |
| `docs/prd/PRD.md` | Modificado | Regla R31 y trazabilidad (P-26, C-03) |
| `DESIGN.md` | Modificado | §7.2, variante «Lugar»: editor de lugares |
| `docs/backlog/E3-tareas.md`, `docs/backlog/README.md` | Modificado | HU-11 pasa a «En spec» |
| `docs/specs/README.md` | Modificado | Índice de specs |
| `docs/cliente/demo-2-dic.md` | Modificado | C-03 queda cubierto por R31 y esta spec |
| `src/data/tipos.ts` | Modificado | Tipo `Lugar { id, nombre }`; la tarea guarda `lugarId` |
| `src/data/demo.ts` | Modificado | Lugares precargados de P-26 con id; tareas de prueba con `lugarId` |
| `src/data/reglas.ts` | Modificado | `validarNombreLugar()` (vacío y repetido, sin distinguir mayúsculas, tildes ni espacios de más), `limpiarNombreLugar()`, `lugarValido()` y `nombreLugar()` (R31, P-26) |
| `src/state/contexto.ts`, `src/state/Tareas.tsx` | Modificado | Lista de lugares en el estado; `agregarLugar()` y `renombrarLugar()` |
| `src/components/EditorLugares.tsx` | Nuevo | El editor dentro del formulario |
| `src/pantallas/FormTarea.tsx` | Modificado | Botón «Editar lugares» y lista desde el estado |
| `src/components/Tarjetas.tsx`, `src/pantallas/DetalleTarea.tsx`, `src/pantallas/Tablero.tsx` | Modificado | Muestran el nombre del lugar a partir de su id |
| `src/styles/componentes.css` | Modificado | Estilo del editor con tokens |

## 6. Verificación

| # | Cómo se verifica | Resultado esperado |
| --- | --- | --- |
| V-1 | `npm run build` | Sin errores |
| V-2 | `npm run lint` | Sin errores ni advertencias |
| V-3 | Escribir título y pasos, abrir «Editar lugares», agregar «Da Vinci 105» y cerrar con «Listo» | El lugar aparece seleccionado y el título y los pasos siguen escritos |
| V-4 | Renombrar «Salón Azul» a «Salón Azul (planta baja)» | El nombre nuevo se ve en el tablero, en «Mis tareas» y en el detalle de las tareas de ese lugar |
| V-5 | Agregar un nombre vacío, con solo espacios, «salón azul (PLANTA BAJA)» y « Casa Blanca » | Se ve el error correcto y no se agrega nada |
| V-6 | Renombrar un lugar con el nombre de otro | «Ese lugar ya existe.» y no cambia; el error se borra al volver a escribir |
| V-6b | Con el error «Elige un lugar de la lista.» visible, abrir el editor | Los campos del editor no se pintan de error |
| V-6c | Editar una tarea con lugar y agregar uno nuevo | El lugar de la tarea no cambia |
| V-6d | Cambiar un nombre sin guardar y pulsar «Listo» | Aviso de cambios sin guardar; el editor sigue abierto |
| V-7 | Guardar la tarea creada en V-3 y abrirla como staff | Muestra «Da Vinci 105» |
| V-8 | Las 16 verificaciones D-01 a D-16 del DESIGN.md | Todas correctas, sin errores de consola |
| V-9 | Captura del formulario con el editor abierto junto a su wireframe | Coinciden en estructura, textos y orden |

## 7. Resultados

| # | Resultado | Evidencia |
| --- | --- | --- |
| V-1 | ✅ | `npm run build` sin errores |
| V-2 | ✅ | `npm run lint` sin errores ni advertencias |
| V-3 | ✅ | «Da Vinci 105» queda elegido y el título y los pasos siguen escritos |
| V-4 | ✅ | El nombre nuevo se ve en el tablero, en «Mis tareas» y en el detalle |
| V-5 | ✅ | Vacío y solo espacios: «Escribe el nombre del lugar.»; «salón azul», « Casa Blanca » y «Salon  AZUL»: «Ese lugar ya existe.» |
| V-6 a V-6d | ✅ | Error al repetir y se borra al escribir; el editor no hereda el error; agregar no cambia el lugar de una tarea existente; aviso de cambios sin guardar |
| V-7 | ✅ | El staff ve «Da Vinci 105» en su tarea |
| V-8 | ✅ | 26/26 comprobaciones; las pruebas de la spec 01 siguen pasando; sin errores de consola |
| V-9 | ✅ | [formulario-lugares.png](02-lugares/capturas/formulario-lugares.png) coincide con el wireframe en estructura, textos y orden |

Todos los criterios de §3 se cumplen (22 comprobaciones automáticas en el navegador).

**Revisión adversarial** (agente distinto): 11 hallazgos y 6 sugerencias. Antes de la revisión, al comparar la captura con el wireframe, se corrigió que el error de una fila no se borraba al volver a escribir.

| # | Hallazgo | Qué se hizo |
| --- | --- | --- |
| 1 | El error de «Lugar» pintaba todos los campos del editor | El editor sale del campo «Lugar» y la regla de error se limita a los hijos directos |
| 2 | «Guardar» deshabilitado sin motivo en texto | Nota «Cambia un nombre para poder guardarlo.» enlazada con `aria-describedby` |
| 3 | Agregar un lugar cambiaba el lugar de una tarea existente | Solo se elige si el campo estaba vacío; si no, el aviso lo explica (nuevo criterio en §3) |
| 4 | «Listo» descartaba cambios sin aviso | Primer «Listo» avisa qué no se guardó; el segundo descarta (nuevo criterio en §3) |
| 5 | Los errores no se anunciaban | `role="alert"` en los mensajes del editor |
| 6 | El aviso de éxito podía no anunciarse | Región viva siempre montada que se vacía y se vuelve a llenar |
| 7 | «Lugar sin nombre» era engañoso | «Lugar no encontrado» |
| 8 | Unicidad validada solo en la interfaz | Se mantiene en memoria; la restricción única en la base de datos va a §8 y a la deuda técnica |
| 9 | DT-05 seguía diciendo que faltaba la edición de lugares | Actualizado |
| 10 | Las notas del cliente decían «se construyó» y faltaba la pregunta de eliminar lugares | Corregido y agregada la pregunta |
| 11 | Faltaban funciones de `reglas.ts` en §5 | Agregadas |

Sugerencias aplicadas: etiqueta accesible con el nombre del lugar («Nombre de Casa Blanca»), comparación sin tildes ni espacios dobles, nombres guardados sin espacios dobles, `lugarValido()` en `reglas.ts` y el error de «Lugar» se borra al elegir uno. La duplicación del código P-26 en `docs/cliente/preguntas.md` va a §8.

## 8. Pendientes

- Eliminar lugares: el cliente no lo pidió; falta decidir qué pasa con las tareas de un lugar eliminado. Se pregunta en la próxima reunión.
- Pantalla de lugares en la administración (además del formulario): P-26 habla de «la administración»; hoy el editor vive en el formulario, que es donde lo pidió el cliente en C-03.
- Los lugares viven en memoria como las tareas (DT-01): se pierden al recargar hasta que exista la base de datos. Ahí la unicidad debe ir también como restricción única sobre el nombre normalizado.
- Un lugar agregado se queda aunque luego se pulse «Cancelar» en el formulario: el editor guarda al momento.
- En `docs/cliente/preguntas.md`, el código P-26 aparece dos veces (la pregunta de lugares y un supuesto de cifras). R31 cita la pregunta de lugares; conviene renumerar los supuestos.
