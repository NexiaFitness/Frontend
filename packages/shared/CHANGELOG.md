# Changelog — @nexia/shared

## 14.2.0 — 2026-12-30

### Added

- `SessionExecutionSummary.muscle_work` y `muscle_work_unknown_blocks`: series previstas y hechas por músculo.
- `TrainingSession.has_started` y `StandaloneSessionOut.has_started`: los listados dicen si la sesión está empezada.

## 14.1.0 — 2026-12-30

### Added

- `joinEs`: une una lista en español y elige «y» o «e» («Fuerza máxima e Hipertrofia»).
- `movementPatternName` y `movementPatternNames`: el nombre visible de un patrón, siempre con mayúscula inicial.
- `TRAINING_PLAN_STATUS_OPTIONS`: los estados que se pueden elegir en un plan, con el texto de la etiqueta.

### Changed

- El nombre propuesto de una sesión y los objetivos del día usan `movementPatternName`.
- El aviso de adherencia de la fila del cliente dice 28 días, como la regla del servidor.

## 14.0.21 — 2026-12-29

### Added

- El guiado guarda en el aparato lo que el atleta escribió y aún no guardó. El borrador va ligado al usuario, no cuenta como serie hecha y un fallo de IndexedDB no corta el entrenamiento. Subir la base a v4 no borra la cola de series pendientes.

## 14.0.20 — 2026-12-30

### Fixed

- Al guardar el perfil, el usuario actualizado queda en el aparato. Un reload ya no recupera el nombre anterior.

## 14.0.19 — 2026-12-29

### Fixed

- Al retomar el guiado, una superserie, giant set o dropset ya guardados cuentan como hechos. El servidor registra los huecos; la clave `-round-n` es solo de pantalla.

## 14.0.18 — 2026-12-29

### Changed

- Los tipos del paso de ejecución atleta viven en `athleteRunStepTypes`. `buildAthleteRunSteps` los reexporta; la API pública no cambia.

## 14.0.17 — 2026-12-29

### Changed

- En el portal del atleta, el título es el nombre que puso el entrenador. Si acaba en ` · ` más la fecha corta B15, se quita ese sufijo. La cualidad va debajo cuando el título no la dice ya.

## 14.0.16 — 2026-12-28

### Fixed

- El resumen de ejecución trae los motivos de desvío del servidor, sin recalcularlos en la web.

## 14.0.15 — 2026-12-28

### Fixed

- Al editar y volver a la fecha original, se repone la carga guardada.
- Si solo hay volumen o solo intensidad guardados, el constructor usa esa foto y no se queda cargando.

## 14.0.14 — 2026-12-28

### Fixed

- El constructor no calcula las series hasta conocer el volumen del bloque.
- Dentro del plan, la carga no se da por sabida mientras falta el entrenador: el 5 por defecto no dispara el cálculo.
- En la revisión, lo hecho se lee «3 de 3 series» y «Esfuerzo 6 de 10».

## 14.0.13 — 2026-12-28

### Fixed

- En el día, los músculos con objetivo semanal salen antes que Zona media.

## 14.0.12 — 2026-12-28

### Removed

- Las recomendaciones del día ya no mandan `recommended_daily_intensity_scale`: ninguna pantalla lo leía.
- El cliente ya no llama a `POST /training-sessions/{id}/exercises`: el constructor guarda la sesión entera.

### Fixed

- Con fecha de sesión, el panel de series no pide el acumulado semanal que no enseña.

## 14.0.11 — 2026-12-28

### Added

- El entrenador lee el objetivo y lo hecho con su escala. Lo antiguo sin escala queda marcado.

## 14.0.10 — 2026-12-28

### Added

- La sesión de plantilla puede pedir el volumen por ids y sumar las series por músculo, sin cliente.

## 14.0.9 — 2026-12-28

### Added

- GET /exercises/volume dice cuánto cuenta una serie de cada ejercicio, para los músculos de una sesión de plantilla.

## 14.0.8 — 2026-12-28

### Added

- El hallazgo de seguridad de un ejercicio lleva su id y su nombre, para poder decirlo en la revisión.

## 14.0.7 — 2026-12-28

### Fixed

- Un 4xx rechazado se queda en la cola y no se reenvía solo.
- Un 403 de permisos no reintenta cada 15 s: espera a volver a la pestaña o a la red.
- Un 5xx reintenta con espera creciente, de 15 s hasta 2 min.
- Si coinciden una sesión cancelada y otra con 403, el atleta ve los dos avisos.

## 14.0.6 — 2026-12-28

### Fixed

- La cabecera de la sesión cuenta las mismas semanas calendario que «Ver semanas».
- Borrar un plan ya no vuelve a pedir ese plan ni sus sesiones.

## 14.0.5 — 2026-12-28

### Fixed

- El drenaje del portal aísla cada sesión: un 403 de sesión cancelada o un 5xx no impiden enviar las siguientes. Solo un 401 o la falta de red paran todo. La cola de la sesión cancelada se queda y se avisa.
- Si el envío falla con la red puesta, el portal reintenta a los 15 s y al volver a la pestaña.
- El emisor del portal actualiza un registro legacy con el endpoint de SessionExercise, igual que el run.

## 14.0.4 — 2026-12-28

### Fixed

- Tras un POST online que retira el pendiente de esa serie, la pantalla relee la cola y quita el aviso de rechazo.

## 14.0.3 — 2026-12-28

### Added

- `flushAllPendingAthleteSessions` y `listSessionIdsWithPendingWork`: el portal drena la cola de todas las sesiones al arrancar y al recuperar la red.

## 14.0.2 — 2026-12-28

### Fixed

- Un guardado online de la misma serie, tiempo, nota o registro retira el pendiente rechazado. Quitar el esfuerzo inválido también quita `rejected`.

## 14.0.1 — 2026-12-28

### Fixed

- Un 401 al drenar la cola para el envío, conserva todo y pide entrar de nuevo. Un 403 que no es el plazo de registro también para el envío y no marca la cola como rechazada.

### Changed

