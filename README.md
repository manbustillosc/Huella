# Huella

Escalas de valoración geriátrica integral del Dr. Manuel Bustillos: se llenan, se interpretan y generan el texto para el expediente.

- Funciona en computadora y celular; se instala como app desde el navegador y sirve sin conexión.
- Todo se calcula en el navegador. No envía datos a ningún servidor.
- La valoración en curso y los episodios cerrados se guardan solo en el dispositivo, sin nombre ni datos de identificación.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `escalas/` | Una escala por archivo: reactivos, puntos, bandas de interpretación, notas y referencias. |
| `escalas/index.js` | Lista de escalas que muestra la app. |
| `js/dominios.js` | Dominios de valoración, problemas clínicos que cubren y escalas planeadas. |
| `js/rutas.js` | Rutas guiadas («¿Qué deseas valorar?»): núcleo, complementarias, finalidad de cada paso y momento. |
| `js/motor.js` | Tipos y clases de instrumento, tipos de campo, cálculo, estados (sin responder, no aplica, no evaluable), listas con «Ninguno», validaciones cruzadas, interpretación y texto por escala. |
| `js/comparacion.js` | Orden cronológico, referencia, resultado vigente y dirección clínica de cada cambio. |
| `js/medicacion.js`, `js/vistas/medicacion.js` | Revisión de medicamentos: registro, STOPP/START v3 criterio por criterio, revisión manual de Beers 2023 y salidas para la nota. |
| `escalas/stoppstart-datos.js` | Redacción condensada en español de los 190 criterios STOPP/START v3 (CC BY 4.0, con atribución). |
| `escalas/icope.js` | Evaluación básica ICOPE (paso 1): un instrumento por dominio de la capacidad intrínseca y los factores clave del cuadro 3.2, adaptados del manual de la OPS (2025, CC BY-NC-SA 3.0 IGO). |
| `js/icope.js`, `js/vistas/icope.js` | Valoración ICOPE: estado de cada dominio, evaluación detallada sugerida (reutiliza resultados), panel de capacidad intrínseca sin puntaje global, plan y seguimiento. |
| `js/plan.js` | Plan de atención: valoración del médico por problema, prioridad, objetivos, intervenciones, revaloraciones, preferencias de la persona y bitácora de cambios. |
| `js/atencion.js`, `js/vistas/atencion.js`, `js/vistas/plan-ui.js` | Plan de atención geriátrica: lista de problemas (hallazgos de tamizaje derivados, dominios ICOPE alterados y problemas del médico), sugerencias orientativas por dominio, evolución y significado clínico del cambio. |
| `js/episodio.js`, `js/vistas/seguimiento.js` | Episodios (código aleatorio, fechas, cierre, archivo local), gráficas de evolución, estado del plan, exportación e importación en JSON. |
| `js/informes.js`, `js/vistas/informe.js` | Informes: evolución breve, nota completa, resumen por dominio, ICOPE, plan de atención y seguimiento; copiar, imprimir o guardar en PDF, sin firma. |
| `js/vistas/catalogo.js` | Catálogo de futuras herramientas (sin implementar). |
| `js/herramientas.js` | Herramientas con pantalla propia (revisión de medicamentos) para dominios, búsqueda, favoritas y rutas. |
| `js/nota.js` | Nota de la valoración: párrafo, lista y completa (resultados, interpretación, cambios, hallazgos, sugerencias). |
| `js/almacen.js` | Guardado local con escrituras comprobadas y tres estados (guardado, solo esta sesión, no guardado); valoración, episodios archivados sin descartes automáticos, respuestas en curso y preferencias. |
| `js/importacion.js` | Validación estricta de archivos importados: todo o nada, máximo 500 resultados y 2 MB. |
| `js/pendientes.js`, `js/vistas/pendientes.js` | Centro de pendientes, vigencia de los resultados e inicio rápido. |
| `js/app.js`, `js/vistas/` | Pantallas y navegación. |
| `css/app.css` | Diseño con los colores y tipografías de la marca. |
| `sw.js` | Copia sin conexión. |
| `LICENCIAS.md` | Licencia, permisos y atribución de cada instrumento y material de terceros; pendientes y borradores de solicitud. |
| `tests/` | Pruebas de escalas, comparaciones, nota, almacenamiento, importación, rutas, referencias entre módulos y archivos de la PWA (`node --test tests/*.test.mjs`). `referencia-renal.json` contiene valores de una implementación independiente de CKD-EPI 2021 y Cockcroft-Gault. |
| `.github/workflows/publicar.yml` | Ejecuta las pruebas y publica en `main` (GitHub Pages) solo si pasan. |
| `AUDITORIA.md` | Revisión transversal del catálogo de la fase 3.1. |

## Texto para el expediente

En el resultado de cada escala y en **Valoración**, el texto se copia en varios formatos. La app recuerda el último que usaste.

- **Párrafo**: todo seguido, para ahorrar espacio.
  - En una escala: el resumen y las respuestas en una línea; de los reactivos de sí/no solo los que suman puntos (`textoEscala`).
  - En la valoración: cada escala en su versión breve (`resumenBreve`), agrupadas por dominio.
- **Lista**: un renglón por reactivo (escala) o por escala (valoración).
- **Completa** (solo valoración): resultados por dominio, cambios respecto al basal, hallazgos que requieren atención, instrumentos no evaluables y sugerencias separadas de los resultados (`notaValoracion`).

## Cronología y comparaciones

- Cada resultado guarda su **momento clínico** (basal, ingreso, actual, egreso) y su **fecha de aplicación**; el basal puede llevar además la fecha a la que corresponde el estado basal.
- Basal, ingreso y egreso admiten un resultado; «actual» y los instrumentos sin momento admiten varias aplicaciones con distinta fecha. Reemplazar siempre pide confirmación.
- El orden es cronológico: el basal primero y después por fecha de aplicación. El resultado vigente es el más reciente por fecha, no por el nombre del momento.
- Cada instrumento declara su `direccionClinica` (`mayor_mejor`, `menor_mejor` o `sin_direccion`). La comparación distingue mejoría, empeoramiento, sin cambio, cambio no interpretable y variación sin significado clínico uniforme, con el valor sin redondear.
- Huella avisa si las fechas no cuadran con los momentos o si una valoración abarca más de 90 días.

