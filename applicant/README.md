# Applicant

Los prefijos indican la etapa del flujo en `package-plg/documentation/bpmn/college-applicant-v2.xml`. Las letras distinguen entradas alternativas (`01a`/`01b`) y ramas condicionales (`04a`/`04b`/`04c`), que pueden repetirse según el caso.

1. [266 · Web Start](screens/01a-college-web-start-v2/main.md) o [273 · Select Transcripts](screens/01b-college-transcript-list-v2/main.md).
2. Join Transcripts entrega `college_institutions` a [267 · Courses Selection](screens/02-college-course-selection-v2/main.md).
3. [269 · Courses Evaluation](screens/03-college-course-evaluation-v2/main.md) toma las decisiones pendientes; puede omitirse cuando el flujo no tiene pendientes.
4. Cuando el BPMN deriva cursos, pueden intervenir [272 · Student Review](screens/04a-college-student-course-review-v2/main.md), [271 · Department Review](screens/04b-college-department-course-review-v2/main.md) o [274 · TCO Review](screens/04c-college-tco-course-review-v2/main.md).
5. [270 · Submit Reviewed Courses](screens/05-college-submit-review-courses-v2/main.md) entrega el caso a Final Actions.

266 y 273 comparten `SelectTranscriptCollege`. 269, 271, 274 y 270 comparten el [motor de evaluación](college-course-evaluation.md). Los enlaces de transición del previsualizador representan rutas de ejemplo; el BPMN sigue siendo la referencia para condiciones, iteraciones y temporizador.