- El drenaje y el cierre online pasan a `athleteSessionFlush.ts`. `athleteSessionSync.ts` queda en cola y snapshot.

## 14.0.0 — 2026-12-28

### Added

- `formatSingleDayShareNotice`: el resumen del bloque avisa si un músculo solo sale un día y esa sesión pediría más de 11 series.
- `listed_today` / `listedToday`: un músculo de hoy sin número semanal sale en el constructor y en la revisión, con las series puestas.
- `today_covered` / `todayCovered`: un músculo de hoy que ya no pide nada sigue en la tarjeta y dice «Semana completa» o «Ya está en la otra sesión de hoy» (`TODAY_COVERED_LABEL`).
- `above_usual_max` / `aboveUsualMax` y `formatWeekAboveUsual`: una frase cuando la semana pasa de lo habitual para el cliente.

### Changed

- Las series de la semana solo las calcula el servidor: `VolumeRecommendation.weekly_sets_by_level` trae los 10 niveles y `buildVolumeIntensityContext` lee el suyo. 6,5 se redondea a 7 en todas las pantallas.
- `useWeeklyClientVolumePanel`: `plannedVolume1to10` admite `null` (el servidor usa el nivel del bloque).
- `WeeklyVolumeRowStatus` es `pending`, `reached` o `no_target`: pasarse o quedarse corto ya no es un estado.
- `weekShortfall.ts` pasa a `weekPhrases.ts`; la frase de varios músculos ya no dice «se quedan cortos».
- La frase de semana corta dice lo que hay puesto («Con lo que hay puesto, Pectorales se queda en 6 de 9 series esta semana»). No afirma que el músculo no vuelva a entrenarse.
- `ValidationStatus` pierde `slight_deviation`: la validación de volumen informa y no juzga.

### Removed

- `computeTargetWeeklySets` y los parámetros `recommendationsComplete` y `volumeMaxSets` de `useWeeklyClientVolumePanel`: la segunda fórmula de la semana.
- `status` y `deviation_percent` del volumen, `isOver`, la banda del ±10 % (`resolveDailyVolumeBand`, `rangeMin`, `rangeMax`), `volumeStatusLabel`, `volumeStatusDotClass`, `volumeStatusBarColorClass`, `summarizeVolumeRowStatuses` y los textos `VOLUME_REVIEW_*`.
- Campos que ninguna pantalla leía: `hints` y `SessionLoadHintOut`; `weekly_volume_units`, `weekly_volume_unit_type`, `recommended_daily_volume_units`, `recommended_daily_volume_scale`, `volume_intensity_context` y `VolumeIntensityContextDto`.
- `volumeMuscleValidationToPanelRow`: la revisión usa solo las filas de validate-draft.
- `computeDailyTargetSets`, `daily_target_sets` y `daily_target_label`: el paso de volumen enseña solo la semana. El texto dice «por músculo a la semana».

## 13.1.1 — 2026-12-27

### Fixed

- La revisión de una sesión antigua sin bloques calcula sus músculos: `loadDraft` manda el tipo de bloque vacío en vez de `0`, que el API rechazaba con 422.

## 13.1.0 — 2026-12-27

### Added

- `resolveSessionOutcome`: «Completado: 8 de 12 series» y el esfuerzo que dijo el atleta, o «Sin dato» (D-RS-8). `SessionExecutionSummary` trae `completed_units`, `planned_units`, `completion_units_label` y `reported_effort`.

## 13.0.0 — 2026-12-27

### Added

- `formatWeekShortfall` y `week_shortfall`: una sola frase con los músculos que esta semana ya no llegan (D-RS-6). Lo decide el servidor.

### Changed

- Las series de hoy son las que suman (el apoyo, la mitad), las mismas que cuenta la semana (D-RS-5). Un músculo que hoy no se pide no lleva objetivo ni estado.
- `formatVolumeRatio` sustituye a `formatVolumeWeekPrimaryAndHoy` y `formatVolumeRatioHoy`.

### Removed

- `resolveWeekAlert`, `VolumeWeekAlert`, `weekAlert`, `formatWeekAlertLastDay`, `VOLUME_WEEK_ALERT_COMPLETE`, `sessionWeekday`, `pattern_session_days`, `VolumeRatioHoyStyle`: el aviso antiguo y su cálculo en pantalla.

## 12.0.0 — 2026-12-27

### Removed

- `athletePlanQualityDisplayName`: «Variedad» era el nombre de los días sin fase. El servidor ya no los cuenta (D-RS-13).

## 11.1.1 — 2026-12-27

### Fixed

- Cargas de una sesión completada: peso máximo y las reps de esa serie, no el máximo de reps de otra serie. Si no hay progreso de run, se leen `actual_weight` / `actual_reps` de esa sesión.

### Removed

- `buildSessionLoadsForDate` y `buildSessionLoadsWithComparison`: mezclaban tracking por fecha y ya no tenían consumidores.

## 11.1.0 — 2026-12-27

### Added

- `SessionOut.has_started`: una sesión planificada con registros del atleta dice «Empezada» también en Sesiones e Inicio.

## 11.0.0 — 2026-12-27

### Changed

- `getPhysicalQualityColor(slug)` devuelve el hex y no necesita el catálogo: cada cualidad tiene su color atado al slug (paleta de Nelson, D-RS-7).

### Removed

- `getCatalogQualityColor`, `resetFallbackCache`, `PhysicalQualityColor`, `PHYSICAL_QUALITY_PALETTE`, `AGGREGATE_VARIETY_QUALITY_COLOR` y `bgClass`: repartían el color por posición o por sorteo.

## 10.7.1 — 2026-12-27

### Fixed

- `getSessionStatusLabel`: pasado el plazo de 7 días dice «Sin registrar» y no «Pendiente de registro», que ya no se puede hacer. `ATHLETE_REGISTRATION_EDIT_DAYS` y `daysAfterSessionDate` viven en `athleteSessionUtils`.

## 10.7.0 — 2026-12-27

### Added

- `athletePlanMonthQualities`: reparto de cualidades del mes en curso.