## Clases de instrumento

Cada instrumento pertenece a una de seis clases que se distinguen por color y forma en todas las listas: **tamizaje**, **evaluación clínica** (incluye algoritmos diagnósticos y pruebas de desempeño), **estadificación**, **índice pronóstico**, **calculadora** y **lista de verificación**. La marca **registro de resultado** (`registro: true`) indica que el instrumento tiene titular de derechos: Huella captura su resultado sin reproducir los reactivos.

## Conexiones entre instrumentos

- `vinculos`: datos de otra prueba de la misma valoración (por ejemplo, la RASS en el CAM-ICU). Se muestran con su fecha y solo se usan si el médico toca «Usar este dato»; algunos exigen que el dato sea de hoy.
- `siguientes`: siguiente paso sugerido según el resultado (por ejemplo, Mini-Cog positivo → MoCA o RUDAS). Solo es un enlace.
- `alertas`: avisos de seguridad que devuelve `calcular` (por ejemplo, reactivo 9 del PHQ-9). Se destacan en el resultado, se marcan en la valoración y abren los hallazgos de la nota completa.

## Revisión de medicamentos

- Registro de cada medicamento (genérico obligatorio; comercial, dosis, presentación, vía, frecuencia, indicación, duración y observaciones opcionales).
- Función renal tomada de CKD-EPI o Cockcroft-Gault de la misma valoración solo con confirmación, o capturada a mano con su fecha.
- STOPP/START v3: 133 + 57 criterios por sistemas, cada uno sin revisar, se cumple, no se cumple o no evaluable. Sin puntaje.
- Beers 2023: revisión manual de las tablas 2 a 7 con el artículo oficial; Huella no reproduce sus tablas.
- Salidas: medicamentos, criterios revisados, posibles problemas, información pendiente y sugerencias. Nada se suspende ni se ajusta automáticamente.

## Valoración ICOPE

- Seis dominios (cognición, capacidad locomotora, vitalidad, visión, audición y capacidad psicológica), cada uno con su estado: conservado, alterado, pendiente o no evaluable. No hay puntaje global ni índice de capacidad intrínseca.
- Paso 1: preguntas de filtro y pruebas del cuadro 3.1; una respuesta afirmativa al filtro (cognición, visión, audición) lleva directo a la evaluación detallada. Los factores clave (apoyo social, quien cuida, incontinencia urinaria) y el riesgo cardiovascular se registran aparte: no son dominios.
- Paso 2: instrumentos disponibles por dominio (Mini-Cog, MoCA o RUDAS; SPPB, velocidad de marcha o TUG; MNA-SF; GDS-15 o PHQ-9), reutilizando lo ya registrado; registro de evaluaciones hechas fuera de Huella (examen ocular, audiometría) y valoración del médico (hallazgo de tamizaje, sospecha clínica, diagnóstico confirmado, descartado, pendiente).
- Paso 3: lo que importa a la persona, prioridad decidida por el médico, objetivos (basal, meta, plazo, responsable, indicador) e intervenciones orientativas del manual que solo se agregan al tocarlas.
- Paso 4: estado de objetivos e intervenciones, fechas de revaloración, evolución entre aplicaciones y bitácora de cambios del plan.
- La prueba de la silla del SPPB puede reutilizarse en la evaluación básica de la movilidad, con confirmación.

## Continencia, sueño, salud sensorial y oral, deglución

- Continencia y eliminación: ICIQ-UI SF (registro, gravedad de Klovning), síntomas urinarios con datos de alarma, diario miccional de 1 a 3 días (promedios e índice de poliuria nocturna de la ICS; un campo vacío no cuenta como cero) y función intestinal con la escala de Bristol en texto (sin imágenes). Ningún formulario asigna el tipo de incontinencia.
- Sueño: ISI, Epworth y STOP-Bang como registro del resultado oficial, y registro clínico del sueño. Huella no sugiere hipnóticos.
- Salud sensorial y oral: agudeza visual (CIE-11), audiometría (grados de la OMS 2021), HHIE-S y OHAT como registro, y revisión bucal breve.
- Deglución: EAT-10 (registro), FOIS, observación clínica y registro de la textura IDDSI indicada por personal capacitado. Un tamizaje positivo se deriva; Huella no indica dietas ni pruebas con agua.

## Salud ósea, fuerza y equilibrio

- FRAX®: solo registro de las probabilidades a 10 años calculadas en la herramienta oficial (fraxplus.org) con el modelo de México, indicando si se usó la DMO. Huella no reconstruye el algoritmo ni aplica umbrales de tratamiento. FRAX® y FRAXplus® son marcas registradas de Osteoporosis Research Ltd.
- Densitometría (DXA): T-scores por sitio (se usa el más bajo) o Z-score según la ISCD; categorías densitométricas de la OMS. La osteoporosis densitométrica se distingue de la clínica (fractura por fragilidad), que establece el médico. Sugiere evaluar caídas y fragilidad.
- Levantarse de la silla en 30 s con los valores del CDC STEADI por edad y sexo (60 a 94 años); no usa los cortes de la prueba de 5 levantadas.
- Equilibrio en 4 etapas (CDC STEADI), que puede reutilizar el equilibrio del SPPB.
- Dinamometría: hasta 3 intentos por mano, mano dominante, equipo; usa el máximo y los cortes del EWGSOP2. La fuerza baja no diagnostica sarcopenia por sí sola. Se reutiliza en el algoritmo EWGSOP2 (máximo) y en Fried (mano dominante, con advertencia de método); ICOPE la ofrece como complementaria.
- Algoritmo EWGSOP2: sarcopenia probable, no confirmada, confirmada o grave según fuerza, masa muscular (ASM o ASM/talla², DXA o BIA) y desempeño; reutiliza la dinamometría, el SPPB, la velocidad de marcha y el TUG.