### Fixed

- `buildAthletePlanActiveBlockCopy`: sin plan ese mes, la coherencia queda vacía (antes 0 %) y la carga sale del mes y no de la media del año.

## 10.6.0 — 2026-12-27

### Added

- `trainingPlanUpcomingStart`: día de inicio de un plan comprometido que aún no ha empezado.

### Changed

- `resolveTrainingPlanDisplayBadge` acepta `start_date`: un plan con inicio futuro dice «Empieza el 28 dic» y no «Activo». `operational` se llama «Activo», como en el resto de la app.

## 10.5.0 — 2026-12-27

### Added

- `resolveTrainingSessionStatus` y `trainingSessionStatusLabel`: un solo nombre para el estado de una sesión. Una planificada con registros del atleta es «Empezada».
- `hasConfiguredTrainingDays`: el bloque tiene semana tipo.

### Removed

- `TRAINING_SESSION_STATUS_LABELS`. La sustituye `trainingSessionStatusLabel`.

### Fixed

- `listStructureDriftPlannedSessionIds` avisaba en bloques sin semana tipo.

## 10.4.1 — 2026-12-27

### Changed

- `formatSessionBlockWeekLabel` usa `computeWeekOfBlock`, como el detalle de sesión: el total de semanas es el del bloque y no cambia según el día. Replicar sigue con `getSessionBlockWeekOccupancy`.
- Nombre automático de una sesión sin plan: «Sesión suelta · fecha». `isAutoGeneratedSessionName` sigue reconociendo «Fuera del plan · fecha».
- `formatWeekAlertLastDay` dice que las series que quedan son de la semana.

### Added

- `structure_coverage` en `SessionDayRecommendations`. El API ya lo enviaba. Distingue un día libre de un día de entreno sin patrones.

### Fixed

- `computeWeekOfBlock` contaba un día de menos si el cambio de hora de marzo caía dentro del bloque.
- `useClientInjuries` ya no devuelve unos instantes las lesiones del cliente anterior al cambiar de cliente.

## 10.4.0 — 2026-12-27

### Added

- `buildSessionDayGoals`: patrones del día con su estado, músculos con objetivo (también a cero) y músculos trabajados sin objetivo. La leen Crear y Editar sesión.
- `useWeeklyClientVolumePanel` devuelve `isReady` y `retry`.

### Fixed

- `useWeeklyClientVolumePanel` descarta la proyección anterior al cambiar de cliente, de fecha o de plan. Antes se veían unos instantes las series de otro día.

## 10.3.0 — 2026-12-27

### Added

- `getCatalogQualityColor(slug, catalog)`: color de una cualidad por su orden de catálogo. `getPhysicalQualityColor` sin `displayOrder` reparte por hash y fuerza máxima e hipertrofia salían iguales. La paleta pasa de 4 a 13 colores, uno por cualidad.
- `followsPlan` en `useWeeklyClientVolumePanel` y `useSessionVolumeIntensityPrefill` (por defecto `true`). Una sesión fuera del plan no pide objetivos, patrones ni carga del bloque.

## 10.2.6 — 2026-12-26

### Added

- `useCoherence` expone `refetch`. El Resumen de la ficha puede reintentar adherencia y monotonía sin recargar el resto.

## 10.2.5 — 2026-12-26

### Added

- `GET /fatigue/fatigue-alerts/unresolved/`: alertas abiertas, leídas o no. El Inicio deja de pedir solo las no leídas. `unread/` no cambia.

## 10.2.4 — 2026-12-26

### Added

- `findUpcomingAppointment`: la próxima cita por hacer recibe el momento actual. La agenda y la ficha usan la misma regla; una cita cuya hora ya pasó deja de ser la próxima.

## 10.2.3 — 2026-12-26

### Changed

- `useCurrentTime` se alinea con el minuto y se pone en hora al volver a la pestaña. El Inicio deja de tener un segundo reloj.

## 10.2.2 — 2026-12-26


### Added

- `FatigueAlert.client_name`: la alerta trae el nombre del cliente. El Inicio deja de resolverlo con el directorio de 50.

## 10.2.1 — 2026-12-26

### Added

- `SessionOut.training_plan_id`: el listado unificado distingue una sesión de programa de una TrainingSession sin plan. `session_kind` sigue diciendo a qué detalle navegar.

## 10.2.0 — 2026-12-26

### Added (Inicio del entrenador)

- `buildTrainerTodayTimeline`: coloca sesiones y citas respecto a la hora actual (hecho, sin cerrar, en curso, siguiente, sin hora). Es regla de negocio y la compartirá la app nativa.
- `minutesOfDay` y `formatMinutesUntil`.
- `sortFatigueAlerts`: lo más grave primero y, a igualdad, lo más reciente.
- `useDashboardAlerts` devuelve `refetch` y entrega las alertas ordenadas.

## 10.1.0 — 2026-12-25

### Added

- `resolveSessionPlanAlignmentAlert`: el detalle de sesión distingue plan no vigente, plan sin fases, fecha fuera de fase y sesión de programa sin fase asignada. Una sesión libre no genera aviso.
- `useClientForm` expone `isDirty`: el formulario cambió respecto a `initialData`.

## 10.0.0 — 2026-12-24

### Changed (unidades)

- El progreso del cliente solo admite `unidad: "metric"`. Imperial sale del tipo.
- La altura de alta y edición se documenta en centímetros (100-250), alineada con el backend.

## 9.0.0 — 2026-12-22

### Changed (Estadísticas)

- `OrgCompareRow` deja de tener `client_net`. El cambio de clientes llega en `client_change`: cuántos había al empezar, cuántos hay y por qué causas. `null` si la fila no lo trae.
- `OrgPortfolio` añade `client_change`. `active_at_start` sigue llegando para la web publicada; lo nuevo lee `client_change.at_start`.
- `formatSessionsPerClientValue` escribe «Ninguna sesión» cuando no hay ninguna, y el singular.
- `portfolioMonthMovementCaption` respeta el singular («1 alta») y dice «Nadie se ha dado de alta ni de baja».
- `compareComplianceChartEmptyMessage`, `compareHasValuedComplianceWeek` y sus textos se sustituyen por `complianceLineGap` y `hasComplianceLine`, por fila.
- Se quita `monthCensusBarWidthPercent`, sin uso.
- Los tests de Estadísticas pasan a `.spec.ts`: con `.test.ts` este paquete no los ejecutaba.

### Added

- `OrgCompare.clients_without_trainer`, solo con entrenadores.
- `readClientChange`, `clientChangeLine`, `clientChangeBreakdown`, `clientChangeHasMovement` y `clientChangeNeedsBreakdown`.
- `parseCompareSelection`, `serializeCompareSelection`, `toggleCompareSelection` y `canCompareSelection`: de 2 a 4, en la URL.

## 8.0.0 — 2026-12-15

### Changed (baja con motivo)

- `LeaveClientArg.leftReason` es obligatorio. El servidor responde 422 a una baja sin motivo.
- `LEAVE_REASONS` añade `prefer_not` («Prefiere no decirlo»).

### Added (pausa)

- `ServiceStatus` acepta `paused`. `readServiceStatus` lo lee para la ficha y para el roster.
- `ClientService` exige `can_pause` y `can_resume`; sin ellos la respuesta no se lee.
- `usePauseClientMutation` y `useResumeClientMutation`, con `X-Request-ID`.
- `splitServiceRoster` deja a quien está en pausa en servicio, no en las bajas.

## 7.0.0 — 2026-12-15

### Changed (roster de supervisión)

- `parseSupervisionRoster` y `useGetOrgSupervisionRosterQuery` devuelven `SupervisionRoster` (`rows` y `unreadable`), no una lista. Una fila que no cuadra se aparta y se cuenta; ya no vacía la lista. Si no se lee ninguna fila, o la respuesta no es una lista, la respuesta sigue cayendo.
- `parseSupervisionRosterRow` lee una fila suelta.
- El roster envía las cuatro bandas de cumplimiento (`insufficient`, `ok`, `attention`, `urgent`), como la cola. Antes enviaba `value`, y el lector rechazaba cada fila con cumplimiento calculable.

## 6.7.0 — 2026-12-15

### Added (Estadísticas, comparación)

- `OrgCompare` y `parseOrgCompare`. En empresa, una fila por centro. En un centro, una fila por entrenador. Bajo el suelo la cifra es null. La comparación ausente llega como `no_previous_period`.

## 6.6.0 — 2026-12-15

### Added (Estadísticas, rangos)

- `OrgEvolution` y `parseOrgEvolution`. Un punto sin valor es null y corta la línea. La comparación ausente llega como `no_previous_period`. «Todo» no compara.

## 6.5.0 — 2026-12-15

### Added (ventana de 28 días)

- `OrgWindow` y `parseOrgWindow`. La ventana acaba ayer. Un día sin cierre llega en null, no como cero.

## 6.4.0 — 2026-12-15

### Changed (Equipo)

- `SupervisionTrainer.trainer_id` puede ser null. En Equipo, quien no entrena sale con id nulo aunque tenga ficha. La fila exige `user_id`. Sin id no se puede elegir como entrenador.

## 6.3.4 — 2026-12-14

### Added (Inicio, serie oficial)

- `SupervisionHome.compliance_trend` y `client_net`. Ausentes se leen como cadena vacía. Una cadena que no es texto rechaza el home.

## 6.3.3 — 2026-12-14

### Added (Inicio, equipo de la semana)

- `SupervisionHome.scope_staff_count`: cuánta gente listaría Equipo en ese ámbito, cartera vacía incluida. Ausente sigue siendo un home válido.

## 6.3.2 — 2026-12-13

### Added (baja y reactivación)

- Estado de servicio del cliente y los hechos de la relación: alta, baja con motivo opcional, reactivación y deshacer. El deshacer apunta a esa baja y el par no cuenta.

## 6.3.0 — 2026-12-02

### Added (F1-P5a)

- `GET /organizations/me` y `POST /auth/switch-org/{id}` en `baseApi`. El cambio guarda access y refresh antes de invalidar clientes, planes y sesiones.
- El slice de auth guarda `activeOrgId` y `orgRole` leídos del access token. `GET /auth/me` no trae esos claims.
- Atajo del aparato (`nexia_last_org_id`): en un login nuevo llama a switch-org si la membresía sigue. Si ya no está, se queda la org del servidor y no hay error. El logout borra el id.

## 6.2.2 — 2026-12-02

### Changed

- `validateRegisterForm` ya no exige `confirmPassword`. El alta muestra la contraseña una vez, con el ojo para verla. Confirmar sigue en recuperar y cambiar contraseña.

## 6.2.1 — 2026-11-30

### Fixed (B-38)

- `canRemoveCompanyMembership`: el admin quita un puesto activo de una empresa. El espacio personal y un puesto ya inactivo no se pueden quitar por esta acción.
- `useRemoveOrganizationMemberMutation`: `DELETE /organizations/{orgId}/members/{userId}` con el motivo en `X-Admin-Reason`. Suspender la cuenta sigue siendo otra llamada.

## 6.2.0 — 2026-11-24

### Added (PERF-7, catálogo sin tope)

- `useGetExercisePickerLibraryQuery(filters)`: catálogo completo para el selector de sesión (`view=picker`), página a página de `EXERCISES_LIST_MAX_LIMIT` hasta `has_more=false`, sin duplicados. Si una página falla devuelve error, nunca una lista parcial.
- `useExerciseNamesByIds(ids)` y `useGetExercisesByIdsQuery`: nombres de contenido ya guardado vía `GET /exercises/lookup`, en trozos de `EXERCISE_LOOKUP_MAX_IDS` (200). Incluye ejercicios desactivados (`is_active`). Solo para pintar lo guardado; las listas para elegir usan el listado.
- Tipos `types/exerciseCatalogRead.ts` (copiados del OpenAPI): `ExerciseListQueryFilters`, `ExercisePickerOut`, `ExerciseLookupOut`, `ExerciseCatalogAll`, `EquipmentFilterApplied`...
- `utils/exerciseCatalogQuery.ts`: parámetros del listado, recorrido de páginas, normalización y troceo de ids (puras, con tests).