## Comorbilidad y riesgo hospitalario

- Índice de Charlson con los pesos originales (1987) y, aparte, el índice combinado edad-comorbilidad (1994). No muestra porcentajes de mortalidad: dependen de la cohorte y del horizonte.
- CIRS-G: gravedad de 0 a 4 en 14 sistemas, total, sistemas afectados, índice de gravedad y número de sistemas en nivel 3 y 4. Sin puntos de corte del total; requiere juicio clínico y el manual de Miller y Towers, que Huella no reproduce.
- NEWS2: siete parámetros con las dos escalas de SpO₂ del RCP; puntaje y categoría de riesgo. La frecuencia de monitorización del RCP se muestra como referencia; el escalamiento sigue el protocolo de cada institución.
- LACE no se implementó: se derivó en adultos de Ontario y discriminó mal el reingreso en personas mayores (c = 0.55; Cotter et al., 2012). Queda documentado como pendiente.

## Plan de atención, seguimiento e informes

- **Inicio**: Atención (en curso, problemas, plan, seguimiento, informes), Valoraciones (ICOPE, rápida, completa, hospitalaria, cognitiva, fragilidad, prequirúrgica y paliativa) y Herramientas (calculadoras, revisión de medicamentos, favoritas, dominios y futuras herramientas).
- **Plan de atención** (`#/plan`): la lista de problemas reúne los hallazgos de tamizaje de los instrumentos (estado derivado), los dominios ICOPE alterados y los problemas que agrega el médico. Estados: hallazgo de tamizaje, sospecha clínica, diagnóstico confirmado por el médico, descartado y pendiente de evaluación. Prioridad alta, intermedia o seguimiento, nunca automática. Objetivos con basal, meta, plazo, responsable, indicador y estado; intervenciones por categoría a partir de sugerencias que solo se agregan al tocarlas; revaloración por problema; lo que importa a la persona (no es un documento de voluntad anticipada).
- **Seguimiento** (`#/seguimiento`): episodio con código aleatorio, fecha de apertura, fechas de evaluación, etiqueta opcional, cierre y reapertura. Gráficas cuando un instrumento tiene dos o más mediciones en el episodio; el cambio cuantitativo se distingue del clínicamente significativo, que solo se califica con los umbrales publicados que declara el instrumento. Estado de objetivos e intervenciones, revaloraciones vencidas y bitácora. Exportación e importación local en JSON con avisos de privacidad; la importación se agrega a los episodios cerrados y nunca reemplaza el episodio en curso.
- **Informes** (`#/informe`): evolución breve, nota geriátrica completa, resumen por dominio, informe ICOPE, plan de atención e informe de seguimiento. Vista previa, copiar, imprimir o guardar en PDF desde el diálogo de impresión. Sin firma ni certificación automática.

## Estabilidad y seguridad clínica (fase 3.1)

- **Guardado comprobado.** Cada escritura se lee de nuevo. La barra lateral muestra «Guardado en este navegador», «Solo disponible durante esta sesión» (sin almacenamiento local) o «No guardado» (la escritura falló); en los dos últimos casos aparece también en la barra superior y en el resultado, con el motivo.
- **Sin pérdidas silenciosas.** Con 30 episodios archivados, Huella no cierra ni importa otro hasta que exportes y borres alguno. Cerrar, abrir, archivar, importar y borrar solo cambian algo si la escritura se comprueba; abrir un episodio sigue un orden que nunca deja un episodio sin copia.
- **Importación estricta.** Todo o nada: estructura, tipos, fechas reales, intervalos de puntaje, unidad, recálculo desde las respuestas, instrumentos conocidos, identificadores únicos, plan, medicación e ICOPE anidados, campos no reconocidos y datos de identificación. Más de 500 resultados o más de 2 MB: rechazo completo con el límite explícito.
- **Comparaciones que no se interpretan.** DXA: T-score frente a Z-score, sitios distintos o diferencias aisladas del T-score; el seguimiento usa la DMO del mismo sitio y equipo con el cambio mínimo significativo del centro. FRAX: modelo, herramienta o uso de DMO distintos. TFG y Charlson: sin dirección automática. CDR y FAST: una disminución del estadio se advierte.
- **ICOPE.** Una evaluación detallada solo cuenta si es de la fecha del tamizaje alterado o posterior, y del episodio; una anterior requiere que el médico confirme que sigue vigente (la confirmación vale solo para ese tamizaje). Estados: vigente, previa confirmada, previa por confirmar, no realizable y pendiente. No hay un plazo de validez uniforme.
- **Pendientes** (`#/pendientes`): instrumentos sin terminar en esta sesión, no evaluables, evaluaciones pendientes (ICOPE y rutas), objetivos abiertos, revaloraciones vencidas y resultados por revisar su vigencia. Solo enlaza; no cambia nada.
- **Vigencia de los resultados.** Reciente (la aplicación más reciente, del episodio y de los últimos 90 días), aplicación anterior, requiere confirmación (anterior a la apertura del episodio) y posiblemente desactualizado (más de 90 días, periodo de referencia de Huella y no criterio de validez del instrumento, o un estado momentáneo —RASS, CAM-ICU, CAM, 4AT, NEWS2— de otro día).
## Escalas cognitivas guiadas y escalas nuevas (versión 2.2)