### Changed

- `useGetExerciseLibraryQuery` acepta los filtros del listado y devuelve `ExerciseCatalogAll<Exercise>` (`exercises`, `equipment_filter_applied`); antes no tenía filtros y fabricaba `total/skip/limit/has_more`. Sin consumidores en el monorepo.
- `ExerciseFilters` pasa a `Omit<ExerciseListQueryFilters, "contract">` (mismos campos). `getExercises` arma la query con `appendExerciseListFilters` (misma salida).
- `useSessionStructureView` y `useSessionExercisesDisplay` piden solo los nombres de los ids guardados (`useExerciseNamesByIds`) en vez de descargar el catálogo. Un ejercicio desactivado conserva su nombre.
- `sessionStructureLoading`: `isBlockStructureLoading` / `isLegacyStructureLoading` reciben `isLoadingExerciseNames`. Nuevos `blockExerciseIds` y `legacyExerciseIdsWithoutName`.
- `athleteProgressUtils`: los mapas de nombres son `ReadonlyMap<number, string>`.

### Removed

- `needsExerciseCatalog` (sin consumidores): la carga de nombres depende de los ids, no del número de bloques.

## 6.1.13 — 2026-11-17

### Changed (volumen del constructor)

- La cifra del borrador es series directas de hoy / objetivo de hoy. La semana solo sale como aviso (`resolveWeekAlert`): semana ya cubierta, o último día de esta semana y aún falta efectivo.
- `SessionLoadDraftValidateOut` admite `session_weekday`, `missing_day_patterns` y `structure_weekdays`. Si no llegan, no hay aviso de último día ni badges.

## 6.1.12 — 2026-11-16

### Fixed (B-33 planned del constructor)

- `isSessionPrescriptionLocked`: la entrada `hasExecutions` pasa a `hasAthleteRecords` y se alimenta de `execution-summary.has_athlete_records` (mismo `session_has_athlete_records` del 409). `has_executions` incluía las filas «pending» del resumen y bloqueaba Editar en toda sesión con bloques sin entrenar.
- `SessionExecutionSummary`: nuevo `has_athlete_records`; `has_executions` vuelve a contar solo `SetExecution` persistidas (backend).

## 6.1.11 — 2026-11-16

### Changed (B6 #7)

- Panel muscular: acumulado semanal (guardado + esta sesión) y «+N hoy» en la misma línea. `mapSessionLoadDraftRowToPanelInput` pasa `accumulated_saved_without_session`. Sin cambios D1/D1b.

## 6.1.10 — 2026-11-16

### Changed (A6)

- `formatClientVolumeCapacitySetsLabel`: si el rango de series es global (mismo para todos los grupos), solo el máximo. El GET de recomendaciones no trae máximos por músculo.

## 6.1.9 — 2026-11-16

### Fixed (B-35 lastre)

- `periodLoadDelta` es primer vs último, sin umbral 0.5. El top/PRs siguen omitiendo bodyweight; el lastre (kg extra) se muestra en V11.

## 6.1.8 — 2026-11-16

### Fixed (B-35)

- Top de Mi progreso y PRs de kg omiten `tipo_carga=bodyweight`. Un crash de carga (caída a menos de la mitad) no se pinta como delta del periodo.

## 6.1.7 — 2026-11-16

### Added (B-33)

- `isSessionPrescriptionLocked`: la prescripción no se edita si hay ejecución del atleta (completed / in_progress / actual_* / hasExecutions). No copia `isSessionDeletable`. Misma regla para sesiones sueltas (StandaloneSession) vía `hasExecutions` / `standaloneExercisesHaveExecutions`.

## 6.1.6 — 2026-11-16

### Added (B-26)

- `PostSessionTimedBlockReport` / `timed_blocks` en `PostSessionReport` (resultado AMRAP/EMOM/For Time + objetivo, sin % series).
- Share post-sesión: unidades del hero (`blocks`/`sets`) y líneas timed.

### Fixed (B-13, B-34)

- `getSessionStatusLabel` prioriza cierre y `cancelled` / `in_progress` / `archived` frente a «Hoy».

### Fixed (B-25)

- `resolveAthleteRunExecutionLineIds` usa `session_exercise_id` en sesiones legacy (bloque sintético negativo).

## 6.1.5 — 2026-11-13

### Fixed (B-10)

- `SET_TYPE_LABELS` sigue en jerga de sala (Single Set, Giant Set, Superset, Dropset, For Time, EMOM, AMRAP). No se traducen.
- `formatClientIdentityLine` y `labelPhysicalQualitySlug` evitan pintar `hypertrophy` / `Primary` en UI.
- `labelFatigueAlertTitle` / `labelFatigueAlertBody` / `labelFatigueAlertSeverity` traducen alertas antiguas en inglés.

### Fixed (B-14)

- `getUpdateTrainingSessionInvalidationTags` y el POST de feedback invalidan `Client/SESSIONS-{id}` para que el resumen del entrenador no se quede con la sesión de hoy ya cerrada.

### Fixed (B-15)

- El progreso del atleta usa `exercise_name` del tracking. Deja de resolver nombres con la primera página del catálogo y de avisar en consola por IDs que sí se ven en UI.

### Fixed (B-19)

- `formatCalendarDate` / `formatCalendarDateLong` pintan YYYY-MM-DD como «11 nov 2026» (día local, es-ES estable). Revisión, listado y detalle de sesión dejan de mezclar ISO crudo con `toLocaleDateString` locales.

### Fixed (B-20)

- `labelSessionType` es la fuente única de etiquetas de tipo (incl. `technique`→«Técnica», `assessment`→«Evaluación», case-insensitive).
- `STANDALONE_SESSION_KIND_LABEL_ES` = «Sesión libre». Constructor: copy en `sessionConstructorPresentation` con tilde.
- El 409 de borrado en backend ya emitía «sesión»; el FE sigue aceptando el detalle antiguo sin tilde.
- `utils/text/spanishUiAccentGuard`: detecta stems sin tilde en copy de UI (tests).
- Barrido: patrones del día («día», «según», «planificación»); BE «este músculo» en carga semanal.

### Fixed (QA B-19)

- `labelPhysicalQualitySlug` traduce `fuerza_maxima` → «Fuerza máxima». Plan del día usa el catálogo, no el slug.
- `displaySessionTitle` reescribe títulos de seed ISO / «Dec» y deja intactos los nombres del constructor.

## 6.1.4 — 2026-11-12

### Fixed (B-09)

- `getMutationErrorMessage` traduce «Injury not found» y el 403 del tope de carga axial. El backend ya emite esos `detail` en español; el mapa cubre respuestas antiguas en inglés.

## 6.1.3 — 2026-11-12

### Fixed (B-08)

- El titular semanal (`athleteWeeklyCopy`) ya no dice «Semana del plan cerrada» solo porque hay 1 sesión planificada: exige `completed >= planned`.
- `updateTrainingSession` y `createSessionFeedback` invalidan `AthleteWeeklySummary` (`CURRENT`), así que adherencia y racha se refrescan al cerrar la sesión.

## 6.1.2 — 2026-11-12

### Changed (B-07)

- `MonotonyStrainDataPoint.monotony`, `strain` y `cumulative_strain`, `DailyCoherenceKPIs.monotony` y `strain`, `StrainWeekData.strain` y `cumulative_strain`, y `CoherenceData.monotony` y `strain` pasan a `number | null`. El backend calcula la monotonía de Foster por semana (7 días, descanso = 0) y devuelve `null` sin datos suficientes en vez del centinela 999.
- `useCoherence` no rellena con 0 la monotonía cuando no hay ningún valor, y conserva `strain: null` en el gráfico de carga.

### Added

- `transformCoherenceAnalytics`: transformación pura de la respuesta de coherencia (antes interna del hook).

## 6.1.1 — 2026-11-12

### Fixed (B-06)

- `releasePersistedRunStepTouch` (`utils/athlete/athleteRunProgressSteps`): el paso guiado seguía marcado como editado después de un guardado correcto, así que la última serie no llegaba a ofrecer «Finalizar sesión». Retira esas claves cuando la serie ya está persistida.

## 6.1.0 — 2026-11-11

### Added (H10: técnica del ejercicio editable, SPEC_H10)

- `CatalogTechniqueIn` y `CatalogTechniqueOut`: descripción, pasos y consejos en español.
- `ExerciseCatalogBundleCreateIn.technique` (opcional; `null` = no se toca) y `CatalogExerciseOut.technique`.
- `utils/adminCatalog/catalogTechnique`: líneas (R6), límites (R5), errores por campo y `resolveTechniqueSubmit`, que solo manda la técnica al crear o si cambió (R8).
- `AdminCatalogSectionId` gana `"tecnica"`; `validateCatalogBundleDraft` acepta los errores de técnica como segundo argumento y los ordena tras «datos».
- `ExerciseCatalogBundleCreateIn.reviewed` (D-H10-4): la marca de revisión viaja en el guardado.
- `catalogTechnique`: el borrador guarda pasos y consejos como listas (un campo por entrada); `resolveTechniqueSubmit` admite el modo `"adopt"` (vacía no se manda) y devuelve `fieldErrors`; `splitPastedLines` y `stripLineMarker`.
- `utils/adminCatalog/index`: sub-índice del catálogo admin; el índice general lo reexporta (más corto, agent.md §7.1).
- `utils/text/searchText` (import por ruta `@nexia/shared/utils/text/searchText`): `foldSearchText`, `sentenceCaseLabel` y `filterSearchOptions` (búsqueda sin acentos, con opciones no elegibles y su motivo).
- `utils/listOps` (import por ruta `@nexia/shared/utils/listOps`): `moveItem`, `insertAfter`, `removeAt` y `replaceAt`, inmutables.
- `validateCatalogBundleDraft` devuelve también `byField` (`CatalogCoreFieldId`): los errores de «datos» por campo.

## 6.0.0 — 2026-11-09

### Removed (H8-B: limpieza conservadora del catálogo)

- `descripcion`, `instrucciones` y `notas` de `Exercise` y de `ExerciseCatalogCoreIn`. La API ya no los acepta ni los devuelve; el texto del ejercicio es `exercise_content`. Las columnas siguen en la base (SPEC_H8 §9.1).
- `ExerciseCreate`, `ExerciseUpdate`, `useCreateExerciseMutation` y `useUpdateExerciseMutation`: el servidor retiró `POST /exercises/` y `PUT /exercises/{id}`, que escribían el catálogo sin contrato H1 ni historial. El catálogo se escribe por `adminCatalogApi`. `GET` y `DELETE /exercises/{id}` siguen.
- `VariantMuscleCreate` y `VariantMuscleUpdate`: `POST /exercise-catalog/variant-muscles/` se retiró; `VariantMuscle` (lectura) se queda.

## 5.0.0 — 2026-11-09

### Removed (H8-A)

- `ExerciseContentOut.attribution` y el tipo `ExerciseContentAttribution`: sin atribución por ejercicio; la atribución a RepDB vive solo en /creditos (decisión de Nelson, 2026-11-06).

### Added (H8-A: «Ver técnica» del atleta)

- `AthleteSessionExerciseContentOut` y `useGetAthleteSessionExerciseContentQuery` (GET /athlete/sessions/{id}/exercise-content).
- `offline/athleteTechniqueDb`: base IndexedDB propia (`nexia-athlete-technique`) para leer la técnica sin red. Clave atleta + sesión, texto por `exercise_id`, caducidad de 24 h; ninguna operación lanza. `clearSessionOfflineData` la limpia después de la cola y la copia del run, sin propagar su error.

## 4.2.0 — 2026-11-09