- **MoCA por secciones**: el médico aplica la hoja oficial y Huella va sección por sección (visuoespacial y ejecutiva, identificación, atención, lenguaje, abstracción, recuerdo diferido y orientación) con las reglas de puntuación explicadas con redacción propia, suma, agrega el punto por escolaridad y muestra los subtotales por dominio. También acepta solo el puntaje total, y los resultados guardados antes siguen calculando.
- **MMSE (versión mexicana del INGER, desde la 2.4)**: registro por dominio con reglas propias; con 3 años o menos de escolaridad, 8 puntos de entrada y forma abreviada (sin resta, lectura, escritura ni copia); probable deterioro con 24 o menos; gravedad orientativa con los rangos del IMSS. No reproduce preguntas, palabras, frase, órdenes ni dibujo; el médico puede guardar el formato del anexo 3 de la guía del INGER en «Tu hoja oficial».
- **Prueba del reloj** (Cacho et al., 1999): esfera, números y manecillas a la orden, a la copia o ambas, con criterios detallados; cortes ≤6 a la orden, ≤8 a la copia y ≤15 la suma; signos cualitativos.
- **Nuevas**: FAQ de Pfeffer, GDS de Reisberg, fluencia semántica, GAD-7, CES-D 7, soledad (3 reactivos), Downton, Short FES-I, MUST (registro), Norton, intensidad del dolor (EN/EVA), Karnofsky, PPI (reutiliza la PPS), ASA, Lubben LSNS-6, escala de maltrato (EGM, registro) y VES-13.
- **Hoja oficial del médico**: en MoCA, MMSE y los demás instrumentos con titular, «Tu hoja oficial» guarda una copia en PDF o imagen (hasta 15 MB) que el médico obtuvo de forma legítima, para abrirla en otra pestaña o verla dentro del instrumento. Se guarda solo en ese navegador (IndexedDB `huella-documentos`): no se publica, no se sube a ningún servidor y no se incluye al exportar.
- **Inicio**: búsqueda, favoritas y usadas con frecuencia arriba; luego la valoración en curso, resultados recientes, rutas y, más abajo, ICOPE.
- **Paleta «Salvia clínica»** (verde salvia y terracota) para modo claro y oscuro.

## Escalas sin permiso ni pago (versión 2.3)

- **Cognitivas**: prueba de Isaacs (corte 27 en personas mayores) y GPCOG (registro de los totales de la persona y del informante, con el algoritmo oficial).
- **Otras**: GOHAI (registro), MOS de apoyo social (traducción propia; cortes de De la Revilla, 2005), Caprini (versión de 2005 de la AHRQ; profilaxis sin dosis), LACE (reutiliza el Charlson; advierte su validez limitada en personas mayores), G8 (registro), ESAS-r, SPICT y NECPAL (registro del resultado) y dosis equivalente de morfina oral (MME/día, factores de los CDC 2022; no calcula dosis de rotación).
- **MUST pasa a registro**: BAPEN cobra licencia por calcularlo dentro de apps usadas fuera del Reino Unido.
- Total: 99 instrumentos. Siguen pendientes EQ-5D e IPOS (registro gratuito del médico), ACB (permiso de Regenstrief) y WHOQOL-OLD (no recomendado). Ver `LICENCIAS.md`.

## Ajustes a la guía del INGER (versión 2.4)

- Licencia de la guía de 2022 comprobada: CC BY-NC-ND 4.0, con un aviso contradictorio de «todos los derechos reservados»; sus formatos permiten reproducirse completos con fines asistenciales sin ánimo de lucro citando al INGER (ver `LICENCIAS.md`).
- Fluencia semántica con las normas mexicanas del INGER por edad y escolaridad: menos de −1 DE es probable deterioro (desde los 65 años con los datos de Chávez-Oliveros, 2015; de 31 a 64 con la tabla del anexo 1).
- Prueba de Isaacs con el corte del INGER (25 o menos).

## Instrumentos de la guía del INGER que faltaban (versión 2.5)

- Escala Atenas de insomnio, ISAR-HP, HARP (registra el total del mini examen abreviado), SPPICEES, prueba del susurro, espacio de vida (LSA), recursos sociales OARS (registro de la categoría), inventario de Díaz-Veiga y barreras del entorno físico y la movilidad. Total: 108 instrumentos.
- Quedan fuera WHODAS 2.0 y WHOQOL-OLD (permiso de la OMS), el inventario de ansiedad de Beck (de pago; se usa el GAD-7) y la SpRMBPC (cualitativa; se agregó en la versión 2.11).

## Orden de los resultados (versión 2.6)

- En Barthel, Katz, Lawton-Brody, Pfeffer, Mini-Cog, MoCA, MMSE, prueba del reloj, RUDAS, Isaacs, CDR e ICOPE cognición, las respuestas y el texto para el expediente presentan primero lo que la persona logra por completo, luego lo que logra en parte y al final lo que no logra (en Pfeffer y CDR, donde un puntaje menor es mejor, el orden se invierte). Las actividades que nunca ha realizado van al final.
- Los subtotales por dominio (MMSE, MoCA, RUDAS, CDR, reloj, Isaacs y SPPB) siguen el mismo orden, y los resúmenes de Katz y Lawton-Brody nombran primero las actividades que realiza.

## Figuras de la CFS (versión 2.6.1)

- Cada nivel de la Escala Clínica de Fragilidad muestra una figura y una descripción breve. Las figuras son ilustraciones originales de Huella y las descripciones tienen redacción propia; no se reproducen los pictogramas ni el texto oficiales (© Dalhousie University).

## Escala de Rankin modificada (versión 2.7)

- Grados 0 a 6 con figuras originales, descripción de cada grado y una secuencia de preguntas para decidir entre dos grados. Se puede registrar el Rankin premórbido (momento «Basal») y compararlo con el actual; está en los complementarios de la valoración hospitalaria. Total: 109 instrumentos.

## Calculadoras de infusiones y de unidades (versión 2.8)

- **Infusiones** (`#/infusiones`): con la preparación y el peso calcula los mL/h para una dosis, la dosis que lleva una velocidad, cuánto subir o bajar para una nueva dosis, una tabla de titulación y los bolos. Incluye la tabla de referencia «Medicamentos en paro, preparo y postparo» (HG30): propofol, dexmedetomidina, midazolam, diazepam, vecuronio, rocuronio, adrenalina, norepinefrina, dobutamina, dopamina, vasopresina y terlipresina, más un modo de preparación libre.
- Huella recalcula cada velocidad y señala dónde los mL/h impresos no coinciden con la dosis (propofol, midazolam, rocuronio en 100 kg y la dosis impresa de adrenalina).
- **Conversión de unidades** (`#/unidades`): masa, volumen, concentración, presión, longitud, tiempo, temperatura, diluciones 1:1000, velocidad de dosis, goteo, electrolitos (mg, mmol y mEq; contenido por gramo de sal) y laboratorio en unidades SI.