### Changed (historial de la ficha legible, QA de H8-P)

- `ExerciseChangeLogEntryOut` llega legible desde el servidor: `change` (el mismo `CatalogImportFieldChangeOut` del resumen del import), `detail` (`full`, `same`, `unreadable`), `actor_kind` y `batch_number`. Ya no trae `old_value` ni `new_value`: el valor crudo se queda en el registro de auditoría. Las entradas de procedencia no se devuelven.
- `CatalogImportItemChangeOut.name` puede ser `null` cuando el elemento ya no existe en el catálogo.

## 4.1.0 — 2026-11-07

### Added (QA de H8-P: el resumen del import se lee como una persona)

- `CatalogImportFieldChangeOut.items` con `CatalogImportItemChangeOut` y `CatalogImportItemAttributeChangeOut`: en músculos, patrones, acciones articulares, material y etiquetas, qué se añade, quita o cambia, con nombre en español. `before` y `after` llegan vacíos en esas relaciones. La nota de evidencia se marca como cambiada sin su texto.

## 4.0.0 — 2026-11-07

### Removed (H8-P: el origen del ejercicio es interno)

- `source` y `source_ref` de `ExerciseCatalogCoreIn` y de `ExerciseContractFields`, y el tipo `CatalogSource`. La API ya no los acepta como entrada ni los devuelve; los escribe solo el servidor (cargador de tandas y adopción de la biblioteca). SPEC_H8 §9.0.

### Added

- `CatalogImportChangeSummaryOut.ignored_columns`: columnas retiradas que traía el Excel y no se aplican («Fuente», «Referencia de fuente»).

## 3.9.0 — 2026-11-05

### Added

- H7: `exceeds_limit` en el veredicto de seguridad, `findings` por regla, y `max_axial_load` en la lesión. `safe` significa que no hubo hallazgo en las reglas comprobadas. El aviso del atleta incluye `findings` y, si hay tope, muestra el motivo unido. Un tope que no se puede comprobar (`axial_review_unchecked`, `axial_pending_review`, `axial_unknown`, `axial_cap_invalid`) también usa el motivo del motor. El resumen de la sesión nombra el tope cuando un ejercicio lo supera, y un bloqueo se presenta como error.

## 3.7.0 — 2026-11-05

### Added

- Biblioteca RepDB: `LibraryCandidateListOut`, `LibraryCandidateDetailOut` y `LibraryAdoptOut`, copiados de `/admin/catalog/library/candidates`.
- `useListLibraryCandidatesQuery`, `useGetLibraryCandidateQuery`, `useDiscardLibraryCandidateMutation`, `useMatchLibraryCandidateMutation` y `useAdoptLibraryCandidateMutation`. Adoptar envía el mismo cuerpo que el alta de catálogo.

## 3.6.1 — 2026-11-05

### Added

- `CatalogPreviewOut.selector_blocks`: `inactive` y `incomplete_contract`. Vacío solo si el ejercicio está activo y el contrato está completo, que es la regla del selector del entrenador.
- La validación de la ficha dice «Hace falta al menos un músculo objetivo.» y «Hace falta un patrón primario.», el mismo texto que el servidor.

## 3.6.0 — 2026-11-04

### Added (H5: vista previa de cómo cuenta un ejercicio)

- `CatalogPreviewOut`, copiado de `POST /admin/catalog/preview`.
- `usePreviewAdminCatalogMutation`.
- `formatCatalogVolumePerSet`: «Por serie: Cuádriceps 1 · Glúteo mayor 0,5 · Isquiotibiales 0».

## 3.5.0 — 2026-11-04

### Added (H5: revisión masiva de carga axial y nivel)

- El ítem de `GET /admin/catalog/exercises` incluye carga axial, nivel, sus estados, nota, desempates, patrón primario, material y `updated_at`. `review_progress.queue_count` cuenta la cola.
- Query `review`, `axial_load`, `nivel` y `pattern`.
- `POST /admin/catalog/review`: `CatalogBulkReviewIn` y el 409 con la lista de conflictos.
- `buildCatalogReviewListParams`, `shownReviewValues`, `buildCatalogBulkReviewBody` y `parseCatalogBulkReviewConflicts`.

## 3.4.0 — 2026-11-04

### Added (H5: permiso de lectura del texto)

- `canReadExerciseContent(role)`: entrenador y admin. El atleta no llama al endpoint.

## 3.3.0 — 2026-11-04

### Added (H5: texto de lectura del ejercicio)

- `ExerciseContentOut` y `ExerciseContentAttribution`, copiados de `GET /exercises/{exercise_id}/content`.
- `useGetExerciseContentQuery`. Lo usan la ficha del entrenador y la del admin. El atleta no llama a este endpoint.

## 3.2.0 — 2026-10-29

### Added (H5 paso 1: estado de revisión `rubric`)

- `CatalogReviewState` incluye `rubric` (valor puesto por la rúbrica H5b; elegible en sesiones).
- `CatalogReviewInputState` (`pending_review` | `reviewed`): lo que acepta la API del admin. `ExerciseCatalogCoreIn.axial_load_review` y `nivel_review` pasan a usarlo; `legacy` y `rubric` los escribe solo el servidor. El formulario del admin ya solo enviaba `reviewed` o null.

## 3.1.0 — 2026-10-28

### Added (admin: pestaña Progreso en la vista supervisada)

- `getClientTrainingSessions` y `getClientTrainingPlans` (`clientsApi`): `trainerId` opcional, enviado como `trainer_id`. El backend lo exige al admin con `client_id`.
- `useClientSessionsByDateRange`, `useWeeklyMetricsV2`, `useMonthlyMetricsV2`, `useDailyMetricsV2` y `useMetricsAlertsV2`: `trainerId` opcional que se pasa a la consulta de sesiones. Lo fija quien monta la vista (el admin, con el entrenador de la URL); nunca se deduce del rol. El entrenador lo omite.

## 3.0.0 — 2026-10-27

### Breaking (cierre de H4, D1)

- `POST /metrics/check-thresholds` es un cálculo puro: las alertas se devuelven y nunca se guardan. `CheckThresholdsRequestV2` pierde `create_alerts`, `client_id` y `trainer_id`; `CheckThresholdsResponseV2` pierde `created_fatigue_alerts`.
- `useMetricsAlertsV2`: sin `trainerId` ni `create_alerts`.
- Se retira `useMetricsAlerts` (legacy, sin consumidores; era el único que enviaba `client_id` / `trainer_id` a `check-thresholds`).

## 2.0.0 — 2026-10-27

### Breaking (H4, motor v2)

- Volumen en pasos de **0,25**: `direct_sets`, `accumulated_direct` y `draft_direct` pueden ser fraccionales (descuento pliométrico ×0,5).
- `formatHalfSetVolume` / `normalizeHalfSetVolume` pasan a `formatSetVolume` / `normalizeSetVolume` (cuartos: «2,25»). Nueva constante `VOLUME_SET_STEP`.
- `SessionLoadDraftValidateOut.unmapped_exercises` se sustituye por `volume_notes.unmapped_exercises`; `SessionLoadUnmappedExerciseOut` pasa a `VolumeNoteExerciseOut`.
- `useWeeklyClientVolumePanel`: `unmappedExercises` pasa a `volumeNotes`.
- `SessionLoadDraftExerciseIn`: `planned_sets` opcional; nuevos `planned_duration` y `block_type_id`.

### Added

- `VolumeNotesOut` (`warmup_sets_excluded`, `lines_missing_sets`, `unmapped_exercises`) en el volumen semanal, el borrador y la validación de sesión; `volumeNotesCopy` para la UI.
- Seguridad: `ExerciseSafetyResponse.status` (`safe` | `unsafe` | `not_verifiable`) y `unverifiable_reason`; `InjuryAlert.status`; `SessionSafetySummaryOut.unverifiable_count`; carga axial con `verifiable`, `axial_load_review` y `unverifiable_count`.
- `utils/exerciseSafetyState`: `exerciseSafetyUiState` (incluye «unchecked» cuando falla la comprobación: nunca «seguro»).
- `injuryAlertNeedsNotice` / `injuryAlertIsUnverifiable` para el portal del atleta.

## 1.3.0 — 2026-10-27

### Added (taxonomía v2, H2)

- `MovementPattern`: `body_region` (`MovementPatternBodyRegion`), `joint_subgroup`, `kind` (`MovementPatternKind`), `is_planning_selectable`.
- `MuscleGroup.is_planning_selectable` (el grupo cuenta en volumen pero no se ofrece como objetivo del día).
- `planningPatternOptions(catalog, selectedIds)`: patrones que ofrece un selector de planificación; los no seleccionables solo aparecen si ya están elegidos.

## 1.2.0 — 2026-10-27

### Changed (contrato H1)

- `ExerciseCatalogCoreIn.objetivo_entrenamiento` obligatorio (`TrainingObjective`); campos opcionales `axial_load_review`, `nivel_review`, `source`, `source_ref`.
- `CatalogCoreDraft.objetivo_entrenamiento` admite `null` mientras no se ha elegido; `validateCatalogBundleDraft` lo exige y solo pide músculo principal y patrón primario en Fuerza (espejo de la regla del servidor).
- `finalizeCatalogBundle` devuelve null si falta el objetivo.

### Added

- `types/exerciseContract`: `TrainingObjective`, `CatalogReviewState`, `CatalogSource`, `ExerciseContractStatus`, `ExerciseContractMissingCode`, `ExerciseContractFields`, `MuscleEvidenceFields`, `parseTrainingObjective`.
- `Exercise` y `AdminCatalogExerciseListItemOut` exponen `contract_status` / `contract_missing` (derivados por el backend).
- `GetExercisesParams.contract` (`all` | `complete`).
- `CatalogMuscleIn` / `ExerciseMuscleRef`: trazabilidad (`evidence_level`, `is_coach_decision`, `evidence_note`).
- `CatalogImportChangeSummaryOut.preserved`: carga axial / nivel que el import no sobrescribe.

## 1.1.0 — 2026-10-26

### Changed (contrato)

- `ExerciseCatalogCoreIn.axial_load` pasa a obligatorio (`CatalogAxialLoad`), alineado con el backend: el servidor ya no aplica `none` por defecto.
- `CatalogPatternIn.role` y `CatalogJointActionIn.role` pasan a obligatorios (el backend los exige).
- `CatalogBundleDraft.core` usa `CatalogCoreDraft`: `axial_load` admite `null` mientras no se ha elegido.

### Added

- `CatalogAxialLoad`, `CATALOG_AXIAL_LOADS`, `parseCatalogAxialLoad`, `finalizeCatalogBundle` (payload solo con carga axial informada).
- `validateCatalogBundleDraft` exige carga axial («La carga axial es obligatoria»).

## 1.0.3 — 2026-10-02

### Added

- `getWeekdaysPresentInBlockRange`, `isWeekdayInBlockRange`, `blockWeekdayUnavailableReason`, `findStructureDaysOutsideBlockRange` (N4 — días ISO dentro del rango del bloque).
- Campos opcionales en `SessionDayRecommendations`: `missing_structure_week_ordinals`, `current_day_has_patterns` (F3).

### Changed

- Mensajes en español en `getMutationErrorMessage` para bootstrap de estructura (semana 1 ausente, plantilla ordinal, patrones inválidos).

## 1.0.2 — 2026-10-02

### Added

- `isWeeklyStructureDirty` — definición única D-PRES de dirty estructural (baseline vacío tras GET = sin estructura en servidor).
- Tag RTK `SessionRecommendations` / `LIST` para invalidación cruzada tras mutaciones de bloque y estructura semanal.

### Fixed

- `createPeriodBlockWithStructure` invalidaba `WeeklyStructure` con id de bloque suelto; ahora usa `${planId}-${blockId}`.
- Mutaciones de estructura semanal invalidan recomendaciones de sesión montadas (`SessionRecommendations` LIST).