## Diagramas de la valoración preoperatoria (versión 2.9)

- **Diagramas de VPO** (`#/vpo`), destacados en la valoración prequirúrgica: lista de lo que revisa Medicina Interna y seis diagramas de flujo basados en el lineamiento del IMSS para cirugía electiva no cardiaca (agosto 2026): quién necesita VPO (ASA × riesgo del procedimiento, fragilidad y síndromes geriátricos), riesgo cardiovascular escalonado y cuándo referir a Cardiología o a Urgencias, cuándo pedir ECG y qué hallazgos lo requieren, estudios que no se piden de rutina, marcapasos y DAI, y segunda valoración y sesión colegiada. Al tocar una respuesta se resalta el camino; los nodos enlazan a los instrumentos.
- Nuevo instrumento: **riesgo del procedimiento quirúrgico** (ESC 2022, cuadro 2 del lineamiento). STOP-Bang y el riesgo del procedimiento se agregan a las complementarias de la valoración prequirúrgica. Total: 110 instrumentos.

## Correcciones de la auditoría de 2.9.0 (versión 2.9.1)

- **Infusiones**: perfiles de dosis por indicación, cada uno con su fuente (ficha técnica, guía o tabla institucional del HG30), población y fecha de revisión. Las fichas y la calculadora usan las mismas funciones y datos; la tabla original del HG30 queda en un apartado histórico con sus discrepancias. Adrenalina separa paro (1 mg IV/IO), anafilaxia IM (0.3 a 0.5 mg, máximo 0.5 mg) y bolos especializados. Vasopresina por indicación (dosis fija de 0.03 UI/min en choque séptico, que no se titula ni depende del peso). Terlipresina sin pauta de choque. Sedantes con advertencias corregidas. Unidades restringidas por familia (masa o UI); «otro medicamento» pide la familia. Entradas negativas, texto, cero, infinito o fuera de rango muestran el error junto al campo y bloquean los cálculos; la tabla de titulación exige un intervalo validado o límites explícitos.
- **DASI**: banda según la guía AHA/ACC 2024 (≤34 capacidad funcional baja); con 34 exactos se señala que el lineamiento del IMSS lo clasifica como menor riesgo. Se retiró la equivalencia «34 = 4 MET» (34 puntos ≈ 6.9 MET estimados). Un DASI aislado no indica una prueba de esfuerzo.
- **ICOPE**: las respuestas conservan los decimales escritos (14.01 s no se muestra como 14 s); MMSE, GPCOG y MUST se ofrecen como alternativas, con disponibilidad tomada del catálogo; aviso de discordancia cuando la cognición ICOPE está conservada y otro tamizaje cognitivo del episodio es positivo (panel, evaluación detallada, informes y nota).
- **VPO**: cada diagrama cita las páginas del lineamiento y distingue lineamiento institucional, guía internacional y adaptación propia; respuestas Sí/No con nombre accesible que incluye su pregunta, ramas no elegidas sin pérdida de contraste, modo «solo el camino seleccionado» y blancos táctiles de 44 px.
- **Robustez**: la copia solo anuncia éxito si se confirmó (si no, abre un cuadro con el texto seleccionado); las confirmaciones de dos toques restauran su etiqueta y muestran el error si la acción falla. «Episodios archivados» muestra el estado de cada episodio (cerrado o abierto, p. ej., importado sin cerrar) sin inventar fechas.
- **Ruta hospitalaria**: el dolor es una elección explícita entre la escala numérica/EVA (si la persona puede comunicarlo) y PAINAD (si no puede); el grupo cuenta como un solo paso.

## TFG con BIS y HbA1c a glucosa promedio (versión 2.10)

- **BIS1 y BIS2** (Berlin Initiative Study; Schaeffner, 2012): TFG estimada derivada en personas de 70 años o más. BIS1 usa creatinina; si se agrega cistatina C se calcula BIS2, que define la categoría KDIGO. Avisa si la persona tiene menos de 70 años, reutiliza la creatinina de un CKD-EPI o Cockcroft-Gault guardado y puede usarse como TFG en la revisión de medicamentos. Está en Calculadoras (función renal) y en las complementarias de la valoración hospitalaria. Total: 111 instrumentos.
- **HbA1c y glucosa promedio** (`#/unidades/glucemia`): HbA1c en % o mmol/mol ↔ glucosa promedio estimada en mg/dL o mmol/L (ADAG: 28.7 × HbA1c − 46.7), GMI a partir de la glucosa media de un monitor continuo, tabla de equivalencias de 5 a 12 % y situaciones en que la HbA1c no refleja la glucemia.

## Problemas de memoria y comportamiento: SpRMBPC (versión 2.11)

- **Lista en español revisada de verificación de problemas de memoria y comportamiento** (SpRMBPC; anexo 42 de la guía del INGER, 2022; Teri, 1992; Salvia, 2011): 24 situaciones de memoria, conducta disruptiva y ánimo. Para cada una se registra cuántas veces ocurrió en la última semana y, si ocurrió, cuánto le afectó a quien cuida (la pregunta aparece debajo de la situación, sin número propio). «No sé» no entra en las sumas.
- Interpretación cualitativa, como indica el INGER: situaciones de la última semana por subescala, las diarias, las que más afectan a quien cuida y las que ocurrieron antes; las sumas de frecuencia y de reacción (0 a 96) son descriptivas y sin punto de corte, y sirven para comparar con la misma persona que cuida.
- Señala las amenazas de lastimarse, los comentarios sobre la muerte, las conductas peligrosas y las amenazas a otras personas aunque hayan ocurrido antes de la última semana. Sugiere Zarit, NPI-Q o Cornell según lo referido.
- Dominio Social y cuidador y complementarios de la valoración cognitiva.

## Desempeño físico (versión 2.11)

- **Sección propia «Desempeño físico»**: SPPB, velocidad de marcha, TUG, Tinetti, levantarse de la silla en 30 s, equilibrio en 4 etapas y dinamometría pasan a esta sección (también en la nota y en el plan de atención). Fragilidad y Caídas las siguen mostrando en «Relacionadas en otras secciones».
- **Pararse y sentarse 5 veces de la silla**: tiempo de 5 levantadas sin brazos; más de 15 s es fuerza baja (EWGSOP2). Muestra también el corte de ICOPE (más de 14 s), el de AWGS 2019 (12 s o más), los puntos equivalentes del SPPB y el promedio por edad (Bohannon, 2006). Reutiliza el tiempo de la silla del SPPB. No hay una versión validada que cuente repeticiones en 15 segundos: 15 s es el corte del tiempo de 5 levantadas.
- **Caminata de 6 minutos**: distancia, porcentaje del valor esperado y límite inferior (Enright y Sherrill, 1998); cambio con significado clínico de 20 y 50 m (Perera, 2006); avisa cuando la edad está fuera de 40 a 80 años o cambian el oxígeno o el auxiliar.
- **Caminata de 400 m**: no completarla o tardar 6 minutos o más es desempeño bajo (EWGSOP2); datos pronósticos de Health ABC y definición de discapacidad mayor de la movilidad del estudio LIFE.
- **Apoyo en un pie**: menos de 5 s predice caídas con lesión (Vellas, 1997); promedio por edad (Springer, 2007).
- **Alcance funcional**: en cm o pulgadas; 15 cm o menos, riesgo alto de caídas recurrentes, y de más de 15 a menos de 25 cm, riesgo moderado (Duncan, 1992); promedios por edad y sexo (Duncan, 1990).
- El algoritmo EWGSOP2 reutiliza las cinco levantadas (fuerza) y la caminata de 400 m (desempeño). Las pruebas nuevas están en los complementarios de la valoración de fragilidad y movilidad.
- La nota completa avisa si la valoración integral no tiene ninguna prueba de desempeño físico. En pantallas angostas, «Futuras herramientas» se muestra en bloques. Total: 117 instrumentos.

## PHQ-2/9 y núcleo de la valoración rápida (versión 2.11.1)

- **PHQ-2/9**: el PHQ-9 empieza con sus 2 primeras preguntas (PHQ-2). Si suman 2 o más, aparecen las 7 restantes y el resultado es el PHQ-9 de 0 a 27; si suman 0 o 1, termina con «PHQ-2 negativo», salvo que el médico decida aplicar las 9 (por ejemplo, para seguir un tratamiento). Corte del paso a PHQ-9 según Levis (2020); el reactivo 9 sigue generando su alerta. Los resultados guardados antes, con las 9 respuestas, siguen calculando igual. Un PHQ-2 y un PHQ-9 solo se comparan por categoría.
- **Valoración geriátrica rápida**: núcleo de Barthel, Lawton-Brody, Mini-Cog, PHQ-2/9, MNA-SF, FRAIL y SARC-F; complementarias: GDS-15 (alternativa al PHQ-2/9) y TUG.

## Riesgo prequirúrgico en una frase (versión 2.12)

- **En pocas palabras**: ASA, RCRI, Gupta (MICA), ARISCAT, Caprini, riesgo del procedimiento (ESC 2022), DASI y ACS NSQIP muestran, debajo de la categoría, una frase con el porcentaje de riesgo y su fuente, con botón para copiarla. Es también el texto de la nota y de la interpretación en la nota completa.
- **ASA**: mortalidad perioperatoria publicada por clase: I 0 a 0.3 %, II 0.3 a 1.4 %, III 1.8 a 5.4 %, IV 7.8 a 25.9 %, V 9.4 a 57.8 % (rangos reunidos por Wolters, 1996), con una tabla de todas las clases; ASA VI no tiene riesgo aplicable.
- **Gupta (MICA)**: nuevo. Porcentaje de riesgo de infarto o paro cardiaco hasta 30 días según la edad, la ASA, el estado funcional, la creatinina y 21 tipos de cirugía (ecuación de Gupta, 2011, con datos ACS NSQIP); menos de 1 % es riesgo bajo (ACC/AHA). Reutiliza la ASA y la creatinina guardadas.
- **ACS NSQIP**: nuevo registro de los porcentajes de la calculadora oficial (muerte, complicación grave, cualquier complicación, neumonía, complicación cardiaca, TEV y otros). Huella no reproduce ni aproxima ese modelo.
- **Ruta prequirúrgica**: «Resultados en pocas palabras» reúne las frases de los instrumentos aplicados, en el orden de la ruta, con «Copiar los resultados». El núcleo pasa a ser ASA, RCRI, Gupta, DASI, ARISCAT, Caprini, CFS, Mini-Cog, Barthel, MNA-SF y CKD-EPI; ACS NSQIP queda entre las complementarias. Total: 119 instrumentos.

## Correcciones de la auditoría integral (versión 2.13)

- **Ningún episodio con información se pierde.** Cerrar, archivar y exportar usan un solo criterio de contenido: cualquier dato capturado cuenta (datos clínicos, medicamentos, criterios STOPP/START o Beers revisados, función renal, plan y bitácora, ICOPE, momentos de las rutas, etiqueta), no solo los resultados. La copia archivada se compara completa con la original antes de empezar otro episodio; si después no se puede empezar uno nuevo, Huella dice que sí quedó archivado. Al abrir un episodio archivado se comprueba cada escritura y el resultado final; en el peor caso queda un duplicado, nunca una pérdida. Antes de cerrar, abrir o borrar se avisa si hay instrumentos en edición sin añadir.
- **«Nueva valoración»** explica que borra toda la valoración en curso sin archivarla y recomienda cerrarla en Seguimiento o exportarla antes.
- **DXA:** el radio 33 % entra en la categoría densitométrica solo con una indicación de la ISCD (cadera o columna no medibles o no interpretables, hiperparatiroidismo u obesidad que supera el límite de la mesa); sin ella se muestra como dato adicional.
- **Diagramas de la VPO:** se distinguen cirugía electiva, urgente y de emergencia (modificador «E»); ASA V ya no se presenta como «urgencia quirúrgica»; la elevación nueva del ST o los cambios isquémicos con síntomas van a Urgencias; el manejo de marcapasos y DAI se individualiza (sitio respecto al ombligo, dependencia de la estimulación, imán frente a reprogramación y reactivación al terminar); y el ECG preoperatorio muestra qué indica el lineamiento del IMSS y con qué fuerza lo recomienda la guía AHA/ACC 2024. Lo que dice el lineamiento sigue visible y atribuido.
- **Sin conexión**, solo la navegación recibe `index.html` como respaldo; un archivo JavaScript o CSS recibe su copia guardada o un error 503. Un enlace con codificación inválida abre el inicio en lugar de detener la app.

## Segunda auditoría (versión 2.13.1)

- **Correcciones de resultados con el mismo total:** Huella compara el contenido clínico completo (cada respuesta, puntaje, valor, interpretación, datos vinculados, fechas y fuente) para decidir si una aplicación ya está guardada; solo excluye el identificador, la marca de guardado y el enlace a la aplicación corregida. Corregir dos respuestas que se compensan (p. ej., Barthel 85) ya se puede guardar, con la confirmación de siempre.
- **Creatinina en Gupta:** una creatinina vacía, ausente, no numérica, fuera del rango de su unidad o con una unidad desconocida ya no se toma como 0 mg/dL; el botón «Usar este dato» aparece deshabilitado con el motivo. 132.6 µmol/L se convierte a 1.5 mg/dL sin error de redondeo. La ecuación y sus coeficientes no cambian.
- **Mensajes de guardado:** cada acción anuncia «guardado» solo si la escritura se comprobó. Si el navegador no guarda, el aviso dice que el cambio se conserva solo en esta pestaña y qué hacer; la línea de estado de Valoración se actualiza al momento, sin mensajes contradictorios.
- **VPO:** se cita la reafirmación de septiembre de 2026 de la guía AHA/ACC (mismas recomendaciones que la de 2024) y se listan las guías internacionales citadas.
- **DXA:** los sitios centrales que el informe declara no interpretables no entran en la categoría densitométrica y se muestran como dato adicional.

## Versión 2.18.0: cronómetro y libras a kilos

- **Cronómetro** (Calculadoras y ruta de Fragilidad y movilidad): cronómetro con vueltas y cuenta regresiva de 30 s, 1, 2 y 6 minutos o a la medida, con aviso por sonido (y vibración en Android) al terminar y, si se elige, cada minuto. Mide con marcas de tiempo, así que sigue exacto aunque cambies de pantalla, y pide mantener la pantalla encendida mientras corre.
- **Botón «Cronómetro» junto a los campos de tiempo** del TUG, la velocidad de marcha, el SPPB, las cinco levantadas, el apoyo en un pie y los demás campos en segundos: mide y, con «Usar este tiempo», escribe el resultado con los decimales del campo.
- **Libras y kilos** (Conversión de unidades): libras y onzas a kilos y kilos a libras, con tabla rápida. Los campos de peso de Cockcroft-Gault, CKD-EPI, FRAIL, Fried y la caminata de 6 minutos aceptan **lb**; Huella convierte a kg (1 lb = 0.45359237 kg, redondeado a 0.1 kg) y guarda lo que se escribió.
- Pruebas en `tests/fase22-cronometro-peso.test.mjs`.

## Versión 2.17.0: clasificaciones de la EPOC

- La sección pasa a llamarse **«Disnea y EPOC»** y suma cinco instrumentos:
  - **Grado GOLD (espirometría):** GOLD 1 a 4 por el FEV₁ posbroncodilatador cuando FEV₁/FVC es menor de 0.70; acepta el cociente o el porcentaje y avisa que conviene repetir la prueba entre 0.60 y 0.70.
  - **Grupo GOLD (A, B, E):** criterios de GOLD 2026-2027, en los que una sola exacerbación moderada ya define el grupo E. Puede tomar el CAAT/CAT o la mMRC registrados, con confirmación, y muestra las sugerencias de tratamiento inicial del informe, sin dosis.
  - **CAAT/CAT:** registro del total (0 a 40) con los niveles de impacto de su guía de uso; no reproduce las preguntas.
  - **Índice BODE:** IMC, FEV₁, mMRC y caminata de 6 minutos (puede tomar la distancia, la talla y el peso de la caminata); muestra el cuartil, sin porcentajes de supervivencia.
  - **Gravedad de la exacerbación (propuesta de Roma):** leve, moderada (3 de 5 criterios) o grave (con gasometría), con aviso inmediato si hay acidosis hipercápnica.
- Rutas: grado y grupo GOLD en la valoración completa, la exacerbación en la hospitalaria y el BODE en la paliativa.
- Total: 129 instrumentos. Pruebas en `tests/fase21-epoc.test.mjs`.

## Versión 2.16.0: sección Disnea (mMRC y NYHA)

- **Nueva sección «Disnea»** con dos instrumentos y enlaces a la DASI, la caminata de 6 minutos, el ESAS-r y el NEWS2, que siguen en sus secciones.
- **Escala de disnea mMRC:** grados 0 a 4 con redacción propia y su equivalencia con la escala MRC original (1 a 5). Marca como hallazgo un grado de 2 o más, el umbral que mantiene el informe GOLD 2027 para separar «menos» de «más» disnea. Campo opcional para anotar que otra causa (dolor, artrosis, fragilidad, deterioro cognitivo) limita la actividad.
- **Clase funcional NYHA:** clases I a IV con redacción propia, el mismo campo opcional y notas sobre su subjetividad (Raphael, 2007) y su relación con los estadios ACC/AHA (guía 2022).
- Rutas: ambas en la valoración completa y la paliativa; NYHA también en la prequirúrgica y, como basal, en la hospitalaria.
- Total: 124 instrumentos. Pruebas en `tests/fase20-disnea.test.mjs`.

## Versión 2.15.0: Glasgow y calculadora oficial del CDR

- **Escala de coma de Glasgow (GCS)** en «Delirium y conducta» y en la ruta de hospitalización: apertura ocular, respuesta verbal y motora con la terminología de Teasdale (2014), opción «No valorable» en cada componente (entonces no se calcula el total) y GCS-Pupilas opcional (Brennan, 2018). El resultado muestra los componentes (p. ej., 13/15 · E3 V4 M6) y advierte que en personas mayores el Glasgow puede subestimar una lesión intracraneal (Kehoe, 2016).
- **CDR:** botón «Abrir la calculadora oficial del CDR» (NACC, enlazada por el Knight ADRC) que calcula el CDR global a partir de las 6 casillas. Solo abre el sitio; Huella no envía datos. La tabla de descripciones por casilla no se incluye porque Washington University exige licencia y prohíbe obras derivadas.
- Total: 122 instrumentos. Pruebas en `tests/fase19-glasgow-cdr.test.mjs`.

## Versión 2.14.0: Pfeiffer y FES-I

- **Cuestionario de Pfeiffer (SPMSQ)** en el dominio cognitivo y en la ruta de evaluación cognitiva: 10 preguntas con redacción propia basada en la versión en castellano validada (Martínez de la Iglesia, 2001). Cuenta los errores y los ajusta por escolaridad (sin estudios se permite un error más; con estudios universitarios, uno menos) y los interpreta con las categorías de Pfeiffer (1975): 0 a 2 intacto, 3 a 4 leve, 5 a 7 moderado, 8 a 10 grave. Guarda los errores reales y muestra los ajustados. Es distinto del cuestionario funcional de Pfeffer (FAQ), que ya estaba.
- **FES-I completa (16 actividades)** junto a la Short FES-I: registro del total oficial (16 a 64) con los cortes de Delbaere (2010). Como la versión breve, no reproduce los reactivos: la FES-I es gratuita para clínicos citando la fuente, pero sus traducciones deben ser las oficiales de la Universidad de Manchester.
- Total: 121 instrumentos. Pruebas en `tests/fase18-pfeiffer-fesi.test.mjs`.

## Pruebas y publicación

- `node --test tests/*.test.mjs` ejecuta todas las pruebas, incluidas las de referencias entre módulos, archivos de la PWA y versión.
- GitHub Pages publica la rama `main`. Los cambios se suben a la rama `desarrollo`; la acción *Pruebas y publicación* ejecuta las pruebas, comprueba que la versión de la caché cambió si cambió la app y, solo si todo pasa, avanza `main` (avance rápido). Si algo falla, el sitio publicado no cambia. Los cambios en `.github/workflows` se publican a mano, porque el token de la acción no puede modificar flujos de trabajo.

## Agregar una escala

1. Crear `escalas/<nombre>.js` con el mismo formato que las existentes.
2. Importarla en `escalas/index.js`.
3. Agregar su ruta a `ARCHIVOS` en `sw.js` y subir `VERSION` (aquí y en `js/datos.js`).
4. Declarar `direccionClinica` y, si aplica, `unidadCambio`, `decimalesCambio` y los textos de mejoría y empeoramiento.
   En escalas cognitivas o funcionales, declarar `ordenCapacidad: { campos, mejor: 'alto' | 'bajo', etiquetas? }` para agrupar los reactivos por logro.
5. Correr las pruebas (`node --test tests/*.test.mjs`): revisan estructura, dirección clínica, mínimo, máximo, bandas, listas de verificación y que `sw.js` incluya todos los archivos.

## Aviso

Apoyo para aplicar e interpretar escalas; no sustituye el juicio clínico. Algunas escalas tienen titular de derechos (por ejemplo MoCA, MNA, Zarit, CFS, Braden, RUDAS, CDR, Cornell, NPI-Q, ICIQ-UI SF, ISI, Epworth, STOP-Bang, HHIE-S, OHAT y EAT-10); para esas se captura solo el resultado y los puntos de corte publicados, salvo permiso del titular.

## Créditos

- Valoración ICOPE: adaptación del *Manual de atención integrada para las personas mayores*, 2.ª ed. (OPS, 2025; https://doi.org/10.37774/9789275330319), licencia CC BY-NC-SA 3.0 IGO; las partes adaptadas se comparten bajo la misma licencia. Esta publicación es una adaptación de una obra original de la Organización Panamericana de la Salud (OPS). Las opiniones expresadas en esta adaptación son responsabilidad exclusiva de los autores y no representan necesariamente los criterios de la OPS.
- FRAX® y FRAXplus® son marcas registradas; © Osteoporosis Research Ltd. Huella solo registra el resultado de la herramienta oficial.
- Valores de referencia de la silla en 30 s y criterio del equilibrio en 4 etapas: CDC STEADI (se citan los valores publicados; no se reproducen los materiales).
- NEWS2: reproducido de Royal College of Physicians. National Early Warning Score (NEWS) 2. London: RCP, 2017. La redacción de esta traducción no ha sido aprobada específicamente por el RCP; consulta la versión en inglés antes de su uso clínico.
- Íconos: [Lucide](https://lucide.dev), licencia ISC (`assets/LICENSE-Lucide.txt`).
- Tipografías: Fraunces e Inter Tight, SIL Open Font License 1.1 (`assets/fonts/`).

© 2026 Manuel Bustillos. Todos los derechos reservados sobre el código y los textos propios. Los materiales de terceros conservan su licencia: las adaptaciones de ICOPE (CC BY-NC-SA 3.0 IGO), CAM (CC BY-NC-SA 4.0) e IDDSI (CC BY-SA 4.0) se comparten bajo la misma licencia que su obra original. El registro completo de licencias, permisos y atribuciones está en [LICENCIAS.md](LICENCIAS.md).
